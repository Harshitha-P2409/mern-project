const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/auth');
const ctrl = require('./controller');

router.use(protect);

// Hub Overview
router.get('/overview', ctrl.getOverview);

// Subjects
router.get('/subjects', ctrl.getSubjects);
router.post('/subjects', ctrl.createSubject);
router.patch('/subjects/:id', ctrl.updateSubject);
router.delete('/subjects/:id', ctrl.deleteSubject);

// Focus Room
router.get('/focus-sessions', ctrl.getFocusSessions);
router.post('/focus-sessions', ctrl.createFocusSession);

// Academic Calendar
router.get('/calendar-events', ctrl.getCalendarEvents);
router.post('/calendar-events', ctrl.createCalendarEvent);
router.patch('/calendar-events/:id', ctrl.updateCalendarEvent);
router.delete('/calendar-events/:id', ctrl.deleteCalendarEvent);

// Weekly Timetable
router.get('/timetable', ctrl.getTimetable);
router.post('/timetable', ctrl.createTimetableSlot);
router.patch('/timetable/:id', ctrl.updateTimetableSlot);
router.delete('/timetable/:id', ctrl.deleteTimetableSlot);

// Attendance Tracker
router.get('/attendance', ctrl.getAttendance);
router.post('/attendance', ctrl.createAttendance);
router.patch('/attendance/:id', ctrl.updateAttendance);
router.post('/attendance/:id/mark', ctrl.markAttendance);
router.patch('/attendance/:id/history/:entryId', ctrl.updateAttendanceHistoryEntry);
router.delete('/attendance/:id', ctrl.deleteAttendance);

// Smart Notes
router.get('/notes', ctrl.getNotes);
router.post('/notes', ctrl.createNote);
router.patch('/notes/:id', ctrl.updateNote);
router.delete('/notes/:id', ctrl.deleteNote);

module.exports = router;
