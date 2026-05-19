import { Router, type IRouter } from "express";
import healthRouter from "./health";
import portfoliosRouter from "./portfolios";
import marketRouter from "./market";
import riskRouter from "./risk";
import insightsRouter from "./insights";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(portfoliosRouter);
router.use(marketRouter);
router.use(riskRouter);
router.use(insightsRouter);
router.use(statsRouter);

export default router;
