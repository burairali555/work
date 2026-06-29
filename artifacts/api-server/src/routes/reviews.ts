import { Router, type IRouter } from "express";
import { db, reviewsTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListReviewsParams,
  CreateReviewParams,
  CreateReviewBody,
  UpdateReviewParams,
  UpdateReviewBody,
  DeleteReviewParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/courses/:courseId/reviews", async (req, res): Promise<void> => {
  const params = ListReviewsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.courseId, params.data.courseId)).orderBy(desc(reviewsTable.createdAt));
  const enriched = await Promise.all(reviews.map(async (r) => {
    const [u] = await db.select().from(usersTable).where(eq(usersTable.id, r.userId));
    return { ...r, userName: u?.name ?? "Student", userAvatar: u?.avatarUrl ?? null, createdAt: r.createdAt.toISOString() };
  }));
  res.json(enriched);
});

router.post("/courses/:courseId/reviews", async (req, res): Promise<void> => {
  const params = CreateReviewParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [review] = await db.insert(reviewsTable).values({ ...parsed.data, courseId: params.data.courseId }).returning();
  const [u] = await db.select().from(usersTable).where(eq(usersTable.id, review.userId));
  res.status(201).json({ ...review, userName: u?.name ?? "Student", userAvatar: u?.avatarUrl ?? null, createdAt: review.createdAt.toISOString() });
});

router.patch("/reviews/:id", async (req, res): Promise<void> => {
  const params = UpdateReviewParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [review] = await db.update(reviewsTable).set(parsed.data).where(eq(reviewsTable.id, params.data.id)).returning();
  if (!review) { res.status(404).json({ error: "Not found" }); return; }
  const [u] = await db.select().from(usersTable).where(eq(usersTable.id, review.userId));
  res.json({ ...review, userName: u?.name ?? "Student", userAvatar: u?.avatarUrl ?? null, createdAt: review.createdAt.toISOString() });
});

router.delete("/reviews/:id", async (req, res): Promise<void> => {
  const params = DeleteReviewParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(reviewsTable).where(eq(reviewsTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
