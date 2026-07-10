import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import brandsRouter from "./brands";
import competitorsRouter from "./competitors";
import promptsRouter from "./prompts";
import runsRouter from "./runs";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(brandsRouter);
router.use(competitorsRouter);
router.use(promptsRouter);
router.use(runsRouter);

export default router;
