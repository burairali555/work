import { Router, type IRouter } from "express";
import { db, quizzesTable, questionsTable, questionOptionsTable, quizAttemptsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  GetQuizParams,
  CreateQuizParams,
  CreateQuizBody,
  SubmitQuizParams,
  SubmitQuizBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function buildQuiz(quizId: number) {
  const [quiz] = await db.select().from(quizzesTable).where(eq(quizzesTable.id, quizId));
  if (!quiz) return null;
  const questions = await db.select().from(questionsTable).where(eq(questionsTable.quizId, quizId)).orderBy(questionsTable.position);
  const questionsWithOptions = await Promise.all(questions.map(async (q) => {
    const options = await db.select().from(questionOptionsTable).where(eq(questionOptionsTable.questionId, q.id));
    return { ...q, options };
  }));
  return { ...quiz, questions: questionsWithOptions };
}

router.get("/lessons/:lessonId/quiz", async (req, res): Promise<void> => {
  const params = GetQuizParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [quiz] = await db.select().from(quizzesTable).where(eq(quizzesTable.lessonId, params.data.lessonId));
  if (!quiz) { res.status(404).json({ error: "Quiz not found" }); return; }
  res.json(await buildQuiz(quiz.id));
});

router.post("/lessons/:lessonId/quiz", async (req, res): Promise<void> => {
  const params = CreateQuizParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateQuizBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [quiz] = await db.insert(quizzesTable).values({
    lessonId: params.data.lessonId,
    title: parsed.data.title,
    passingScore: parsed.data.passingScore,
    timeLimitMinutes: parsed.data.timeLimitMinutes,
  }).returning();

  for (const q of parsed.data.questions) {
    const [question] = await db.insert(questionsTable).values({ quizId: quiz.id, type: q.type, text: q.text, position: q.position ?? 0 }).returning();
    for (const opt of q.options) {
      await db.insert(questionOptionsTable).values({ questionId: question.id, text: opt.text, isCorrect: opt.isCorrect });
    }
  }

  res.status(201).json(await buildQuiz(quiz.id));
});

router.post("/quizzes/:id/submit", async (req, res): Promise<void> => {
  const params = SubmitQuizParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = SubmitQuizBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const quiz = await buildQuiz(params.data.id);
  if (!quiz) { res.status(404).json({ error: "Quiz not found" }); return; }

  let correctAnswers = 0;
  for (const answer of parsed.data.answers) {
    const [option] = await db.select().from(questionOptionsTable).where(eq(questionOptionsTable.id, answer.selectedOptionId));
    if (option?.isCorrect) correctAnswers++;
  }

  const totalQuestions = quiz.questions.length;
  const score = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
  const passed = score >= quiz.passingScore;

  await db.insert(quizAttemptsTable).values({
    quizId: params.data.id,
    enrollmentId: parsed.data.enrollmentId,
    score: String(score),
    passed,
    totalQuestions,
    correctAnswers,
  });

  res.json({ quizId: params.data.id, score, passed, totalQuestions, correctAnswers });
});

export default router;
