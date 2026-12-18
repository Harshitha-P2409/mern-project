import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  ScrollText,
  MapPin,
  Compass,
  BookOpen,
  StickyNote,
  X,
} from 'lucide-react';
import { CAMPUS_BUILDINGS } from '../../data/campusBuildings';
import { apiRequest } from '../../utils/api';
import { isPageAuthorised } from './useNavigationHistory';

const SEARCH_PAGES = [
  { id: 'dashboard', label: 'Dashboard', group: 'Pages' },
  { id: 'quests', label: 'My Quests & Kanban', group: 'Pages' },
  { id: 'coursework', label: 'My Coursework', group: 'Pages' },
  { id: 'campus-map', label: 'Interactive 3D Campus', group: 'Pages' },
  { id: 'productivity:overview', label: 'Productivity Hub', group: 'Pages' },
  { id: 'productivity:focus', label: 'Focus Room', group: 'Pages' },
  { id: 'productivity:notes', label: 'Study Notes', group: 'Pages' },
  { id: 'productivity:timetable', label: 'Weekly Timetable', group: 'Pages' },
  { id: 'productivity:attendance', label: 'Attendance Tracker', group: 'Pages' },
  { id: 'boss-battles', label: 'Boss Battles', group: 'Pages' },
  { id: 'skill-tree', label: 'Skill Tree', group: 'Pages' },
  { id: 'challenges', label: 'Daily & Weekly Challenges', group: 'Pages' },
  { id: 'quest-chains', label: 'Quest Chains', group: 'Pages' },
  { id: 'achievements', label: 'Achievements & Titles', group: 'Pages' },
  { id: 'leaderboard', label: 'Leaderboard', group: 'Pages' },
  { id: 'store', label: 'Campus Store', group: 'Pages' },
  { id: 'inventory', label: 'My Inventory', group: 'Pages' },
  { id: 'coin-history', label: 'Coin History', group: 'Pages' },
  { id: 'community:overview', label: 'Community Hub', group: 'Pages' },
  { id: 'analytics:overview', label: 'Analytics & Wrapped', group: 'Pages' },
  { id: 'analytics:wrapped', label: 'Monthly Wrapped', group: 'Pages' },
  { id: 'profile', label: 'Profile', group: 'Pages' },
  { id: 'settings', label: 'Settings', group: 'Pages' },
];

export default function GlobalSearch({
  user,
  tasks = [],
  searchQuery,
  onSearchChange,
  onNavigate,
}) {
  const [open, setOpen] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [notes, setNotes] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const containerRef = useRef(null);
  const fetchedRef = useRef(false);

  useEffect(() => {
    const onOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  // Debounced lightweight fetch for subjects & notes only when user types in search
  useEffect(() => {
    if (!open || !searchQuery.trim() || fetchedRef.current || user?.role !== 'STUDENT') return;
    const timer = setTimeout(() => {
      fetchedRef.current = true;
      Promise.all([
        apiRequest('/api/productivity/subjects').catch(() => null),
        apiRequest('/api/productivity/notes').catch(() => null),
      ]).then(([subRes, noteRes]) => {
        if (subRes?.data) setSubjects(subRes.data);
        if (noteRes?.data) setNotes(noteRes.data);
      });
    }, 220);
    return () => clearTimeout(timer);
  }, [open, searchQuery, user?.role]);

  const results = useMemo(() => {
    const q = (searchQuery || '').trim().toLowerCase();
    if (!q) return [];
    const role = user?.role || 'STUDENT';
    const items = [];

    // 1. Quests
    tasks
      .filter((t) => t.title?.toLowerCase().includes(q) || t.subject?.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((t) => {
        items.push({
          key: `quest-${t._id}`,
          group: 'Quests',
          label: t.title,
          sub: `${t.category}${t.subject ? ` • ${t.subject}` : ''}`,
          icon: ScrollText,
          target: 'quests',
        });
      });

    // 2. Subjects
    subjects
      .filter((s) => s.name?.toLowerCase().includes(q) || s.code?.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((s) => {
        items.push({
          key: `subj-${s._id}`,
          group: 'Subjects',
          label: s.name,
          sub: s.code || 'Subject',
          icon: BookOpen,
          target: 'productivity:subjects',
        });
      });

    // 3. Notes
    notes
      .filter((n) => n.title?.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((n) => {
        items.push({
          key: `note-${n._id}`,
          group: 'Notes',
          label: n.title,
          sub: n.category || 'Study Note',
          icon: StickyNote,
          target: 'productivity:notes',
        });
      });

    // 4. Campus Buildings
    if (role === 'STUDENT') {
      CAMPUS_BUILDINGS.filter(
        (b) => b.name.toLowerCase().includes(q) || b.subtitle.toLowerCase().includes(q)
      )
        .slice(0, 3)
        .forEach((b) => {
          items.push({
            key: `bld-${b.id}`,
            group: 'Campus Buildings',
            label: b.name,
            sub: b.subtitle,
            icon: MapPin,
            target: b.targetPage || 'campus-map',
          });
        });
    }

    // 5. Pages
    SEARCH_PAGES.filter(
      (p) => isPageAuthorised(p.id, role) && p.label.toLowerCase().includes(q)
    )
      .slice(0, 4)
      .forEach((p) => {
        items.push({
          key: `page-${p.id}`,
          group: 'Features',
          label: p.label,
          sub: 'Navigate to page',
          icon: Compass,
          target: p.id,
        });
      });

    return items;
  }, [searchQuery, tasks, subjects, notes, user?.role]);

  const handleSelect = (item) => {
    setOpen(false);
    onNavigate?.(item.target);
  };

  const handleKeyDown = (e) => {
    if (!open || results.length === 0) {
      if (e.key === 'Escape') setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[activeIdx]) handleSelect(results[activeIdx]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="hidden md:block relative w-56 lg:w-72">
      <div className="relative">
        <Search className="w-4 h-4 text-cq-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onSearchChange(e.target.value);
            setOpen(true);
            setActiveIdx(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search quests, notes, buildings..."
          aria-label="Global search"
          className="w-full pl-9 pr-7 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500 dark:focus:border-violet-400 transition"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              setOpen(false);
            }}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-cq-muted hover:text-cq-text cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && searchQuery.trim().length > 0 && (
        <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-cq-surface border border-cq-border shadow-2xl py-2 z-50 max-h-80 overflow-y-auto">
          {results.length === 0 ? (
            <div className="px-4 py-4 text-center text-xs text-cq-muted">
              No matching quests, subjects, notes, or pages found for &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === activeIdx;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={`w-full px-3.5 py-2 flex items-center gap-2.5 text-left transition cursor-pointer ${
                    active ? 'bg-cq-accentSoft text-cq-accentText' : 'hover:bg-cq-hover text-cq-text'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0 text-indigo-500 dark:text-violet-400" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold truncate">{item.label}</div>
                    <div className="text-[10px] text-cq-muted truncate">
                      {item.group} &bull; {item.sub}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
