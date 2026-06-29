import { Router, type IRouter } from "express";
import { db, wishlistTable, coursesTable, usersTable, categoriesTable, enrollmentsTable, reviewsTable, sectionsTable, lessonsTable } from "@workspace/db";
import { eq, and, sql, inArray } from "drizzle-orm";
import { ListWishlistQueryParams, AddToWishlistBody, RemoveFromWishlistParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/wishlist", async (req, res): Promise<void> => {
  const params = ListWishlistQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const items = await db.select().from(wishlistTable).where(eq(wishlistTable.userId, params.data.userId));
  const courseIds = items.map((i) => i.courseId);
  if (!courseIds.length) { res.json([]); return; }

  const courses = await db.select().from(coursesTable).where(inArray(coursesTable.id, courseIds));
  const enriched = await Promise.all(courses.map(async (c) => {
    const [instructor] = await db.select().from(usersTable).where(eq(usersTable.id, c.instructorId));
    const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, c.categoryId));
    const enrollCount = await db.select({ count: sql<number>`count(*)::int` }).from(enrollmentsTable).where(eq(enrollmentsTable.courseId, c.id));
    const lessons = await db.select({ id: lessonsTable.id, duration: lessonsTable.duration }).from(lessonsTable).innerJoin(sectionsTable, eq(lessonsTable.sectionId, sectionsTable.id)).where(eq(sectionsTable.courseId, c.id));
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

router.post("/wishlist", async (req, res): Promise<void> => {
  const parsed = AddToWishlistBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const existing = await db.select().from(wishlistTable).where(and(eq(wishlistTable.userId, parsed.data.userId), eq(wishlistTable.courseId, parsed.data.courseId)));
  if (existing[0]) {
    res.status(201).json({ ...existing[0], addedAt: existing[0].addedAt.toISOString() });
    return;
  }
  const [item] = await db.insert(wishlistTable).values(parsed.data).returning();
  res.status(201).json({ ...item, addedAt: item.addedAt.toISOString() });
});

router.delete("/wishlist/:courseId", async (req, res): Promise<void> => {
  const params = RemoveFromWishlistParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(wishlistTable).where(eq(wishlistTable.courseId, params.data.courseId));
  res.sendStatus(204);
});

export default router;
