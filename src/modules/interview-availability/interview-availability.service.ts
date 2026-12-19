import mongoose from "mongoose";
import Interview from "../interviews/interviews.model.ts";
import InterviewAvailability from "./interview-availability.model.ts";
import type { InterviewAvailabilityResponse } from "./interview-availability.types.ts";
import type { CreateAvailabilityInput, UpdateAvailabilityInput } from "./interview-availability.validation.ts";

const toResponse = (availability: {
    _id: mongoose.Types.ObjectId;
    interviewer_id: mongoose.Types.ObjectId;
    date: string;
    start_time: string;
    end_time: string;
    timezone: string;
    duration_minutes: number;
    is_active: boolean;
    createdAt: Date;
}): InterviewAvailabilityResponse => ({
    id: availability._id.toString(),
    interviewer_id: availability.interviewer_id.toString(),
    date: availability.date,
    start_time: availability.start_time,
    end_time: availability.end_time,
    timezone: availability.timezone,
    duration_minutes: availability.duration_minutes,
    is_active: availability.is_active,
    created_at: availability.createdAt,
});

export const createAvailability = async (interviewer_id: string, input: CreateAvailabilityInput) => {
    const availability = await InterviewAvailability.create({
        interviewer_id: new mongoose.Types.ObjectId(interviewer_id),
        ...input,
    });

    return {
        success: true as const,
        message: "Interview availability created successfully",
        availability: toResponse(availability),
    };
};

export const getAvailabilityList = async (interviewer_id: string) => {
    const availability = await InterviewAvailability.find({ interviewer_id }).sort({ date: 1, start_time: 1 });

    return {
        success: true as const,
        message: "Interview availability fetched successfully",
        availability: availability.map(toResponse),
        total: availability.length,
    };
};

export const updateAvailability = async (interviewer_id: string, availability_id: string | string[] | undefined, input: UpdateAvailabilityInput) => {
    if (typeof availability_id !== "string" || !mongoose.isValidObjectId(availability_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview availability not found",
        };
    }

    const availability = await InterviewAvailability.findOne({
        _id: availability_id,
        interviewer_id,
    });

    if (!availability) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview availability not found",
        };
    }

    if (input.date !== undefined) availability.date = input.date;
    if (input.start_time !== undefined) availability.start_time = input.start_time;
    if (input.end_time !== undefined) availability.end_time = input.end_time;
    if (input.timezone !== undefined) availability.timezone = input.timezone;
    if (input.duration_minutes !== undefined) availability.duration_minutes = input.duration_minutes;
    if (input.is_active !== undefined) availability.is_active = input.is_active;

    if (availability.start_time >= availability.end_time) {
        return {
            success: false as const,
            statusCode: 400,
            message: "Start time must be earlier than end time",
        };
    }

    await availability.save();

    return {
        success: true as const,
        message: "Interview availability updated successfully",
        availability: toResponse(availability),
    };
};

export const deleteAvailability = async (interviewer_id: string, availability_id: string | string[] | undefined) => {
    if (typeof availability_id !== "string" || !mongoose.isValidObjectId(availability_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview availability not found",
        };
    }

    const availability = await InterviewAvailability.findOneAndDelete({
        _id: availability_id,
        interviewer_id,
    });

    if (!availability) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview availability not found",
        };
    }

    return {
        success: true as const,
        message: "Interview availability deleted successfully",
    };
};

export const getAvailabilitySlots = async (interviewer_id: string, date: string) => {
    const availability = await InterviewAvailability.find({
        interviewer_id,
        date,
        is_active: true,
    }).sort({ start_time: 1 });

    const interviews = await Interview.find({
        interviewer_id,
        status: "scheduled",
        scheduled_at: {
            $gte: new Date(`${date}T00:00:00.000Z`),
            $lt: new Date(`${date}T23:59:59.999Z`),
        },
    }).select("scheduled_at duration_minutes");

    const slots = availability.flatMap((item) => {
        const [startHour = 0, startMinute = 0] = item.start_time.split(":").map(Number);
        const [endHour = 0, endMinute = 0] = item.end_time.split(":").map(Number);
        const start = startHour * 60 + startMinute;
        const end = endHour * 60 + endMinute;
        const generated: Array<{ start_time: string; end_time: string }> = [];

        for (let cursor = start; cursor + item.duration_minutes <= end; cursor += item.duration_minutes) {
            const slotStart = `${Math.floor(cursor / 60).toString().padStart(2, "0")}:${(cursor % 60).toString().padStart(2, "0")}`;
            const slotEnd = `${Math.floor((cursor + item.duration_minutes) / 60).toString().padStart(2, "0")}:${((cursor + item.duration_minutes) % 60).toString().padStart(2, "0")}`;
            const conflict = interviews.some((interview) => {
                const interviewMinutes = interview.scheduled_at.getUTCHours() * 60 + interview.scheduled_at.getUTCMinutes();
                return cursor < interviewMinutes + interview.duration_minutes &&
                    cursor + item.duration_minutes > interviewMinutes;
            });

            if (!conflict) {
                generated.push({ start_time: slotStart, end_time: slotEnd });
            }
        }

        return generated;
    });

    return {
        success: true as const,
        message: "Available interview slots fetched successfully",
        slots,
        total: slots.length,
    };
};
