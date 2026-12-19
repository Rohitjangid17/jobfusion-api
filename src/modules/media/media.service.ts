import { createHash, randomBytes } from "crypto";
import mongoose from "mongoose";
import Media from "./media.model.ts";
import type { MediaResponse } from "./media.types.ts";
import type { PresignMediaInput, UploadMediaInput } from "./media.validation.ts";

const createStorageKey = (file_name: string): string => {
    const extension = file_name.split(".").pop()?.toLowerCase() || "bin";
    return `uploads/${randomBytes(16).toString("hex")}.${extension}`;
};

const toMediaResponse = (media: {
    _id: mongoose.Types.ObjectId;
    file_name: string;
    content_type: string;
    size_bytes: number;
    storage_key: string;
    public_url?: string | null;
    purpose: "resume" | "profile_image" | "attachment" | "other";
    status: "pending" | "uploaded" | "deleted";
    createdAt: Date;
}): MediaResponse => ({
    id: media._id.toString(),
    file_name: media.file_name,
    content_type: media.content_type,
    size_bytes: media.size_bytes,
    storage_key: media.storage_key,
    public_url: media.public_url ?? null,
    purpose: media.purpose,
    status: media.status,
    created_at: media.createdAt,
});

export const createMedia = async (owner_id: string, input: UploadMediaInput, file: {
    originalname: string;
    mimetype: string;
    size: number;
    filename: string;
}) => {
    const storageKey = `uploads/${file.filename}`;
    const media = await Media.create({
        owner_id: new mongoose.Types.ObjectId(owner_id),
        file_name: file.originalname,
        content_type: file.mimetype,
        size_bytes: file.size,
        storage_key: storageKey,
        public_url: `/uploads/${file.filename}`,
        purpose: input.purpose,
        status: "uploaded",
    });

    return {
        success: true as const,
        message: "Media created successfully",
        media: toMediaResponse(media),
    };
};

export const createPresignedMedia = async (owner_id: string, input: PresignMediaInput) => {
    const storageKey = createStorageKey(input.file_name);
    const media = await Media.create({
        owner_id: new mongoose.Types.ObjectId(owner_id),
        file_name: input.file_name,
        content_type: input.content_type,
        size_bytes: input.size_bytes,
        storage_key: storageKey,
        purpose: input.purpose,
        status: "pending",
    });
    const uploadId = createHash("sha256").update(`${media._id.toString()}-${Date.now()}`).digest("hex");

    return {
        success: true as const,
        message: "Presigned upload created successfully",
        media: toMediaResponse(media),
        upload_url: `/api/v1/media/upload/${media._id.toString()}?upload_id=${uploadId}`,
        upload_id: uploadId,
    };
};

export const getMediaList = async (owner_id: string) => {
    const mediaFiles = await Media.find({
        owner_id,
        status: { $ne: "deleted" },
    }).sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        message: "Media fetched successfully",
        media: mediaFiles.map(toMediaResponse),
        total: mediaFiles.length,
    };
};

export const getMediaById = async (owner_id: string, media_id: string | string[] | undefined) => {
    if (typeof media_id !== "string" || !mongoose.isValidObjectId(media_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Media not found",
        };
    }

    const media = await Media.findOne({
        _id: media_id,
        owner_id,
        status: { $ne: "deleted" },
    });

    if (!media) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Media not found",
        };
    }

    return {
        success: true as const,
        message: "Media fetched successfully",
        media: toMediaResponse(media),
    };
};

export const deleteMedia = async (owner_id: string, media_id: string | string[] | undefined) => {
    if (typeof media_id !== "string" || !mongoose.isValidObjectId(media_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Media not found",
        };
    }

    const media = await Media.findOneAndUpdate(
        {
            _id: media_id,
            owner_id,
            status: { $ne: "deleted" },
        },
        {
            $set: {
                status: "deleted",
                public_url: undefined,
            },
        },
        { new: true, runValidators: true }
    );

    if (!media) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Media not found",
        };
    }

    return {
        success: true as const,
        message: "Media deleted successfully",
    };
};
