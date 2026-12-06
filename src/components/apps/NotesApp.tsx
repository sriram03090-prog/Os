import React, { useMemo, useState } from 'react';
import { ChevronLeft, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { useOS } from '../../context/OSContext';
import type { NoteItem } from '../../types/os';
import { AppShell } from './AppShell';

export const NotesApp: React.FC = () => {
  const { state, upsertNote, deleteNote } = useOS();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(state.notes[0]?.id ?? null);
  const [mobileEditing, setMobileEditing] = useState(false);

  const sortedNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.notes]
      .filter((n) => {
        if (!q) return true;
        return (
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.folder.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [state.notes, search]);

  const activeNote =
    state.notes.find((n) => n.id === selectedId) ?? sortedNotes[0] ?? null;

  const createNewNote = () => {
    const newNote: NoteItem = {
      id: `note-${Date.now()}`,
      title: 'Untitled Note',
      content: '',
      folder: 'Workspace',
      pinned: false,
      updatedAt: 'Just now',
    };
    upsertNote(newNote);
    setSelectedId(newNote.id);
    setMobileEditing(true);
  };

  const updateActive = (patch: Partial<NoteItem>) => {
    if (!activeNote) return;
    upsertNote({
      ...activeNote,
      ...patch,
      updatedAt: 'Just now',
    });
  };

  const handleDelete = (id: string) => {
    deleteNote(id);
    if (selectedId === id) {
      const next = state.notes.find((n) => n.id !== id);
      setSelectedId(next?.id ?? null);
      setMobileEditing(false);
    }
  };

  const wordCount = activeNote
    ? activeNote.content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <AppShell
      title="Notes"
      subtitle={`${state.notes.length} local note${state.notes.length === 1 ? '' : 's'}`}
      headerActions={
        <button
          type="button"
          onClick={createNewNote}
          className="min-h-[40px] px-3.5 rounded-xl bg-[var(--nova-accent)] hover:bg-[var(--nova-accent-hover)] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New Note</span>
        </button>
      }
    >
      <div className="flex-1 min-h-0 max-w-6xl w-full mx-auto grid grid-cols-1 md:grid-cols-12 overflow-hidden">
        {/* Sidebar Notes List */}
        <aside
          aria-label="Notes list"
          className={`md:col-span-4 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col min-h-0 ${
            mobileEditing ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="p-3 border-b border-slate-200 dark:border-slate-800">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes..."
                aria-label="Search notes"
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--nova-accent)]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto nova-scroll divide-y divide-slate-100 dark:divide-slate-800">
            {sortedNotes.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No notes found. Create one to start writing.
              </div>
            ) : (
              sortedNotes.map((note) => {
                const isSelected = activeNote?.id === note.id;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(note.id);
                      setMobileEditing(true);
                    }}
                    className={`w-full text-left p-4 transition-colors ${
                      isSelected
                        ? 'bg-[var(--nova-accent-soft)]'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>
                        {note.folder} · {note.updatedAt}
                      </span>
                      {note.pinned && (
                        <Pin className="w-3 h-3 text-[var(--nova-accent)] shrink-0" aria-label="Pinned" />
                      )}
                    </div>
                    <div className="mt-1 font-display text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {note.title || 'Untitled Note'}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {note.content || 'Empty note'}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Note Editor */}
        <section
          aria-label="Note editor"
          className={`md:col-span-8 flex flex-col min-h-0 bg-slate-50 dark:bg-slate-950 ${
            mobileEditing ? 'flex' : 'hidden md:flex'
          }`}
        >
          {activeNote ? (
            <>
              <div className="px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-white dark:bg-slate-900">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileEditing(false)}
                    className="md:hidden min-h-[38px] px-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>All Notes</span>
                  </button>
                  <select
                    aria-label="Note folder"
                    value={activeNote.folder}
                    onChange={(e) => updateActive({ folder: e.target.value })}
                    className="h-9 px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium"
                  >
                    <option value="Workspace">Workspace</option>
                    <option value="Meetings">Meetings</option>
                    <option value="Personal">Personal</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateActive({ pinned: !activeNote.pinned })}
                    aria-pressed={activeNote.pinned}
                    aria-label={activeNote.pinned ? 'Unpin note' : 'Pin note to Home widget'}
                    className={`min-h-[38px] px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                      activeNote.pinned
                        ? 'bg-[var(--nova-accent-soft)] text-[var(--nova-accent)]'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{activeNote.pinned ? 'Pinned' : 'Pin'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(activeNote.id)}
                    aria-label={`Delete note ${activeNote.title}`}
                    className="min-h-[38px] min-w-[38px] rounded-xl text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="flex-1 flex flex-col p-5 sm:p-8 overflow-y-auto nova-scroll">
                <input
                  type="text"
                  aria-label="Note title"
                  value={activeNote.title}
                  onChange={(e) => updateActive({ title: e.target.value })}
                  placeholder="Note title"
                  className="w-full bg-transparent font-display text-2xl font-semibold text-slate-900 dark:text-white focus:outline-none"
                />
                <textarea
                  aria-label="Note body"
                  value={activeNote.content}
                  onChange={(e) => updateActive({ content: e.target.value })}
                  placeholder="Start typing your workspace notes..."
                  className="mt-4 flex-1 min-h-[260px] w-full resize-none bg-transparent text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-200 focus:outline-none"
                />
                <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Saved locally · {activeNote.updatedAt}</span>
                  <span className="font-mono-num">
                    {wordCount} words · {activeNote.content.length} chars
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Select a note or create a new one.
              </p>
              <button
                type="button"
                onClick={createNewNote}
                className="mt-4 min-h-[42px] px-4 rounded-xl bg-[var(--nova-accent)] text-white text-xs font-semibold"
              >
                Create First Note
              </button>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
};
