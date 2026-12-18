import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  Calendar,
  GraduationCap,
  LayoutDashboard,
  Plus,
  Search,
  Shield,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../utils/api';
import HowItWorksButton from '../guidance/HowItWorksButton';
import MgmtModal from './MgmtModal';
import './management.css';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'academics', label: 'Academics', icon: GraduationCap },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'analytics', label: 'Platform Analytics', icon: BarChart3 },
  { id: 'audit', label: 'Activity History', icon: Activity },
];

const EVENT_CATEGORIES = [
  'Hackathons',
  'Technical workshops',
  'Seminars',
  'Coding competitions',
  'Cultural activities',
  'Sports',
  'Club activities',
  'Guest lectures',
];

export default function AdminDashboard({ user, initialTab = 'overview' }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [overview, setOverview] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [users, setUsers] = useState([]);
  const [userQuery, setUserQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [catalogue, setCatalogue] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [events, setEvents] = useState([]);
  const [toast, setToast] = useState(null);

  // Detail modals
  const [selectedUser, setSelectedUser] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [deptDetail, setDeptDetail] = useState(null);
  const [semDetail, setSemDetail] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedAudit, setSelectedAudit] = useState(null);

  // Forms
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');
  const [deptHead, setDeptHead] = useState('');
  const [semName, setSemName] = useState('');
  const [semCode, setSemCode] = useState('');

  // Event create/edit modal
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [evTitle, setEvTitle] = useState('');
  const [evCat, setEvCat] = useState('Technical workshops');
  const [evLoc, setEvLoc] = useState('Main Auditorium');
  const [evDate, setEvDate] = useState('');
  const [evCap, setEvCap] = useState(100);
  const [evDesc, setEvDesc] = useState('');

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const loadAll = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const results = await Promise.allSettled([
        apiRequest('/api/management/admin/overview'),
        apiRequest(
          `/api/management/admin/users?q=${encodeURIComponent(userQuery)}&role=${encodeURIComponent(
            roleFilter
          )}`
        ),
        apiRequest('/api/management/admin/departments'),
        apiRequest('/api/management/admin/semesters'),
        apiRequest('/api/management/admin/catalogue'),
        apiRequest('/api/management/admin/audit-logs'),
        apiRequest('/api/community/events'),
      ]);

      const val = (i) => (results[i].status === 'fulfilled' ? results[i].value : null);
      if (val(0)) setOverview(val(0).data || null);
      if (val(1)) setUsers(val(1).data || []);
      if (val(2)) setDepartments(val(2).data || []);
      if (val(3)) setSemesters(val(3).data || []);
      if (val(4)) setCatalogue(val(4).data || null);
      if (val(5)) setAuditLogs(val(5).data || []);
      if (val(6)) setEvents(val(6).data || []);
    } catch (err) {
      showToast(err.message || 'Failed to load admin portal', 'error');
    } finally {
      setLoadingOverview(false);
    }
  }, [userQuery, roleFilter, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const executeConfirmedAction = async () => {
    if (!confirmAction) return;
    try {
      if (confirmAction.type === 'status') {
        await apiRequest(`/api/management/admin/users/${confirmAction.user._id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ isActive: !confirmAction.user.isActive }),
        });
        showToast('Account status updated', 'success');
      } else if (confirmAction.type === 'role') {
        await apiRequest(`/api/management/admin/users/${confirmAction.user._id}/role`, {
          method: 'PATCH',
          body: JSON.stringify({ role: confirmAction.nextRole }),
        });
        showToast(`Role updated to ${confirmAction.nextRole}`, 'success');
      }
      setConfirmAction(null);
      setSelectedUser(null);
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Action failed', 'error');
    }
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/management/admin/departments', {
        method: 'POST',
        body: JSON.stringify({ name: deptName, code: deptCode, headName: deptHead }),
      });
      setDeptName('');
      setDeptCode('');
      setDeptHead('');
      showToast('Department added', 'success');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Failed to add department', 'error');
    }
  };

  const handleOpenDeptDetails = async (deptId) => {
    try {
      const res = await apiRequest(`/api/management/admin/departments/${deptId}/details`);
      setDeptDetail(res.data || null);
    } catch (err) {
      showToast(err.message || 'Could not load department details', 'error');
    }
  };

  const handleCreateSem = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/management/admin/semesters', {
        method: 'POST',
        body: JSON.stringify({ name: semName, code: semCode, isCurrent: semesters.length === 0 }),
      });
      setSemName('');
      setSemCode('');
      showToast('Semester created', 'success');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Failed to create semester', 'error');
    }
  };

  const handleOpenSemDetails = async (semId) => {
    try {
      const res = await apiRequest(`/api/management/admin/semesters/${semId}/details`);
      setSemDetail(res.data || null);
    } catch (err) {
      showToast(err.message || 'Could not load semester details', 'error');
    }
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: evTitle,
        category: evCat,
        location: evLoc,
        eventDate: evDate,
        capacity: Number(evCap) || 100,
        description: evDesc,
      };
      if (editingEventId) {
        await apiRequest(`/api/community/events/${editingEventId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        showToast('Event updated', 'success');
      } else {
        await apiRequest('/api/community/events', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Campus event published', 'success');
      }
      setEventModalOpen(false);
      setEditingEventId(null);
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Failed to save event', 'error');
    }
  };

  const overviewCards = [
    {
      label: 'Total Registered Users',
      val: overview?.totalUsers ?? 0,
      icon: Users,
      color: 'text-indigo-500',
      onClick: () => {
        setRoleFilter('');
        setActiveTab('users');
      },
    },
    {
      label: 'Students',
      val: overview?.studentCount ?? 0,
      icon: GraduationCap,
      color: 'text-emerald-500',
      onClick: () => {
        setRoleFilter('STUDENT');
        setActiveTab('users');
      },
    },
    {
      label: 'Faculty Members',
      val: overview?.facultyCount ?? 0,
      icon: UserCheck,
      color: 'text-sky-500',
      onClick: () => {
        setRoleFilter('FACULTY');
        setActiveTab('users');
      },
    },
    {
      label: 'Departments',
      val: overview?.departmentsCount ?? 0,
      icon: Building2,
      color: 'text-amber-500',
      onClick: () => setActiveTab('departments'),
    },
    {
      label: 'Campus Events',
      val: overview?.eventsCount ?? 0,
      icon: Calendar,
      color: 'text-rose-500',
      onClick: () => setActiveTab('events'),
    },
    {
      label: 'Administrators',
      val: overview?.adminCount ?? 0,
      icon: Shield,
      color: 'text-violet-500',
      onClick: () => {
        setRoleFilter('ADMIN');
        setActiveTab('users');
      },
    },
    {
      label: 'Active Classrooms',
      val: overview?.activeClassrooms ?? 0,
      icon: BarChart3,
      color: 'text-teal-500',
      onClick: () => setActiveTab('analytics'),
    },
    {
      label: 'Quests Completed',
      val: overview?.tasksCompleted ?? 0,
      icon: Award,
      color: 'text-orange-500',
      onClick: () => setActiveTab('analytics'),
    },
  ];

  const approvalRate =
    catalogue?.totalSubmissions > 0
      ? Math.round((catalogue.approvedSubmissions / catalogue.totalSubmissions) * 100)
      : 0;

  return (
    <div className="cq-mgmt-scope space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[var(--cq-text)]">Administrator Portal</h1>
          <p className="text-sm text-[var(--cq-muted)]">
            Signed in as {user?.username || 'Admin'} • Manage users, departments, semesters, and campus operations.
          </p>
        </div>
        <HowItWorksButton topicId="admin" />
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
              onClick={() => setActiveTab(t.id)}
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {overviewCards.map((k) => {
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
                  {loadingOverview && !overview ? '…' : k.val}
                </div>
                <div className="text-[11px] font-semibold text-[var(--cq-accentText)] inline-flex items-center gap-1">
                  Manage <ArrowRight className="w-3 h-3" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* USERS */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="cq-mgmt-card rounded-2xl p-4 flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[var(--cq-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search users..."
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                className="cq-mgmt-input w-full pl-9 pr-3 py-2 text-xs"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="cq-mgmt-input px-3 py-2 text-xs"
            >
              <option value="">All Roles</option>
              <option value="STUDENT">STUDENT</option>
              <option value="FACULTY">FACULTY</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>

          <div className="cq-mgmt-card rounded-2xl p-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--cq-border)] text-[var(--cq-muted)]">
                  <th className="py-2 pr-4">Username</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = String(u._id) === String(user?._id);
                  return (
                    <tr
                      key={u._id}
                      onClick={() => setSelectedUser(u)}
                      className="border-b border-[var(--cq-border)]/50 hover:bg-[var(--cq-hover)] cursor-pointer"
                    >
                      <td className="py-2.5 pr-4 font-semibold text-[var(--cq-text)]">
                        {u.fullName ? `${u.fullName} (@${u.username})` : u.username}
                      </td>
                      <td className="py-2.5 pr-4" onClick={(e) => e.stopPropagation()}>
                        {u.role === 'ADMIN' || isSelf ? (
                          <span className="text-[var(--cq-accentText)] font-semibold">{u.role}</span>
                        ) : (
                          <select
                            value={u.role}
                            onChange={(e) =>
                              setConfirmAction({
                                type: 'role',
                                user: u,
                                nextRole: e.target.value,
                                message: `Change ${u.username}'s role from ${u.role} to ${e.target.value}?`,
                              })
                            }
                            className="cq-mgmt-input px-2 py-1"
                          >
                            <option value="STUDENT">STUDENT</option>
                            <option value="FACULTY">FACULTY</option>
                          </select>
                        )}
                      </td>
                      <td className="py-2.5 pr-4">
                        <span className={u.isActive ? 'text-emerald-500 font-semibold' : 'text-rose-500 font-semibold'}>
                          {u.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td className="py-2.5" onClick={(e) => e.stopPropagation()}>
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                type: 'status',
                                user: u,
                                message: `${u.isActive ? 'Deactivate' : 'Activate'} account "${u.username}"?`,
                              })
                            }
                            className="px-2.5 py-1 rounded-lg bg-[var(--cq-secondary)] hover:bg-[var(--cq-hover)] border border-[var(--cq-border)] text-[var(--cq-text)] font-semibold cursor-pointer"
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DEPARTMENTS */}
      {activeTab === 'departments' && (
        <div className="space-y-5">
          <form
            onSubmit={handleCreateDept}
            className="cq-mgmt-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <input
              type="text"
              required
              placeholder="Department name"
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              className="cq-mgmt-input px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Code (e.g. CSE)"
              value={deptCode}
              onChange={(e) => setDeptCode(e.target.value)}
              className="cq-mgmt-input px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Head of department"
              value={deptHead}
              onChange={(e) => setDeptHead(e.target.value)}
              className="cq-mgmt-input px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Department
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {departments.map((d) => (
              <div
                key={d._id}
                role="button"
                tabIndex={0}
                onClick={() => handleOpenDeptDetails(d._id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenDeptDetails(d._id);
                  }
                }}
                className="cq-mgmt-card-interactive rounded-2xl p-4 flex justify-between items-center text-left"
              >
                <div>
                  <div className="text-sm font-bold text-[var(--cq-text)]">
                    {d.name} ({d.code})
                  </div>
                  <div className="text-xs text-[var(--cq-muted)]">
                    Head: {d.headName || '—'} • Click to inspect
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async (e) => {
                    e.stopPropagation();
                    await apiRequest(`/api/management/admin/departments/${d._id}`, {
                      method: 'DELETE',
                    });
                    await loadAll();
                  }}
                  className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  aria-label="Delete department"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ACADEMICS */}
      {activeTab === 'academics' && (
        <div className="space-y-5">
          <form
            onSubmit={handleCreateSem}
            className="cq-mgmt-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            <input
              type="text"
              required
              placeholder="Semester name (e.g. Fall 2026)"
              value={semName}
              onChange={(e) => setSemName(e.target.value)}
              className="cq-mgmt-input px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Code (e.g. 2026-FALL)"
              value={semCode}
              onChange={(e) => setSemCode(e.target.value)}
              className="cq-mgmt-input px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
            >
              Add Semester
            </button>
          </form>

          <div className="space-y-2">
            {semesters.map((s) => (
              <div
                key={s._id}
                role="button"
                tabIndex={0}
                onClick={() => handleOpenSemDetails(s._id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenSemDetails(s._id);
                  }
                }}
                className="cq-mgmt-card-interactive rounded-2xl p-4 flex justify-between items-center text-xs text-left"
              >
                <div>
                  <span className="font-bold text-[var(--cq-text)]">{s.name}</span> ({s.code})
                </div>
                {s.isCurrent ? (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500 font-semibold">
                    Current Semester
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={async (e) => {
                      e.stopPropagation();
                      await apiRequest(`/api/management/admin/semesters/${s._id}/current`, {
                        method: 'PATCH',
                      });
                      await loadAll();
                    }}
                    className="text-[var(--cq-accentText)] font-semibold hover:underline cursor-pointer"
                  >
                    Set as Current
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EVENTS */}
      {activeTab === 'events' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setEditingEventId(null);
                setEvTitle('');
                setEvCat('Technical workshops');
                setEvLoc('Main Auditorium');
                setEvDate('');
                setEvCap(100);
                setEvDesc('');
                setEventModalOpen(true);
              }}
              className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Create Campus Event
            </button>
          </div>
          {events.length === 0 ? (
            <div className="cq-mgmt-card rounded-2xl p-8 text-center text-xs text-[var(--cq-muted)]">
              No campus events yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {events.map((ev) => (
                <div
                  key={ev._id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedEvent(ev)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedEvent(ev);
                    }
                  }}
                  className="cq-mgmt-card-interactive rounded-2xl p-4 flex justify-between items-start gap-3 text-left"
                >
                  <div>
                    <div className="text-[11px] font-semibold text-[var(--cq-accentText)]">
                      {ev.category} • {ev.status}
                    </div>
                    <div className="text-sm font-bold text-[var(--cq-text)] mt-0.5">{ev.title}</div>
                    <div className="text-xs text-[var(--cq-muted)] mt-1">
                      {ev.eventDate} • {ev.location} • {ev.registeredCount ?? 0}/{ev.capacity} registered
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PLATFORM ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-5">
          <div className="cq-mgmt-card rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-[var(--cq-text)] flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" /> Achievement &amp; Coursework Breakdown
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)]">
                <div className="text-[var(--cq-muted)]">Users with Achievements</div>
                <div className="text-lg font-bold text-[var(--cq-text)] mt-0.5">
                  {catalogue?.usersWithAchievements ?? 0}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)]">
                <div className="text-[var(--cq-muted)]">Total Submissions</div>
                <div className="text-lg font-bold text-[var(--cq-text)] mt-0.5">
                  {catalogue?.totalSubmissions ?? 0}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)]">
                <div className="text-[var(--cq-muted)]">Approved Submissions</div>
                <div className="text-lg font-bold text-emerald-500 mt-0.5">
                  {catalogue?.approvedSubmissions ?? 0} ({approvalRate}%)
                </div>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-[var(--cq-muted)]">
                <span>Coursework Approval Rate</span>
                <span className="font-semibold text-[var(--cq-text)]">{approvalRate}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-[var(--cq-secondary)] overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{ width: `${approvalRate}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AUDIT HISTORY */}
      {activeTab === 'audit' && (
        <div className="cq-mgmt-card rounded-2xl p-5 space-y-2">
          <h3 className="text-sm font-bold text-[var(--cq-text)] mb-3">
            Administrative Audit History
          </h3>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-[var(--cq-muted)]">No audit events recorded yet.</p>
          ) : (
            auditLogs.map((l) => (
              <button
                key={l._id}
                type="button"
                onClick={() => setSelectedAudit(l)}
                className="w-full text-left p-3 rounded-xl bg-[var(--cq-secondary)] hover:bg-[var(--cq-hover)] border border-[var(--cq-border)] text-xs flex justify-between gap-2 cursor-pointer"
              >
                <span className="text-[var(--cq-text)]">
                  <strong>{l.actorId?.username || 'Admin'}</strong> • {l.action}: {l.details}
                </span>
                <span className="text-[var(--cq-muted)] shrink-0">
                  {new Date(l.createdAt).toLocaleString()}
                </span>
              </button>
            ))
          )}
        </div>
      )}

      {/* User Details Modal */}
      <MgmtModal
        isOpen={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title={selectedUser?.fullName || selectedUser?.username || 'User Details'}
        subtitle={`@${selectedUser?.username || ''} • ${selectedUser?.role || ''}`}
        icon={Users}
      >
        {selectedUser && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Department</div>
                <div className="font-bold text-[var(--cq-text)]">
                  {selectedUser.department || 'Not set'}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Level / XP</div>
                <div className="font-bold text-[var(--cq-text)]">
                  Lv {selectedUser.level || 1} ({selectedUser.totalXP || 0} XP)
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 rounded-xl bg-[var(--cq-secondary)] font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </MgmtModal>

      {/* Sensitive Confirmation Modal */}
      <MgmtModal
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title="Confirm Administrative Action"
        icon={Shield}
        maxWidth="max-w-md"
      >
        {confirmAction && (
          <div className="space-y-4 text-xs">
            <p className="text-sm text-[var(--cq-text)]">{confirmAction.message}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-xl bg-[var(--cq-secondary)] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeConfirmedAction}
                className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        )}
      </MgmtModal>

      {/* Department Details Modal */}
      <MgmtModal
        isOpen={Boolean(deptDetail)}
        onClose={() => setDeptDetail(null)}
        title={`${deptDetail?.department?.name || ''} (${deptDetail?.department?.code || ''})`}
        subtitle={`Head: ${deptDetail?.department?.headName || 'Not assigned'}`}
        icon={Building2}
      >
        {deptDetail && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Students</div>
                <div className="font-bold text-[var(--cq-text)]">{deptDetail.studentsCount}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Faculty</div>
                <div className="font-bold text-[var(--cq-text)]">{deptDetail.facultyCount}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)]">
                <div className="text-[var(--cq-muted)]">Classrooms</div>
                <div className="font-bold text-[var(--cq-text)]">
                  {deptDetail.classrooms?.length || 0}
                </div>
              </div>
            </div>
          </div>
        )}
      </MgmtModal>

      {/* Semester Details Modal */}
      <MgmtModal
        isOpen={Boolean(semDetail)}
        onClose={() => setSemDetail(null)}
        title={semDetail?.semester?.name || 'Semester Details'}
        subtitle={`Code: ${semDetail?.semester?.code || ''}`}
        icon={GraduationCap}
      >
        {semDetail && (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-[var(--cq-secondary)]">
              Active Classrooms in Semester: <strong>{semDetail.classroomsCount}</strong>
            </div>
          </div>
        )}
      </MgmtModal>

      {/* Event Details Modal */}
      <MgmtModal
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title || 'Event Details'}
        subtitle={`${selectedEvent?.category || ''} • ${selectedEvent?.eventDate || ''}`}
        icon={Calendar}
      >
        {selectedEvent && (
          <div className="space-y-4 text-xs">
            <p className="text-[var(--cq-text)]">
              {selectedEvent.description || 'No description provided.'}
            </p>
            <div className="p-3 rounded-xl bg-[var(--cq-secondary)]">
              Location: <strong>{selectedEvent.location}</strong> • Registered:{' '}
              <strong>
                {selectedEvent.registeredCount ?? 0}/{selectedEvent.capacity}
              </strong>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const ev = selectedEvent;
                  setSelectedEvent(null);
                  setEditingEventId(ev._id);
                  setEvTitle(ev.title);
                  setEvCat(ev.category);
                  setEvLoc(ev.location);
                  setEvDate(ev.eventDate);
                  setEvCap(ev.capacity);
                  setEvDesc(ev.description || '');
                  setEventModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold cursor-pointer"
              >
                Edit Event
              </button>
              {selectedEvent.status === 'upcoming' && (
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/community/events/${selectedEvent._id}/cancel`, {
                      method: 'POST',
                    });
                    setSelectedEvent(null);
                    showToast('Event cancelled', 'info');
                    await loadAll();
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white font-semibold cursor-pointer"
                >
                  Cancel Event
                </button>
              )}
            </div>
          </div>
        )}
      </MgmtModal>

      {/* Create/Edit Event Modal */}
      <MgmtModal
        isOpen={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        title={editingEventId ? 'Edit Campus Event' : 'Create Campus Event'}
        icon={Calendar}
      >
        <form onSubmit={handleSaveEvent} className="space-y-3 text-xs">
          <input
            type="text"
            required
            placeholder="Event title"
            value={evTitle}
            onChange={(e) => setEvTitle(e.target.value)}
            className="cq-mgmt-input w-full px-3 py-2"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={evCat}
              onChange={(e) => setEvCat(e.target.value)}
              className="cq-mgmt-input px-3 py-2"
            >
              {EVENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="date"
              required
              value={evDate}
              onChange={(e) => setEvDate(e.target.value)}
              className="cq-mgmt-input px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Location"
              value={evLoc}
              onChange={(e) => setEvLoc(e.target.value)}
              className="cq-mgmt-input px-3 py-2"
            />
            <input
              type="number"
              min={1}
              value={evCap}
              onChange={(e) => setEvCap(e.target.value)}
              className="cq-mgmt-input px-3 py-2"
            />
          </div>
          <textarea
            rows={3}
            placeholder="Event description..."
            value={evDesc}
            onChange={(e) => setEvDesc(e.target.value)}
            className="cq-mgmt-input w-full px-3 py-2"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEventModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[var(--cq-secondary)] font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold cursor-pointer"
            >
              {editingEventId ? 'Save Event' : 'Publish Event'}
            </button>
          </div>
        </form>
      </MgmtModal>

      {/* Audit Detail Modal */}
      <MgmtModal
        isOpen={Boolean(selectedAudit)}
        onClose={() => setSelectedAudit(null)}
        title={selectedAudit?.action || 'Audit Entry'}
        subtitle={selectedAudit?.createdAt ? new Date(selectedAudit.createdAt).toLocaleString() : ''}
        icon={Activity}
      >
        {selectedAudit && (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-[var(--cq-secondary)] space-y-1">
              <div>
                <strong>Actor:</strong> {selectedAudit.actorId?.username || 'Admin'} (
                {selectedAudit.actorId?.role || 'ADMIN'})
              </div>
              <div>
                <strong>Target:</strong> {selectedAudit.targetType} ({selectedAudit.targetId})
              </div>
              <div>
                <strong>Details:</strong> {selectedAudit.details}
              </div>
            </div>
          </div>
        )}
      </MgmtModal>
    </div>
  );
}
