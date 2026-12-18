const mongoose = require('mongoose');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');
const {
  Subject,
  FocusSession,
  CalendarEvent,
  TimetableSlot,
  AttendanceRecord,
  AcademicNote,
} = require('./models');
const { calculateAttendanceStats, hasTimeOverlap, toMinutes } = require('./utils');

function assertId(id, label = 'ID') {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} format`);
  }
}

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function enrichAttendance(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  obj.stats = calculateAttendanceStats(obj.attendedCount, obj.totalCount, obj.targetPercent);
  return obj;
}

/* ==================== OVERVIEW ==================== */
const getOverview = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const todayDay = WEEKDAYS[now.getDay()];
  const todayKey = getLocalDateKey(now);
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [todayClasses, upcomingEvents, attendanceRecords, todaySessions, recentNotes] = await Promise.all([
    TimetableSlot.find({ userId, dayOfWeek: todayDay }).sort({ startTime: 1 }).lean(),
    CalendarEvent.find({ userId, date: { $gte: todayKey } }).sort({ date: 1, startTime: 1 }).limit(6).lean(),
    AttendanceRecord.find({ userId }).lean(),
    FocusSession.find({ userId, completedAt: { $gte: startOfDay }, mode: { $in: ['focus', 'custom'] } }).lean(),
    AcademicNote.find({ userId }).sort({ pinned: -1, lastEditedAt: -1 }).limit(4).lean(),
  ]);

  const totalAttended = attendanceRecords.reduce((s, r) => s + (r.attendedCount || 0), 0);
  const totalClasses = attendanceRecords.reduce((s, r) => s + (r.totalCount || 0), 0);
  const overallAttendance = calculateAttendanceStats(totalAttended, totalClasses, 75);
  const todayFocusMinutes = todaySessions.reduce((s, f) => s + (f.completedMinutes || 0), 0);

  return res.status(200).json({
    success: true,
    data: {
      todayDay,
      todayKey,
      todayClasses,
      upcomingEvents,
      overallAttendance: {
        attended: totalAttended,
        total: totalClasses,
        percentage: overallAttendance.percentage,
        subjectCount: attendanceRecords.length,
      },
      todayFocusMinutes,
      recentNotes,
    },
  });
});

/* ==================== SUBJECTS ==================== */
const getSubjects = asyncHandler(async (req, res) => {
  const data = await Subject.find({ userId: req.user._id }).sort({ name: 1 }).lean();
  return res.status(200).json({ success: true, data });
});

const createSubject = asyncHandler(async (req, res) => {
  const { name, code, semester, faculty, color, attendanceTarget } = req.body;
  if (!name || !String(name).trim()) throw new ApiError(400, 'Subject name is required');
  const subject = await Subject.create({
    userId: req.user._id,
    name: String(name).trim(),
    code: code ? String(code).trim() : '',
    semester: semester ? String(semester).trim() : '',
    faculty: faculty ? String(faculty).trim() : '',
    color: color || '#4f46e5',
    attendanceTarget: attendanceTarget ? Math.min(100, Math.max(1, Number(attendanceTarget))) : 75,
  });
  return res.status(201).json({ success: true, data: subject });
});

const updateSubject = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'subject ID');
  const updates = {};
  for (const k of ['name', 'code', 'semester', 'faculty', 'color', 'attendanceTarget']) {
    if (req.body[k] !== undefined) updates[k] = req.body[k];
  }
  const subject = await Subject.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!subject) throw new ApiError(404, 'Subject not found');
  return res.status(200).json({ success: true, data: subject });
});

const deleteSubject = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'subject ID');
  const deleted = await Subject.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!deleted) throw new ApiError(404, 'Subject not found');
  return res.status(200).json({ success: true, message: 'Subject deleted' });
});

/* ==================== FOCUS SESSIONS ==================== */
const getFocusSessions = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(startOfDay);
  startOfWeek.setDate(startOfDay.getDate() - 6);

  const sessions = await FocusSession.find({ userId }).sort({ completedAt: -1 }).limit(50).lean();
  const focusOnly = sessions.filter((s) => s.mode === 'focus' || s.mode === 'custom');

  const todayMinutes = focusOnly
    .filter((s) => new Date(s.completedAt) >= startOfDay)
    .reduce((sum, s) => sum + (s.completedMinutes || 0), 0);

  const weeklyMinutes = focusOnly
    .filter((s) => new Date(s.completedAt) >= startOfWeek)
    .reduce((sum, s) => sum + (s.completedMinutes || 0), 0);

  return res.status(200).json({
    success: true,
    data: {
      sessions,
      todayMinutes,
      weeklyMinutes,
      totalSessions: focusOnly.length,
    },
  });
});

const { awardFocusSessionReward } = require('../../services/gamificationService');

const createFocusSession = asyncHandler(async (req, res) => {
  const { mode = 'focus', durationMinutes = 25, completedMinutes = 25, environment = 'rainy_library', questId, questTitle } = req.body;
  const session = await FocusSession.create({
    userId: req.user._id,
    mode,
    durationMinutes: Math.max(1, Number(durationMinutes) || 25),
    completedMinutes: Math.max(1, Number(completedMinutes) || 25),
    environment,
    questId: questId && mongoose.Types.ObjectId.isValid(questId) ? questId : null,
    questTitle: questTitle ? String(questTitle).trim() : '',
    completedAt: new Date(),
  });

  const reward = await awardFocusSessionReward(req.user._id, session);

  return res.status(201).json({
    success: true,
    data: session,
    reward,
    gamificationHook: {
      event: 'FOCUS_SESSION_COMPLETED',
      userId: req.user._id,
      sessionId: session._id,
      minutes: session.completedMinutes,
      questId: session.questId,
    },
  });
});

/* ==================== CALENDAR EVENTS ==================== */
const getCalendarEvents = asyncHandler(async (req, res) => {
  const data = await CalendarEvent.find({ userId: req.user._id }).sort({ date: 1, startTime: 1 }).lean();
  return res.status(200).json({ success: true, data });
});

const createCalendarEvent = asyncHandler(async (req, res) => {
  const { title, description, category, date, startTime, endTime, subjectId, reminderMinutes, color } = req.body;
  if (!title || !String(title).trim()) throw new ApiError(400, 'Event title is required');
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new ApiError(400, 'Valid YYYY-MM-DD date is required');
  const ev = await CalendarEvent.create({
    userId: req.user._id,
    title: String(title).trim(),
    description: description ? String(description).trim() : '',
    category: category || 'Personal',
    date,
    startTime: startTime || '09:00',
    endTime: endTime || '10:00',
    subjectId: subjectId && mongoose.Types.ObjectId.isValid(subjectId) ? subjectId : null,
    reminderMinutes: reminderMinutes !== undefined ? Number(reminderMinutes) : 30,
    color: color || '#4f46e5',
  });
  return res.status(201).json({ success: true, data: ev });
});

const updateCalendarEvent = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'event ID');
  const updates = {};
  for (const k of ['title', 'description', 'category', 'date', 'startTime', 'endTime', 'subjectId', 'reminderMinutes', 'color']) {
    if (req.body[k] !== undefined) updates[k] = req.body[k];
  }
  const ev = await CalendarEvent.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!ev) throw new ApiError(404, 'Calendar event not found');
  return res.status(200).json({ success: true, data: ev });
});

const deleteCalendarEvent = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'event ID');
  const deleted = await CalendarEvent.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!deleted) throw new ApiError(404, 'Calendar event not found');
  return res.status(200).json({ success: true, message: 'Event deleted' });
});

/* ==================== TIMETABLE ==================== */
const getTimetable = asyncHandler(async (req, res) => {
  const slots = await TimetableSlot.find({ userId: req.user._id }).sort({ startTime: 1 }).lean();
  const conflictIds = new Set();
  for (let i = 0; i < slots.length; i += 1) {
    for (let j = i + 1; j < slots.length; j += 1) {
      if (slots[i].dayOfWeek === slots[j].dayOfWeek && hasTimeOverlap(slots[i].startTime, slots[i].endTime, slots[j].startTime, slots[j].endTime)) {
        conflictIds.add(String(slots[i]._id));
        conflictIds.add(String(slots[j]._id));
      }
    }
  }
  const enriched = slots.map((s) => ({ ...s, hasConflict: conflictIds.has(String(s._id)) }));
  return res.status(200).json({ success: true, data: enriched });
});

const createTimetableSlot = asyncHandler(async (req, res) => {
  const { dayOfWeek, subjectId, subjectName, faculty, classroom, startTime, endTime, type, color, repeating } = req.body;
  if (!dayOfWeek || !subjectName || !startTime || !endTime) {
    throw new ApiError(400, 'Day, subject name, start time, and end time are required');
  }
  if (toMinutes(endTime) <= toMinutes(startTime)) {
    throw new ApiError(400, 'End time must be after start time');
  }
  const slot = await TimetableSlot.create({
    userId: req.user._id,
    dayOfWeek,
    subjectId: subjectId && mongoose.Types.ObjectId.isValid(subjectId) ? subjectId : null,
    subjectName: String(subjectName).trim(),
    faculty: faculty ? String(faculty).trim() : '',
    classroom: classroom ? String(classroom).trim() : '',
    startTime,
    endTime,
    type: type || 'Lecture',
    color: color || '#4f46e5',
    repeating: repeating !== false,
  });
  const existing = await TimetableSlot.find({ userId: req.user._id, dayOfWeek, _id: { $ne: slot._id } }).lean();
  const conflicts = existing.filter((e) => hasTimeOverlap(slot.startTime, slot.endTime, e.startTime, e.endTime));
  return res.status(201).json({
    success: true,
    data: slot,
    conflicts: conflicts.map((c) => c.subjectName),
  });
});

const updateTimetableSlot = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'slot ID');
  const updates = {};
  for (const k of ['dayOfWeek', 'subjectId', 'subjectName', 'faculty', 'classroom', 'startTime', 'endTime', 'type', 'color', 'repeating']) {
    if (req.body[k] !== undefined) updates[k] = req.body[k];
  }
  if (updates.startTime && updates.endTime && toMinutes(updates.endTime) <= toMinutes(updates.startTime)) {
    throw new ApiError(400, 'End time must be after start time');
  }
  const slot = await TimetableSlot.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!slot) throw new ApiError(404, 'Timetable slot not found');
  return res.status(200).json({ success: true, data: slot });
});

const deleteTimetableSlot = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'slot ID');
  const deleted = await TimetableSlot.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!deleted) throw new ApiError(404, 'Timetable slot not found');
  return res.status(200).json({ success: true, message: 'Slot deleted' });
});

/* ==================== ATTENDANCE ==================== */
const getAttendance = asyncHandler(async (req, res) => {
  const records = await AttendanceRecord.find({ userId: req.user._id }).sort({ subjectName: 1 });
  const enriched = records.map(enrichAttendance);
  const totalAttended = enriched.reduce((s, r) => s + r.attendedCount, 0);
  const totalClasses = enriched.reduce((s, r) => s + r.totalCount, 0);
  const overall = calculateAttendanceStats(totalAttended, totalClasses, 75);
  return res.status(200).json({
    success: true,
    data: {
      records: enriched,
      overall: { attended: totalAttended, total: totalClasses, ...overall },
    },
  });
});

const createAttendance = asyncHandler(async (req, res) => {
  const { subjectId, subjectName, color, targetPercent = 75, attendedCount = 0, totalCount = 0 } = req.body;
  if (!subjectName || !String(subjectName).trim()) throw new ApiError(400, 'Subject name is required');
  const safeTotal = Math.max(0, Number(totalCount) || 0);
  const safeAttended = Math.min(safeTotal, Math.max(0, Number(attendedCount) || 0));
  const record = await AttendanceRecord.create({
    userId: req.user._id,
    subjectId: subjectId && mongoose.Types.ObjectId.isValid(subjectId) ? subjectId : null,
    subjectName: String(subjectName).trim(),
    color: color || '#4f46e5',
    targetPercent: Math.min(100, Math.max(1, Number(targetPercent) || 75)),
    attendedCount: safeAttended,
    totalCount: safeTotal,
  });
  return res.status(201).json({ success: true, data: enrichAttendance(record) });
});

const updateAttendance = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'attendance ID');
  const record = await AttendanceRecord.findOne({ _id: req.params.id, userId: req.user._id });
  if (!record) throw new ApiError(404, 'Attendance record not found');

  const { subjectName, color, targetPercent, attendedCount, totalCount } = req.body;
  if (subjectName !== undefined) record.subjectName = String(subjectName).trim();
  if (color !== undefined) record.color = color;
  if (targetPercent !== undefined) record.targetPercent = Math.min(100, Math.max(1, Number(targetPercent) || 75));
  if (totalCount !== undefined) record.totalCount = Math.max(0, Number(totalCount) || 0);
  if (attendedCount !== undefined) record.attendedCount = Math.min(record.totalCount, Math.max(0, Number(attendedCount) || 0));

  await record.save();
  return res.status(200).json({ success: true, data: enrichAttendance(record) });
});

const markAttendance = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'attendance ID');
  const { status, date, note } = req.body;
  if (!['present', 'absent'].includes(status)) throw new ApiError(400, 'Status must be present or absent');

  const record = await AttendanceRecord.findOne({ _id: req.params.id, userId: req.user._id });
  if (!record) throw new ApiError(404, 'Attendance record not found');

  record.totalCount += 1;
  if (status === 'present') record.attendedCount += 1;
  record.history.unshift({
    date: date || getLocalDateKey(),
    status,
    note: note ? String(note).trim() : '',
  });
  await record.save();
  return res.status(200).json({ success: true, data: enrichAttendance(record) });
});

const updateAttendanceHistoryEntry = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'attendance ID');
  assertId(req.params.entryId, 'history entry ID');
  const { status, date, note } = req.body;

  const record = await AttendanceRecord.findOne({ _id: req.params.id, userId: req.user._id });
  if (!record) throw new ApiError(404, 'Attendance record not found');

  const entry = record.history.id(req.params.entryId);
  if (!entry) throw new ApiError(404, 'History entry not found');

  const prevStatus = entry.status;
  if (status && ['present', 'absent'].includes(status) && status !== prevStatus) {
    entry.status = status;
    if (status === 'present') {
      record.attendedCount = Math.min(record.totalCount, record.attendedCount + 1);
    } else {
      record.attendedCount = Math.max(0, record.attendedCount - 1);
    }
  }
  if (date) entry.date = date;
  if (note !== undefined) entry.note = String(note).trim();

  await record.save();
  return res.status(200).json({ success: true, data: enrichAttendance(record) });
});

const deleteAttendance = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'attendance ID');
  const deleted = await AttendanceRecord.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!deleted) throw new ApiError(404, 'Attendance record not found');
  return res.status(200).json({ success: true, message: 'Attendance record deleted' });
});

/* ==================== SMART NOTES ==================== */
const getNotes = asyncHandler(async (req, res) => {
  const notes = await AcademicNote.find({ userId: req.user._id })
    .sort({ pinned: -1, lastEditedAt: -1 })
    .lean();
  return res.status(200).json({ success: true, data: notes });
});

const createNote = asyncHandler(async (req, res) => {
  const { title, content, subjectId, category, tags, pinned, favorite, color, checklist } = req.body;
  if (!title || !String(title).trim()) throw new ApiError(400, 'Note title is required');
  const note = await AcademicNote.create({
    userId: req.user._id,
    title: String(title).trim(),
    content: content !== undefined ? String(content) : '',
    subjectId: subjectId && mongoose.Types.ObjectId.isValid(subjectId) ? subjectId : null,
    category: category ? String(category).trim() : 'General',
    tags: Array.isArray(tags) ? tags.map((t) => String(t).trim()).filter(Boolean) : [],
    pinned: Boolean(pinned),
    favorite: Boolean(favorite),
    color: color || 'default',
    checklist: Array.isArray(checklist) ? checklist : [],
    lastEditedAt: new Date(),
  });
  return res.status(201).json({ success: true, data: note });
});

const updateNote = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'note ID');
  const updates = { lastEditedAt: new Date() };
  for (const k of ['title', 'content', 'subjectId', 'category', 'tags', 'pinned', 'favorite', 'color', 'checklist']) {
    if (req.body[k] !== undefined) updates[k] = req.body[k];
  }
  const note = await AcademicNote.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!note) throw new ApiError(404, 'Note not found');
  return res.status(200).json({ success: true, data: note });
});

const deleteNote = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'note ID');
  const deleted = await AcademicNote.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!deleted) throw new ApiError(404, 'Note not found');
  return res.status(200).json({ success: true, message: 'Note deleted' });
});

module.exports = {
  getOverview,
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
  getFocusSessions,
  createFocusSession,
  getCalendarEvents,
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent,
  getTimetable,
  createTimetableSlot,
  updateTimetableSlot,
  deleteTimetableSlot,
  getAttendance,
  createAttendance,
  updateAttendance,
  markAttendance,
  updateAttendanceHistoryEntry,
  deleteAttendance,
  getNotes,
  createNote,
  updateNote,
  deleteNote,
};
