import { Router } from "express";
import * as friendController from "@/controllers/friend.js";
import authenticate from "@/middleware/authenticate.js";
import validateParams from "@/middleware/validate-params.js";
import { friendParamsSchema } from "@/schemas/friend.js";

const friendRouter = Router();

friendRouter.use(authenticate);

friendRouter.get("/", friendController.getAllFriends);
friendRouter.delete("/:friendId", validateParams(friendParamsSchema), friendController.removeFriend);

export default friendRouter;