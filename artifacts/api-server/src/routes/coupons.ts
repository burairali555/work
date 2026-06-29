import { Router, type IRouter } from "express";
import { db, couponsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateCouponBody, DeleteCouponParams, ValidateCouponBody } from "@workspace/api-zod";

const router: IRouter = Router();

function formatCoupon(c: typeof couponsTable.$inferSelect) {
  return {
    ...c,
    discountValue: parseFloat(c.discountValue as unknown as string),
    expiresAt: c.expiresAt?.toISOString() ?? null,
    createdAt: c.createdAt.toISOString(),
  };
}

router.get("/coupons", async (_req, res): Promise<void> => {
  const coupons = await db.select().from(couponsTable).orderBy(couponsTable.createdAt);
  res.json(coupons.map(formatCoupon));
});

router.post("/coupons", async (req, res): Promise<void> => {
  const parsed = CreateCouponBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [coupon] = await db.insert(couponsTable).values({
    ...parsed.data,
    discountValue: String(parsed.data.discountValue),
    expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
  }).returning();
  res.status(201).json(formatCoupon(coupon));
});

router.post("/coupons/validate", async (req, res): Promise<void> => {
  const parsed = ValidateCouponBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, parsed.data.code));
  if (!coupon || !coupon.isActive) {
    res.json({ valid: false, discountType: "percentage", discountValue: 0, message: "Invalid or expired coupon" });
    return;
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    res.json({ valid: false, discountType: "percentage", discountValue: 0, message: "Coupon has expired" });
    return;
  }
  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    res.json({ valid: false, discountType: "percentage", discountValue: 0, message: "Coupon usage limit reached" });
    return;
  }
  if (coupon.courseId && coupon.courseId !== parsed.data.courseId) {
    res.json({ valid: false, discountType: "percentage", discountValue: 0, message: "Coupon not valid for this course" });
    return;
  }
  res.json({ valid: true, discountType: coupon.discountType, discountValue: parseFloat(coupon.discountValue as unknown as string), message: null });
});

router.delete("/coupons/:id", async (req, res): Promise<void> => {
  const params = DeleteCouponParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(couponsTable).where(eq(couponsTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
