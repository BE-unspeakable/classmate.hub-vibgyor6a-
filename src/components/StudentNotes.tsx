import React, { useState, useMemo, useEffect, useRef } from 'react';
import { StudentNote, NoteColorTheme, NoteChecklistItem, NoteAttachment } from '../types';
import { storageService } from '../services/storageService';
import {
  noteFileStorage,
  formatFileSize,
  StorageEstimateInfo,
  StorageQuotaExceededError,
} from '../services/noteFileStorage';
import { 
  Plus, 
  Search, 
  Pin, 
  Trash2, 
  Edit3, 
  Copy, 
  Check, 
  Download, 
  CheckSquare, 
  Square, 
  Tag, 
  Sparkles, 
  BookOpen, 
  Clock, 
  X,
  ListTodo,
  ListOrdered,
  List,
  Code,
  Bookmark,
  ShieldCheck,
  Save,
  Paperclip,
  Upload,
  FileText,
  Image as ImageIcon,
  File as FileIcon,
  Eye,
  AlertCircle,
  AlertTriangle,
  ExternalLink,
  Video,
  Music,
  FileArchive,
  MonitorPlay,
  HardDrive
} from 'lucide-react';

interface StudentNotesProps {
  onNotesChange?: (count: number) => void;
}

const PRESET_SUBJECTS = [
  'All',
  'General',
  'Mathematics',
  'Science',
  'English',
  'Social Studies',
  'Exam Prep',
  'Homework',
  'Personal'
] as const;

const COLOR_THEMES: {
  id: NoteColorTheme;
  name: string;
  bg: string;
  border: string;
  badge: string;
  pinActive: string;
  swatch: string;
}[] = [
  {
    id: 'amber',
    name: 'Warm Yellow',
    bg: 'bg-amber-50/60 hover:bg-amber-50',
    border: 'border-amber-200',
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    pinActive: 'text-amber-600 fill-amber-500',
    swatch: 'bg-amber-400',
  },
  {
    id: 'blue',
    name: 'Sky Blue',
    bg: 'bg-sky-50/60 hover:bg-sky-50',
    border: 'border-sky-200',
    badge: 'bg-sky-100 text-sky-800 border-sky-200',
    pinActive: 'text-sky-600 fill-sky-500',
    swatch: 'bg-sky-400',
  },
  {
    id: 'emerald',
    name: 'Mint Emerald',
    bg: 'bg-emerald-50/60 hover:bg-emerald-50',
    border: 'border-emerald-200',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    pinActive: 'text-emerald-600 fill-emerald-500',
    swatch: 'bg-emerald-400',
  },
  {
    id: 'purple',
    name: 'Lavender',
    bg: 'bg-purple-50/60 hover:bg-purple-50',
    border: 'border-purple-200',
    badge: 'bg-purple-100 text-purple-800 border-purple-200',
    pinActive: 'text-purple-600 fill-purple-500',
    swatch: 'bg-purple-400',
  },
  {
    id: 'rose',
    name: 'Soft Rose',
    bg: 'bg-rose-50/60 hover:bg-rose-50',
    border: 'border-rose-200',
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    pinActive: 'text-rose-600 fill-rose-500',
    swatch: 'bg-rose-400',
  },
  {
    id: 'slate',
    name: 'Clean Slate',
    bg: 'bg-slate-50/60 hover:bg-slate-50',
    border: 'border-slate-200',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    pinActive: 'text-slate-600 fill-slate-500',
    swatch: 'bg-slate-400',
  },
];

export const StudentNotes: React.FC<StudentNotesProps> = ({ onNotesChange }) => {
  // Notes state (strictly local & private to this device/browser)
  const [notes, setNotes] = useState<StudentNote[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [showPinnedOnly, setShowPinnedOnly] = useState(false);
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  // Editor Modal State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<StudentNote | null>(null);

  // Form Fields
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formSubject, setFormSubject] = useState('General');
  const [formColor, setFormColor] = useState<NoteColorTheme>('amber');
  const [formPinned, setFormPinned] = useState(false);
  const [formChecklist, setFormChecklist] = useState<NoteChecklistItem[]>([]);
  const [newChecklistText, setNewChecklistText] = useState('');
  const [formAttachments, setFormAttachments] = useState<NoteAttachment[]>([]);
  const [pendingFiles, setPendingFiles] = useState<Record<string, File>>({});
  const [removedAttachmentIds, setRemovedAttachmentIds] = useState<string[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [quotaWarning, setQuotaWarning] = useState<string | null>(null);
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Browser storage usage & quota info
  const [storageInfo, setStorageInfo] = useState<StorageEstimateInfo>({
    supported: false,
    usageBytes: 0,
    quotaBytes: 0,
    remainingBytes: 0,
    usagePercent: 0,
  });

  // Preview Attachment Modal
  const [previewData, setPreviewData] = useState<{
    attachment: NoteAttachment;
    url: string;
    textContent?: string;
  } | null>(null);

  // Delete Confirmation modal
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const refreshStorageEstimate = async () => {
    const info = await noteFileStorage.getStorageEstimate();
    setStorageInfo(info);
    return info;
  };

  // Load personal notes & storage estimate on mount
  useEffect(() => {
    const localNotes = storageService.getNotes();
    setNotes(localNotes);
    onNotesChange?.(localNotes.length);
    void refreshStorageEstimate();
  }, []);

  // Revoke preview URL when closing or unmounting
  const closePreview = () => {
    if (previewData?.url) {
      URL.revokeObjectURL(previewData.url);
    }
    setPreviewData(null);
  };

  useEffect(() => {
    return () => {
      if (previewData?.url) {
        URL.revokeObjectURL(previewData.url);
      }
    };
  }, [previewData]);

  // Refresh notes helper
  const reloadNotes = () => {
    const freshNotes = storageService.getNotes();
    setNotes(freshNotes);
    onNotesChange?.(freshNotes.length);
  };

  const triggerSavedBanner = (message: string) => {
    setSavedToast(message);
    setTimeout(() => {
      setSavedToast(null);
    }, 3000);
  };

  // Open modal for new note
  const handleOpenNewNote = (template?: { title: string; content: string; subject: string; color: NoteColorTheme; checklist?: string[] }) => {
    setEditingNote(null);
    if (template) {
      setFormTitle(template.title);
      setFormContent(template.content);
      setFormSubject(template.subject);
      setFormColor(template.color);
      setFormPinned(false);
      setFormChecklist(
        (template.checklist || []).map(text => ({
          id: `chk_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          text,
          completed: false,
        }))
      );
    } else {
      setFormTitle('');
      setFormContent('');
      setFormSubject(selectedSubject === 'All' ? 'General' : selectedSubject);
      setFormColor('amber');
      setFormPinned(false);
      setFormChecklist([]);
    }
    setNewChecklistText('');
    setFormAttachments([]);
    setPendingFiles({});
    setRemovedAttachmentIds([]);
    setFileError(null);
    setQuotaWarning(null);
    void refreshStorageEstimate();
    setIsEditorOpen(true);
  };

  // Open modal to edit existing note
  const handleOpenEditNote = (note: StudentNote) => {
    setEditingNote(note);
    setFormTitle(note.title);
    setFormContent(note.content);
    setFormSubject(note.subjectTag || 'General');
    setFormColor(note.colorTheme || 'amber');
    setFormPinned(note.isPinned || false);
    setFormChecklist(note.checklist ? [...note.checklist] : []);
    setNewChecklistText('');
    setFormAttachments(note.attachments ? [...note.attachments] : []);
    setPendingFiles({});
    setRemovedAttachmentIds([]);
    setFileError(null);
    setQuotaWarning(null);
    void refreshStorageEstimate();
    setIsEditorOpen(true);
  };

  const evaluateQuotaForPending = (pendingMap: Record<string, File>, info: StorageEstimateInfo) => {
    if (!info.supported) {
      setQuotaWarning(null);
      return;
    }
    const pendingTotal = Object.values(pendingMap).reduce((sum, f) => sum + f.size, 0);
    if (pendingTotal > 0 && pendingTotal > info.remainingBytes) {
      setQuotaWarning(
        `Pending uploads (${formatFileSize(pendingTotal)}) exceed estimated free browser storage (${formatFileSize(info.remainingBytes)} remaining). Saving may fail unless you remove larger files or clear old note attachments.`
      );
    } else if (info.usagePercent >= 80) {
      setQuotaWarning(
        `Browser storage is ${info.usagePercent}% full (${formatFileSize(info.remainingBytes)} remaining). Consider deleting old heavy files if uploads fail.`
      );
    } else {
      setQuotaWarning(null);
    }
  };

  // Handle adding files to note editor (no artificial file size cap)
  const handleFilesAdded = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (!files.length) return;

    setFileError(null);
    const nextAttachments: NoteAttachment[] = [];
    const nextPending: Record<string, File> = {};

    for (const file of files) {
      const id = `att_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      nextAttachments.push({
        id,
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        addedAt: new Date().toISOString(),
      });
      nextPending[id] = file;
    }

    const updatedPending = { ...pendingFiles, ...nextPending };
    setFormAttachments(prev => [...prev, ...nextAttachments]);
    setPendingFiles(updatedPending);

    const latestInfo = await refreshStorageEstimate();
    evaluateQuotaForPending(updatedPending, latestInfo);
  };

  const handleRemoveAttachment = (attachmentId: string) => {
    setFormAttachments(prev => prev.filter(a => a.id !== attachmentId));
    if (pendingFiles[attachmentId]) {
      const copy = { ...pendingFiles };
      delete copy[attachmentId];
      setPendingFiles(copy);
      evaluateQuotaForPending(copy, storageInfo);
    } else {
      setRemovedAttachmentIds(prev => [...prev, attachmentId]);
    }
  };

  const getAttachmentBlob = async (attachment: NoteAttachment): Promise<Blob | null> => {
    if (pendingFiles[attachment.id]) {
      return pendingFiles[attachment.id];
    }
    return noteFileStorage.getFileBlob(attachment.id);
  };

  const handlePreviewAttachment = async (attachment: NoteAttachment, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const blob = await getAttachmentBlob(attachment);
    if (!blob) {
      setFileError(`Could not load "${attachment.name}" from device storage.`);
      return;
    }

    const url = URL.createObjectURL(blob);
    let textContent: string | undefined;

    const isTextLike =
      attachment.mimeType.startsWith('text/') ||
      /\.(txt|md|csv|json|log)$/i.test(attachment.name);

    if (isTextLike && blob.size <= 512 * 1024) {
      try {
        textContent = await blob.text();
      } catch {
        // fallback to download UI
      }
    }

    if (previewData?.url) {
      URL.revokeObjectURL(previewData.url);
    }
    setPreviewData({ attachment, url, textContent });
  };

  const handleDownloadAttachment = async (attachment: NoteAttachment, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const blob = await getAttachmentBlob(attachment);
    if (!blob) {
      setFileError(`Could not load "${attachment.name}" for download.`);
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = attachment.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Save or Update Note in App
  const handleSaveNote = async () => {
    if (
      !formTitle.trim() &&
      !formContent.trim() &&
      formChecklist.length === 0 &&
      formAttachments.length === 0
    ) {
      return;
    }

    setIsSavingNote(true);
    setFileError(null);

    try {
      // Persist any newly uploaded files to local device storage
      for (const att of formAttachments) {
        const pendingFile = pendingFiles[att.id];
        if (pendingFile) {
          await noteFileStorage.saveFile(att.id, pendingFile, att.name, att.mimeType);
        }
      }

      // Clean up attachments removed during editing
      if (removedAttachmentIds.length > 0) {
        await noteFileStorage.deleteFiles(removedAttachmentIds);
      }

      const noteToSave: StudentNote = {
        id: editingNote ? editingNote.id : `note_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        title: formTitle.trim() || (formAttachments.length > 0 ? formAttachments[0].name : 'Untitled Note'),
        content: formContent.trim(),
        subjectTag: formSubject.trim() || 'General',
        colorTheme: formColor,
        isPinned: formPinned,
        checklist: formChecklist,
        attachments: formAttachments,
        createdAt: editingNote ? editingNote.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      storageService.saveNote(noteToSave);
      reloadNotes();
      await refreshStorageEstimate();
      setIsEditorOpen(false);
      triggerSavedBanner(editingNote ? 'Note & files updated and saved in app.' : 'New note saved privately in app.');
    } catch (err) {
      await refreshStorageEstimate();
      if (err instanceof StorageQuotaExceededError) {
        setFileError(err.message);
      } else {
        setFileError(
          err instanceof Error
            ? err.message
            : 'Unable to save one or more files in browser storage. Please check available device storage.'
        );
      }
    } finally {
      setIsSavingNote(false);
    }
  };

  // Toggle Pin directly
  const handleTogglePin = (noteId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    storageService.togglePinNote(noteId);
    reloadNotes();
  };

  // Toggle Checklist item directly from note card
  const handleToggleChecklist = (noteId: string, itemId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    storageService.toggleChecklistItem(noteId, itemId);
    reloadNotes();
  };

  // Delete note
  const handleDeleteNote = async (noteId: string) => {
    const target = notes.find(n => n.id === noteId);
    if (target?.attachments?.length) {
      await noteFileStorage.deleteFiles(target.attachments.map(a => a.id));
    }
    storageService.deleteNote(noteId);
    reloadNotes();
    await refreshStorageEstimate();
    setDeleteTargetId(null);
  };

  // Copy note content
  const handleCopyNote = (note: StudentNote, e?: React.MouseEvent) => {
    e?.stopPropagation();
    let text = `${note.title}\nSubject: ${note.subjectTag}\n\n${note.content}`;
    if (note.checklist && note.checklist.length > 0) {
      text += `\n\nChecklist:\n` + note.checklist.map(c => `[${c.completed ? 'x' : ' '}] ${c.text}`).join('\n');
    }
    navigator.clipboard.writeText(text);
    setCopiedNoteId(note.id);
    setTimeout(() => setCopiedNoteId(null), 2000);
  };

  // Export note as TXT file
  const handleDownloadNote = (note: StudentNote, e?: React.MouseEvent) => {
    e?.stopPropagation();
    let text = `# ${note.title}\nSubject: ${note.subjectTag}\nDate: ${new Date(note.updatedAt).toLocaleDateString()}\nAuthor: Vibgyor Gurugram 6A Student\n\n${note.content}`;
    if (note.checklist && note.checklist.length > 0) {
      text += `\n\nChecklist:\n` + note.checklist.map(c => `- [${c.completed ? 'x' : ' '}] ${c.text}`).join('\n');
    }
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${note.title.replace(/[^a-zA-Z0-9_-]/g, '_')}_note.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Add checklist item in modal
  const handleAddChecklistItem = () => {
    if (!newChecklistText.trim()) return;
    const newItem: NoteChecklistItem = {
      id: `chk_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      text: newChecklistText.trim(),
      completed: false,
    };
    setFormChecklist([...formChecklist, newItem]);
    setNewChecklistText('');
  };

  const handleRemoveChecklistItem = (id: string) => {
    setFormChecklist(formChecklist.filter(item => item.id !== id));
  };

  // Quick insertion helpers for content
  const insertFormatting = (prefix: string, suffix: string = '') => {
    setFormContent(prev => {
      return prev ? `${prev}\n${prefix} ${suffix}` : `${prefix} ${suffix}`;
    });
  };

  // Filtered and sorted notes
  const filteredNotes = useMemo(() => {
    return notes
      .filter(note => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = note.title.toLowerCase().includes(q);
          const matchContent = note.content.toLowerCase().includes(q);
          const matchSubject = note.subjectTag.toLowerCase().includes(q);
          const matchChecklist = note.checklist?.some(item => item.text.toLowerCase().includes(q));
          const matchAttachment = note.attachments?.some(att => att.name.toLowerCase().includes(q));
          if (!matchTitle && !matchContent && !matchSubject && !matchChecklist && !matchAttachment) {
            return false;
          }
        }
        if (selectedSubject !== 'All') {
          if (note.subjectTag.toLowerCase() !== selectedSubject.toLowerCase()) {
            return false;
          }
        }
        if (showPinnedOnly && !note.isPinned) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [notes, searchQuery, selectedSubject, showPinnedOnly]);

  // Statistics
  const stats = useMemo(() => {
    const total = notes.length;
    const pinned = notes.filter(n => n.isPinned).length;
    let totalTasks = 0;
    let completedTasks = 0;
    notes.forEach(n => {
      n.checklist?.forEach(c => {
        totalTasks++;
        if (c.completed) completedTasks++;
      });
    });
    return { total, pinned, totalTasks, completedTasks };
  }, [notes]);

  const formatNoteDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return 'Recently';
    }
  };

  const renderFileTypeIcon = (mimeType: string, name: string) => {
    if (mimeType.startsWith('video/') || /\.(mp4|webm|mov|m4v|avi|mkv)$/i.test(name)) {
      return <Video className="w-3.5 h-3.5 text-purple-600 shrink-0" />;
    }
    if (mimeType.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(name)) {
      return <Music className="w-3.5 h-3.5 text-emerald-600 shrink-0" />;
    }
    if (mimeType.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg|bmp|heic)$/i.test(name)) {
      return <ImageIcon className="w-3.5 h-3.5 text-sky-600 shrink-0" />;
    }
    if (/\.(pptx?|key|odp)$/i.test(name) || mimeType.includes('presentation')) {
      return <MonitorPlay className="w-3.5 h-3.5 text-amber-600 shrink-0" />;
    }
    if (/\.(zip|rar|7z|tar|gz)$/i.test(name) || mimeType.includes('zip') || mimeType.includes('compressed')) {
      return <FileArchive className="w-3.5 h-3.5 text-rose-600 shrink-0" />;
    }
    if (mimeType === 'application/pdf' || /\.pdf$/i.test(name) || /\.(docx?|txt|md|rtf|xlsx?|csv)$/i.test(name)) {
      return <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />;
    }
    return <FileIcon className="w-3.5 h-3.5 text-slate-500 shrink-0" />;
  };

  const totalAttachedBytes = useMemo(() => {
    return notes.reduce(
      (sum, note) => sum + (note.attachments?.reduce((s, att) => s + att.size, 0) || 0),
      0
    );
  }, [notes]);

  const totalEditorAttachmentBytes = useMemo(() => {
    return formAttachments.reduce((sum, att) => sum + att.size, 0);
  }, [formAttachments]);

  return (
    <div className="space-y-6 pb-12">
      {/* Saved confirmation toast */}
      {savedToast && (
        <div className="p-3.5 bg-emerald-900 text-white rounded-xl shadow-md border border-emerald-700 flex items-center justify-between gap-3 text-xs font-medium">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>{savedToast}</span>
          </div>
          <button
            onClick={() => setSavedToast(null)}
            className="text-emerald-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-semibold tracking-wide border border-indigo-400/20">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Private Personal Notebook • Saved Only On Your Device</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              My Personal Notes &amp; Study Hub
            </h1>
            <p className="text-sm text-indigo-100/90 leading-relaxed">
              Write and save revision summaries, homework checklists, and class reminders directly in the app. 
              Your notes stay private on your device—only you can see them, never anyone else.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => handleOpenNewNote()}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm rounded-xl shadow-md transition-all active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>New Note</span>
            </button>

            <button
              onClick={() => handleOpenNewNote({
                title: '📚 Weekly Revision & Homework Plan',
                content: 'Key revision focus areas for this week:\n- Review class worksheets\n- Clarify doubts with teacher in next session\n- Practice sample exercise problems',
                subject: 'Homework',
                color: 'blue',
                checklist: ['Math exercises 1 to 10', 'Science diagram practice', 'English reading chapter 5']
              })}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-medium text-xs rounded-xl border border-white/10 transition-colors"
              title="Start with a pre-formatted homework checklist template"
            >
              <ListTodo className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">Use Study Template</span>
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="mt-6 pt-6 border-t border-indigo-700/50 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <div className="text-xs text-indigo-200 font-medium">Saved Notes</div>
            <div className="text-xl font-bold mt-0.5 tabular-nums">{stats.total}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <div className="text-xs text-indigo-200 font-medium">Pinned Notes</div>
            <div className="text-xl font-bold mt-0.5 text-amber-300 tabular-nums">{stats.pinned}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <div className="text-xs text-indigo-200 font-medium">Study Tasks Done</div>
            <div className="text-xl font-bold mt-0.5 text-emerald-300 tabular-nums">
              {stats.completedTasks} <span className="text-xs text-indigo-200 font-normal">/ {stats.totalTasks}</span>
            </div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs text-indigo-200 font-medium">
              <span className="flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span>Device Storage</span>
              </span>
              {storageInfo.supported && storageInfo.usagePercent >= 80 && (
                <span className="text-[10px] font-bold text-amber-300">Low Space</span>
              )}
            </div>
            {storageInfo.supported ? (
              <>
                <div className="text-xs font-semibold text-white font-mono tabular-nums truncate">
                  {formatFileSize(storageInfo.usageBytes)} / {formatFileSize(storageInfo.quotaBytes)}
                </div>
                <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      storageInfo.usagePercent >= 90
                        ? 'bg-rose-400'
                        : storageInfo.usagePercent >= 80
                        ? 'bg-amber-400'
                        : 'bg-sky-400'
                    }`}
                    style={{ width: `${Math.max(2, storageInfo.usagePercent)}%` }}
                  />
                </div>
              </>
            ) : (
              <div className="text-xs font-semibold text-emerald-300 font-mono tabular-nums">
                {formatFileSize(totalAttachedBytes)} attached
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Control Bar: Search & Subject Filters */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search across titles, study notes, or checklists..."
              className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            onClick={() => setShowPinnedOnly(!showPinnedOnly)}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors shrink-0 w-full sm:w-auto justify-center ${
              showPinnedOnly
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Pin className={`w-3.5 h-3.5 ${showPinnedOnly ? 'fill-amber-500 text-amber-600' : ''}`} />
            <span>Pinned Only</span>
            {stats.pinned > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-amber-200 text-amber-900 rounded-full text-[10px]">
                {stats.pinned}
              </span>
            )}
          </button>
        </div>

        {/* Subject Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar text-xs">
          <span className="text-slate-400 font-medium flex items-center gap-1 pr-1 shrink-0">
            <Tag className="w-3 h-3" />
            <span>Subject:</span>
          </span>
          {PRESET_SUBJECTS.map((subject) => {
            const count = subject === 'All' 
              ? notes.length 
              : notes.filter(n => n.subjectTag.toLowerCase() === subject.toLowerCase()).length;
            
            return (
              <button
                key={subject}
                onClick={() => setSelectedSubject(subject)}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors shrink-0 flex items-center gap-1.5 ${
                  selectedSubject === subject
                    ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                <span>{subject}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedSubject === subject ? 'bg-indigo-700 text-white' : 'bg-slate-200 text-slate-600'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-4">
          <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto">
            <BookOpen className="w-7 h-7" />
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <h3 className="text-base font-bold text-slate-800">
              {searchQuery || selectedSubject !== 'All' || showPinnedOnly
                ? 'No notes match your filter'
                : 'No notes saved yet'}
            </h3>
            <p className="text-xs text-slate-500">
              {searchQuery || selectedSubject !== 'All' || showPinnedOnly
                ? 'Try resetting the subject filter or clearing your search keywords.'
                : 'Notes you write and save stay strictly private on your device—no one else can see them.'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            {(searchQuery || selectedSubject !== 'All' || showPinnedOnly) ? (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSubject('All');
                  setShowPinnedOnly(false);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
              >
                Clear Filters
              </button>
            ) : (
              <button
                onClick={() => handleOpenNewNote()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Write &amp; Save Your First Note</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNotes.map((note) => {
            const theme = COLOR_THEMES.find(t => t.id === note.colorTheme) || COLOR_THEMES[0];
            const hasChecklist = note.checklist && note.checklist.length > 0;
            const completedCount = note.checklist?.filter(c => c.completed).length || 0;
            const totalTasks = note.checklist?.length || 0;

            return (
              <div
                key={note.id}
                onClick={() => handleOpenEditNote(note)}
                className={`group relative rounded-xl border p-4 transition-all duration-200 flex flex-col justify-between cursor-pointer hover:shadow-md ${theme.bg} ${theme.border}`}
              >
                <div>
                  {/* Top Bar: Subject Badge & Pin Button */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${theme.badge}`}>
                      {note.subjectTag}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => handleTogglePin(note.id, e)}
                        className={`p-1.5 rounded-lg transition-colors hover:bg-white/80 ${
                          note.isPinned ? theme.pinActive : 'text-slate-400 hover:text-slate-600'
                        }`}
                        title={note.isPinned ? 'Unpin note' : 'Pin note to top'}
                      >
                        <Pin className={`w-4 h-4 ${note.isPinned ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1 mb-1.5">
                    {note.title}
                  </h3>

                  {/* Note Content preview */}
                  {note.content && (
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line line-clamp-4 font-normal mb-3">
                      {note.content}
                    </p>
                  )}

                  {/* Interactive Checklist inside card */}
                  {hasChecklist && (
                    <div className="mt-2 space-y-1.5 bg-white/70 rounded-lg p-2.5 border border-slate-200/60">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 mb-1">
                        <span className="flex items-center gap-1">
                          <CheckSquare className="w-3 h-3 text-indigo-500" />
                          <span>Checklist</span>
                        </span>
                        <span>{completedCount}/{totalTasks}</span>
                      </div>
                      
                      <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 rounded-full transition-all"
                          style={{ width: `${totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0}%` }}
                        />
                      </div>

                      <div className="space-y-1 pt-1 max-h-28 overflow-y-auto pr-1">
                        {note.checklist?.slice(0, 4).map((item) => (
                          <div
                            key={item.id}
                            onClick={(e) => handleToggleChecklist(note.id, item.id, e)}
                            className="flex items-center gap-2 text-xs py-0.5 px-1 rounded hover:bg-slate-100 transition-colors text-slate-700 cursor-pointer"
                          >
                            {item.completed ? (
                              <CheckSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            ) : (
                              <Square className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            )}
                            <span className={`truncate text-[11px] ${item.completed ? 'line-through text-slate-400' : ''}`}>
                              {item.text}
                            </span>
                          </div>
                        ))}
                        {(note.checklist?.length || 0) > 4 && (
                          <p className="text-[10px] text-slate-500 pl-1">
                            + {(note.checklist?.length || 0) - 4} more tasks...
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Attached Files on Card */}
                  {note.attachments && note.attachments.length > 0 && (
                    <div className="mt-2.5 space-y-1.5 bg-white/75 rounded-lg p-2.5 border border-slate-200/70">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                        <span className="flex items-center gap-1">
                          <Paperclip className="w-3 h-3 text-indigo-500" />
                          <span>Attached Files</span>
                        </span>
                        <span>{note.attachments.length}</span>
                      </div>
                      <div className="space-y-1">
                        {note.attachments.slice(0, 3).map((att) => (
                          <div
                            key={att.id}
                            onClick={(e) => handlePreviewAttachment(att, e)}
                            className="flex items-center justify-between gap-2 px-2 py-1 rounded-md bg-slate-50 hover:bg-indigo-50 border border-slate-200/80 text-[11px] transition-colors cursor-pointer"
                            title={`Click to view or download ${att.name}`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              {renderFileTypeIcon(att.mimeType, att.name)}
                              <span className="truncate font-medium text-slate-800">{att.name}</span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-[10px] text-slate-400 font-mono">{formatFileSize(att.size)}</span>
                              <button
                                type="button"
                                onClick={(e) => handleDownloadAttachment(att, e)}
                                className="p-0.5 text-slate-400 hover:text-indigo-600 rounded"
                                title={`Download ${att.name}`}
                              >
                                <Download className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                        {note.attachments.length > 3 && (
                          <p className="text-[10px] text-slate-500 pl-1">
                            + {note.attachments.length - 3} more file{note.attachments.length - 3 > 1 ? 's' : ''}...
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Footer: Metadata and Quick Action Icons */}
                <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-1 text-[11px]">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>{formatNoteDate(note.updatedAt)}</span>
                  </div>

                  <div className="flex items-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => handleCopyNote(note, e)}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
                      title="Copy note text"
                    >
                      {copiedNoteId === note.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      onClick={(e) => handleDownloadNote(note, e)}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
                      title="Download as text file (.txt)"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTargetId(note.id);
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                      title="Delete note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Editor Modal */}
      {isEditorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 md:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditorOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-[calc(100vw-1.25rem)] sm:max-w-2xl max-h-[92dvh] flex flex-col overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="shrink-0 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                    {editingNote ? 'Edit Note' : 'Write New Note'}
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                    Saved privately in the app — only visible on your device
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setFormPinned(!formPinned)}
                  className={`p-2 rounded-lg border transition-colors ${
                    formPinned 
                      ? 'bg-amber-100 border-amber-300 text-amber-700' 
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100'
                  }`}
                  title={formPinned ? 'Pinned to top' : 'Pin to top'}
                >
                  <Pin className={`w-4 h-4 ${formPinned ? 'fill-current' : ''}`} />
                </button>

                <button
                  onClick={() => setIsEditorOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain space-y-4 flex-1 min-w-0">
              {/* Title Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Note Title
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Mathematics Formula Sheet, Chemistry Lab Notes, Chapter 6 Summary..."
                  className="w-full px-3.5 py-2.5 text-base font-semibold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  autoFocus
                />
              </div>

              {/* Subject Tag & Color Theme Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Subject / Category
                  </label>
                  <select
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {PRESET_SUBJECTS.filter(s => s !== 'All').map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Note Color Theme
                  </label>
                  <div className="flex items-center gap-2 pt-1">
                    {COLOR_THEMES.map((theme) => (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => setFormColor(theme.id)}
                        className={`w-7 h-7 rounded-full ${theme.swatch} transition-transform ${
                          formColor === theme.id ? 'ring-2 ring-indigo-600 ring-offset-2 scale-110' : 'hover:scale-105'
                        }`}
                        title={theme.name}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Formatting Helper Bar */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2 pb-1 border-b border-slate-100 text-xs text-slate-600">
                <span className="text-[11px] font-semibold text-slate-400 mr-1">Quick Tools:</span>
                <button
                  type="button"
                  onClick={() => insertFormatting('•')}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 font-medium flex items-center gap-1"
                >
                  <List className="w-3 h-3" />
                  <span>Bullet</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('1.')}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 font-medium flex items-center gap-1"
                >
                  <ListOrdered className="w-3 h-3" />
                  <span>Numbered</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('📐 [Formula/Snippet]:')}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 font-medium flex items-center gap-1"
                >
                  <Code className="w-3 h-3" />
                  <span>Formula</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('⚠️ [Important Exam Note]:')}
                  className="px-2 py-1 bg-amber-100 hover:bg-amber-200 rounded text-amber-900 font-medium flex items-center gap-1"
                >
                  <Bookmark className="w-3 h-3" />
                  <span>Key Point</span>
                </button>
              </div>

              {/* Main Content Area */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Content &amp; Study Notes
                </label>
                <textarea
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Write your class explanations, test dates, lecture summaries, key ideas..."
                  rows={6}
                  className="w-full px-3.5 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans leading-relaxed"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  <span>Formatting: multiline plain text with bullets and formulas</span>
                  <span>{formContent.length} chars • {formContent.trim() ? formContent.trim().split(/\s+/).length : 0} words</span>
                </div>
              </div>

              {/* Study Checklist / Task Items */}
              <div className="pt-2 border-t border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Checklist &amp; Homework Items (Optional)
                </label>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newChecklistText}
                    onChange={(e) => setNewChecklistText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddChecklistItem();
                      }
                    }}
                    placeholder="Add an actionable study task or homework question..."
                    className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddChecklistItem}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors"
                  >
                    Add Task
                  </button>
                </div>

                {formChecklist.length > 0 && (
                  <div className="space-y-1.5 pt-1 max-h-36 overflow-y-auto">
                    {formChecklist.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setFormChecklist(formChecklist.map((c, i) => i === idx ? { ...c, completed: !c.completed } : c));
                          }}
                          className="flex items-center gap-2 text-left flex-1"
                        >
                          {item.completed ? (
                            <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                          <span className={item.completed ? 'line-through text-slate-400' : 'text-slate-800'}>
                            {item.text}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveChecklistItem(item.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* File Upload & Attachments Section */}
              <div className="pt-2 border-t border-slate-200 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Attach Files (No Size Limit · Any File Type)
                  </label>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold rounded-xl transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Files</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) {
                        void handleFilesAdded(e.target.files);
                      }
                      e.target.value = '';
                    }}
                  />
                </div>

                {/* Live Browser Storage Meter */}
                {storageInfo.supported && (
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-[11px]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                        <HardDrive className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>Browser Storage Usage</span>
                      </span>
                      <span className="font-mono tabular-nums text-slate-700">
                        {formatFileSize(storageInfo.usageBytes)} used · {formatFileSize(storageInfo.remainingBytes)} free
                        {totalEditorAttachmentBytes > 0 && ` · This note: ${formatFileSize(totalEditorAttachmentBytes)}`}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          storageInfo.usagePercent >= 90
                            ? 'bg-rose-500'
                            : storageInfo.usagePercent >= 80
                            ? 'bg-amber-500'
                            : 'bg-indigo-600'
                        }`}
                        style={{ width: `${Math.max(2, storageInfo.usagePercent)}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Dropzone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingFiles(true);
                  }}
                  onDragLeave={() => setIsDraggingFiles(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingFiles(false);
                    if (e.dataTransfer.files?.length) {
                      void handleFilesAdded(e.dataTransfer.files);
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
                    isDraggingFiles
                      ? 'border-indigo-500 bg-indigo-50/80'
                      : 'border-slate-300 bg-slate-50/70 hover:bg-slate-100/70'
                  }`}
                >
                  <div className="flex flex-col items-center gap-1">
                    <Paperclip className="w-5 h-5 text-indigo-500" />
                    <p className="text-xs font-semibold text-slate-700">
                      Click to choose files or drag &amp; drop here
                    </p>
                    <p className="text-[11px] text-slate-500">
                      No file size limit · Videos, screen recordings, large PDFs, slides, ZIP archives &amp; high-res scans (limited only by free device storage)
                    </p>
                  </div>
                </div>

                {quotaWarning && (
                  <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                    <span>{quotaWarning}</span>
                  </div>
                )}

                {fileError && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                    <span>{fileError}</span>
                  </div>
                )}

                {formAttachments.length > 0 && (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {formAttachments.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center justify-between gap-2 p-2 bg-white border border-slate-200 rounded-xl text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {renderFileTypeIcon(att.mimeType, att.name)}
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 truncate">{att.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{formatFileSize(att.size)}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handlePreviewAttachment(att)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="Preview file"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadAttachment(att)}
                            className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Download file"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveAttachment(att.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Remove attachment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="shrink-0 px-4 sm:px-6 py-3.5 sm:py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2.5">
              <span className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Saved privately on your device</span>
              </span>

              <div className="flex items-center gap-2.5 ml-auto">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSavingNote}
                  onClick={handleSaveNote}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSavingNote ? 'Saving...' : editingNote ? 'Save Changes' : 'Save Note'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTargetId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteTargetId(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl max-w-[calc(100vw-1.5rem)] sm:max-w-sm w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-6 space-y-4 my-auto">
            <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-slate-900">Delete this note?</h3>
              <p className="text-xs text-slate-500">
                This note will be permanently removed from your personal notebook. This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setDeleteTargetId(null)}
                className="flex-1 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Keep Note
              </button>
              <button
                onClick={() => handleDeleteNote(deleteTargetId)}
                className="flex-1 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors shadow-sm"
              >
                Delete Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* File Preview Modal */}
      {previewData && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-2.5 sm:p-4 md:p-6 bg-slate-950/75 backdrop-blur-sm overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePreview();
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-[calc(100vw-1.25rem)] sm:max-w-3xl max-h-[92dvh] flex flex-col overflow-hidden my-auto">
            <div className="shrink-0 px-4 sm:px-6 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                {renderFileTypeIcon(previewData.attachment.mimeType, previewData.attachment.name)}
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {previewData.attachment.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {formatFileSize(previewData.attachment.size)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleDownloadAttachment(previewData.attachment)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={closePreview}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
                  title="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 bg-slate-100/60 flex items-center justify-center min-h-[240px]">
              {previewData.attachment.mimeType.startsWith('image/') ||
              /\.(png|jpe?g|gif|webp|svg|bmp)$/i.test(previewData.attachment.name) ? (
                <img
                  src={previewData.url}
                  alt={previewData.attachment.name}
                  className="max-w-full max-h-[65dvh] object-contain rounded-xl shadow-sm bg-white"
                />
              ) : previewData.attachment.mimeType.startsWith('video/') ||
                /\.(mp4|webm|mov|m4v|ogg)$/i.test(previewData.attachment.name) ? (
                <video
                  src={previewData.url}
                  controls
                  playsInline
                  className="w-full max-h-[65dvh] rounded-xl shadow-sm bg-black"
                />
              ) : previewData.attachment.mimeType.startsWith('audio/') ||
                /\.(mp3|wav|m4a|aac|flac)$/i.test(previewData.attachment.name) ? (
                <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4 shadow-sm">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <Music className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-900 break-all">
                    {previewData.attachment.name}
                  </p>
                  <audio src={previewData.url} controls className="w-full" />
                </div>
              ) : previewData.attachment.mimeType === 'application/pdf' ||
                /\.pdf$/i.test(previewData.attachment.name) ? (
                <div className="w-full space-y-2">
                  <iframe
                    src={previewData.url}
                    title={previewData.attachment.name}
                    className="w-full h-[60dvh] rounded-xl border border-slate-200 bg-white"
                  />
                  <div className="flex justify-center">
                    <a
                      href={previewData.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open PDF in full tab</span>
                    </a>
                  </div>
                </div>
              ) : previewData.textContent !== undefined ? (
                <pre className="w-full max-h-[60dvh] overflow-auto p-4 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-800 whitespace-pre-wrap break-words">
                  {previewData.textContent}
                </pre>
              ) : (
                <div className="text-center space-y-3 py-8 max-w-sm">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                    <FileText className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-900 break-all">
                      {previewData.attachment.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Preview is not available for this file type in the browser. Click Download to open it on your device.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadAttachment(previewData.attachment)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download File</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
