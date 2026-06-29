import { Router, type IRouter } from "express";
import healthRouter from "./health";
import categoriesRouter from "./categories";
import coursesRouter from "./courses";
import lessonsRouter from "./lessons";
import enrollmentsRouter from "./enrollments";
import reviewsRouter from "./reviews";
import ordersRouter from "./orders";
import certificatesRouter from "./certificates";
import quizzesRouter from "./quizzes";
import usersRouter from "./users";
import couponsRouter from "./coupons";
import wishlistRouter from "./wishlist";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(categoriesRouter);
router.use(coursesRouter);
router.use(lessonsRouter);
router.use(enrollmentsRouter);
router.use(reviewsRouter);
router.use(ordersRouter);
router.use(certificatesRouter);
router.use(quizzesRouter);
router.use(usersRouter);
router.use(couponsRouter);
router.use(wishlistRouter);
router.use(dashboardRouter);

export default router;
