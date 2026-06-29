import { Router, type IRouter } from "express";
import { db, categoriesTable, enrollmentsTable, coursesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { CreateCategoryBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/categories", async (_req, res): Promise<void> => {
  const cats = await db.select().from(categoriesTable).orderBy(categoriesTable.name);
  const counts = await db
    .select({ categoryId: coursesTable.categoryId, count: sql<number>`count(*)::int` })
    .from(coursesTable)
    .where(eq(coursesTable.isPublished, true))
    .groupBy(coursesTable.categoryId);
  const countMap = new Map(counts.map((c) => [c.categoryId, c.count]));
  const result = cats.map((c) => ({
    ...c,
    courseCount: countMap.get(c.id) ?? 0,
  }));
  res.json(result);
});

router.post("/categories", async (req, res): Promise<void> => {
  const parsed = CreateCategoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [cat] = await db.insert(categoriesTable).values(parsed.data).returning();
  res.status(201).json({ ...cat, courseCount: 0 });
});

export default router;
