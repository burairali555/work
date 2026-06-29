import { Router, type IRouter } from "express";
import { db, enrollmentsTable, coursesTable, usersTable, lessonProgressTable, sectionsTable, lessonsTable } from "@workspace/db";
import { eq, and, inArray, sql } from "drizzle-orm";
import { CreateEnrollmentBody, ListEnrollmentsQueryParams, GetEnrollmentProgressParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/enrollments", async (req, res): Promise<void> => {
  const params = ListEnrollmentsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [];
  if (params.data.courseId) conditions.push(eq(enrollmentsTable.courseId, params.data.courseId));
  if (params.data.userId) conditions.push(eq(enrollmentsTable.userId, params.data.userId));

  const enrollments = conditions.length
    ? await db.select().from(enrollmentsTable).where(and(...conditions))
    : await db.select().from(enrollmentsTable);

  const enriched = await Promise.all(enrollments.map(async (e) => {
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, e.courseId));
    const [instructor] = course ? await db.select().from(usersTable).where(eq(usersTable.id, course.instructorId)) : [null];

    const sections = await db.select({ id: sectionsTable.id }).from(sectionsTable).where(eq(sectionsTable.courseId, e.courseId));
    const sectionIds = sections.map((s) => s.id);
    const allLessons = sectionIds.length
      ? await db.select({ id: lessonsTable.id }).from(lessonsTable).where(inArray(lessonsTable.sectionId, sectionIds))
      : [];
    const totalLessons = allLessons.length;

    const completed = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(lessonProgressTable)
      .where(and(eq(lessonProgressTable.enrollmentId, e.id), eq(lessonProgressTable.isCompleted, "true")));
    const completedLessons = completed[0]?.count ?? 0;
    const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    return {
      ...e,
      courseTitle: course?.title ?? "Unknown",
      courseThumbnail: course?.thumbnailUrl ?? null,
      instructorName: instructor?.name ?? "Unknown",
      progressPercent,
      completedLessons,
      totalLessons,
      lastAccessedAt: e.lastAccessedAt?.toISOString() ?? null,
      enrolledAt: e.enrolledAt.toISOString(),
      completedAt: e.completedAt?.toISOString() ?? null,
    };
  }));

  res.json(enriched);
});

router.post("/enrollments", async (req, res): Promise<void> => {
  const parsed = CreateEnrollmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [enrollment] = await db
    .insert(enrollmentsTable)
    .values({ userId: parsed.data.userId, courseId: parsed.data.courseId, orderId: parsed.data.orderId })
    .returning();

  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, enrollment.courseId));
  const [instructor] = course ? await db.select().from(usersTable).where(eq(usersTable.id, course.instructorId)) : [null];

  res.status(201).json({
    ...enrollment,
    courseTitle: course?.title ?? "",
    courseThumbnail: course?.thumbnailUrl ?? null,
    instructorName: instructor?.name ?? "",
    progressPercent: 0,
    completedLessons: 0,
    totalLessons: 0,
    lastAccessedAt: null,
    enrolledAt: enrollment.enrolledAt.toISOString(),
    completedAt: null,
  });
});

router.get("/enrollments/:id/progress", async (req, res): Promise<void> => {
  const params = GetEnrollmentProgressParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [enrollment] = await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.id, params.data.id));
  if (!enrollment) {
    res.status(404).json({ error: "Enrollment not found" });
    return;
  }

  const sections = await db.select({ id: sectionsTable.id }).from(sectionsTable).where(eq(sectionsTable.courseId, enrollment.courseId));
  const sectionIds = sections.map((s) => s.id);
  const allLessons = sectionIds.length
    ? await db.select({ id: lessonsTable.id }).from(lessonsTable).where(inArray(lessonsTable.sectionId, sectionIds))
    : [];
  const totalLessons = allLessons.length;

  const completedRows = await db
    .select()
    .from(lessonProgressTable)
    .where(and(eq(lessonProgressTable.enrollmentId, params.data.id), eq(lessonProgressTable.isCompleted, "true")));

  const completedLessons = completedRows.length;
  const completedLessonIds = completedRows.map((r) => r.lessonId);
  const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  res.json({ enrollmentId: params.data.id, progressPercent, completedLessons, totalLessons, completedLessonIds });
});

export default router;
