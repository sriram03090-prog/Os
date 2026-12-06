import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  FilePlus,
  FileText,
  Folder,
  FolderPlus,
  HardDrive,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useOS } from '../../context/OSContext';
import {
  computeWorkspaceStorageBytes,
  formatBytes,
  getFileBreadcrumbs,
} from '../../utils/osLogic';
import type { FileEntry } from '../../types/os';
import { AppShell } from './AppShell';

export const FileManagerApp: React.FC = () => {
  const { state, createFileEntry, updateFileContent, deleteFileEntry } = useOS();
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [activeFileId, setActiveFileId] = useState<string | null>(null);

  // Inline create modal/bar
  const [createKind, setCreateKind] = useState<'folder' | 'text' | null>(null);
  const [newName, setNewName] = useState('');
  const [createError, setCreateError] = useState('');

  const breadcrumbs = useMemo(
    () => getFileBreadcrumbs(state.files, currentFolderId),
    [state.files, currentFolderId]
  );

  const visibleEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? state.files.filter((f) => f.name.toLowerCase().includes(q))
      : state.files.filter((f) => f.parentId === currentFolderId);

    return [...list].sort((a, b) => {
      if (a.type === 'folder' && b.type !== 'folder') return -1;
      if (a.type !== 'folder' && b.type === 'folder') return 1;
      return a.name.localeCompare(b.name);
    });
  }, [state.files, currentFolderId, search]);

  const activeFile: FileEntry | null =
    state.files.find((f) => f.id === activeFileId) ?? null;

  const totalBytes = useMemo(() => {
    const notesBytes = state.notes.reduce((sum, n) => sum + n.title.length + n.content.length, 0);
    return computeWorkspaceStorageBytes(state.files, notesBytes);
  }, [state.files, state.notes]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setCreateError('Please enter a name.');
      return;
    }
    if (createKind === 'folder') {
      createFileEntry({
        parentId: currentFolderId,
        name: trimmed,
        type: 'folder',
        sizeBytes: 0,
      });
    } else if (createKind === 'text') {
      const fileName = trimmed.includes('.') ? trimmed : `${trimmed}.txt`;
      createFileEntry({
        parentId: currentFolderId,
        name: fileName,
        type: 'text',
        sizeBytes: 0,
        content: '',
      });
    }
    setNewName('');
    setCreateError('');
    setCreateKind(null);
  };

  const openEntry = (entry: FileEntry) => {
    if (entry.type === 'folder') {
      setCurrentFolderId(entry.id);
      setSearch('');
      setActiveFileId(null);
    } else {
      setActiveFileId(entry.id);
    }
  };

  return (
    <AppShell
      title="Files"
      subtitle="Local virtual workspace file manager"
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCreateKind('folder');
              setNewName('');
              setCreateError('');
            }}
            aria-label="New folder"
            className="min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <FolderPlus className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Folder</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCreateKind('text');
              setNewName('');
              setCreateError('');
            }}
            aria-label="New text file"
            className="min-h-[40px] px-3 rounded-xl bg-[var(--nova-accent)] hover:bg-[var(--nova-accent-hover)] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <FilePlus className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Text File</span>
          </button>
        </div>
      }
    >
      <div className="flex-1 min-h-0 max-w-6xl w-full mx-auto flex flex-col overflow-hidden">
        {/* Toolbar: Breadcrumbs + Search + View toggle */}
        <div className="px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Folder breadcrumbs" className="flex items-center gap-1 text-xs overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                setCurrentFolderId(null);
                setActiveFileId(null);
              }}
              className="min-h-[36px] px-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 font-medium"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Root</span>
            </button>
            {breadcrumbs.map((crumb) => (
              <React.Fragment key={crumb.id}>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => {
                    setCurrentFolderId(crumb.id);
                    setActiveFileId(null);
                  }}
                  className="min-h-[36px] px-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-medium whitespace-nowrap"
                >
                  {crumb.name}
                </button>
              </React.Fragment>
            ))}
          </nav>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-56">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search files..."
                aria-label="Search files"
                className="w-full h-9 pl-8 pr-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-[var(--nova-accent)]"
              />
            </div>
            <button
              type="button"
              onClick={() => setViewMode((v) => (v === 'list' ? 'grid' : 'list'))}
              aria-label={viewMode === 'list' ? 'Switch to grid view' : 'Switch to list view'}
              className="min-h-[36px] min-w-[36px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
            >
              {viewMode === 'list' ? (
                <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              ) : (
                <List className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Inline Creation Bar */}
        {createKind && (
          <form
            onSubmit={handleCreate}
            className="px-4 sm:px-6 py-3 bg-[var(--nova-accent-soft)] border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2"
          >
            <label htmlFor="new-entry-name" className="text-xs font-semibold">
              {createKind === 'folder' ? 'New Folder Name:' : 'New File Name:'}
            </label>
            <input
              id="new-entry-name"
              type="text"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                setCreateError('');
              }}
              placeholder={createKind === 'folder' ? 'Projects' : 'meeting-notes.txt'}
              autoFocus
              className="h-9 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs flex-1 min-w-[160px]"
            />
            <button
              type="submit"
              className="min-h-[36px] px-3.5 rounded-lg bg-[var(--nova-accent)] text-white text-xs font-semibold"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setCreateKind(null)}
              className="min-h-[36px] px-3 rounded-lg bg-white/80 dark:bg-slate-800 text-xs font-medium"
            >
              Cancel
            </button>
            {createError && (
              <span role="alert" className="w-full text-xs text-rose-600 dark:text-rose-400">
                {createError}
              </span>
            )}
          </form>
        )}

        {/* Main Split: File List + File Preview/Editor */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          <div className="lg:col-span-7 overflow-y-auto nova-scroll p-4 sm:p-6">
            {/* Storage Meter */}
            <div className="mb-5 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <HardDrive className="w-5 h-5 text-[var(--nova-accent)] shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-xs font-semibold">Local Demo Storage</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {state.files.length} virtual entries stored in browser
                  </div>
                </div>
              </div>
              <span className="font-mono-num text-xs font-semibold text-slate-700 dark:text-slate-200">
                {formatBytes(totalBytes)}
              </span>
            </div>

            {visibleEntries.length === 0 ? (
              <div className="py-16 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                This folder is empty. Create a folder or text document above.
              </div>
            ) : viewMode === 'list' ? (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                {visibleEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 transition-colors ${
                      activeFileId === entry.id
                        ? 'bg-[var(--nova-accent-soft)]'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openEntry(entry)}
                      className="flex-1 min-w-0 flex items-center gap-3 text-left min-h-[44px]"
                    >
                      {entry.type === 'folder' ? (
                        <Folder className="w-5 h-5 text-sky-500 shrink-0" aria-hidden="true" />
                      ) : entry.type === 'image' ? (
                        <ImageIcon className="w-5 h-5 text-teal-500 shrink-0" aria-hidden="true" />
                      ) : (
                        <FileText className="w-5 h-5 text-amber-500 shrink-0" aria-hidden="true" />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{entry.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                          {entry.type === 'folder' ? 'Folder' : formatBytes(entry.sizeBytes)} · {entry.updatedAt}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (activeFileId === entry.id) setActiveFileId(null);
                        deleteFileEntry(entry.id);
                      }}
                      aria-label={`Delete ${entry.name}`}
                      className="min-h-[38px] min-w-[38px] rounded-xl text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {visibleEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className={`rounded-2xl p-3 bg-white dark:bg-slate-900 border transition-all flex flex-col justify-between gap-2 ${
                      activeFileId === entry.id
                        ? 'border-[var(--nova-accent)]'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openEntry(entry)}
                      className="text-left space-y-2"
                    >
                      {entry.type === 'image' && entry.imageSrc ? (
                        <img
                          src={entry.imageSrc}
                          alt={entry.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-24 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="w-full h-24 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                          {entry.type === 'folder' ? (
                            <Folder className="w-8 h-8 text-sky-500" aria-hidden="true" />
                          ) : (
                            <FileText className="w-8 h-8 text-amber-500" aria-hidden="true" />
                          )}
                        </div>
                      )}
                      <div className="text-xs font-semibold truncate">{entry.name}</div>
                    </button>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-mono-num">
                        {entry.type === 'folder' ? 'Folder' : formatBytes(entry.sizeBytes)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (activeFileId === entry.id) setActiveFileId(null);
                          deleteFileEntry(entry.id);
                        }}
                        aria-label={`Delete ${entry.name}`}
                        className="p-1 text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Preview / Text Editor Pane */}
          <aside
            aria-label="File preview"
            className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col min-h-[220px] overflow-y-auto nova-scroll"
          >
            {activeFile ? (
              <div className="flex flex-col flex-1 gap-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                  <div className="min-w-0">
                    <h2 className="font-display text-sm font-semibold truncate">
                      {activeFile.name}
                    </h2>
                    <p className="text-[11px] text-slate-500 font-mono-num">
                      {formatBytes(activeFile.sizeBytes)} · Updated {activeFile.updatedAt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveFileId(null)}
                    aria-label="Close file preview"
                    className="min-h-[36px] min-w-[36px] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {activeFile.type === 'image' && activeFile.imageSrc ? (
                  <img
                    src={activeFile.imageSrc}
                    alt={activeFile.name}
                    referrerPolicy="no-referrer"
                    className="w-full rounded-2xl object-cover max-h-80 border border-slate-200 dark:border-slate-800"
                  />
                ) : (
                  <textarea
                    aria-label={`Edit content of ${activeFile.name}`}
                    value={activeFile.content ?? ''}
                    onChange={(e) => updateFileContent(activeFile.id, e.target.value)}
                    placeholder="Empty text document..."
                    className="flex-1 min-h-[200px] w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--nova-accent)]"
                  />
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-xs text-slate-500 dark:text-slate-400">
                <FileText className="w-7 h-7 opacity-40 mb-2" aria-hidden="true" />
                <p>Select any text file or image to preview and edit inline.</p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </AppShell>
  );
};
