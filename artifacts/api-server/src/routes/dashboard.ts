import { Router, type IRouter } from "express";
import { db, usersTable, coursesTable, enrollmentsTable, ordersTable, certificatesTable, lessonProgressTable, sectionsTable, lessonsTable, categoriesTable } from "@workspace/db";
import { eq, and, sql, inArray } from "drizzle-orm";
import { GetStudentDashboardQueryParams, GetInstructorDashboardQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/student", async (req, res): Promise<void> => {
  const params = GetStudentDashboardQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { userId } = params.data;

  const enrollments = await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.userId, userId));
  const certs = await db.select().from(certificatesTable).where(eq(certificatesTable.userId, userId));

  let totalProgress = 0;
  let completedCourses = 0;
  const enrichedEnrollments = await Promise.all(enrollments.map(async (e) => {
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, e.courseId));
    const sections = await db.select({ id: sectionsTable.id }).from(sectionsTable).where(eq(sectionsTable.courseId, e.courseId));
    const sectionIds = sections.map((s) => s.id);
    const allLessons = sectionIds.length
      ? await db.select({ id: lessonsTable.id }).from(lessonsTable).where(inArray(lessonsTable.sectionId, sectionIds))
      : [];
    const totalLessons = allLessons.length;
    const completedRows = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(lessonProgressTable)
      .where(and(eq(lessonProgressTable.enrollmentId, e.id), eq(lessonProgressTable.isCompleted, "true")));
    const completedLessons = completedRows[0]?.count ?? 0;
    const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
    if (progress === 100) completedCourses++;
    totalProgress += progress;
    const [instructor] = course
      ? await db.select().from(usersTable).where(eq(usersTable.id, course.instructorId))
      : [null];
    return {
      ...e,
      courseTitle: course?.title ?? "Unknown",
      courseThumbnail: course?.thumbnailUrl ?? null,
      instructorName: instructor?.name ?? "Unknown",
      progressPercent: progress,
      completedLessons,
      totalLessons,
      lastAccessedAt: e.lastAccessedAt?.toISOString() ?? null,
      enrolledAt: e.enrolledAt.toISOString(),
      completedAt: e.completedAt?.toISOString() ?? null,
    };
  }));

  const recentEnrollments = enrichedEnrollments.slice(0, 4);
  const averageProgress = enrollments.length > 0 ? Math.round(totalProgress / enrollments.length) : 0;

  const recentActivity = enrichedEnrollments.slice(0, 5).map((e, i) => ({
    id: i + 1,
    type: "lesson_completed",
    description: `Accessed "${e.courseTitle}"`,
    courseTitle: e.courseTitle,
    createdAt: e.lastAccessedAt ?? e.enrolledAt,
  }));

  res.json({
    totalCourses: enrollments.length,
    completedCourses,
    inProgressCourses: enrollments.length - completedCourses,
    totalCertificates: certs.length,
    averageProgress,
    recentEnrollments,
    recentActivity,
  });
});

router.get("/dashboard/instructor", async (req, res): Promise<void> => {
  const params = GetInstructorDashboardQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { userId } = params.data;

  const courses = await db.select().from(coursesTable).where(eq(coursesTable.instructorId, userId));
  const courseIds = courses.map((c) => c.id);
  const activeCourses = courses.filter((c) => c.isPublished).length;

  const allOrders = courseIds.length
    ? await db.select().from(ordersTable).where(and(inArray(ordersTable.courseId, courseIds), eq(ordersTable.status, "completed")))
    : [];
  const totalRevenue = allOrders.reduce((sum, o) => sum + parseFloat(o.finalAmount as unknown as string), 0);
  const pendingPayout = totalRevenue * 0.7;

  const allEnrollments = courseIds.length
    ? await db.select().from(enrollmentsTable).where(inArray(enrollmentsTable.courseId, courseIds))
    : [];
  const totalStudents = new Set(allEnrollments.map((e) => e.userId)).size;

  // Monthly sales last 6 months
  const now = new Date();
  const monthlySales = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthStr = d.toLocaleString("default", { month: "short" });
    const monthOrders = allOrders.filter((o) => {
      const od = new Date(o.createdAt);
      return od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear();
    });
    monthlySales.push({ month: monthStr, value: monthOrders.reduce((s, o) => s + parseFloat(o.finalAmount as unknown as string), 0) });
  }

  // Top courses by enrollment
  const topCoursesData = await Promise.all(courses.slice(0, 5).map(async (c) => {
    const enrollCount = await db.select({ count: sql<number>`count(*)::int` }).from(enrollmentsTable).where(eq(enrollmentsTable.courseId, c.id));
    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, c.categoryId));
    const [instructor] = await db.select().from(usersTable).where(eq(usersTable.id, c.instructorId));
    return {
      ...c,
      price: parseFloat(c.price as unknown as string),
      instructorName: instructor?.name ?? "Unknown",
      instructorAvatar: instructor?.avatarUrl ?? null,
      categoryName: cat?.name ?? "Unknown",
      averageRating: 0,
      enrollmentCount: enrollCount[0]?.count ?? 0,
      totalLessons: 0,
      totalDuration: 0,
      createdAt: c.createdAt.toISOString(),
    };
  }));
  topCoursesData.sort((a, b) => b.enrollmentCount - a.enrollmentCount);

  res.json({
    totalCourses: courses.length,
    totalStudents,
    totalRevenue,
    pendingPayout,
    activeCourses,
    monthlySales,
    topCourses: topCoursesData.slice(0, 3),
  });
});

router.get("/dashboard/admin", async (_req, res): Promise<void> => {
  const allUsers = await db.select().from(usersTable);
  const totalStudents = allUsers.filter((u) => u.role === "student").length;
  const totalInstructors = allUsers.filter((u) => u.role === "instructor").length;

  const allCourses = await db.select().from(coursesTable);
  const allOrders = await db.select().from(ordersTable).where(eq(ordersTable.status, "completed"));
  const totalRevenue = allOrders.reduce((sum, o) => sum + parseFloat(o.finalAmount as unknown as string), 0);

  const now = new Date();

  // Daily sales last 7 days
  const dailySales = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dayStr = `${d.getMonth() + 1}/${d.getDate()}`;
    const dayOrders = allOrders.filter((o) => new Date(o.createdAt).toDateString() === d.toDateString());
    dailySales.push({ date: dayStr, value: dayOrders.reduce((s, o) => s + parseFloat(o.finalAmount as unknown as string), 0) });
  }

  // Monthly stats last 6 months
  const monthlySales = [];
  const userGrowth = [];
  const courseEnrollments = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthStr = d.toLocaleString("default", { month: "short" });
    const monthOrders = allOrders.filter((o) => {
      const od = new Date(o.createdAt);
      return od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear();
    });
    const monthUsers = allUsers.filter((u) => {
      const ud = new Date(u.createdAt);
      return ud.getMonth() === d.getMonth() && ud.getFullYear() === d.getFullYear();
    });
    monthlySales.push({ month: monthStr, value: monthOrders.reduce((s, o) => s + parseFloat(o.finalAmount as unknown as string), 0) });
    userGrowth.push({ month: monthStr, value: monthUsers.length });
    courseEnrollments.push({ month: monthStr, value: monthOrders.length });
  }

  res.json({
    totalUsers: allUsers.length,
    totalStudents,
    totalInstructors,
    totalCourses: allCourses.length,
    totalRevenue,
    totalOrders: allOrders.length,
    dailySales,
    monthlySales,
    userGrowth,
    courseEnrollments,
  });
});

export default router;
