import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { bookInterview, cancelInterview, createInterview, createMeeting, deleteMeeting, deleteRecording, getAvailableSlots, getInterviewById, getInterviews, getInterviewCalendarFeedFile, getInterviewCalendarFile, getMeeting, getMeetingToken, getNotesAndRubric, getRecording, getUpcomingReminders, sendReminder, setReminder, submitInterviewFeedback, updateInterview, updateNotesAndRubric, upsertRecording } from "./interviews.controller.ts";
import { bookInterviewSlotSchema, createInterviewMeetingSchema, createInterviewSchema, setInterviewReminderSchema, submitInterviewFeedbackSchema, updateInterviewNotesSchema, updateInterviewSchema, upsertInterviewRecordingSchema } from "./interviews.validation.ts";

const router = Router();

router.use(authenticate);

router.get("/calendar.ics", authorize("admin", "recruiter", "candidate"), getInterviewCalendarFeedFile);
router.get("/available-slots", authorize("admin", "recruiter", "candidate"), getAvailableSlots);
router.get("/reminders/upcoming", authorize("admin", "recruiter", "candidate"), getUpcomingReminders);
router.put("/:interviewId/recording", authorize("super-admin", "admin", "recruiter"), validateRequest(upsertInterviewRecordingSchema), upsertRecording);
router.get("/:interviewId/recording", authorize("super-admin", "admin", "recruiter", "candidate"), getRecording);
router.delete("/:interviewId/recording", authorize("super-admin", "admin", "recruiter"), deleteRecording);
router.post("/book-slot", authorize("candidate"), validateRequest(bookInterviewSlotSchema), bookInterview);
router.patch("/:interviewId/reminder", authorize("admin", "recruiter", "candidate"), validateRequest(setInterviewReminderSchema), setReminder);
router.post("/:interviewId/reminder/send", authorize("admin", "recruiter", "candidate"), sendReminder);
router.post("/:interviewId/meeting", authorize("admin", "recruiter"), validateRequest(createInterviewMeetingSchema), createMeeting);
router.get("/:interviewId/calendar.ics", authorize("admin", "recruiter", "candidate"), getInterviewCalendarFile);
router.get("/:interviewId/meeting", authorize("admin", "recruiter", "candidate"), getMeeting);
router.delete("/:interviewId/meeting", authorize("admin", "recruiter"), deleteMeeting);
router.post("/:interviewId/meeting-token", authorize("admin", "recruiter", "candidate"), getMeetingToken);
router.patch("/:interviewId/notes", authorize("admin", "recruiter"), validateRequest(updateInterviewNotesSchema), updateNotesAndRubric);
router.get("/:interviewId/notes", authorize("admin", "recruiter"), getNotesAndRubric);
router.post("/", authorize("admin", "recruiter"), validateRequest(createInterviewSchema), createInterview);
router.get("/", authorize("admin", "recruiter", "candidate"), getInterviews);
router.get("/:interviewId", authorize("admin", "recruiter", "candidate"), getInterviewById);
router.patch("/:interviewId", authorize("admin", "recruiter"), validateRequest(updateInterviewSchema), updateInterview);
router.post("/:interviewId/feedback", authorize("admin", "recruiter"), validateRequest(submitInterviewFeedbackSchema), submitInterviewFeedback);
router.delete("/:interviewId", authorize("admin", "recruiter"), cancelInterview);

export default router;
