import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Plus, Search, Pin, Star, Trash2, Download, Maximize2, Minimize2, LayoutGrid, List, CheckSquare, Square } from 'lucide-react';
import { apiRequest } from '../../utils/api';

const NOTE_COLORS = {
  default: 'bg-cq-surface',
  indigo: 'bg-indigo-50/70 dark:bg-indigo-950/30',
  amber: 'bg-amber-50/70 dark:bg-amber-950/30',
  emerald: 'bg-emerald-50/70 dark:bg-emerald-950/30',
  rose: 'bg-rose-50/70 dark:bg-rose-950/30',
};

// Safe lightweight Markdown renderer (no raw HTML injection)
function SafeMarkdownPreview({ text = '' }) {
  const lines = String(text).split('\n');
  return (
    <div className="space-y-1.5 text-xs text-cq-text leading-relaxed">
      {lines.map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="text-sm font-extrabold">{line.slice(4)}</h4>;
        if (line.startsWith('## ')) return <h3 key={i} className="text-base font-extrabold">{line.slice(3)}</h3>;
        if (line.startsWith('# ')) return <h2 key={i} className="text-lg font-extrabold">{line.slice(2)}</h2>;
        if (line.startsWith('- ')) return <div key={i} className="pl-3">&bull; {line.slice(2)}</div>;
        if (!line.trim()) return <div key={i} className="h-2" />;
        return <p key={i}>{line}</p>;
      })}
    </div>
  );
}

export default function NotesTab({ subjects = [], onToast }) {
  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [fullscreen, setFullscreen] = useState(false);
  const [saveStatus, setSaveStatus] = useState('Saved');
  const [newCheckItem, setNewCheckItem] = useState('');
  const autosaveTimer = useRef(null);

  const loadNotes = async () => {
    try {
      const res = await apiRequest('/api/productivity/notes');
      if (res.success) setNotes(res.data || []);
    } catch (err) {
      onToast?.(err.message || 'Failed to load notes', 'error');
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const handleCreate = async () => {
    try {
      const res = await apiRequest('/api/productivity/notes', {
        method: 'POST',
        body: JSON.stringify({ title: 'Untitled Academic Note', content: '', category: 'General', tags: [] }),
      });
      if (res.success) {
        setNotes((prev) => [res.data, ...prev]);
        setActiveNote(res.data);
      }
    } catch (err) {
      onToast?.(err.message || 'Could not create note', 'error');
    }
  };

  const scheduleAutosave = (updated) => {
    setSaveStatus('Saving...');
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(async () => {
      try {
        const res = await apiRequest(`/api/productivity/notes/${updated._id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            title: updated.title,
            content: updated.content,
            category: updated.category,
            tags: updated.tags,
            pinned: updated.pinned,
            favorite: updated.favorite,
            color: updated.color,
            checklist: updated.checklist,
          }),
        });
        if (res.success) {
          setNotes((prev) => prev.map((n) => (n._id === updated._id ? res.data : n)));
          setSaveStatus('Saved');
        }
      } catch {
        setSaveStatus('Save failed');
      }
    }, 600);
  };

  const updateActiveField = (patch) => {
    setActiveNote((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      scheduleAutosave(next);
      return next;
    });
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/api/productivity/notes/${id}`, { method: 'DELETE' });
      setNotes((prev) => prev.filter((n) => n._id !== id));
      if (activeNote?._id === id) setActiveNote(null);
    } catch (err) {
      onToast?.(err.message || 'Could not delete note', 'error');
    }
  };

  const exportNote = (ext) => {
    if (!activeNote) return;
    const text = `# ${activeNote.title}\nCategory: ${activeNote.category}\nTags: ${(activeNote.tags || []).join(', ')}\n\n${activeNote.content || ''}`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeNote.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      if (categoryFilter !== 'All' && n.category !== categoryFilter) return false;
      if (q && !n.title.toLowerCase().includes(q) && !(n.content || '').toLowerCase().includes(q) && !(n.tags || []).some((t) => t.toLowerCase().includes(q))) {
        return false;
      }
      return true;
    });
  }, [notes, search, categoryFilter]);

  const categories = ['All', 'General', ...Array.from(new Set(subjects.map((s) => s.name)))];

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="cq-surface rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-cq-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes or tags..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs"
            />
          </div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs font-semibold">
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')} aria-label="Toggle notes layout" className="p-2 rounded-xl bg-cq-secondary cursor-pointer">
            {viewMode === 'grid' ? <List className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
          </button>
          <button type="button" onClick={handleCreate} className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer">
            <Plus className="w-4 h-4" />
            <span>New Note</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Notes List */}
        {!fullscreen && (
          <div className={`lg:col-span-5 ${viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3' : 'space-y-2.5'}`}>
            {filtered.map((n) => (
              <div
                key={n._id}
                onClick={() => setActiveNote(n)}
                className={`cq-surface rounded-2xl p-4 cursor-pointer transition ${NOTE_COLORS[n.color] || ''} ${activeNote?._id === n._id ? 'ring-2 ring-indigo-500' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-cq-text truncate">{n.title}</h4>
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button type="button" onClick={() => updateActiveField({ pinned: !n.pinned })} aria-label="Pin note" className={`p-1 ${n.pinned ? 'text-indigo-600' : 'text-cq-muted'}`}>
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => handleDelete(n._id)} aria-label={`Delete ${n.title}`} className="p-1 text-cq-muted hover:text-rose-500 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-cq-muted line-clamp-2 mt-1">{n.content || 'Empty note...'}</p>
                <div className="text-[10px] text-cq-subtle mt-2 flex items-center justify-between">
                  <span>{n.category}</span>
                  <span>{new Date(n.lastEditedAt || n.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Editor */}
        <div className={`${fullscreen ? 'lg:col-span-12' : 'lg:col-span-7'} cq-surface rounded-3xl p-5 space-y-4`}>
          {!activeNote ? (
            <div className="py-16 text-center text-xs text-cq-muted">
              Select a note or click <strong>New Note</strong> to start writing.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-cq-border">
                <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">{saveStatus}</span>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => updateActiveField({ favorite: !activeNote.favorite })} aria-label="Favorite note" className={`p-1.5 rounded-lg cursor-pointer ${activeNote.favorite ? 'text-amber-500' : 'text-cq-muted'}`}>
                    <Star className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => exportNote('md')} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cq-secondary text-[11px] font-bold cursor-pointer">
                    <Download className="w-3 h-3" /> .md
                  </button>
                  <button type="button" onClick={() => exportNote('txt')} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cq-secondary text-[11px] font-bold cursor-pointer">
                    <Download className="w-3 h-3" /> .txt
                  </button>
                  <button type="button" onClick={() => setFullscreen((v) => !v)} aria-label="Toggle fullscreen writing mode" className="p-1.5 rounded-lg bg-cq-secondary cursor-pointer">
                    {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => updateActiveField({ title: e.target.value })}
                className="w-full text-lg font-extrabold bg-transparent focus:outline-none text-cq-text"
                placeholder="Note Title"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select value={activeNote.category} onChange={(e) => updateActiveField({ category: e.target.value })} className="px-3 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs">
                  {categories.filter((c) => c !== 'All').map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input
                  type="text"
                  value={(activeNote.tags || []).join(', ')}
                  onChange={(e) => updateActiveField({ tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
                  placeholder="Tags (comma-separated)"
                  className="px-3 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs"
                />
                <select value={activeNote.color || 'default'} onChange={(e) => updateActiveField({ color: e.target.value })} className="px-3 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs">
                  {Object.keys(NOTE_COLORS).map((c) => <option key={c} value={c}>Color: {c}</option>)}
                </select>
              </div>

              <textarea
                rows={8}
                value={activeNote.content || ''}
                onChange={(e) => updateActiveField({ content: e.target.value })}
                placeholder="Write markdown notes (# Heading, - Bullet)..."
                className="w-full p-3.5 rounded-2xl bg-cq-secondary border border-cq-border text-xs font-mono text-cq-text focus:outline-none"
              />

              {/* Checklist */}
              <div className="space-y-2 pt-2 border-t border-cq-border">
                <div className="text-xs font-bold text-cq-muted">Checklist</div>
                {(activeNote.checklist || []).map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      const nextList = activeNote.checklist.map((c, i) => (i === idx ? { ...c, done: !c.done } : c));
                      updateActiveField({ checklist: nextList });
                    }}
                    className="flex items-center gap-2 text-xs text-cq-text cursor-pointer"
                  >
                    {item.done ? <CheckSquare className="w-3.5 h-3.5 text-emerald-500" /> : <Square className="w-3.5 h-3.5 text-cq-muted" />}
                    <span className={item.done ? 'line-through text-cq-muted' : ''}>{item.text}</span>
                  </button>
                ))}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCheckItem}
                    onChange={(e) => setNewCheckItem(e.target.value)}
                    placeholder="Add checklist item..."
                    className="flex-1 px-3 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newCheckItem.trim()) return;
                      updateActiveField({ checklist: [...(activeNote.checklist || []), { text: newCheckItem.trim(), done: false }] });
                      setNewCheckItem('');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-cq-secondary hover:bg-cq-hover text-xs font-bold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Safe Preview */}
              <div className="p-3.5 rounded-2xl bg-cq-secondary/50 border border-cq-border">
                <div className="text-[10px] font-bold uppercase text-cq-subtle mb-2">Preview</div>
                <SafeMarkdownPreview text={activeNote.content} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
