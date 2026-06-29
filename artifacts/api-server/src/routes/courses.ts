import { Router, type IRouter } from "express";
import { db, coursesTable, usersTable, categoriesTable, sectionsTable, lessonsTable, reviewsTable, enrollmentsTable } from "@workspace/db";
import { eq, like, and, gte, sql, desc, inArray } from "drizzle-orm";
import {
  CreateCourseBody,
  UpdateCourseBody,
  UpdateCourseParams,
  GetCourseParams,
  DeleteCourseParams,
  PublishCourseParams,
  PublishCourseBody,
  ListCoursesQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function buildCourseWithMeta(courseId: number) {
  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId));
  if (!course) return null;

  const [instructor] = await db.select().from(usersTable).where(eq(usersTable.id, course.instructorId));
  const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, course.categoryId));

  const enrollmentCount = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(enrollmentsTable)
    .where(eq(enrollmentsTable.courseId, courseId));

  const sections = await db.select().from(sectionsTable).where(eq(sectionsTable.courseId, courseId)).orderBy(sectionsTable.position);
  const sectionIds = sections.map((s) => s.id);
  const lessons = sectionIds.length
    ? await db.select().from(lessonsTable).where(inArray(lessonsTable.sectionId, sectionIds)).orderBy(lessonsTable.position)
    : [];

  const totalLessons = lessons.length;
  const totalDuration = lessons.reduce((sum, l) => sum + l.duration, 0);

  const ratings = await db
    .select({ avg: sql<number>`avg(rating)::float` })
    .from(reviewsTable)
    .where(eq(reviewsTable.courseId, courseId));

  return {
    ...course,
    price: parseFloat(course.price as unknown as string),
    instructorName: instructor?.name ?? "Unknown",
    instructorAvatar: instructor?.avatarUrl ?? null,
    categoryName: category?.name ?? "Unknown",
    averageRating: ratings[0]?.avg ? Math.round(ratings[0].avg * 10) / 10 : 0,
    enrollmentCount: enrollmentCount[0]?.count ?? 0,
    totalLessons,
    totalDuration,
  };
}

router.get("/courses/featured", async (_req, res): Promise<void> => {
  const courses = await db
    .select()
    .from(coursesTable)
    .where(and(eq(coursesTable.isFeatured, true), eq(coursesTable.isPublished, true)))
    .orderBy(desc(coursesTable.createdAt))
    .limit(8);

  const enriched = await Promise.all(courses.map(async (c) => {
    const [instructor] = await db.select().from(usersTable).where(eq(usersTable.id, c.instructorId));
    const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, c.categoryId));
    const enrollCount = await db.select({ count: sql<number>`count(*)::int` }).from(enrollmentsTable).where(eq(enrollmentsTable.courseId, c.id));
    const lessons = await db
      .select({ id: lessonsTable.id, duration: lessonsTable.duration })
      .from(lessonsTable)
      .innerJoin(sectionsTable, eq(lessonsTable.sectionId, sectionsTable.id))
      .where(eq(sectionsTable.courseId, c.id));
    const ratings = await db.select({ avg: sql<number>`avg(rating)::float` }).from(reviewsTable).where(eq(reviewsTable.courseId, c.id));
    return {
      ...c,
      price: parseFloat(c.price as unknown as string),
      instructorName: instructor?.name ?? "Unknown",
      instructorAvatar: instructor?.avatarUrl ?? null,
      categoryName: category?.name ?? "Unknown",
      averageRating: ratings[0]?.avg ? Math.round(ratings[0].avg * 10) / 10 : 0,
      enrollmentCount: enrollCount[0]?.count ?? 0,
      totalLessons: lessons.length,
      totalDuration: lessons.reduce((s, l) => s + l.duration, 0),
    };
  }));

  res.json(enriched);
});

router.get("/courses", async (req, res): Promise<void> => {
  const params = ListCoursesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { search, categoryId, level, isFree, instructorId, limit = 12, offset = 0 } = params.data;

  const conditions = [eq(coursesTable.isPublished, true)];
  if (search) conditions.push(like(coursesTable.title, `%${search}%`));
  if (categoryId) conditions.push(eq(coursesTable.categoryId, categoryId));
  if (level) conditions.push(eq(coursesTable.level, level));
  if (typeof isFree === "boolean") conditions.push(eq(coursesTable.isFree, isFree));
  if (instructorId) conditions.push(eq(coursesTable.instructorId, instructorId));

  const courses = await db
    .select()
    .from(coursesTable)
    .where(and(...conditions))
    .orderBy(desc(coursesTable.createdAt))
    .limit(limit)
    .offset(offset);

  const totalResult = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(coursesTable)
    .where(and(...conditions));

  const enriched = await Promise.all(courses.map(async (c) => {
    const [instructor] = await db.select().from(usersTable).where(eq(usersTable.id, c.instructorId));
    const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, c.categoryId));
    const enrollCount = await db.select({ count: sql<number>`count(*)::int` }).from(enrollmentsTable).where(eq(enrollmentsTable.courseId, c.id));
    const lessons = await db
      .select({ id: lessonsTable.id, duration: lessonsTable.duration })
      .from(lessonsTable)
      .innerJoin(sectionsTable, eq(lessonsTable.sectionId, sectionsTable.id))
      .where(eq(sectionsTable.courseId, c.id));
    const ratings = await db.select({ avg: sql<number>`avg(rating)::float` }).from(reviewsTable).where(eq(reviewsTable.courseId, c.id));
    return {
      ...c,
      price: parseFloat(c.price as unknown as string),
      instructorName: instructor?.name ?? "Unknown",
      instructorAvatar: instructor?.avatarUrl ?? null,
      categoryName: category?.name ?? "Unknown",
      averageRating: ratings[0]?.avg ? Math.round(ratings[0].avg * 10) / 10 : 0,
      enrollmentCount: enrollCount[0]?.count ?? 0,
      totalLessons: lessons.length,
      totalDuration: lessons.reduce((s, l) => s + l.duration, 0),
    };
  }));

  res.json({ courses: enriched, total: totalResult[0]?.count ?? 0 });
});

router.post("/courses", async (req, res): Promise<void> => {
  const parsed = CreateCourseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const slug = parsed.data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
  const [course] = await db
    .insert(coursesTable)
    .values({ ...parsed.data, slug, price: String(parsed.data.price ?? 0) })
    .returning();

  const enriched = await buildCourseWithMeta(course.id);
  res.status(201).json(enriched);
});

router.get("/courses/:id", async (req, res): Promise<void> => {
  const params = GetCourseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const course = await buildCourseWithMeta(params.data.id);
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }

  const [instructor] = await db.select().from(usersTable).where(eq(usersTable.id, course.instructorId));

  const sections = await db.select().from(sectionsTable).where(eq(sectionsTable.courseId, params.data.id)).orderBy(sectionsTable.position);
  const sectionIds = sections.map((s) => s.id);
  const lessons = sectionIds.length
    ? await db.select().from(lessonsTable).where(inArray(lessonsTable.sectionId, sectionIds)).orderBy(lessonsTable.position)
    : [];
  const sectionsWithLessons = sections.map((s) => ({
    ...s,
    lessons: lessons.filter((l) => l.sectionId === s.id).map((l) => ({ ...l, isCompleted: false })),
  }));

  const reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.courseId, params.data.id)).orderBy(desc(reviewsTable.createdAt)).limit(10);
  const enrichedReviews = await Promise.all(reviews.map(async (r) => {
    const [u] = await db.select().from(usersTable).where(eq(usersTable.id, r.userId));
    return { ...r, userName: u?.name ?? "Student", userAvatar: u?.avatarUrl ?? null };
  }));

  res.json({
    ...course,
    instructorBio: instructor?.bio ?? null,
    sections: sectionsWithLessons,
    reviews: enrichedReviews,
  });
});

router.patch("/courses/:id", async (req, res): Promise<void> => {
  const params = UpdateCourseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateCourseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.price !== undefined) updateData.price = String(parsed.data.price);
  await db.update(coursesTable).set(updateData).where(eq(coursesTable.id, params.data.id));
  const enriched = await buildCourseWithMeta(params.data.id);
  if (!enriched) { res.status(404).json({ error: "Not found" }); return; }
  res.json(enriched);
});

router.delete("/courses/:id", async (req, res): Promise<void> => {
  const params = DeleteCourseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(coursesTable).where(eq(coursesTable.id, params.data.id));
  res.sendStatus(204);
});

router.patch("/courses/:id/publish", async (req, res): Promise<void> => {
  const params = PublishCourseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = PublishCourseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  await db.update(coursesTable).set({ isPublished: parsed.data.isPublished }).where(eq(coursesTable.id, params.data.id));
  const enriched = await buildCourseWithMeta(params.data.id);
  if (!enriched) { res.status(404).json({ error: "Not found" }); return; }
  res.json(enriched);
});

export default router;
