import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import upload from "./media.middleware.ts";
import { deleteMediaFile, getMedia, getMediaFile, presignMedia, uploadMedia } from "./media.controller.ts";
import { presignMediaSchema, uploadMediaSchema } from "./media.validation.ts";

const router = Router();

router.use(authenticate);

router.post("/upload", upload.single("file"), validateRequest(uploadMediaSchema), uploadMedia);
router.post("/presign", validateRequest(presignMediaSchema), presignMedia);
router.get("/", getMedia);
router.get("/:fileId", getMediaFile);
router.delete("/:fileId", deleteMediaFile);

export default router;
