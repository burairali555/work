import { Router, type IRouter } from "express";
import { db, sectionsTable, lessonsTable, lessonProgressTable, enrollmentsTable } from "@workspace/db";
import { eq, and, inArray, sql } from "drizzle-orm";
import {
  ListSectionsParams,
  CreateSectionParams,
  CreateSectionBody,
  CreateLessonParams,
  CreateLessonBody,
  GetLessonParams,
  UpdateLessonParams,
  UpdateLessonBody,
  DeleteLessonParams,
  CompleteLessonParams,
  CompleteLessonBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/courses/:courseId/sections", async (req, res): Promise<void> => {
  const params = ListSectionsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const sections = await db
    .select()
    .from(sectionsTable)
    .where(eq(sectionsTable.courseId, params.data.courseId))
    .orderBy(sectionsTable.position);

  const sectionIds = sections.map((s) => s.id);
  const lessons = sectionIds.length
    ? await db.select().from(lessonsTable).where(inArray(lessonsTable.sectionId, sectionIds)).orderBy(lessonsTable.position)
    : [];

  const result = sections.map((s) => ({
    ...s,
    lessons: lessons.filter((l) => l.sectionId === s.id).map((l) => ({ ...l, isCompleted: false })),
  }));
  res.json(result);
});

router.post("/courses/:courseId/sections", async (req, res): Promise<void> => {
  const params = CreateSectionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateSectionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [section] = await db
    .insert(sectionsTable)
    .values({ ...parsed.data, courseId: params.data.courseId })
    .returning();
  res.status(201).json({ ...section, lessons: [] });
});

router.post("/sections/:sectionId/lessons", async (req, res): Promise<void> => {
  const params = CreateLessonParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateLessonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [lesson] = await db
    .insert(lessonsTable)
    .values({ ...parsed.data, sectionId: params.data.sectionId })
    .returning();
  res.status(201).json({ ...lesson, isCompleted: false });
});

router.get("/lessons/:id", async (req, res): Promise<void> => {
  const params = GetLessonParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [lesson] = await db.select().from(lessonsTable).where(eq(lessonsTable.id, params.data.id));
  if (!lesson) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }
  res.json({ ...lesson, isCompleted: false });
});

router.patch("/lessons/:id", async (req, res): Promise<void> => {
  const params = UpdateLessonParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateLessonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [lesson] = await db
    .update(lessonsTable)
    .set(parsed.data)
    .where(eq(lessonsTable.id, params.data.id))
    .returning();
  if (!lesson) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...lesson, isCompleted: false });
});

router.delete("/lessons/:id", async (req, res): Promise<void> => {
  const params = DeleteLessonParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(lessonsTable).where(eq(lessonsTable.id, params.data.id));
  res.sendStatus(204);
});

router.post("/lessons/:id/complete", async (req, res): Promise<void> => {
  const params = CompleteLessonParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CompleteLessonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(lessonProgressTable)
    .where(and(eq(lessonProgressTable.lessonId, params.data.id), eq(lessonProgressTable.enrollmentId, parsed.data.enrollmentId)));

  if (existing.length === 0) {
    await db.insert(lessonProgressTable).values({
      lessonId: params.data.id,
      enrollmentId: parsed.data.enrollmentId,
      isCompleted: "true",
      completedAt: new Date(),
    });
  } else {
    await db.update(lessonProgressTable)
      .set({ isCompleted: "true", completedAt: new Date() })
      .where(and(eq(lessonProgressTable.lessonId, params.data.id), eq(lessonProgressTable.enrollmentId, parsed.data.enrollmentId)));
  }

  await db.update(enrollmentsTable)
    .set({ lastAccessedAt: new Date() })
    .where(eq(enrollmentsTable.id, parsed.data.enrollmentId));

  res.json({
    lessonId: params.data.id,
    enrollmentId: parsed.data.enrollmentId,
    isCompleted: true,
    completedAt: new Date().toISOString(),
  });
});

export default router;
