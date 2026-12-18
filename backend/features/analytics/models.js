const mongoose = require('mongoose');

const academicGoalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, trim: true, maxlength: 400, default: '' },
    metricType: {
      type: String,
      enum: ['quests_completed', 'focus_hours', 'attendance_percent', 'boss_milestones', 'skill_branch', 'custom'],
      default: 'quests_completed',
    },
    targetValue: { type: Number, required: true, min: 1 },
    currentValue: { type: Number, default: 0, min: 0 },
    unit: { type: String, trim: true, maxlength: 30, default: 'quests' },
    skillBranch: {
      type: String,
      enum: ['', 'programming', 'knowledge', 'creativity', 'leadership', 'collaboration', 'research'],
      default: '',
    },
    targetDate: { type: String, default: '' }, // YYYY-MM-DD
    status: { type: String, enum: ['active', 'completed'], default: 'active' },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

academicGoalSchema.index({ userId: 1, status: 1, createdAt: -1 });

const studyPlanBlockSchema = new mongoose.Schema(
  {
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    type: { type: String, enum: ['focus', 'break'], required: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    subject: { type: String, trim: true, maxlength: 100, default: '' },
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
    durationMinutes: { type: Number, required: true, min: 1 },
    reason: { type: String, trim: true, maxlength: 240, default: '' },
  },
  { _id: false }
);

const savedStudyPlanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    dateKey: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    availableMinutes: { type: Number, required: true, min: 15, max: 720 },
    startTime: { type: String, required: true },
    focusDuration: { type: Number, required: true, min: 10, max: 120 },
    breakDuration: { type: Number, required: true, min: 0, max: 60 },
    prioritySubjects: { type: [String], default: [] },
    blocks: { type: [studyPlanBlockSchema], default: [] },
    totalStudyMinutes: { type: Number, default: 0, min: 0 },
    notes: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true }
);

savedStudyPlanSchema.index({ userId: 1, dateKey: -1, createdAt: -1 });

const AcademicGoal =
  mongoose.models.AcademicGoal || mongoose.model('AcademicGoal', academicGoalSchema);
const SavedStudyPlan =
  mongoose.models.SavedStudyPlan || mongoose.model('SavedStudyPlan', savedStudyPlanSchema);

module.exports = { AcademicGoal, SavedStudyPlan };
