import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import assessmentsRouter from "./assessments";
import dashboardRouter from "./dashboard";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/users", usersRouter);
router.use("/assessments", assessmentsRouter);
router.use("/dashboard", dashboardRouter);
router.use(adminRouter);

export default router;
