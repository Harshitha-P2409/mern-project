const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../../middleware/auth');
const ctrl = require('./controller');

router.use(protect);

// Student Classroom & Coursework Routes
router.post('/student/classrooms/join', ctrl.joinClassroom);
router.get('/student/classrooms', ctrl.getStudentClassrooms);
router.get('/student/assignments', ctrl.getStudentAssignments);
router.post('/student/assignments/:id/submit', ctrl.submitAssignment);

// Faculty Portal Routes
router.get('/faculty/overview', requireRole('FACULTY', 'ADMIN'), ctrl.getFacultyOverview);
router.get('/faculty/classrooms', requireRole('FACULTY', 'ADMIN'), ctrl.getFacultyClassrooms);
router.post('/faculty/classrooms', requireRole('FACULTY', 'ADMIN'), ctrl.createClassroom);
router.delete(
  '/faculty/classrooms/:id/students/:studentId',
  requireRole('FACULTY', 'ADMIN'),
  ctrl.removeClassroomStudent
);
router.patch('/faculty/classrooms/:id/archive', requireRole('FACULTY', 'ADMIN'), ctrl.archiveClassroom);

router.get('/faculty/assignments', requireRole('FACULTY', 'ADMIN'), ctrl.getFacultyAssignments);
router.post('/faculty/assignments', requireRole('FACULTY', 'ADMIN'), ctrl.createAssignment);
router.patch('/faculty/assignments/:id', requireRole('FACULTY', 'ADMIN'), ctrl.updateAssignment);
router.patch('/faculty/assignments/:id/archive', requireRole('FACULTY', 'ADMIN'), ctrl.archiveAssignment);

router.get('/faculty/submissions', requireRole('FACULTY', 'ADMIN'), ctrl.getSubmissions);
router.patch('/faculty/submissions/:id/review', requireRole('FACULTY', 'ADMIN'), ctrl.reviewSubmission);

router.get('/faculty/analytics', requireRole('FACULTY', 'ADMIN'), ctrl.getFacultyAnalytics);
router.get('/faculty/analytics/csv', requireRole('FACULTY', 'ADMIN'), ctrl.exportClassResultsCsv);
router.get('/faculty/students/:studentId', requireRole('FACULTY', 'ADMIN'), ctrl.getFacultyStudentDetail);

// Administrator Portal Routes
router.get('/admin/overview', requireRole('ADMIN'), ctrl.getAdminOverview);
router.get('/admin/users', requireRole('ADMIN'), ctrl.getAdminUsers);
router.patch('/admin/users/:id/status', requireRole('ADMIN'), ctrl.toggleUserActive);
router.patch('/admin/users/:id/role', requireRole('ADMIN'), ctrl.updateUserRole);

router.get('/admin/departments', requireRole('ADMIN'), ctrl.getDepartments);
router.get('/admin/departments/:id/details', requireRole('ADMIN'), ctrl.getDepartmentDetails);
router.post('/admin/departments', requireRole('ADMIN'), ctrl.createDepartment);
router.delete('/admin/departments/:id', requireRole('ADMIN'), ctrl.deleteDepartment);

router.get('/admin/semesters', requireRole('ADMIN'), ctrl.getSemesters);
router.get('/admin/semesters/:id/details', requireRole('ADMIN'), ctrl.getSemesterDetails);
router.post('/admin/semesters', requireRole('ADMIN'), ctrl.createSemester);
router.patch('/admin/semesters/:id/current', requireRole('ADMIN'), ctrl.setCurrentSemester);

router.get('/admin/catalogue', requireRole('ADMIN'), ctrl.getCatalogueOverview);
router.get('/admin/audit-logs', requireRole('ADMIN'), ctrl.getAuditLogs);

module.exports = router;
