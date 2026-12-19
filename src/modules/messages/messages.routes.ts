import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { getConversation, getConversations, readMessage, removeMessage, sendMessage } from "./messages.controller.ts";
import { createMessageSchema } from "./messages.validation.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import { blockUser, getBlockedUsers, getModerationList, reportMessageUser, unblockUser } from "./message-moderation.controller.ts";
import { reportMessageSchema } from "./message-moderation.validation.ts";

const router = Router();

router.use(authenticate);

router.post("/", validateRequest(createMessageSchema), sendMessage);
router.get("/conversations", getConversations);
router.get("/conversations/:conversationId", getConversation);
router.patch("/:messageId/read", readMessage);
router.delete("/:messageId", removeMessage);
router.post("/block/:userId", blockUser);
router.delete("/block/:userId", unblockUser);
router.get("/blocked", getBlockedUsers);
router.post("/report", validateRequest(reportMessageSchema), reportMessageUser);
router.get("/moderation", authorize("admin", "super-admin"), getModerationList);

export default router;
