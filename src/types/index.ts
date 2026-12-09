export interface StudentAccount {
  id: string;
  username: string;
  password: string; // Plaintext for easy review by class teacher / admin as requested
  fullName: string;
  rollNumber: string;
  role: 'student' | 'class_rep' | 'teacher';
  avatar: string;
  bio: string;
  statusText: string;
  isOnline: boolean;
  grade: string;
  isAppCreator?: boolean; // Tag for app creator BE_unspeakable
  isBanned?: boolean;
  bannedAt?: string;
  bannedBy?: string;
  banReason?: string; // Reason/note written by BE_unspeakable
}

export interface ChatGroup {
  id: string;
  name: string;
  description?: string;
  createdBy: string;
  createdAt: string;
  memberIds: string[]; // List of student IDs invited to this group
  isGeneral?: boolean; // General group is visible to all and cannot be removed
  deletedForUserIds?: string[]; // IDs of users who deleted this group for themselves
}

export interface ChatMessage {
  id: string;
  channelId: string; // 'general' | group id 'grp_...' | direct DM channel id
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: string;
  isAudio?: boolean;
  audioDuration?: string;
  audioUrl?: string; // Base64 audio data URI for serverless voice notes
  reactions?: { [emoji: string]: number };
  deletedForUserIds?: string[]; // IDs of users who deleted this message for themselves only
}

export interface HolidayItem {
  id: string;
  title: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  startDayName?: string; // e.g. Friday, Monday
  endDayName?: string;
  durationDays: number;
  category: 'public' | 'break' | 'festival' | 'exam_prep' | 'state' | 'national' | 'city';
  holidayType?: 'STATE HOLIDAY' | 'NATIONAL HOLIDAY' | 'CITY HOLIDAY' | string;
  description: string;
  isConfirmed: boolean;
}

export interface CanteenMenuItem {
  id: string;
  name: string;
  category: 'breakfast' | 'lunch' | 'snacks' | 'beverages';
  price: number;
  description: string;
  dietary: ('vegetarian' | 'vegan' | 'gluten_free' | 'dairy_free' | 'high_protein')[];
  available: boolean;
  isSpecialToday?: boolean;
  calories?: number;
  prepTimeMinutes?: number;
}

export interface ClassNotice {
  id: string;
  title: string;
  category: 'urgent' | 'academic' | 'event' | 'canteen';
  content: string;
  author: string;
  date: string;
}

export interface NoteChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface NoteAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  addedAt: string;
}

export type NoteColorTheme = 'amber' | 'blue' | 'emerald' | 'purple' | 'rose' | 'slate';

export interface StudentNote {
  id: string;
  studentId?: string;
  title: string;
  content: string;
  subjectTag: string; // e.g. 'General', 'Mathematics', 'Science', 'English', 'Exam Prep', 'Homework', 'Personal'
  colorTheme: NoteColorTheme;
  isPinned: boolean;
  checklist?: NoteChecklistItem[];
  attachments?: NoteAttachment[];
  createdAt: string;
  updatedAt: string;
}
