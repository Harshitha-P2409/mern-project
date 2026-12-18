import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck,
  History,
  Send,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../utils/api';
import HowItWorksButton from '../guidance/HowItWorksButton';
import MgmtModal from './MgmtModal';
import './management.css';

const STATUS_BADGES = {
  Assigned: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
  Submitted: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
  'Under Review': 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
  Approved: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  'Revision Required': 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  Late: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
};

export default function StudentAssignments({ onRefresh }) {
  const [classrooms, setClassrooms] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [joinCode, setJoinCode] = useState('');
  const [detailAssignment, setDetailAssignment] = useState(null);
  const [submitAssignment, setSubmitAssignment] = useState(null);
  const [writtenResponse, setWrittenResponse] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [projectUrl, setProjectUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadData = useCallback(async () => {
    try {
      const [cRes, aRes] = await Promise.all([
        apiRequest('/api/management/student/classrooms'),
        apiRequest('/api/management/student/assignments'),
      ]);
      setClassrooms(cRes.data || []);
      setAssignments(aRes.data || []);
    } catch (err) {
      showToast(err.message || 'Failed to load coursework', 'error');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleJoinClassroom = async (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    try {
      await apiRequest('/api/management/student/classrooms/join', {
        method: 'POST',
        body: JSON.stringify({ joinCode: joinCode.trim() }),
      });
      setJoinCode('');
      showToast('Joined classroom!', 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Could not join classroom', 'error');
    }
  };

  const openSubmitModal = (a) => {
    setDetailAssignment(null);
    setSubmitAssignment(a);
    setWrittenResponse(a.submission?.writtenResponse || '');
    setGithubUrl(a.submission?.githubUrl || '');
    setProjectUrl(a.submission?.projectUrl || '');
  };

  const handleSubmitWork = async (e) => {
    e.preventDefault();
    if (!submitAssignment) return;
    setSubmitting(true);
    try {
      await apiRequest(`/api/management/student/assignments/${submitAssignment._id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ writtenResponse, githubUrl, projectUrl }),
      });
      showToast('Submission saved!', 'success');
      setSubmitAssignment(null);
      await loadData();
      onRefresh?.();
    } catch (err) {
      showToast(err.message || 'Submission failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cq-mgmt-scope space-y-6">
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

      {/* Join Classroom Bar */}
      <form
        onSubmit={handleJoinClassroom}
        className="cq-mgmt-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5 text-xs text-[var(--cq-muted)]">
          <Users className="w-4 h-4 text-indigo-500" />
          <span>
            Enrolled in <strong className="text-[var(--cq-text)]">{classrooms.length}</strong> classroom(s)
          </span>
          <HowItWorksButton topicId="coursework" />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Classroom code..."
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            className="cq-mgmt-input px-3 py-1.5 text-xs font-mono uppercase"
          />
          <button
            type="submit"
            className="interactive-btn px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
          >
            Join Class
          </button>
        </div>
      </form>

      {/* Coursework List */}
      {assignments.length === 0 ? (
        <div className="cq-mgmt-card rounded-2xl p-8 text-center text-sm text-[var(--cq-muted)]">
          No assigned coursework yet. Enter your faculty classroom code above to join a class.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assignments.map((a) => {
            const sub = a.submission || { status: 'Assigned' };
            const isApproved = sub.status === 'Approved';
            const actionLabel = isApproved
              ? 'View Feedback'
              : sub.status === 'Revision Required'
              ? 'Resubmit Work'
              : sub.status === 'Submitted' || sub.status === 'Under Review' || sub.status === 'Late'
              ? 'View / Resubmit'
              : 'Submit Work';

            return (
              <div
                key={a._id}
                role="button"
                tabIndex={0}
                onClick={() => setDetailAssignment(a)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setDetailAssignment(a);
                  }
                }}
                className="cq-mgmt-card-interactive rounded-2xl p-5 flex flex-col justify-between gap-4 text-left"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[var(--cq-accentText)] flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" /> {a.type} • {a.subject}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        STATUS_BADGES[sub.status] || STATUS_BADGES.Assigned
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[var(--cq-text)]">{a.title}</h3>
                  {a.instructions && (
                    <p className="text-xs text-[var(--cq-muted)] line-clamp-2">{a.instructions}</p>
                  )}
                  <div className="flex flex-wrap gap-3 text-xs text-[var(--cq-muted)]">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {a.deadline ? `Due ${new Date(a.deadline).toLocaleDateString()}` : 'No deadline'}
                    </span>
                    <span>Max Marks: {a.maxMarks}</span>
                    <span>{a.classroomId?.name || 'Classroom'}</span>
                  </div>

                  {sub.marks !== null && sub.marks !== undefined && (
                    <div className="p-2.5 rounded-xl bg-emerald-500/12 border border-emerald-500/25 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                      Score: {sub.marks} / {a.maxMarks}
                    </div>
                  )}
                </div>

                <div
                  className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--cq-border)]"
                  onClick={(e) => e.stopPropagation()}
                >
                  {!isApproved ? (
                    <button
                      type="button"
                      onClick={() => openSubmitModal(a)}
                      className="interactive-btn px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {actionLabel}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDetailAssignment(a)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" /> View Feedback
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDetailAssignment(a)}
                    className="text-xs font-semibold text-[var(--cq-accentText)] hover:underline cursor-pointer"
                  >
                    View Details →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Assignment Details Modal */}
      <MgmtModal
        isOpen={Boolean(detailAssignment)}
        onClose={() => setDetailAssignment(null)}
        title={detailAssignment?.title || 'Assignment Details'}
        subtitle={`${detailAssignment?.type || 'Assignment'} • ${detailAssignment?.classroomId?.name || ''}`}
        icon={BookOpen}
      >
        {detailAssignment && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)]">
                <div className="text-[var(--cq-muted)]">Status</div>
                <div className="font-bold text-[var(--cq-text)] mt-0.5">
                  {detailAssignment.submission?.status || 'Assigned'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)]">
                <div className="text-[var(--cq-muted)]">Max Marks</div>
                <div className="font-bold text-[var(--cq-text)] mt-0.5">
                  {detailAssignment.maxMarks}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)]">
                <div className="text-[var(--cq-muted)]">Deadline</div>
                <div className="font-bold text-[var(--cq-text)] mt-0.5">
                  {detailAssignment.deadline
                    ? new Date(detailAssignment.deadline).toLocaleDateString()
                    : 'None'}
                </div>
              </div>
            </div>

            <div>
              <div className="font-bold text-[var(--cq-text)] mb-1">Instructions</div>
              <p className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)] whitespace-pre-wrap">
                {detailAssignment.instructions || 'No additional instructions provided.'}
              </p>
            </div>

            {detailAssignment.referenceLinks?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {detailAssignment.referenceLinks.map((lnk, i) => (
                  <a
                    key={i}
                    href={lnk}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--cq-accentText)] hover:underline font-semibold"
                  >
                    Reference Link {i + 1} <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            )}

            {detailAssignment.submission?.writtenResponse && (
              <div>
                <div className="font-bold text-[var(--cq-text)] mb-1">Your Submitted Response</div>
                <p className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)]">
                  {detailAssignment.submission.writtenResponse}
                </p>
              </div>
            )}

            {(detailAssignment.submission?.marks !== null &&
              detailAssignment.submission?.marks !== undefined) ||
            detailAssignment.submission?.feedback ? (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
                {detailAssignment.submission?.marks !== null &&
                  detailAssignment.submission?.marks !== undefined && (
                    <div className="font-bold text-emerald-600 dark:text-emerald-400">
                      Marks: {detailAssignment.submission.marks} / {detailAssignment.maxMarks}
                    </div>
                  )}
                {detailAssignment.submission?.feedback && (
                  <div className="text-[var(--cq-text)]">
                    <strong>Faculty Feedback:</strong> {detailAssignment.submission.feedback}
                  </div>
                )}
              </div>
            ) : null}

            {detailAssignment.submission?.history?.length > 0 && (
              <div>
                <div className="font-bold text-[var(--cq-text)] mb-1 flex items-center gap-1">
                  <History className="w-3.5 h-3.5" /> Submission History
                </div>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {detailAssignment.submission.history.map((h, i) => (
                    <div
                      key={i}
                      className="p-2 rounded-lg bg-[var(--cq-secondary)] flex justify-between"
                    >
                      <span className="font-medium text-[var(--cq-text)]">
                        {h.action} ({h.status})
                      </span>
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
                onClick={() => setDetailAssignment(null)}
                className="px-4 py-2 rounded-xl bg-[var(--cq-secondary)] text-[var(--cq-text)] font-semibold cursor-pointer"
              >
                Close
              </button>
              {detailAssignment.submission?.status !== 'Approved' && (
                <button
                  type="button"
                  onClick={() => openSubmitModal(detailAssignment)}
                  className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold cursor-pointer"
                >
                  {detailAssignment.submission?.status === 'Assigned' ? 'Submit Work' : 'Resubmit Work'}
                </button>
              )}
            </div>
          </div>
        )}
      </MgmtModal>

      {/* Solid Opaque Submit / Resubmit Work Modal */}
      <MgmtModal
        isOpen={Boolean(submitAssignment)}
        onClose={() => setSubmitAssignment(null)}
        title={`Submit: ${submitAssignment?.title || ''}`}
        subtitle={`Max Marks: ${submitAssignment?.maxMarks || 100}`}
        icon={FileCheck}
      >
        <form onSubmit={handleSubmitWork} className="space-y-4">
          <label className="block text-xs">
            <span className="font-semibold text-[var(--cq-text)]">Written Response</span>
            <textarea
              rows={4}
              value={writtenResponse}
              onChange={(e) => setWrittenResponse(e.target.value)}
              placeholder="Summarize your solution, approach, or notes..."
              className="cq-mgmt-input mt-1.5 w-full px-3 py-2.5 text-xs"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--cq-text)]">
              GitHub Repository URL (optional)
            </span>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username/repo"
              className="cq-mgmt-input mt-1.5 w-full px-3 py-2.5 text-xs"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--cq-text)]">
              Document / Live Project URL (optional)
            </span>
            <input
              type="url"
              value={projectUrl}
              onChange={(e) => setProjectUrl(e.target.value)}
              placeholder="https://..."
              className="cq-mgmt-input mt-1.5 w-full px-3 py-2.5 text-xs"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--cq-border)]">
            <button
              type="button"
              onClick={() => setSubmitAssignment(null)}
              className="px-4 py-2 rounded-xl bg-[var(--cq-secondary)] text-xs font-semibold text-[var(--cq-text)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Coursework'}
            </button>
          </div>
        </form>
      </MgmtModal>
    </div>
  );
}
