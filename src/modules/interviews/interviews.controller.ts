import type { Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type { BookInterviewSlotInput, CreateInterviewInput, CreateInterviewMeetingInput, InterviewActor, SetInterviewReminderInput, SubmitInterviewFeedbackInput, UpdateInterviewNotesInput, UpdateInterviewInput, UpsertInterviewRecordingInput } from "./interviews.types.ts";
import { sendValidationError } from "../../middleware/validate-request.middleware.ts";
import { getAvailableInterviewSlotsSchema, createInterviewMeetingSchema, setInterviewReminderSchema, updateInterviewNotesSchema, upsertInterviewRecordingSchema } from "./interviews.validation.ts";
import { cancelInterviewById, bookInterviewSlot, createInterviewJoinToken, createInterviewMeeting, createNewInterview, deleteInterviewMeeting, deleteInterviewRecording, getAvailableSlotsForApplication, getInterviewCalendar, getInterviewCalendarFeed, getInterviewMeeting, getInterviewNotesAndRubric, getInterviewRecording, getUpcomingInterviewReminders, getSingleInterviewById, getInterviewList, sendInterviewReminder, setInterviewReminder, submitInterviewFeedbackById, updateInterviewById, updateInterviewNotesAndRubric, upsertInterviewRecording } from "./interviews.service.ts";

export const updateNotesAndRubric = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const inputResult = updateInterviewNotesSchema.safeParse(req.body);
        if (!inputResult.success) {
            sendValidationError(res, inputResult.error);
            return;
        }

        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await updateInterviewNotesAndRubric(req.params.interviewId as string, inputResult.data as UpdateInterviewNotesInput, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { review: result.review },
        });
    } catch (error) {
        next(error);
    }
};

export const getNotesAndRubric = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await getInterviewNotesAndRubric(req.params.interviewId as string, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { review: result.review },
        });
    } catch (error) {
        next(error);
    }
};

export const upsertRecording = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const inputResult = upsertInterviewRecordingSchema.safeParse(req.body);
        if (!inputResult.success) {
            sendValidationError(res, inputResult.error);
            return;
        }

        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await upsertInterviewRecording(req.params.interviewId as string, inputResult.data as UpsertInterviewRecordingInput, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { recording: result.recording },
        });
    } catch (error) {
        next(error);
    }
};

export const getRecording = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await getInterviewRecording(req.params.interviewId as string, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { recording: result.recording },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteRecording = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await deleteInterviewRecording(req.params.interviewId as string, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const getInterviewCalendarFile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await getInterviewCalendar(req.params.interviewId as string, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.setHeader("Content-Type", "text/calendar; charset=utf-8");
        res.setHeader("Content-Disposition", `attachment; filename="${result.filename}"`);
        res.status(200).send(result.calendar);
    } catch (error) {
        next(error);
    }
};

export const getInterviewCalendarFeedFile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await getInterviewCalendarFeed(actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.setHeader("Content-Type", "text/calendar; charset=utf-8");
        res.setHeader("Content-Disposition", `attachment; filename="${result.filename}"`);
        res.status(200).send(result.calendar);
    } catch (error) {
        next(error);
    }
};

export const getAvailableSlots = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const query = getAvailableInterviewSlotsSchema.safeParse(req.query);
        if (!query.success) {
            sendValidationError(res, query.error);
            return;
        }

        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await getAvailableSlotsForApplication(query.data, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Available interview slots fetched successfully",
            data: {
                slots: result.slots,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const setReminder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const inputResult = setInterviewReminderSchema.safeParse(req.body);
        if (!inputResult.success) {
            sendValidationError(res, inputResult.error);
            return;
        }

        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await setInterviewReminder(req.params.interviewId as string, inputResult.data as SetInterviewReminderInput, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { reminder: result.reminder },
        });
    } catch (error) {
        next(error);
    }
};

export const getUpcomingReminders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await getUpcomingInterviewReminders(actor);

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                reminders: result.reminders,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const sendReminder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await sendInterviewReminder(req.params.interviewId as string, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { reminder: result.reminder },
        });
    } catch (error) {
        next(error);
    }
};

export const createMeeting = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const inputResult = createInterviewMeetingSchema.safeParse(req.body);
        if (!inputResult.success) {
            sendValidationError(res, inputResult.error);
            return;
        }

        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await createInterviewMeeting(req.params.interviewId as string, inputResult.data as CreateInterviewMeetingInput, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({
            success: true,
            message: "Interview meeting created successfully",
            data: { meeting: result.meeting },
        });
    } catch (error) {
        next(error);
    }
};

export const getMeeting = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await getInterviewMeeting(req.params.interviewId as string, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Interview meeting fetched successfully",
            data: { meeting: result.meeting },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteMeeting = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await deleteInterviewMeeting(req.params.interviewId as string, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const getMeetingToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await createInterviewJoinToken(req.params.interviewId as string, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Interview meeting join token generated successfully",
            data: { join: result.join },
        });
    } catch (error) {
        next(error);
    }
};

export const bookInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const input: BookInterviewSlotInput = req.body;
        const result = await bookInterviewSlot(input, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({
            success: true,
            message: "Interview booked successfully",
            data: { interview: result.interview },
        });
    } catch (error) {
        next(error);
    }
};

export const createInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const input: CreateInterviewInput = req.body;
        const result = await createNewInterview(input, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({ success: true, message: "Interview scheduled successfully", data: { interview: result.interview } });
    } catch (error) {
        next(error);
    }
};

export const getInterviews = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await getInterviewList(actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Interviews fetched successfully",
            data: {
                interviews: result.interviews,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getInterviewById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const interviewId = req.params.interviewId;
        if (!interviewId || Array.isArray(interviewId)) {
            res.status(404).json({ success: false, message: "Interview not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await getSingleInterviewById(interviewId, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Interview fetched successfully", data: { interview: result.interview } });
    } catch (error) {
        next(error);
    }
};

export const updateInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const interviewId = req.params.interviewId;
        if (!interviewId || Array.isArray(interviewId)) {
            res.status(404).json({ success: false, message: "Interview not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const input: UpdateInterviewInput = req.body;
        const result = await updateInterviewById(interviewId, input, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Interview updated successfully", data: { interview: result.interview }, });
    } catch (error) {
        next(error);
    }
};

export const cancelInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const interviewId = req.params.interviewId;
        if (!interviewId || Array.isArray(interviewId)) {
            res.status(404).json({ success: false, message: "Interview not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const result = await cancelInterviewById(interviewId, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Interview cancelled successfully", data: { interview: result.interview } });
    } catch (error) {
        next(error);
    }
};

export const submitInterviewFeedback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const interviewId = req.params.interviewId;
        if (!interviewId || Array.isArray(interviewId)) {
            res.status(404).json({ success: false, message: "Interview not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as InterviewActor;
        const input: SubmitInterviewFeedbackInput = req.body;
        const result = await submitInterviewFeedbackById(interviewId, input, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Interview feedback submitted successfully", data: { interview: result.interview } });
    } catch (error) {
        next(error);
    }
};
