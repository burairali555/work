import { Router, type IRouter } from "express";
import { db, ordersTable, coursesTable, couponsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateOrderBody, GetOrderParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/orders", async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
  const enriched = await Promise.all(orders.map(async (o) => {
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, o.courseId));
    return {
      ...o,
      amount: parseFloat(o.amount as unknown as string),
      discountAmount: parseFloat(o.discountAmount as unknown as string),
      finalAmount: parseFloat(o.finalAmount as unknown as string),
      courseTitle: course?.title ?? "Unknown",
      courseThumbnail: course?.thumbnailUrl ?? null,
      createdAt: o.createdAt.toISOString(),
    };
  }));
  res.json(enriched);
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, parsed.data.courseId));
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }

  const basePrice = parseFloat(course.price as unknown as string);
  let discountAmount = 0;

  if (parsed.data.couponCode) {
    const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, parsed.data.couponCode));
    if (coupon && coupon.isActive) {
      const val = parseFloat(coupon.discountValue as unknown as string);
      discountAmount = coupon.discountType === "percentage" ? basePrice * (val / 100) : Math.min(val, basePrice);
      await db.update(couponsTable).set({ usageCount: coupon.usageCount + 1 }).where(eq(couponsTable.id, coupon.id));
    }
  }

  const finalAmount = Math.max(0, basePrice - discountAmount);

  const [order] = await db.insert(ordersTable).values({
    userId: parsed.data.userId,
    courseId: parsed.data.courseId,
    amount: String(basePrice),
    discountAmount: String(discountAmount),
    finalAmount: String(finalAmount),
    status: "completed",
    paymentMethod: parsed.data.paymentMethod,
    couponCode: parsed.data.couponCode ?? null,
  }).returning();

  res.status(201).json({
    ...order,
    amount: basePrice,
    discountAmount,
    finalAmount,
    courseTitle: course.title,
    courseThumbnail: course.thumbnailUrl ?? null,
    createdAt: order.createdAt.toISOString(),
  });
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, params.data.id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, order.courseId));
  res.json({
    ...order,
    amount: parseFloat(order.amount as unknown as string),
    discountAmount: parseFloat(order.discountAmount as unknown as string),
    finalAmount: parseFloat(order.finalAmount as unknown as string),
    courseTitle: course?.title ?? "Unknown",
    courseThumbnail: course?.thumbnailUrl ?? null,
    createdAt: order.createdAt.toISOString(),
  });
});

export default router;
