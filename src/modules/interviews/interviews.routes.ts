import { Router } from "express";
import authenticate from "../../middleware/authenticate.middleware.ts";
import authorize from "../../middleware/authorize.middleware.ts";
import validateRequest from "../../middleware/validate-request.middleware.ts";
import { bookInterview, cancelInterview, createInterview, createMeeting, deleteMeeting, getAvailableSlots, getInterviewById, getInterviews, getInterviewCalendarFeedFile, getInterviewCalendarFile, getMeeting, getMeetingToken, getUpcomingReminders, sendReminder, setReminder, submitInterviewFeedback, updateInterview } from "./interviews.controller.ts";
import { bookInterviewSlotSchema, createInterviewMeetingSchema, createInterviewSchema, setInterviewReminderSchema, submitInterviewFeedbackSchema, updateInterviewSchema } from "./interviews.validation.ts";

const router = Router();

router.use(authenticate);

router.get("/calendar.ics", authorize("admin", "recruiter", "candidate"), getInterviewCalendarFeedFile);
router.get("/available-slots", authorize("admin", "recruiter", "candidate"), getAvailableSlots);
router.get("/reminders/upcoming", authorize("admin", "recruiter", "candidate"), getUpcomingReminders);
router.post("/book-slot", authorize("candidate"), validateRequest(bookInterviewSlotSchema), bookInterview);
router.patch("/:interviewId/reminder", authorize("admin", "recruiter", "candidate"), validateRequest(setInterviewReminderSchema), setReminder);
router.post("/:interviewId/reminder/send", authorize("admin", "recruiter", "candidate"), sendReminder);
router.post("/:interviewId/meeting", authorize("admin", "recruiter"), validateRequest(createInterviewMeetingSchema), createMeeting);
router.get("/:interviewId/calendar.ics", authorize("admin", "recruiter", "candidate"), getInterviewCalendarFile);
router.get("/:interviewId/meeting", authorize("admin", "recruiter", "candidate"), getMeeting);
router.delete("/:interviewId/meeting", authorize("admin", "recruiter"), deleteMeeting);
router.post("/:interviewId/meeting-token", authorize("admin", "recruiter", "candidate"), getMeetingToken);
router.post("/", authorize("admin", "recruiter"), validateRequest(createInterviewSchema), createInterview);
router.get("/", authorize("admin", "recruiter", "candidate"), getInterviews);
router.get("/:interviewId", authorize("admin", "recruiter", "candidate"), getInterviewById);
router.patch("/:interviewId", authorize("admin", "recruiter"), validateRequest(updateInterviewSchema), updateInterview);
router.post("/:interviewId/feedback", authorize("admin", "recruiter"), validateRequest(submitInterviewFeedbackSchema), submitInterviewFeedback);
router.delete("/:interviewId", authorize("admin", "recruiter"), cancelInterview);

export default router;
