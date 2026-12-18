import React, { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  ExternalLink,
  GraduationCap,
  History,
  LayoutDashboard,
  Plus,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../utils/api';
import EventManagement from '../community/EventManagement';
import HowItWorksButton from '../guidance/HowItWorksButton';
import MgmtModal from './MgmtModal';
import './management.css';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'classrooms', label: 'Classrooms', icon: GraduationCap },
  { id: 'assignments', label: 'Assignments', icon: BookOpen },
  { id: 'submissions', label: 'Submissions', icon: ClipboardCheck },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'events', label: 'Events', icon: Calendar },
];

const ASSIGNMENT_TYPES = [
  'Assignment',
  'Lab record',
  'Mini project',
  'Presentation',
  'Academic activity',
];

const STATUS_BADGES = {
  Assigned: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
  Submitted: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
  'Under Review': 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
  Approved: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  'Revision Required': 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  Late: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
};

export default function FacultyDashboard({ user, initialTab = 'overview' }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [overview, setOverview] = useState(null);
  const [classrooms, setClassrooms] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Contextual drill-down state
  const [selectedClassroom, setSelectedClassroom] = useState(null);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [studentDetail, setStudentDetail] = useState(null);
  const [submissionFilter, setSubmissionFilter] = useState('ALL');
  const [classroomFilterId, setClassroomFilterId] = useState('');

  // Classroom form
  const [clsName, setClsName] = useState('');
  const [clsSubject, setClsSubject] = useState('');
  const [clsDept, setClsDept] = useState('');
  const [clsSem, setClsSem] = useState('');

  // Assignment form
  const [asgClassroomId, setAsgClassroomId] = useState('');
  const [asgTitle, setAsgTitle] = useState('');
  const [asgType, setAsgType] = useState('Assignment');
  const [asgDiff, setAsgDiff] = useState('Medium');
  const [asgMaxMarks, setAsgMaxMarks] = useState(100);
  const [asgDeadline, setAsgDeadline] = useState('');
  const [asgInstructions, setAsgInstructions] = useState('');

  // Review modal state
  const [reviewing, setReviewing] = useState(null);
  const [revStatus, setRevStatus] = useState('Approved');
  const [revMarks, setRevMarks] = useState('');
  const [revFeedback, setRevFeedback] = useState('');
  const [savingReview, setSavingReview] = useState(false);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        apiRequest('/api/management/faculty/overview'),
        apiRequest('/api/management/faculty/classrooms'),
        apiRequest('/api/management/faculty/assignments'),
        apiRequest('/api/management/faculty/submissions'),
        apiRequest('/api/management/faculty/analytics'),
        apiRequest('/api/community/events'),
      ]);
      const val = (i) => (results[i].status === 'fulfilled' ? results[i].value : null);

      if (val(0)) setOverview(val(0).data || null);
      if (val(1)) {
        const clsList = val(1).data || [];
        setClassrooms(clsList);
        setAsgClassroomId((prev) => prev || clsList[0]?._id || '');
        setSelectedClassroom((prev) =>
          prev ? clsList.find((c) => c._id === prev._id) || prev : null
        );
      }
      if (val(2)) setAssignments(val(2).data || []);
      if (val(3)) setSubmissions(val(3).data || []);
      if (val(4)) setAnalytics(val(4).data || null);
      if (val(5)) setEvents(val(5).data || []);
    } catch (err) {
      showToast(err.message || 'Failed to load faculty portal', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openStudentProfile = async (studentId) => {
    try {
      const res = await apiRequest(`/api/management/faculty/students/${studentId}`);
      setStudentDetail(res.data || null);
    } catch (err) {
      showToast(err.message || 'Could not load student profile', 'error');
    }
  };

  const openReviewModal = (sub) => {
    setSelectedSubmission(null);
    setReviewing(sub);
    setRevStatus(sub.status === 'Revision Required' ? 'Revision Required' : 'Approved');
    setRevMarks(sub.marks ?? '');
    setRevFeedback(sub.feedback || '');
  };

  const handleCreateClassroom = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/management/faculty/classrooms', {
        method: 'POST',
        body: JSON.stringify({
          name: clsName,
          subject: clsSubject,
          department: clsDept,
          semester: clsSem,
        }),
      });
      setClsName('');
      setClsSubject('');
      setClsDept('');
      setClsSem('');
      showToast('Classroom created!', 'success');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Failed to create classroom', 'error');
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/management/faculty/assignments', {
        method: 'POST',
        body: JSON.stringify({
          classroomId: asgClassroomId,
          title: asgTitle,
          type: asgType,
          difficulty: asgDiff,
          maxMarks: Number(asgMaxMarks) || 100,
          deadline: asgDeadline || null,
          instructions: asgInstructions,
        }),
      });
      setAsgTitle('');
      setAsgInstructions('');
      showToast('Assignment published!', 'success');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Failed to create assignment', 'error');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewing) return;
    setSavingReview(true);
    try {
      await apiRequest(`/api/management/faculty/submissions/${reviewing._id}/review`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: revStatus,
          marks: revMarks === '' ? undefined : Number(revMarks),
          feedback: revFeedback,
        }),
      });
      showToast('Submission verified & saved!', 'success');
      setReviewing(null);
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Review failed', 'error');
    } finally {
      setSavingReview(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      const token = localStorage.getItem('campusquest_token') || localStorage.getItem('token');
      const res = await fetch('/api/management/faculty/analytics/csv', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const csv = await res.text();
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'class-results.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      showToast('CSV export failed', 'error');
    }
  };

  const filteredSubmissions = submissions.filter((s) => {
    if (classroomFilterId && String(s.classroomId?._id || s.classroomId) !== String(classroomFilterId)) {
      return false;
    }
    if (submissionFilter === 'PENDING') {
      return ['Submitted', 'Late', 'Under Review'].includes(s.status);
    }
    if (submissionFilter !== 'ALL') return s.status === submissionFilter;
    return true;
  });

  const filteredAssignments = assignments.filter(
    (a) => !classroomFilterId || String(a.classroomId?._id || a.classroomId) === String(classroomFilterId)
  );

  return (
    <div className="cq-mgmt-scope space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[var(--cq-text)]">Faculty Portal</h1>
          <p className="text-sm text-[var(--cq-muted)]">
            Welcome, {user?.fullName || user?.username || 'Faculty'} • Manage classrooms, coursework, and verification.
          </p>
        </div>
        <HowItWorksButton topicId="faculty" />
      </div>

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[90] px-4 py-2.5 rounded-xl shadow-lg text-sm font-medium ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white'
              : toast.type === 'success'
              ? 'bg-emerald-600 text-white'
              : 'cq-mgmt-card'
          }`}
        >
          {toast.message}
        </div>
      )}

      <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[var(--cq-border)]">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSelectedClassroom(null);
                if (t.id !== 'submissions') setSubmissionFilter('ALL');
                if (t.id !== 'assignments' && t.id !== 'submissions') setClassroomFilterId('');
                setActiveTab(t.id);
              }}
              className={`interactive-btn flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)] font-semibold'
                  : 'text-[var(--cq-muted)] hover:bg-[var(--cq-hover)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'Assigned Classes',
                val: overview?.assignedClasses ?? 0,
                icon: GraduationCap,
                color: 'text-indigo-500',
                onClick: () => setActiveTab('classrooms'),
              },
              {
                label: 'Enrolled Students',
                val: overview?.enrolledStudents ?? 0,
                icon: Users,
                color: 'text-emerald-500',
                onClick: () => setActiveTab('students'),
              },
              {
                label: 'Active Assignments',
                val: overview?.activeAssignments ?? 0,
                icon: BookOpen,
                color: 'text-sky-500',
                onClick: () => setActiveTab('assignments'),
              },
              {
                label: 'Pending Submissions',
                val: overview?.pendingSubmissions ?? 0,
                icon: ClipboardCheck,
                color: 'text-amber-500',
                onClick: () => {
                  setSubmissionFilter('PENDING');
                  setActiveTab('submissions');
                },
              },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <button
                  key={k.label}
                  type="button"
                  onClick={k.onClick}
                  className="cq-mgmt-card-interactive rounded-2xl p-4 text-left flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--cq-muted)]">{k.label}</span>
                    <Icon className={`w-4 h-4 ${k.color}`} />
                  </div>
                  <div className="text-2xl font-bold text-[var(--cq-text)]">
                    {loading && !overview ? '…' : k.val}
                  </div>
                  <div className="text-[11px] font-semibold text-[var(--cq-accentText)] inline-flex items-center gap-1">
                    View details <ArrowRight className="w-3 h-3" />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="cq-mgmt-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--cq-text)]">Recent Student Activity</h3>
            {(overview?.recentActivity || []).length === 0 ? (
              <p className="text-xs text-[var(--cq-muted)]">No student submissions yet.</p>
            ) : (
              <div className="space-y-2">
                {overview.recentActivity.map((s) => (
                  <button
                    key={s._id}
                    type="button"
                    onClick={() => {
                      const full = submissions.find((x) => x._id === s._id) || s;
                      setSelectedSubmission(full);
                    }}
                    className="w-full text-left p-3 rounded-xl bg-[var(--cq-secondary)] hover:bg-[var(--cq-hover)] border border-[var(--cq-border)] flex justify-between items-center text-xs cursor-pointer transition-colors"
                  >
                    <span className="text-[var(--cq-text)] font-medium">
                      {s.studentId?.username} → {s.assignmentId?.title}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${
                        STATUS_BADGES[s.status] || STATUS_BADGES.Submitted
                      }`}
                    >
                      {s.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CLASSROOMS */}
      {activeTab === 'classrooms' && (
        <div className="space-y-6">
          {selectedClassroom ? (
            <div className="cq-mgmt-card rounded-2xl p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--cq-border)]">
                <button
                  type="button"
                  onClick={() => setSelectedClassroom(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--cq-accentText)] hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Return to Classrooms
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(selectedClassroom.joinCode);
                    showToast(`Copied join code: ${selectedClassroom.joinCode}`, 'info');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)] text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Join Code: {selectedClassroom.joinCode}
                </button>
              </div>

              <div>
                <h2 className="text-xl font-bold text-[var(--cq-text)]">{selectedClassroom.name}</h2>
                <p className="text-xs text-[var(--cq-muted)]">
                  {selectedClassroom.subject} • {selectedClassroom.department || 'General'} •{' '}
                  {selectedClassroom.semester || 'Current'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)]">
                  <div className="text-[var(--cq-muted)]">Enrolled Students</div>
                  <div className="text-lg font-bold text-[var(--cq-text)]">
                    {selectedClassroom.students?.length || 0}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)]">
                  <div className="text-[var(--cq-muted)]">Published Assignments</div>
                  <div className="text-lg font-bold text-[var(--cq-text)]">
                    {
                      assignments.filter(
                        (a) =>
                          String(a.classroomId?._id || a.classroomId) ===
                          String(selectedClassroom._id)
                      ).length
                    }
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)]">
                  <div className="text-[var(--cq-muted)]">Pending Submissions</div>
                  <div className="text-lg font-bold text-[var(--cq-text)]">
                    {
                      submissions.filter(
                        (s) =>
                          String(s.classroomId?._id || s.classroomId) ===
                            String(selectedClassroom._id) &&
                          ['Submitted', 'Late', 'Under Review'].includes(s.status)
                      ).length
                    }
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAsgClassroomId(selectedClassroom._id);
                    setClassroomFilterId(selectedClassroom._id);
                    setActiveTab('assignments');
                  }}
                  className="interactive-btn px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Create / View Assignments
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setClassroomFilterId(selectedClassroom._id);
                    setSubmissionFilter('ALL');
                    setActiveTab('submissions');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs font-semibold text-[var(--cq-text)] cursor-pointer"
                >
                  Review Submissions
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('students')}
                  className="px-3.5 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs font-semibold text-[var(--cq-text)] cursor-pointer"
                >
                  View Students
                </button>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase text-[var(--cq-muted)]">
                  Enrolled Student Roster
                </h4>
                {(selectedClassroom.students || []).length === 0 ? (
                  <p className="text-xs text-[var(--cq-muted)]">No students enrolled yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selectedClassroom.students.map((st) => (
                      <button
                        key={st._id}
                        type="button"
                        onClick={() => openStudentProfile(st._id)}
                        className="px-3 py-1.5 rounded-xl bg-[var(--cq-secondary)] hover:bg-[var(--cq-hover)] border border-[var(--cq-border)] text-xs font-semibold text-[var(--cq-text)] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-indigo-500" />
                        {st.fullName || st.username}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              <form
                onSubmit={handleCreateClassroom}
                className="cq-mgmt-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Classroom name"
                  value={clsName}
                  onChange={(e) => setClsName(e.target.value)}
                  className="cq-mgmt-input px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Subject"
                  value={clsSubject}
                  onChange={(e) => setClsSubject(e.target.value)}
                  className="cq-mgmt-input px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Department"
                  value={clsDept}
                  onChange={(e) => setClsDept(e.target.value)}
                  className="cq-mgmt-input px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Semester"
                  value={clsSem}
                  onChange={(e) => setClsSem(e.target.value)}
                  className="cq-mgmt-input px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Create Class
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {classrooms.map((c) => (
                  <div
                    key={c._id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedClassroom(c)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedClassroom(c);
                      }
                    }}
                    className="cq-mgmt-card-interactive rounded-2xl p-5 space-y-3 text-left"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h3 className="text-base font-bold text-[var(--cq-text)]">{c.name}</h3>
                        <p className="text-xs text-[var(--cq-muted)]">
                          {c.subject} • {c.department || 'General'}{' '}
                          {c.semester ? `• ${c.semester}` : ''}
                        </p>
                      </div>
                      <div
                        className="flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(c.joinCode);
                            showToast(`Copied join code: ${c.joinCode}`, 'info');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)] text-xs font-mono flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" /> {c.joinCode}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await apiRequest(`/api/management/faculty/classrooms/${c._id}/archive`, {
                              method: 'PATCH',
                            });
                            await loadAll();
                          }}
                          className="p-1.5 rounded-lg text-[var(--cq-muted)] hover:text-[var(--cq-text)] cursor-pointer"
                          title="Toggle archive"
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[var(--cq-muted)]">
                      <span>
                        Enrolled Students:{' '}
                        <strong className="text-[var(--cq-text)]">{c.students?.length || 0}</strong>{' '}
                        {c.archived ? '(Archived)' : ''}
                      </span>
                      <span className="text-[var(--cq-accentText)] font-semibold">
                        Open Classroom →
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* ASSIGNMENTS */}
      {activeTab === 'assignments' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateAssignment}
            className="cq-mgmt-card rounded-2xl p-5 space-y-3"
          >
            <h3 className="text-sm font-semibold text-[var(--cq-text)]">
              Create Coursework Assignment
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <select
                required
                value={asgClassroomId}
                onChange={(e) => setAsgClassroomId(e.target.value)}
                className="cq-mgmt-input px-3 py-2 text-xs"
              >
                <option value="">Select Classroom...</option>
                {classrooms
                  .filter((c) => !c.archived)
                  .map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.subject})
                    </option>
                  ))}
              </select>
              <input
                type="text"
                required
                placeholder="Assignment title"
                value={asgTitle}
                onChange={(e) => setAsgTitle(e.target.value)}
                className="cq-mgmt-input px-3 py-2 text-xs"
              />
              <select
                value={asgType}
                onChange={(e) => setAsgType(e.target.value)}
                className="cq-mgmt-input px-3 py-2 text-xs"
              >
                {ASSIGNMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                value={asgDiff}
                onChange={(e) => setAsgDiff(e.target.value)}
                className="cq-mgmt-input px-3 py-2 text-xs"
              >
                {['Easy', 'Medium', 'Hard'].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={asgMaxMarks}
                onChange={(e) => setAsgMaxMarks(e.target.value)}
                placeholder="Max marks"
                className="cq-mgmt-input px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={asgDeadline}
                onChange={(e) => setAsgDeadline(e.target.value)}
                className="cq-mgmt-input px-3 py-2 text-xs"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Instructions..."
              value={asgInstructions}
              onChange={(e) => setAsgInstructions(e.target.value)}
              className="cq-mgmt-input w-full px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
            >
              Publish Assignment
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAssignments.map((a) => (
              <div
                key={a._id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedAssignment(a)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedAssignment(a);
                  }
                }}
                className="cq-mgmt-card-interactive rounded-2xl p-4 flex justify-between items-start gap-3 text-left"
              >
                <div>
                  <div className="text-xs text-[var(--cq-accentText)] font-semibold">
                    {a.type} • {a.subject}
                  </div>
                  <div className="text-sm font-bold text-[var(--cq-text)] mt-0.5">{a.title}</div>
                  <div className="text-xs text-[var(--cq-muted)] mt-1">
                    Submissions: {a.stats?.totalSubmissions || 0} • Approved: {a.stats?.approved || 0}{' '}
                    • Pending: {a.stats?.pending || 0} • Max {a.maxMarks}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async (e) => {
                    e.stopPropagation();
                    await apiRequest(`/api/management/faculty/assignments/${a._id}/archive`, {
                      method: 'PATCH',
                    });
                    await loadAll();
                  }}
                  className="p-1.5 rounded-lg text-[var(--cq-muted)] hover:text-[var(--cq-text)] cursor-pointer"
                  title="Archive assignment"
                >
                  <Archive className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBMISSIONS */}
      {activeTab === 'submissions' && (
        <div className="space-y-4">
          <div className="cq-mgmt-card rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'PENDING', label: 'Awaiting Review' },
                { id: 'Approved', label: 'Approved' },
                { id: 'Revision Required', label: 'Revision Required' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSubmissionFilter(f.id)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer ${
                    submissionFilter === f.id
                      ? 'bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)]'
                      : 'text-[var(--cq-muted)] hover:bg-[var(--cq-hover)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            {classroomFilterId && (
              <button
                type="button"
                onClick={() => setClassroomFilterId('')}
                className="text-xs font-semibold text-[var(--cq-accentText)] hover:underline cursor-pointer"
              >
                Clear classroom filter
              </button>
            )}
          </div>

          {filteredSubmissions.length === 0 ? (
            <div className="cq-mgmt-card rounded-2xl p-8 text-center text-xs text-[var(--cq-muted)]">
              No student submissions match this filter.
            </div>
          ) : (
            filteredSubmissions.map((s) => (
              <div
                key={s._id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedSubmission(s)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedSubmission(s);
                  }
                }}
                className="cq-mgmt-card-interactive rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-left"
              >
                <div className="space-y-1">
                  <div className="text-sm font-bold text-[var(--cq-text)]">
                    {s.studentId?.fullName || s.studentId?.username} — {s.assignmentId?.title}
                  </div>
                  <div className="text-xs text-[var(--cq-muted)] flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${
                        STATUS_BADGES[s.status] || STATUS_BADGES.Submitted
                      }`}
                    >
                      {s.status}
                    </span>
                    <span>
                      Marks: {s.marks ?? '—'}/{s.assignmentId?.maxMarks ?? 100}
                    </span>
                    {s.submittedAt && (
                      <span>Submitted {new Date(s.submittedAt).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openReviewModal(s);
                  }}
                  className="interactive-btn px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verify / Grade
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* STUDENTS */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          {classrooms.map((c) => (
            <div key={c._id} className="cq-mgmt-card rounded-2xl p-5 space-y-2.5">
              <h3 className="text-sm font-bold text-[var(--cq-text)]">
                {c.name} ({c.students?.length || 0} students)
              </h3>
              {(c.students || []).length === 0 ? (
                <p className="text-xs text-[var(--cq-muted)]">No students enrolled yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {c.students.map((st) => (
                    <div
                      key={st._id}
                      className="px-3 py-1.5 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs flex items-center gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => openStudentProfile(st._id)}
                        className="text-[var(--cq-text)] font-semibold hover:text-[var(--cq-accentText)] hover:underline cursor-pointer"
                      >
                        {st.fullName || st.username}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(
                            `/api/management/faculty/classrooms/${c._id}/students/${st._id}`,
                            { method: 'DELETE' }
                          );
                          await loadAll();
                        }}
                        className="text-rose-500 cursor-pointer"
                        aria-label="Remove student"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleExportCsv}
              className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" /> Export Class Results CSV
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[
              { label: 'Submission Rate', val: `${analytics?.submissionRate ?? 0}%` },
              { label: 'Average Marks', val: analytics?.avgMarks ?? 0 },
              { label: 'Approved', val: analytics?.approvedCount ?? 0 },
              { label: 'Pending Review', val: analytics?.pendingCount ?? 0 },
            ].map((k) => (
              <div key={k.label} className="cq-mgmt-card rounded-2xl p-4">
                <div className="text-xs text-[var(--cq-muted)]">{k.label}</div>
                <div className="text-xl font-bold text-[var(--cq-text)] mt-1">{k.val}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EVENTS */}
      {activeTab === 'events' && (
        <EventManagement events={events} onReload={loadAll} onToast={showToast} />
      )}

      {/* Assignment Details Modal */}
      <MgmtModal
        isOpen={Boolean(selectedAssignment)}
        onClose={() => setSelectedAssignment(null)}
        title={selectedAssignment?.title || 'Assignment Details'}
        subtitle={`${selectedAssignment?.type || ''} • ${selectedAssignment?.classroomId?.name || ''}`}
        icon={BookOpen}
      >
        {selectedAssignment && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Difficulty</div>
                <div className="font-bold text-[var(--cq-text)]">{selectedAssignment.difficulty}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Max Marks</div>
                <div className="font-bold text-[var(--cq-text)]">{selectedAssignment.maxMarks}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Approved</div>
                <div className="font-bold text-emerald-500">
                  {selectedAssignment.stats?.approved || 0}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Pending</div>
                <div className="font-bold text-amber-500">
                  {selectedAssignment.stats?.pending || 0}
                </div>
              </div>
            </div>
            <p className="p-3 rounded-xl bg-[var(--cq-secondary)] text-[var(--cq-text)]">
              {selectedAssignment.instructions || 'No instructions added.'}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedAssignment(null)}
                className="px-4 py-2 rounded-xl bg-[var(--cq-secondary)] font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = selectedAssignment._id;
                  setSelectedAssignment(null);
                  setSubmissionFilter('ALL');
                  setActiveTab('submissions');
                  const first = submissions.find((s) => String(s.assignmentId?._id) === String(id));
                  if (first) setSelectedSubmission(first);
                }}
                className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold cursor-pointer"
              >
                View Submissions
              </button>
            </div>
          </div>
        )}
      </MgmtModal>

      {/* Submission Details Modal */}
      <MgmtModal
        isOpen={Boolean(selectedSubmission)}
        onClose={() => setSelectedSubmission(null)}
        title={selectedSubmission?.assignmentId?.title || 'Submission Details'}
        subtitle={`Student: ${selectedSubmission?.studentId?.fullName || selectedSubmission?.studentId?.username || ''}`}
        icon={ClipboardCheck}
      >
        {selectedSubmission && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Status</div>
                <div className="font-bold text-[var(--cq-text)]">{selectedSubmission.status}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Marks</div>
                <div className="font-bold text-[var(--cq-text)]">
                  {selectedSubmission.marks ?? '—'} / {selectedSubmission.assignmentId?.maxMarks ?? 100}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Submitted</div>
                <div className="font-bold text-[var(--cq-text)]">
                  {selectedSubmission.submittedAt
                    ? new Date(selectedSubmission.submittedAt).toLocaleDateString()
                    : '—'}
                </div>
              </div>
            </div>

            <div>
              <div className="font-bold text-[var(--cq-text)] mb-1">Written Response</div>
              <p className="p-3 rounded-xl bg-[var(--cq-secondary)] text-[var(--cq-text)] whitespace-pre-wrap">
                {selectedSubmission.writtenResponse || 'No written response provided.'}
              </p>
            </div>

            {(selectedSubmission.githubUrl || selectedSubmission.projectUrl) && (
              <div className="flex flex-wrap gap-3">
                {selectedSubmission.githubUrl && (
                  <a
                    href={selectedSubmission.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--cq-accentText)] font-semibold hover:underline"
                  >
                    GitHub Repository <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {selectedSubmission.projectUrl && (
                  <a
                    href={selectedSubmission.projectUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--cq-accentText)] font-semibold hover:underline"
                  >
                    Project / Document Link <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            {selectedSubmission.history?.length > 0 && (
              <div>
                <div className="font-bold text-[var(--cq-text)] mb-1 flex items-center gap-1">
                  <History className="w-3.5 h-3.5" /> History
                </div>
                <div className="space-y-1 max-h-28 overflow-y-auto">
                  {selectedSubmission.history.map((h, i) => (
                    <div key={i} className="p-2 rounded-lg bg-[var(--cq-secondary)] flex justify-between">
                      <span>{h.action} ({h.status})</span>
                      <span className="text-[var(--cq-muted)]">
                        {h.createdAt ? new Date(h.createdAt).toLocaleString() : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--cq-border)]">
              <button
                type="button"
                onClick={() => setSelectedSubmission(null)}
                className="px-4 py-2 rounded-xl bg-[var(--cq-secondary)] font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => openReviewModal(selectedSubmission)}
                className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold cursor-pointer"
              >
                Verify / Grade
              </button>
            </div>
          </div>
        )}
      </MgmtModal>

      {/* Solid Opaque Verify / Grade Modal */}
      <MgmtModal
        isOpen={Boolean(reviewing)}
        onClose={() => setReviewing(null)}
        title={`Verify Submission: ${reviewing?.studentId?.fullName || reviewing?.studentId?.username || ''}`}
        subtitle={reviewing?.assignmentId?.title || ''}
        icon={CheckCircle2}
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <label className="block text-xs">
            <span className="font-semibold text-[var(--cq-text)]">Review Decision</span>
            <select
              value={revStatus}
              onChange={(e) => setRevStatus(e.target.value)}
              className="cq-mgmt-input mt-1.5 w-full px-3 py-2.5 text-xs"
            >
              <option value="Under Review">Under Review</option>
              <option value="Approved">Approved</option>
              <option value="Revision Required">Revision Required</option>
            </select>
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--cq-text)]">
              Marks (0 – {reviewing?.assignmentId?.maxMarks || 100})
            </span>
            <input
              type="number"
              min={0}
              max={reviewing?.assignmentId?.maxMarks || 1000}
              placeholder="Enter marks"
              value={revMarks}
              onChange={(e) => setRevMarks(e.target.value)}
              className="cq-mgmt-input mt-1.5 w-full px-3 py-2.5 text-xs"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--cq-text)]">Faculty Feedback</span>
            <textarea
              rows={3}
              placeholder="Provide constructive feedback for the student..."
              value={revFeedback}
              onChange={(e) => setRevFeedback(e.target.value)}
              className="cq-mgmt-input mt-1.5 w-full px-3 py-2.5 text-xs"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--cq-border)]">
            <button
              type="button"
              onClick={() => setReviewing(null)}
              className="px-4 py-2 rounded-xl bg-[var(--cq-secondary)] text-xs font-semibold text-[var(--cq-text)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingReview}
              className="interactive-btn px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
            >
              {savingReview ? 'Saving...' : 'Save Verification'}
            </button>
          </div>
        </form>
      </MgmtModal>

      {/* Authorised Student Profile Modal */}
      <MgmtModal
        isOpen={Boolean(studentDetail)}
        onClose={() => setStudentDetail(null)}
        title={studentDetail?.student?.fullName || studentDetail?.student?.username || 'Student Profile'}
        subtitle={`@${studentDetail?.student?.username || ''} • Level ${studentDetail?.student?.level || 1}`}
        icon={UserCheck}
      >
        {studentDetail && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Classrooms</div>
                <div className="font-bold text-[var(--cq-text)]">
                  {studentDetail.classrooms?.length || 0}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Assigned</div>
                <div className="font-bold text-[var(--cq-text)]">{studentDetail.assignedCount}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Approved</div>
                <div className="font-bold text-emerald-500">{studentDetail.completedCount}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Avg Marks</div>
                <div className="font-bold text-[var(--cq-text)]">
                  {studentDetail.avgMarks ?? '—'}
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="font-bold text-[var(--cq-text)]">Recent Coursework Submissions</div>
              {(studentDetail.submissions || []).length === 0 ? (
                <p className="text-[var(--cq-muted)]">No submissions in your classrooms yet.</p>
              ) : (
                studentDetail.submissions.map((s) => (
                  <div
                    key={s._id}
                    className="p-2.5 rounded-xl bg-[var(--cq-secondary)] flex justify-between"
                  >
                    <span className="font-medium text-[var(--cq-text)]">
                      {s.assignmentId?.title || 'Assignment'}
                    </span>
                    <span className="text-[var(--cq-muted)]">
                      {s.status} {s.marks !== null && s.marks !== undefined ? `• ${s.marks}` : ''}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </MgmtModal>
    </div>
  );
}
