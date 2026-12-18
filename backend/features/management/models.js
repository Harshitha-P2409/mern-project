const mongoose = require('mongoose');

const classroomSchema = new mongoose.Schema(
  {
    facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    subject: { type: String, required: true, trim: true, maxlength: 100 },
    department: { type: String, trim: true, maxlength: 100, default: '' },
    semester: { type: String, trim: true, maxlength: 40, default: '' },
    joinCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const ASSIGNMENT_TYPES = [
  'Assignment',
  'Lab record',
  'Mini project',
  'Presentation',
  'Academic activity',
];

const facultyAssignmentSchema = new mongoose.Schema(
  {
    classroomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Classroom', required: true, index: true },
    facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    instructions: { type: String, trim: true, maxlength: 2000, default: '' },
    type: { type: String, enum: ASSIGNMENT_TYPES, default: 'Assignment' },
    subject: { type: String, trim: true, maxlength: 100, default: '' },
    referenceLinks: { type: [String], default: [] },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
    maxMarks: { type: Number, default: 100, min: 1, max: 1000 },
    deadline: { type: Date, default: null },
    published: { type: Boolean, default: true },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const SUBMISSION_STATUSES = [
  'Assigned',
  'Submitted',
  'Under Review',
  'Approved',
  'Revision Required',
  'Late',
];

const submissionHistorySchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    status: { type: String, enum: SUBMISSION_STATUSES, required: true },
    writtenResponse: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    projectUrl: { type: String, default: '' },
    marks: { type: Number, default: null },
    feedback: { type: String, default: '' },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const assignmentSubmissionSchema = new mongoose.Schema(
  {
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FacultyAssignment',
      required: true,
      index: true,
    },
    classroomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Classroom', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: SUBMISSION_STATUSES, default: 'Assigned' },
    writtenResponse: { type: String, trim: true, maxlength: 4000, default: '' },
    githubUrl: { type: String, trim: true, maxlength: 300, default: '' },
    projectUrl: { type: String, trim: true, maxlength: 300, default: '' },
    marks: { type: Number, default: null, min: 0 },
    feedback: { type: String, trim: true, maxlength: 1500, default: '' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
    rewardGranted: { type: Boolean, default: false },
    submittedAt: { type: Date, default: null },
    history: { type: [submissionHistorySchema], default: [] },
  },
  { timestamps: true }
);

assignmentSubmissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true });

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 100 },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 16 },
    headName: { type: String, trim: true, maxlength: 100, default: '' },
    description: { type: String, trim: true, maxlength: 300, default: '' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const academicSemesterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 24 },
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
    isCurrent: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const userAccountStatusSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    isActive: { type: Boolean, default: true },
    reason: { type: String, trim: true, maxlength: 200, default: '' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

const adminAuditLogSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true, trim: true, maxlength: 100 },
    targetType: { type: String, trim: true, maxlength: 60, default: '' },
    targetId: { type: String, trim: true, maxlength: 80, default: '' },
    details: { type: String, trim: true, maxlength: 400, default: '' },
  },
  { timestamps: true }
);

const Classroom = mongoose.models.Classroom || mongoose.model('Classroom', classroomSchema);
const FacultyAssignment =
  mongoose.models.FacultyAssignment || mongoose.model('FacultyAssignment', facultyAssignmentSchema);
const AssignmentSubmission =
  mongoose.models.AssignmentSubmission ||
  mongoose.model('AssignmentSubmission', assignmentSubmissionSchema);
const Department = mongoose.models.Department || mongoose.model('Department', departmentSchema);
const AcademicSemester =
  mongoose.models.AcademicSemester || mongoose.model('AcademicSemester', academicSemesterSchema);
const UserAccountStatus =
  mongoose.models.UserAccountStatus || mongoose.model('UserAccountStatus', userAccountStatusSchema);
const AdminAuditLog =
  mongoose.models.AdminAuditLog || mongoose.model('AdminAuditLog', adminAuditLogSchema);

module.exports = {
  ASSIGNMENT_TYPES,
  SUBMISSION_STATUSES,
  Classroom,
  FacultyAssignment,
  AssignmentSubmission,
  Department,
  AcademicSemester,
  UserAccountStatus,
  AdminAuditLog,
};
