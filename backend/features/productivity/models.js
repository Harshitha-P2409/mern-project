const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    code: { type: String, trim: true, maxlength: 24, default: '' },
    semester: { type: String, trim: true, maxlength: 30, default: '' },
    faculty: { type: String, trim: true, maxlength: 80, default: '' },
    color: { type: String, trim: true, default: '#4f46e5' },
    attendanceTarget: { type: Number, default: 75, min: 1, max: 100 },
  },
  { timestamps: true }
);

const focusSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mode: { type: String, enum: ['focus', 'short_break', 'long_break', 'custom'], default: 'focus' },
    durationMinutes: { type: Number, required: true, min: 1, max: 240 },
    completedMinutes: { type: Number, required: true, min: 1, max: 240 },
    environment: { type: String, default: 'rainy_library' },
    questId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
    questTitle: { type: String, trim: true, default: '' },
    completedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

const calendarEventSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    category: { type: String, enum: ['Exam', 'Assignment', 'Project', 'Personal', 'Class'], default: 'Personal' },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    startTime: { type: String, default: '09:00' },
    endTime: { type: String, default: '10:00' },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductivitySubject', default: null },
    reminderMinutes: { type: Number, default: 30, min: 0, max: 10080 },
    color: { type: String, default: '#4f46e5' },
  },
  { timestamps: true }
);

const timetableSlotSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    dayOfWeek: {
      type: String,
      required: true,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductivitySubject', default: null },
    subjectName: { type: String, required: true, trim: true, maxlength: 100 },
    faculty: { type: String, trim: true, maxlength: 80, default: '' },
    classroom: { type: String, trim: true, maxlength: 40, default: '' },
    startTime: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    endTime: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    type: { type: String, enum: ['Lecture', 'Lab', 'Break'], default: 'Lecture' },
    color: { type: String, default: '#4f46e5' },
    repeating: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const attendanceHistorySchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    status: { type: String, enum: ['present', 'absent'], required: true },
    note: { type: String, trim: true, maxlength: 120, default: '' },
  },
  { _id: true }
);

const attendanceRecordSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductivitySubject', default: null },
    subjectName: { type: String, required: true, trim: true, maxlength: 100 },
    color: { type: String, default: '#4f46e5' },
    targetPercent: { type: Number, default: 75, min: 1, max: 100 },
    attendedCount: { type: Number, default: 0, min: 0 },
    totalCount: { type: Number, default: 0, min: 0 },
    history: { type: [attendanceHistorySchema], default: [] },
  },
  { timestamps: true }
);

const noteChecklistSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 200 },
    done: { type: Boolean, default: false },
  },
  { _id: true }
);

const academicNoteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    content: { type: String, default: '', maxlength: 20000 },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductivitySubject', default: null },
    category: { type: String, trim: true, maxlength: 60, default: 'General' },
    tags: { type: [String], default: [] },
    pinned: { type: Boolean, default: false },
    favorite: { type: Boolean, default: false },
    color: { type: String, default: 'default' },
    checklist: { type: [noteChecklistSchema], default: [] },
    lastEditedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = {
  Subject: mongoose.models.ProductivitySubject || mongoose.model('ProductivitySubject', subjectSchema),
  FocusSession: mongoose.models.ProductivityFocusSession || mongoose.model('ProductivityFocusSession', focusSessionSchema),
  CalendarEvent: mongoose.models.ProductivityCalendarEvent || mongoose.model('ProductivityCalendarEvent', calendarEventSchema),
  TimetableSlot: mongoose.models.ProductivityTimetableSlot || mongoose.model('ProductivityTimetableSlot', timetableSlotSchema),
  AttendanceRecord: mongoose.models.ProductivityAttendanceRecord || mongoose.model('ProductivityAttendanceRecord', attendanceRecordSchema),
  AcademicNote: mongoose.models.ProductivityAcademicNote || mongoose.model('ProductivityAcademicNote', academicNoteSchema),
};
