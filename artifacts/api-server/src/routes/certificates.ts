import { Router, type IRouter } from "express";
import { db, certificatesTable, coursesTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GetCertificateParams } from "@workspace/api-zod";

const router: IRouter = Router();

async function enrichCertificate(cert: typeof certificatesTable.$inferSelect) {
  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, cert.courseId));
  const [student] = await db.select().from(usersTable).where(eq(usersTable.id, cert.userId));
  const [instructor] = course ? await db.select().from(usersTable).where(eq(usersTable.id, course.instructorId)) : [null];
  return {
    ...cert,
    courseTitle: course?.title ?? "Unknown",
    instructorName: instructor?.name ?? "Instructor",
    studentName: student?.name ?? "Student",
    issuedAt: cert.issuedAt.toISOString(),
  };
}

router.get("/certificates", async (_req, res): Promise<void> => {
  const certs = await db.select().from(certificatesTable);
  const enriched = await Promise.all(certs.map(enrichCertificate));
  res.json(enriched);
});

router.get("/certificates/:id", async (req, res): Promise<void> => {
  const params = GetCertificateParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [cert] = await db.select().from(certificatesTable).where(eq(certificatesTable.id, params.data.id));
  if (!cert) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrichCertificate(cert));
});

export default router;
