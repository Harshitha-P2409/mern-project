const mongoose = require('mongoose');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');
const User = require('../../models/User');
const {
  Classroom,
  FacultyAssignment,
  AssignmentSubmission,
  Department,
  AcademicSemester,
  UserAccountStatus,
  AdminAuditLog,
} = require('./models');
const { generateJoinCode, isValidHttpUrl, buildNotificationHook } = require('./utils');
const { createNotification } = require('../community/utils');
const { awardFacultyAssignmentReward } = require('../../services/gamificationService');

function safeRequire(path) {
  try {
    return require(path);
  } catch {
    return null;
  }
}

const CampusEvent = safeRequire('../community/models')?.CampusEvent;
const Task = safeRequire('../../models/Task');

function assertId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label}`);
  }
}

async function getAuthorisedClassroom(classroomId, user) {
  assertId(classroomId, 'classroom ID');
  const classroom = await Classroom.findById(classroomId);
  if (!classroom) throw new ApiError(404, 'Classroom not found');
  if (user.role !== 'ADMIN' && String(classroom.facultyId) !== String(user._id)) {
    throw new ApiError(403, 'Not authorised for this classroom');
  }
  return classroom;
}

/* ==================== STUDENT ENDPOINTS ==================== */
const joinClassroom = asyncHandler(async (req, res) => {
  const joinCode = String(req.body?.joinCode || '').trim().toUpperCase();
  if (!joinCode) throw new ApiError(400, 'Classroom join code is required');

  const classroom = await Classroom.findOne({ joinCode, archived: false });
  if (!classroom) throw new ApiError(404, 'Active classroom not found for this code');

  const already = classroom.students.some((s) => String(s) === String(req.user._id));
  if (!already) {
    classroom.students.push(req.user._id);
    await classroom.save();
  }

  return res.status(200).json({ success: true, data: classroom });
});

const getStudentClassrooms = asyncHandler(async (req, res) => {
  const classrooms = await Classroom.find({ students: req.user._id, archived: false })
    .populate('facultyId', 'username fullName')
    .sort({ createdAt: -1 })
    .lean();
  return res.status(200).json({ success: true, data: classrooms });
});

const getStudentAssignments = asyncHandler(async (req, res) => {
  const classrooms = await Classroom.find({ students: req.user._id, archived: false })
    .select('_id name subject')
    .lean();
  const classroomIds = classrooms.map((c) => c._id);

  const [assignments, submissions] = await Promise.all([
    FacultyAssignment.find({
      classroomId: { $in: classroomIds },
      published: true,
      archived: false,
    })
      .populate('classroomId', 'name subject')
      .sort({ deadline: 1, createdAt: -1 })
      .lean(),
    AssignmentSubmission.find({
      studentId: req.user._id,
      classroomId: { $in: classroomIds },
    }).lean(),
  ]);

  const subMap = new Map(submissions.map((s) => [String(s.assignmentId), s]));
  const data = assignments.map((a) => ({
    ...a,
    submission: subMap.get(String(a._id)) || { status: 'Assigned', history: [] },
  }));

  return res.status(200).json({ success: true, data });
});

const submitAssignment = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'assignment ID');
  const assignment = await FacultyAssignment.findById(req.params.id).lean();
  if (!assignment || !assignment.published || assignment.archived) {
    throw new ApiError(404, 'Assignment not found');
  }

  const classroom = await Classroom.findOne({
    _id: assignment.classroomId,
    students: req.user._id,
  }).lean();
  if (!classroom) throw new ApiError(403, 'You are not enrolled in this classroom');

  const { writtenResponse = '', githubUrl = '', projectUrl = '' } = req.body || {};
  if (!isValidHttpUrl(githubUrl)) throw new ApiError(400, 'Invalid GitHub URL');
  if (!isValidHttpUrl(projectUrl)) throw new ApiError(400, 'Invalid project/document URL');
  if (!String(writtenResponse).trim() && !String(githubUrl).trim() && !String(projectUrl).trim()) {
    throw new ApiError(400, 'Provide a written response or at least one link');
  }

  let sub = await AssignmentSubmission.findOne({
    assignmentId: assignment._id,
    studentId: req.user._id,
  });

  if (sub && sub.status === 'Approved') {
    throw new ApiError(400, 'Approved submissions cannot be modified');
  }

  const isLate = assignment.deadline && new Date() > new Date(assignment.deadline);
  const nextStatus = isLate ? 'Late' : 'Submitted';
  const now = new Date();

  if (!sub) {
    sub = new AssignmentSubmission({
      assignmentId: assignment._id,
      classroomId: assignment.classroomId,
      studentId: req.user._id,
    });
  }

  sub.status = nextStatus;
  sub.writtenResponse = String(writtenResponse).trim();
  sub.githubUrl = String(githubUrl).trim();
  sub.projectUrl = String(projectUrl).trim();
  sub.submittedAt = now;
  sub.history.push({
    action: sub.history.length > 0 ? 'resubmitted' : 'submitted',
    status: nextStatus,
    writtenResponse: sub.writtenResponse,
    githubUrl: sub.githubUrl,
    projectUrl: sub.projectUrl,
    actorId: req.user._id,
    createdAt: now,
  });

  await sub.save();

  await createNotification(assignment.facultyId, {
    type: 'SUBMISSION_RECEIVED',
    title: 'New Student Submission',
    message: `${req.user.username} submitted "${assignment.title}".`,
    targetTab: 'faculty:submissions',
    metadata: { assignmentId: assignment._id, submissionId: sub._id },
  });

  return res.status(200).json({
    success: true,
    data: sub,
    notificationHook: buildNotificationHook('SUBMISSION_RECEIVED', [assignment.facultyId], {
      assignmentId: assignment._id,
      submissionId: sub._id,
      studentUsername: req.user.username,
    }),
  });
});

/* ==================== FACULTY ENDPOINTS ==================== */
const getFacultyOverview = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'ADMIN' ? {} : { facultyId: req.user._id };
  const [classrooms, assignments] = await Promise.all([
    Classroom.find({ ...filter, archived: false }).lean(),
    FacultyAssignment.find({ ...filter, archived: false }).sort({ deadline: 1 }).lean(),
  ]);

  const classroomIds = classrooms.map((c) => c._id);
  const uniqueStudents = new Set();
  for (const c of classrooms) {
    for (const s of c.students || []) uniqueStudents.add(String(s));
  }

  const submissions = await AssignmentSubmission.find({ classroomId: { $in: classroomIds } })
    .populate('studentId', 'username fullName')
    .populate('assignmentId', 'title maxMarks')
    .sort({ updatedAt: -1 })
    .lean();

  const pendingSubmissions = submissions.filter((s) =>
    ['Submitted', 'Late', 'Under Review'].includes(s.status)
  );
  const approvedCount = submissions.filter((s) => s.status === 'Approved').length;

  return res.status(200).json({
    success: true,
    data: {
      assignedClasses: classrooms.length,
      enrolledStudents: uniqueStudents.size,
      activeAssignments: assignments.length,
      pendingSubmissions: pendingSubmissions.length,
      approvedSubmissions: approvedCount,
      upcomingDeadlines: assignments.filter((a) => a.deadline).slice(0, 6),
      recentActivity: submissions.slice(0, 8),
    },
  });
});

const getFacultyClassrooms = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'ADMIN' ? {} : { facultyId: req.user._id };
  const classrooms = await Classroom.find(filter)
    .populate('students', 'username fullName level')
    .sort({ archived: 1, createdAt: -1 })
    .lean();
  return res.status(200).json({ success: true, data: classrooms });
});

const createClassroom = asyncHandler(async (req, res) => {
  const { name, subject, department, semester } = req.body || {};
  if (!name || !subject) throw new ApiError(400, 'Classroom name and subject are required');

  const classroom = await Classroom.create({
    facultyId: req.user._id,
    name: String(name).trim(),
    subject: String(subject).trim(),
    department: department ? String(department).trim() : '',
    semester: semester ? String(semester).trim() : '',
    joinCode: generateJoinCode(6),
  });

  return res.status(201).json({ success: true, data: classroom });
});

const removeClassroomStudent = asyncHandler(async (req, res) => {
  const classroom = await getAuthorisedClassroom(req.params.id, req.user);
  assertId(req.params.studentId, 'student ID');
  classroom.students = classroom.students.filter((s) => String(s) !== String(req.params.studentId));
  await classroom.save();
  return res.status(200).json({ success: true, data: classroom });
});

const archiveClassroom = asyncHandler(async (req, res) => {
  const classroom = await getAuthorisedClassroom(req.params.id, req.user);
  classroom.archived = !classroom.archived;
  await classroom.save();
  return res.status(200).json({ success: true, data: classroom });
});

const getFacultyAssignments = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'ADMIN' ? {} : { facultyId: req.user._id };
  const assignments = await FacultyAssignment.find(filter)
    .populate('classroomId', 'name subject')
    .sort({ archived: 1, createdAt: -1 })
    .lean();

  const ids = assignments.map((a) => a._id);
  const subs = await AssignmentSubmission.find({ assignmentId: { $in: ids } })
    .select('assignmentId status')
    .lean();

  const data = assignments.map((a) => {
    const aSubs = subs.filter((s) => String(s.assignmentId) === String(a._id));
    return {
      ...a,
      stats: {
        totalSubmissions: aSubs.length,
        approved: aSubs.filter((s) => s.status === 'Approved').length,
        pending: aSubs.filter((s) => ['Submitted', 'Late', 'Under Review'].includes(s.status)).length,
      },
    };
  });

  return res.status(200).json({ success: true, data });
});

const createAssignment = asyncHandler(async (req, res) => {
  const { classroomId, title, instructions, type, subject, referenceLinks, difficulty, maxMarks, deadline, published = true } =
    req.body || {};
  if (!title || !classroomId) throw new ApiError(400, 'Title and classroom are required');

  const classroom = await getAuthorisedClassroom(classroomId, req.user);
  const cleanLinks = (Array.isArray(referenceLinks) ? referenceLinks : [])
    .map((l) => String(l).trim())
    .filter((l) => l && isValidHttpUrl(l));

  const assignment = await FacultyAssignment.create({
    classroomId: classroom._id,
    facultyId: req.user._id,
    title: String(title).trim(),
    instructions: instructions ? String(instructions).trim() : '',
    type: type || 'Assignment',
    subject: subject ? String(subject).trim() : classroom.subject,
    referenceLinks: cleanLinks,
    difficulty: difficulty || 'Medium',
    maxMarks: Math.max(1, Number(maxMarks) || 100),
    deadline: deadline ? new Date(deadline) : null,
    published: Boolean(published),
  });

  if (assignment.published && Array.isArray(classroom.students) && classroom.students.length > 0) {
    for (const studentId of classroom.students) {
      await createNotification(studentId, {
        type: 'NEW_ASSIGNMENT',
        title: 'New Assignment Published',
        message: `"${assignment.title}" was posted in ${classroom.name}.`,
        targetTab: 'coursework',
        metadata: { assignmentId: assignment._id, classroomId: classroom._id },
      });
    }
  }

  return res.status(201).json({
    success: true,
    data: assignment,
    notificationHook: buildNotificationHook('NEW_ASSIGNMENT', classroom.students, {
      assignmentId: assignment._id,
      classroomId: classroom._id,
      title: assignment.title,
    }),
  });
});

const updateAssignment = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'assignment ID');
  const existing = await FacultyAssignment.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Assignment not found');
  if (req.user.role !== 'ADMIN' && String(existing.facultyId) !== String(req.user._id)) {
    throw new ApiError(403, 'Not authorised to edit this assignment');
  }

  for (const k of ['title', 'instructions', 'type', 'subject', 'difficulty', 'maxMarks', 'deadline', 'published', 'archived']) {
    if (req.body[k] !== undefined) existing[k] = req.body[k];
  }
  await existing.save();
  return res.status(200).json({ success: true, data: existing });
});

const archiveAssignment = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'assignment ID');
  const existing = await FacultyAssignment.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Assignment not found');
  if (req.user.role !== 'ADMIN' && String(existing.facultyId) !== String(req.user._id)) {
    throw new ApiError(403, 'Not authorised');
  }
  existing.archived = !existing.archived;
  await existing.save();
  return res.status(200).json({ success: true, data: existing });
});

const getSubmissions = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'ADMIN' ? {} : { facultyId: req.user._id };
  const classrooms = await Classroom.find(filter).select('_id').lean();
  const classroomIds = classrooms.map((c) => c._id);

  const query = { classroomId: { $in: classroomIds } };
  if (req.query.status) query.status = req.query.status;
  if (req.query.assignmentId && mongoose.Types.ObjectId.isValid(req.query.assignmentId)) {
    query.assignmentId = req.query.assignmentId;
  }

  const submissions = await AssignmentSubmission.find(query)
    .populate('studentId', 'username fullName')
    .populate('assignmentId', 'title type subject maxMarks difficulty deadline')
    .populate('classroomId', 'name subject')
    .sort({ updatedAt: -1 })
    .lean();

  return res.status(200).json({ success: true, data: submissions });
});

const reviewSubmission = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'submission ID');
  const sub = await AssignmentSubmission.findById(req.params.id);
  if (!sub) throw new ApiError(404, 'Submission not found');

  const assignment = await FacultyAssignment.findById(sub.assignmentId).lean();
  if (!assignment) throw new ApiError(404, 'Assignment not found');
  if (req.user.role !== 'ADMIN' && String(assignment.facultyId) !== String(req.user._id)) {
    throw new ApiError(403, 'Not authorised to review this submission');
  }

  const { status, marks, feedback = '' } = req.body || {};
  if (!['Under Review', 'Approved', 'Revision Required'].includes(status)) {
    throw new ApiError(400, 'Invalid review status');
  }

  let safeMarks = sub.marks;
  if (marks !== undefined && marks !== null && marks !== '') {
    const n = Number(marks);
    if (Number.isNaN(n) || n < 0 || n > assignment.maxMarks) {
      throw new ApiError(400, `Marks must be between 0 and ${assignment.maxMarks}`);
    }
    safeMarks = n;
  }

  let gamificationHook = null;
  let rewardResult = null;
  if (status === 'Approved' && !sub.rewardGranted) {
    rewardResult = await awardFacultyAssignmentReward(sub.studentId, {
      assignmentId: assignment._id,
      submissionId: sub._id,
      difficulty: assignment.difficulty,
      marks: safeMarks,
      title: assignment.title,
    });
    if (rewardResult?.awarded || rewardResult?.duplicate) {
      sub.rewardGranted = true;
    }
    gamificationHook = {
      event: 'FACULTY_ASSIGNMENT_APPROVED',
      userId: sub.studentId,
      assignmentId: assignment._id,
      submissionId: sub._id,
      difficulty: assignment.difficulty,
      marks: safeMarks,
    };
  }

  sub.status = status;
  sub.marks = safeMarks;
  sub.feedback = String(feedback).trim();
  sub.reviewedBy = req.user._id;
  sub.reviewedAt = new Date();
  sub.history.push({
    action: `reviewed:${status}`,
    status,
    marks: safeMarks,
    feedback: sub.feedback,
    actorId: req.user._id,
    createdAt: new Date(),
  });

  await sub.save();

  const notifEvent =
    status === 'Approved'
      ? 'ASSIGNMENT_APPROVED'
      : status === 'Revision Required'
      ? 'REVISION_REQUESTED'
      : 'FACULTY_FEEDBACK';

  const notifTitle =
    status === 'Approved'
      ? 'Assignment Approved!'
      : status === 'Revision Required'
      ? 'Revision Requested'
      : 'Faculty Feedback Posted';

  await createNotification(sub.studentId, {
    type: notifEvent,
    title: notifTitle,
    message: `"${assignment.title}" was marked as ${status}${safeMarks !== null && safeMarks !== undefined ? ` (${safeMarks}/${assignment.maxMarks})` : ''}.`,
    targetTab: 'coursework',
    metadata: { assignmentId: assignment._id, submissionId: sub._id, status },
  });

  return res.status(200).json({
    success: true,
    data: sub,
    reward: rewardResult,
    gamificationHook,
    notificationHook: buildNotificationHook(notifEvent, [sub.studentId], {
      assignmentId: assignment._id,
      title: assignment.title,
      status,
    }),
  });
});

const getFacultyAnalytics = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'ADMIN' ? {} : { facultyId: req.user._id };
  const [classrooms, assignments] = await Promise.all([
    Classroom.find(filter).select('_id name subject students').lean(),
    FacultyAssignment.find(filter).select('_id title subject maxMarks classroomId').lean(),
  ]);
  const classroomIds = classrooms.map((c) => c._id);
  const submissions = await AssignmentSubmission.find({ classroomId: { $in: classroomIds } })
    .select('assignmentId classroomId studentId status marks')
    .lean();

  const graded = submissions.filter((s) => typeof s.marks === 'number');
  const avgMarks =
    graded.length > 0
      ? Math.round((graded.reduce((a, b) => a + b.marks, 0) / graded.length) * 10) / 10
      : 0;
  const approvedCount = submissions.filter((s) => s.status === 'Approved').length;
  const pendingCount = submissions.filter((s) =>
    ['Submitted', 'Late', 'Under Review'].includes(s.status)
  ).length;
  const submissionRate =
    assignments.length > 0 && classrooms.reduce((a, c) => a + (c.students?.length || 0), 0) > 0
      ? Math.min(
          100,
          Math.round(
            (submissions.length /
              Math.max(
                1,
                assignments.reduce((sum, a) => {
                  const cls = classrooms.find((c) => String(c._id) === String(a.classroomId));
                  return sum + (cls?.students?.length || 0);
                }, 0)
              )) *
              100
          )
        )
      : 0;

  const byAssignment = assignments.map((a) => {
    const aSubs = submissions.filter((s) => String(s.assignmentId) === String(a._id));
    const aGraded = aSubs.filter((s) => typeof s.marks === 'number');
    return {
      assignmentId: a._id,
      title: a.title,
      subject: a.subject,
      submissions: aSubs.length,
      approved: aSubs.filter((s) => s.status === 'Approved').length,
      avgMarks:
        aGraded.length > 0
          ? Math.round((aGraded.reduce((x, y) => x + y.marks, 0) / aGraded.length) * 10) / 10
          : null,
    };
  });

  return res.status(200).json({
    success: true,
    data: {
      submissionRate,
      avgMarks,
      approvedCount,
      pendingCount,
      totalSubmissions: submissions.length,
      byAssignment,
    },
  });
});

const exportClassResultsCsv = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'ADMIN' ? {} : { facultyId: req.user._id };
  const classrooms = await Classroom.find(filter).select('_id').lean();
  const submissions = await AssignmentSubmission.find({
    classroomId: { $in: classrooms.map((c) => c._id) },
  })
    .populate('studentId', 'username fullName')
    .populate('assignmentId', 'title subject maxMarks')
    .lean();

  const header = 'Student,Assignment,Subject,Status,Marks,MaxMarks\n';
  const rows = submissions
    .map((s) =>
      [
        `"${(s.studentId?.username || '').replace(/"/g, '""')}"`,
        `"${(s.assignmentId?.title || '').replace(/"/g, '""')}"`,
        `"${(s.assignmentId?.subject || '').replace(/"/g, '""')}"`,
        s.status,
        s.marks ?? '',
        s.assignmentId?.maxMarks ?? '',
      ].join(',')
    )
    .join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="class-results.csv"');
  return res.status(200).send(header + rows);
});

/* ==================== ADMIN ENDPOINTS ==================== */
const getAdminOverview = asyncHandler(async (req, res) => {
  const [totalUsers, studentCount, facultyCount, adminCount, activeClassrooms, departments, eventsCount, tasksCompleted, auditLogs] =
    await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ role: 'STUDENT' }),
      User.countDocuments({ role: 'FACULTY' }),
      User.countDocuments({ role: 'ADMIN' }),
      Classroom.countDocuments({ archived: false }),
      Department.find({ active: true }).lean(),
      CampusEvent ? CampusEvent.countDocuments({}) : Promise.resolve(0),
      Task ? Task.countDocuments({ completed: true }) : Promise.resolve(0),
      AdminAuditLog.find({}).populate('actorId', 'username').sort({ createdAt: -1 }).limit(10).lean(),
    ]);

  return res.status(200).json({
    success: true,
    data: {
      totalUsers,
      studentCount,
      facultyCount,
      adminCount,
      activeClassrooms,
      departmentsCount: departments.length,
      eventsCount,
      tasksCompleted,
      recentAuditLogs: auditLogs,
    },
  });
});

const getAdminUsers = asyncHandler(async (req, res) => {
  const { q, role } = req.query;
  const filter = {};
  if (role && ['STUDENT', 'FACULTY', 'ADMIN'].includes(role)) filter.role = role;
  if (q && String(q).trim()) {
    const rx = String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { username: { $regex: rx, $options: 'i' } },
      { fullName: { $regex: rx, $options: 'i' } },
    ];
  }

  const [users, statuses] = await Promise.all([
    User.find(filter).select('username fullName role department semester level totalXP createdAt').limit(80).lean(),
    UserAccountStatus.find({}).lean(),
  ]);
  const statusMap = new Map(statuses.map((s) => [String(s.userId), s.isActive]));

  const data = users.map((u) => ({
    ...u,
    isActive: statusMap.has(String(u._id)) ? statusMap.get(String(u._id)) : true,
  }));

  return res.status(200).json({ success: true, data });
});

const toggleUserActive = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'user ID');
  if (String(req.params.id) === String(req.user._id)) {
    throw new ApiError(400, 'Administrators cannot deactivate their own account');
  }
  const target = await User.findById(req.params.id).select('username').lean();
  if (!target) throw new ApiError(404, 'User not found');

  const isActive = Boolean(req.body?.isActive);
  const statusDoc = await UserAccountStatus.findOneAndUpdate(
    { userId: req.params.id },
    { $set: { isActive, reason: req.body?.reason || '', updatedBy: req.user._id } },
    { upsert: true, new: true }
  );

  await AdminAuditLog.create({
    actorId: req.user._id,
    action: isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
    targetType: 'User',
    targetId: String(req.params.id),
    details: `${isActive ? 'Activated' : 'Deactivated'} user ${target.username}`,
  });

  return res.status(200).json({ success: true, data: statusDoc });
});

const updateUserRole = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'user ID');
  if (String(req.params.id) === String(req.user._id)) {
    throw new ApiError(400, 'Administrators cannot change their own role');
  }
  const { role } = req.body || {};
  if (!['STUDENT', 'FACULTY'].includes(role)) {
    throw new ApiError(400, 'Controlled role assignment supports STUDENT or FACULTY only');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: { role } },
    { new: true, runValidators: true }
  ).select('username role');
  if (!user) throw new ApiError(404, 'User not found');

  await AdminAuditLog.create({
    actorId: req.user._id,
    action: 'ROLE_UPDATED',
    targetType: 'User',
    targetId: String(user._id),
    details: `Assigned role ${role} to ${user.username}`,
  });

  return res.status(200).json({ success: true, data: user });
});

const getDepartments = asyncHandler(async (req, res) => {
  const data = await Department.find({}).sort({ name: 1 }).lean();
  return res.status(200).json({ success: true, data });
});

const createDepartment = asyncHandler(async (req, res) => {
  const { name, code, headName, description } = req.body || {};
  if (!name || !code) throw new ApiError(400, 'Department name and code are required');
  const dept = await Department.create({ name, code, headName, description });
  await AdminAuditLog.create({
    actorId: req.user._id,
    action: 'DEPARTMENT_CREATED',
    targetType: 'Department',
    targetId: String(dept._id),
    details: `Created department ${dept.name} (${dept.code})`,
  });
  return res.status(201).json({ success: true, data: dept });
});

const deleteDepartment = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'department ID');
  const deleted = await Department.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Department not found');
  await AdminAuditLog.create({
    actorId: req.user._id,
    action: 'DEPARTMENT_DELETED',
    targetType: 'Department',
    targetId: String(req.params.id),
    details: `Removed department ${deleted.name}`,
  });
  return res.status(200).json({ success: true, message: 'Department deleted' });
});

const getSemesters = asyncHandler(async (req, res) => {
  const data = await AcademicSemester.find({}).sort({ isCurrent: -1, createdAt: -1 }).lean();
  return res.status(200).json({ success: true, data });
});

const createSemester = asyncHandler(async (req, res) => {
  const { name, code, startDate, endDate, isCurrent } = req.body || {};
  if (!name || !code) throw new ApiError(400, 'Semester name and code are required');
  if (isCurrent) {
    await AcademicSemester.updateMany({}, { $set: { isCurrent: false } });
  }
  const sem = await AcademicSemester.create({ name, code, startDate, endDate, isCurrent: Boolean(isCurrent) });
  await AdminAuditLog.create({
    actorId: req.user._id,
    action: 'SEMESTER_CREATED',
    targetType: 'AcademicSemester',
    targetId: String(sem._id),
    details: `Created semester ${sem.name}`,
  });
  return res.status(201).json({ success: true, data: sem });
});

const setCurrentSemester = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'semester ID');
  await AcademicSemester.updateMany({}, { $set: { isCurrent: false } });
  const sem = await AcademicSemester.findByIdAndUpdate(
    req.params.id,
    { $set: { isCurrent: true } },
    { new: true }
  );
  if (!sem) throw new ApiError(404, 'Semester not found');
  return res.status(200).json({ success: true, data: sem });
});

const getCatalogueOverview = asyncHandler(async (req, res) => {
  const [usersWithAchievements, totalSubmissions, approvedSubmissions] = await Promise.all([
    User.countDocuments({ 'unlockedAchievements.0': { $exists: true } }),
    AssignmentSubmission.countDocuments({}),
    AssignmentSubmission.countDocuments({ status: 'Approved' }),
  ]);

  return res.status(200).json({
    success: true,
    data: {
      usersWithAchievements,
      totalSubmissions,
      approvedSubmissions,
      difficultyRewardMap: {
        Easy: { xp: 10, coins: 5 },
        Medium: { xp: 25, coins: 15 },
        Hard: { xp: 50, coins: 30 },
      },
    },
  });
});

const getAuditLogs = asyncHandler(async (req, res) => {
  const logs = await AdminAuditLog.find({})
    .populate('actorId', 'username role')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return res.status(200).json({ success: true, data: logs });
});

const getFacultyStudentDetail = asyncHandler(async (req, res) => {
  assertId(req.params.studentId, 'student ID');
  const classFilter = req.user.role === 'ADMIN' ? {} : { facultyId: req.user._id };
  const classrooms = await Classroom.find({
    ...classFilter,
    students: req.params.studentId,
  })
    .select('_id name subject department semester')
    .lean();

  if (classrooms.length === 0) {
    throw new ApiError(403, 'Student is not enrolled in any of your classrooms');
  }

  const classroomIds = classrooms.map((c) => c._id);
  const [student, assignments, submissions] = await Promise.all([
    User.findById(req.params.studentId).select('username fullName department semester level').lean(),
    FacultyAssignment.find({ classroomId: { $in: classroomIds }, archived: false })
      .select('_id title subject type maxMarks deadline classroomId')
      .lean(),
    AssignmentSubmission.find({
      classroomId: { $in: classroomIds },
      studentId: req.params.studentId,
    })
      .populate('assignmentId', 'title maxMarks subject')
      .sort({ updatedAt: -1 })
      .lean(),
  ]);

  if (!student) throw new ApiError(404, 'Student not found');

  const completed = submissions.filter((s) => s.status === 'Approved').length;
  const pending = Math.max(0, assignments.length - completed);
  const graded = submissions.filter((s) => typeof s.marks === 'number');
  const avgMarks =
    graded.length > 0
      ? Math.round((graded.reduce((a, b) => a + b.marks, 0) / graded.length) * 10) / 10
      : null;

  return res.status(200).json({
    success: true,
    data: {
      student,
      classrooms,
      assignedCount: assignments.length,
      completedCount: completed,
      pendingCount: pending,
      avgMarks,
      submissions,
    },
  });
});

const getDepartmentDetails = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'department ID');
  const dept = await Department.findById(req.params.id).lean();
  if (!dept) throw new ApiError(404, 'Department not found');

  const rx = new RegExp(`^(${dept.name}|${dept.code})$`, 'i');
  const [users, classrooms] = await Promise.all([
    User.find({ department: rx }).select('username fullName role semester level').limit(50).lean(),
    Classroom.find({ department: rx, archived: false }).select('name subject semester students').lean(),
  ]);

  return res.status(200).json({
    success: true,
    data: {
      department: dept,
      studentsCount: users.filter((u) => u.role === 'STUDENT').length,
      facultyCount: users.filter((u) => u.role === 'FACULTY').length,
      users,
      classrooms,
    },
  });
});

const getSemesterDetails = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'semester ID');
  const semester = await AcademicSemester.findById(req.params.id).lean();
  if (!semester) throw new ApiError(404, 'Semester not found');

  const rx = new RegExp(`^(${semester.name}|${semester.code})$`, 'i');
  const classrooms = await Classroom.find({ semester: rx, archived: false })
    .select('name subject department students')
    .lean();

  return res.status(200).json({
    success: true,
    data: {
      semester,
      classroomsCount: classrooms.length,
      classrooms,
    },
  });
});

module.exports = {
  joinClassroom,
  getStudentClassrooms,
  getStudentAssignments,
  submitAssignment,
  getFacultyOverview,
  getFacultyClassrooms,
  createClassroom,
  removeClassroomStudent,
  archiveClassroom,
  getFacultyAssignments,
  createAssignment,
  updateAssignment,
  archiveAssignment,
  getSubmissions,
  reviewSubmission,
  getFacultyAnalytics,
  exportClassResultsCsv,
  getFacultyStudentDetail,
  getAdminOverview,
  getAdminUsers,
  toggleUserActive,
  updateUserRole,
  getDepartments,
  createDepartment,
  deleteDepartment,
  getDepartmentDetails,
  getSemesters,
  createSemester,
  setCurrentSemester,
  getSemesterDetails,
  getCatalogueOverview,
  getAuditLogs,
};
