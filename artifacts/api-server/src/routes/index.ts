import { Router, type IRouter } from "express";
import healthRouter from "./health";
import botRouter from "./bot";
import guildsRouter from "./guilds";
import moderationRouter from "./moderation";
import giveawaysRouter from "./giveaways";

const router: IRouter = Router();

router.use(healthRouter);
router.use(botRouter);
router.use(guildsRouter);
router.use(moderationRouter);
router.use(giveawaysRouter);

export default router;
