import { StudentAccount, HolidayItem, CanteenMenuItem, ChatMessage, ClassNotice, ChatGroup, StudentNote } from '../types';
import { INITIAL_STUDENTS, INITIAL_HOLIDAYS, INITIAL_CANTEEN_MENU, INITIAL_MESSAGES, INITIAL_NOTICES, INITIAL_GROUPS } from '../data/initialData';
import { realtimeComms } from '../utils/broadcast';
import { noteFileStorage } from './noteFileStorage';

const STORAGE_KEYS = {
  CURRENT_USER: 'classmate_current_user_v1',
  STUDENTS: 'classmate_students_v1',
  HOLIDAYS: 'classmate_holidays_v1',
  CANTEEN: 'classmate_canteen_v1',
  MESSAGES: 'classmate_messages_v1',
  NOTICES: 'classmate_notices_v1',
  GROUPS: 'classmate_groups_v1',
  BANNED_USERS: 'classmate_banned_users_v1',
  NOTES: 'classmate_personal_notes_v1',
};

export const storageService = {
  // Current user session
  getCurrentUser(): StudentAccount | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setCurrentUser(user: StudentAccount | null): void {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  // Banned Users
  getBannedUserIds(): string[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BANNED_USERS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  banUser(studentId: string, bannerUsername: string, banReason?: string): { success: boolean; error?: string } {
    if (bannerUsername.toLowerCase() !== 'be_unspeakable') {
      return { success: false, error: 'Only the account BE_unspeakable has the authority to ban people.' };
    }
    const banned = this.getBannedUserIds();
    if (!banned.includes(studentId)) {
      banned.push(studentId);
      localStorage.setItem(STORAGE_KEYS.BANNED_USERS, JSON.stringify(banned));
    }
    const note = banReason?.trim() || 'Suspended by BE_unspeakable for inappropriate conduct in chat & talk lounge.';
    const students = this.getStudents().map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          isBanned: true,
          bannedBy: 'BE_unspeakable',
          bannedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          banReason: note,
        };
      }
      return s;
    });
    this.saveStudents(students);
    try {
      realtimeComms.publish({
        type: 'USER_BAN_CHANGE',
        studentId,
        isBanned: true,
        bannedBy: 'BE_unspeakable',
        banReason: note,
      });
    } catch {}
    return { success: true };
  },

  unbanUser(studentId: string, bannerUsername: string): { success: boolean; error?: string } {
    if (bannerUsername.toLowerCase() !== 'be_unspeakable') {
      return { success: false, error: 'Only the account BE_unspeakable has the authority to unban people.' };
    }
    const banned = this.getBannedUserIds().filter(id => id !== studentId);
    localStorage.setItem(STORAGE_KEYS.BANNED_USERS, JSON.stringify(banned));
    const students = this.getStudents().map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          isBanned: false,
          bannedBy: undefined,
          bannedAt: undefined,
          banReason: undefined,
        };
      }
      return s;
    });
    this.saveStudents(students);
    try {
      realtimeComms.publish({
        type: 'USER_BAN_CHANGE',
        studentId,
        isBanned: false,
      });
    } catch {}
    return { success: true };
  },

  isUserBanned(studentId: string): boolean {
    const banned = this.getBannedUserIds();
    return banned.includes(studentId);
  },

  // Student accounts
  getStudents(): StudentAccount[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.STUDENTS);
      let parsed: StudentAccount[] = data ? JSON.parse(data) : [];

      // Remove legacy demo accounts and removed accounts (Aarav Sharma, Ananya Verma, Advait Patel)
      const removedAccounts = ['aarav_sharma', 'ananya_verma', 'advait_patel', 'alex.rivera', 'emma.watson', 'rahul.sharma', 'sophia.chen', 'marcus.j', 'teacher.davis', 'teacher.smith'];
      const removedIds = ['std_aarav', 'std_ananya', 'std_advait', 'std_01', 'std_02', 'std_03', 'std_04', 'std_05', 'std_06'];
      const filtered = parsed.filter(s => {
        const u = s.username.toLowerCase();
        if (removedAccounts.includes(u) || removedIds.includes(s.id)) return false;
        if (u === 'be_unspeakable' || u === 'kayan') return true;
        return s.id.startsWith('std_');
      });

      let updated = [...filtered];

      // Ensure BE_unspeakable exists
      const hasRoblox = updated.some(s => s.username.toLowerCase() === 'be_unspeakable');
      if (!hasRoblox) {
        const robloxAccount = INITIAL_STUDENTS.find(s => s.username.toLowerCase() === 'be_unspeakable');
        if (robloxAccount) {
          updated.unshift(robloxAccount);
        }
      }

      // Ensure all INITIAL_STUDENTS exist in storage and passwords stay synchronized
      for (const initStudent of INITIAL_STUDENTS) {
        const existingIdx = updated.findIndex(s => s.id === initStudent.id || s.username.toLowerCase() === initStudent.username.toLowerCase());
        if (existingIdx === -1) {
          updated.push(initStudent);
        } else {
          updated[existingIdx] = {
            ...initStudent,
            ...updated[existingIdx],
            password: initStudent.password,
            username: initStudent.username,
            fullName: initStudent.fullName,
          };
        }
      }

      if (updated.length === 0) {
        updated = INITIAL_STUDENTS;
      }

      // Mark current user as online
      const currentUser = this.getCurrentUser();
      if (currentUser) {
        updated = updated.map(s => s.id === currentUser.id ? { ...s, isOnline: true } : s);
      }

      // Sync banned flags & app creator tag
      const bannedList = this.getBannedUserIds();
      updated = updated.map(s => {
        const isAppCreator = s.username.toLowerCase() === 'be_unspeakable';
        // If avatar is the old placeholder Unsplash photo or empty, update to graduation hat
        const avatar = (!s.avatar || s.avatar.includes('photo-') || s.avatar.includes('unsplash')) ? '/graduation-cap-avatar.svg' : s.avatar;
        return {
          ...s,
          avatar,
          isAppCreator: isAppCreator || !!s.isAppCreator,
          isBanned: bannedList.includes(s.id) || !!s.isBanned,
        };
      });

      this.saveStudents(updated);
      return updated;
    } catch {
      return INITIAL_STUDENTS;
    }
  },

  registerStudent(account: { username: string; password: string; fullName: string; avatar?: string }): { success: boolean; user?: StudentAccount; error?: string } {
    const students = this.getStudents();
    const cleanUser = account.username.trim().toLowerCase();
    
    if (students.some(s => s.username.toLowerCase() === cleanUser)) {
      return { success: false, error: 'Username already taken. Please choose another username.' };
    }

    const newStudent: StudentAccount = {
      id: `std_${Date.now()}`,
      username: account.username.trim(),
      password: account.password.trim(),
      fullName: account.fullName.trim(),
      rollNumber: `CS-${Math.floor(600 + Math.random() * 99)}`,
      role: 'student',
      avatar: account.avatar || '/graduation-cap-avatar.svg',
      bio: 'Class 6-A Student',
      statusText: '',
      isOnline: true,
      grade: 'Class 6-A',
    };

    const updated = [...students, newStudent];
    this.saveStudents(updated);
    this.setCurrentUser(newStudent);
    return { success: true, user: newStudent };
  },

  saveStudents(students: StudentAccount[]): void {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  },

  authenticate(username: string, password: string): { success: boolean; user?: StudentAccount; error?: string } {
    const students = this.getStudents();
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    const matched = students.find(
      s => s.username.toLowerCase() === cleanUser && s.password === cleanPass
    );

    if (matched) {
      this.setCurrentUser(matched);
      return { success: true, user: matched };
    }
    return { success: false, error: 'Invalid username or password. Please verify credentials.' };
  },

  addStudent(account: Omit<StudentAccount, 'id'>): StudentAccount {
    const students = this.getStudents();
    const newStudent: StudentAccount = {
      ...account,
      id: `std_${Date.now()}`,
    };
    const updated = [...students, newStudent];
    this.saveStudents(updated);
    return newStudent;
  },

  updateStudent(student: StudentAccount): void {
    const students = this.getStudents();
    const updated = students.map(s => (s.id === student.id ? student : s));
    this.saveStudents(updated);

    const currentUser = this.getCurrentUser();
    if (currentUser && currentUser.id === student.id) {
      this.setCurrentUser(student);
    }
  },

  deleteStudent(id: string): void {
    const students = this.getStudents();
    const updated = students.filter(s => s.id !== id);
    this.saveStudents(updated);
  },

  // Holidays
  getHolidays(): HolidayItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.HOLIDAYS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.HOLIDAYS, JSON.stringify(INITIAL_HOLIDAYS));
        return INITIAL_HOLIDAYS;
      }
      const parsed: HolidayItem[] = JSON.parse(data);
      // If previous placeholder list was stored (< 20 items or missing MAHA-ASHTAMI), refresh to official list
      const hasOfficial = parsed.some(h => h.title.includes('MAHA-ASHTAMI') || h.title.includes('GOOD FRIDAY'));
      if (parsed.length < 20 || !hasOfficial) {
        localStorage.setItem(STORAGE_KEYS.HOLIDAYS, JSON.stringify(INITIAL_HOLIDAYS));
        return INITIAL_HOLIDAYS;
      }
      return parsed;
    } catch {
      return INITIAL_HOLIDAYS;
    }
  },

  saveHolidays(holidays: HolidayItem[]): void {
    localStorage.setItem(STORAGE_KEYS.HOLIDAYS, JSON.stringify(holidays));
  },

  addHoliday(holiday: Omit<HolidayItem, 'id'>): HolidayItem {
    const holidays = this.getHolidays();
    const newHoliday: HolidayItem = {
      ...holiday,
      id: `hol_${Date.now()}`,
    };
    const updated = [...holidays, newHoliday];
    this.saveHolidays(updated);
    return newHoliday;
  },

  updateHoliday(holiday: HolidayItem): void {
    const holidays = this.getHolidays();
    const updated = holidays.map(h => (h.id === holiday.id ? holiday : h));
    this.saveHolidays(updated);
  },

  deleteHoliday(id: string): void {
    const holidays = this.getHolidays();
    const updated = holidays.filter(h => h.id !== id);
    this.saveHolidays(updated);
  },

  // Canteen Menu
  getCanteenMenu(): CanteenMenuItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CANTEEN);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.CANTEEN, JSON.stringify(INITIAL_CANTEEN_MENU));
        return INITIAL_CANTEEN_MENU;
      }
      const parsed: CanteenMenuItem[] = JSON.parse(data);
      // Auto-refresh if outdated generic mock data
      if (parsed.some(item => item.name.includes('Artisan Fusilli'))) {
        localStorage.setItem(STORAGE_KEYS.CANTEEN, JSON.stringify(INITIAL_CANTEEN_MENU));
        return INITIAL_CANTEEN_MENU;
      }
      return parsed;
    } catch {
      return INITIAL_CANTEEN_MENU;
    }
  },

  saveCanteenMenu(menu: CanteenMenuItem[]): void {
    localStorage.setItem(STORAGE_KEYS.CANTEEN, JSON.stringify(menu));
  },

  addCanteenItem(item: Omit<CanteenMenuItem, 'id'>): CanteenMenuItem {
    const menu = this.getCanteenMenu();
    const newItem: CanteenMenuItem = {
      ...item,
      id: `can_${Date.now()}`,
    };
    const updated = [...menu, newItem];
    this.saveCanteenMenu(updated);
    return newItem;
  },

  updateCanteenItem(item: CanteenMenuItem): void {
    const menu = this.getCanteenMenu();
    const updated = menu.map(m => (m.id === item.id ? item : m));
    this.saveCanteenMenu(updated);
  },

  deleteCanteenItem(id: string): void {
    const menu = this.getCanteenMenu();
    const updated = menu.filter(m => m.id !== id);
    this.saveCanteenMenu(updated);
  },

  // Chat Groups
  getGroups(): ChatGroup[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.GROUPS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(INITIAL_GROUPS));
        return INITIAL_GROUPS;
      }
      const parsed: ChatGroup[] = JSON.parse(data);
      // Remove any legacy 'homework' or 'projects' groups
      const filtered = parsed.filter(g => g.id !== 'homework' && g.id !== 'projects');
      
      let updated = [...filtered];
      // Ensure all default INITIAL_GROUPS (General Group, Announcements Group, Boys Group, Girls Group) are present
      const removedStudentIds = ['std_aarav', 'std_ananya', 'std_advait'];
      for (const initGrp of INITIAL_GROUPS) {
        const idx = updated.findIndex((g: ChatGroup) => g.id === initGrp.id);
        if (idx === -1) {
          updated.push(initGrp);
        } else {
          // Merge memberIds so newly added accounts are present, excluding removed students
          let mergedMembers = Array.from(new Set([...updated[idx].memberIds, ...initGrp.memberIds]))
            .filter((id: string) => !removedStudentIds.includes(id));
          if (initGrp.id === 'boys-group' || initGrp.id === 'girls-group') {
            mergedMembers = [...initGrp.memberIds];
          }
          // Default groups should never be hidden for the default members
          const cleanedDeletedFor = (updated[idx].deletedForUserIds || []).filter((uid: string) => !initGrp.memberIds.includes(uid));
          updated[idx] = {
            ...initGrp,
            ...updated[idx],
            name: initGrp.name,
            description: initGrp.description,
            memberIds: mergedMembers,
            isGeneral: initGrp.isGeneral,
            deletedForUserIds: cleanedDeletedFor,
          };
        }
      }
      this.saveGroups(updated);
      return updated;
    } catch {
      return INITIAL_GROUPS;
    }
  },

  saveGroups(groups: ChatGroup[]): void {
    localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
  },

  createGroup(group: { name: string; description?: string; creatorId: string; memberIds: string[] }): ChatGroup {
    const groups = this.getGroups();
    const newGroup: ChatGroup = {
      id: `grp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: group.name.trim().toLowerCase().replace(/\s+/g, '-'),
      description: group.description?.trim() || '',
      createdBy: group.creatorId,
      createdAt: new Date().toLocaleDateString(),
      // Creator is always a member
      memberIds: Array.from(new Set([...group.memberIds, group.creatorId])),
      isGeneral: false,
    };
    const updated = [...groups, newGroup];
    this.saveGroups(updated);
    try {
      realtimeComms.publish({ type: 'GROUP_CREATED', payload: newGroup });
    } catch {}
    return newGroup;
  },

  addMembersToGroup(groupId: string, newMemberIds: string[]): ChatGroup | null {
    const groups = this.getGroups();
    let updatedGroup: ChatGroup | null = null;
    const updated = groups.map(g => {
      if (g.id === groupId) {
        const combined = Array.from(new Set([...g.memberIds, ...newMemberIds]));
        updatedGroup = { ...g, memberIds: combined };
        return updatedGroup;
      }
      return g;
    });
    if (updatedGroup) {
      this.saveGroups(updated);
      try {
        realtimeComms.publish({ type: 'GROUP_UPDATED', payload: updatedGroup });
      } catch {}
    }
    return updatedGroup;
  },

  // Default groups cannot be deleted by anyone
  isDefaultGroup(groupId: string): boolean {
    const DEFAULT_GROUP_IDS = ['general', 'announcements', 'boys-group', 'girls-group'];
    return DEFAULT_GROUP_IDS.includes(groupId);
  },

  // Delete group for everyone (Group owner only) - Default groups CANNOT be deleted
  deleteGroupForEveryone(groupId: string, requestingUserId: string): boolean {
    if (this.isDefaultGroup(groupId)) return false;
    const groups = this.getGroups();
    const group = groups.find(g => g.id === groupId);
    if (!group) return false;
    if (group.createdBy !== requestingUserId) return false;

    const filtered = groups.filter(g => g.id !== groupId);
    this.saveGroups(filtered);

    // Clean up messages in this group
    try {
      const messages = this.getMessages();
      const updatedMessages = messages.filter(m => m.channelId !== groupId);
      if (updatedMessages.length !== messages.length) {
        this.saveMessages(updatedMessages);
      }
    } catch {}

    try {
      realtimeComms.publish({ type: 'GROUP_DELETED', groupId });
    } catch {}

    return true;
  },

  // Delete group for current user only (non-creator) - Default groups CANNOT be deleted
  deleteGroupForUser(groupId: string, userId: string): boolean {
    if (this.isDefaultGroup(groupId)) return false;
    const groups = this.getGroups();
    const group = groups.find(g => g.id === groupId);
    if (!group) return false;

    const updated = groups.map(g => {
      if (g.id === groupId) {
        const deletedFor = Array.from(new Set([...(g.deletedForUserIds || []), userId]));
        const remainingMembers = g.memberIds.filter(id => id !== userId);
        return {
          ...g,
          memberIds: remainingMembers,
          deletedForUserIds: deletedFor,
        };
      }
      return g;
    });

    this.saveGroups(updated);
    try {
      const updatedGroup = updated.find(g => g.id === groupId);
      if (updatedGroup) {
        realtimeComms.publish({ type: 'GROUP_UPDATED', payload: updatedGroup });
      }
    } catch {}
    return true;
  },

  // Leave group anytime - Default groups CANNOT be left
  leaveGroup(groupId: string, userId: string): boolean {
    if (this.isDefaultGroup(groupId)) return false;
    const groups = this.getGroups();
    const group = groups.find(g => g.id === groupId);
    if (!group) return false;

    const updated = groups.map(g => {
      if (g.id === groupId) {
        return {
          ...g,
          memberIds: g.memberIds.filter(id => id !== userId),
        };
      }
      return g;
    });

    this.saveGroups(updated);
    try {
      const updatedGroup = updated.find(g => g.id === groupId);
      if (updatedGroup) {
        realtimeComms.publish({ type: 'GROUP_UPDATED', payload: updatedGroup });
      }
    } catch {}
    return true;
  },

  // Owner removes a member from the group
  removeMemberFromGroup(groupId: string, memberIdToRemove: string, requestingUserId: string): ChatGroup | null {
    if (groupId === 'general') return null;
    const groups = this.getGroups();
    const group = groups.find(g => g.id === groupId);
    if (!group) return null;
    if (group.createdBy !== requestingUserId) return null;
    if (memberIdToRemove === requestingUserId) return null;

    let updatedGroup: ChatGroup | null = null;
    const updated = groups.map(g => {
      if (g.id === groupId) {
        const remaining = g.memberIds.filter(id => id !== memberIdToRemove);
        updatedGroup = { ...g, memberIds: remaining };
        return updatedGroup;
      }
      return g;
    });

    if (updatedGroup) {
      this.saveGroups(updated);
      try {
        realtimeComms.publish({ type: 'GROUP_UPDATED', payload: updatedGroup });
      } catch {}
    }
    return updatedGroup;
  },

  // Custom Personal Nicknames (Private per user: studentId -> { targetStudentId: nickname })
  getCustomNicknames(studentId: string): Record<string, string> {
    try {
      const key = `school_portal_custom_nicknames_${studentId}`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  },

  setCustomNickname(studentId: string, targetStudentId: string, nickname: string): void {
    try {
      const key = `school_portal_custom_nicknames_${studentId}`;
      const existing = this.getCustomNicknames(studentId);
      const trimmed = nickname.trim();
      if (!trimmed) {
        delete existing[targetStudentId];
      } else {
        existing[targetStudentId] = trimmed;
      }
      localStorage.setItem(key, JSON.stringify(existing));
    } catch {}
  },

  removeCustomNickname(studentId: string, targetStudentId: string): void {
    try {
      const key = `school_portal_custom_nicknames_${studentId}`;
      const existing = this.getCustomNicknames(studentId);
      delete existing[targetStudentId];
      localStorage.setItem(key, JSON.stringify(existing));
    } catch {}
  },

  // Owner can change group name for everyone
  updateGroupNameForEveryone(groupId: string, newName: string, requestingUserId: string): ChatGroup | null {
    if (groupId === 'general') return null;
    const groups = this.getGroups();
    const group = groups.find(g => g.id === groupId);
    if (!group || group.isGeneral) return null;
    if (group.createdBy !== requestingUserId) return null;

    const trimmed = newName.trim().toLowerCase().replace(/\s+/g, '-');
    if (!trimmed) return null;

    let updatedGroup: ChatGroup | null = null;
    const updated = groups.map(g => {
      if (g.id === groupId) {
        updatedGroup = { ...g, name: trimmed };
        return updatedGroup;
      }
      return g;
    });

    if (updatedGroup) {
      this.saveGroups(updated);
      try {
        realtimeComms.publish({ type: 'GROUP_UPDATED', payload: updatedGroup });
      } catch {}
    }
    return updatedGroup;
  },

  // People can name the group for themself which others cannot see (Private per user)
  getCustomGroupNames(studentId: string): Record<string, string> {
    try {
      const key = `school_portal_custom_group_names_${studentId}`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  },

  setCustomGroupName(studentId: string, groupId: string, customName: string): void {
    try {
      const key = `school_portal_custom_group_names_${studentId}`;
      const existing = this.getCustomGroupNames(studentId);
      const trimmed = customName.trim();
      if (!trimmed) {
        delete existing[groupId];
      } else {
        existing[groupId] = trimmed;
      }
      localStorage.setItem(key, JSON.stringify(existing));
    } catch {}
  },

  removeCustomGroupName(studentId: string, groupId: string): void {
    try {
      const key = `school_portal_custom_group_names_${studentId}`;
      const existing = this.getCustomGroupNames(studentId);
      delete existing[groupId];
      localStorage.setItem(key, JSON.stringify(existing));
    } catch {}
  },

  // People can block and unblock each other
  // Blocked classmates (Private per student + Reciprocal detection so blocked user gets to know)
  getBlockRegistry(): Array<{ blockerId: string; blockedId: string; timestamp: string }> {
    try {
      const data = localStorage.getItem('school_portal_block_registry_v1');
      if (data) return JSON.parse(data);
      // Migrate from any existing per-user keys
      const registry: Array<{ blockerId: string; blockedId: string; timestamp: string }> = [];
      const students = this.getStudents();
      for (const s of students) {
        const userBlocked = this.getBlockedUserIds(s.id);
        for (const bId of userBlocked) {
          registry.push({ blockerId: s.id, blockedId: bId, timestamp: new Date().toISOString() });
        }
      }
      localStorage.setItem('school_portal_block_registry_v1', JSON.stringify(registry));
      return registry;
    } catch {
      return [];
    }
  },

  getBlockedUserIds(studentId: string): string[] {
    try {
      const key = `school_portal_blocked_users_${studentId}`;
      const data = localStorage.getItem(key);
      if (data) return JSON.parse(data);
      // Check from block registry
      const reg = this.getBlockRegistry();
      return reg.filter(r => r.blockerId === studentId).map(r => r.blockedId);
    } catch {
      return [];
    }
  },

  // Returns list of students who have blocked this student
  // "the person who got blocked will get to know that he got blocked."
  getBlockersOfUser(studentId: string): string[] {
    try {
      const reg = this.getBlockRegistry();
      const blockers = reg.filter(r => r.blockedId === studentId).map(r => r.blockerId);
      // Fallback check all students' local keys in case
      const students = this.getStudents();
      for (const s of students) {
        if (s.id !== studentId) {
          const userBlocked = this.getBlockedUserIds(s.id);
          if (userBlocked.includes(studentId) && !blockers.includes(s.id)) {
            blockers.push(s.id);
          }
        }
      }
      return blockers;
    } catch {
      return [];
    }
  },

  isBlockedByUser(myId: string, otherUserId: string): boolean {
    return this.getBlockersOfUser(myId).includes(otherUserId);
  },

  blockUser(studentId: string, targetStudentId: string, blockerName?: string): void {
    try {
      const key = `school_portal_blocked_users_${studentId}`;
      const blocked = this.getBlockedUserIds(studentId);
      if (!blocked.includes(targetStudentId)) {
        const updated = [...blocked, targetStudentId];
        localStorage.setItem(key, JSON.stringify(updated));
      }

      // Update registry
      const reg = this.getBlockRegistry();
      if (!reg.some(r => r.blockerId === studentId && r.blockedId === targetStudentId)) {
        const updatedReg = [...reg, { blockerId: studentId, blockedId: targetStudentId, timestamp: new Date().toISOString() }];
        localStorage.setItem('school_portal_block_registry_v1', JSON.stringify(updatedReg));
      }

      try {
        realtimeComms.publish({
          type: 'USER_BLOCKED',
          blockerId: studentId,
          blockedId: targetStudentId,
          blockerName,
        });
      } catch {}
    } catch {}
  },

  unblockUser(studentId: string, targetStudentId: string): void {
    try {
      const key = `school_portal_blocked_users_${studentId}`;
      const blocked = this.getBlockedUserIds(studentId);
      const updated = blocked.filter(id => id !== targetStudentId);
      localStorage.setItem(key, JSON.stringify(updated));

      // Update registry
      const reg = this.getBlockRegistry();
      const updatedReg = reg.filter(r => !(r.blockerId === studentId && r.blockedId === targetStudentId));
      localStorage.setItem('school_portal_block_registry_v1', JSON.stringify(updatedReg));

      try {
        realtimeComms.publish({
          type: 'USER_UNBLOCKED',
          blockerId: studentId,
          blockedId: targetStudentId,
        });
      } catch {}
    } catch {}
  },

  isUserBlocked(studentId: string, targetStudentId: string): boolean {
    return this.getBlockedUserIds(studentId).includes(targetStudentId);
  },

  // Chat Messages
  getMessages(): ChatMessage[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      if (!data) {
        return [];
      }
      const parsed: ChatMessage[] = JSON.parse(data);
      // Clean out any legacy demo messages (e.g. msg_01..05, demo student names)
      const cleaned = parsed.filter(m => {
        const isDemoId = ['msg_01', 'msg_02', 'msg_03', 'msg_04', 'msg_05'].includes(m.id);
        const isDemoSender = ['std_01', 'std_02', 'std_03', 'std_04', 'std_05', 'std_06', 'std_classmate'].includes(m.senderId);
        const isDemoName = ['Alex Rivera', 'Emma Watson', 'Sophia Chen', 'Marcus Johnson', 'Mrs. Davis', 'Class 6-A Member'].includes(m.senderName);
        return !isDemoId && !isDemoSender && !isDemoName;
      });
      if (cleaned.length !== parsed.length) {
        this.saveMessages(cleaned);
      }
      return cleaned;
    } catch {
      return [];
    }
  },

  saveMessages(messages: ChatMessage[]): void {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  },

  addMessage(msg: Omit<ChatMessage, 'id' | 'timestamp'>): ChatMessage | null {
    // Prevent banned users from sending messages
    if (this.isUserBanned(msg.senderId)) {
      return null;
    }

    // Strict rule: only BE_unspeakable can write text in the announcements group
    if (msg.channelId === 'announcements') {
      const sender = this.getStudents().find(s => s.id === msg.senderId);
      if (sender && sender.username.toLowerCase() !== 'be_unspeakable') {
        return null;
      }
    }

    const messages = this.getMessages();
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const mins = now.getMinutes().toString().padStart(2, '0');
    const newMsg: ChatMessage = {
      ...msg,
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: `${hours}:${mins}`,
      reactions: {},
    };
    const updated = [...messages, newMsg];
    this.saveMessages(updated);
    // Broadcast instantly to other tabs/windows without server!
    try {
      realtimeComms.publish({ type: 'NEW_MESSAGE', payload: newMsg });
    } catch {
      // ignore
    }
    return newMsg;
  },

  toggleReaction(messageId: string, emoji: string): void {
    const messages = this.getMessages();
    const updated = messages.map(m => {
      if (m.id === messageId) {
        const reactions = { ...(m.reactions || {}) };
        reactions[emoji] = (reactions[emoji] || 0) + 1;
        return { ...m, reactions };
      }
      return m;
    });
    this.saveMessages(updated);
  },

  // Delete message for everyone ("delete the message for everyone and people can delete voice messages in the same way")
  deleteMessageForEveryone(messageId: string, requestingUserId: string): boolean {
    const messages = this.getMessages();
    const target = messages.find(m => m.id === messageId);
    if (!target) return false;

    // Strict requirement: "people can only delete there own messages for everyone."
    if (target.senderId !== requestingUserId) {
      return false;
    }

    const updated = messages.filter(m => m.id !== messageId);
    this.saveMessages(updated);

    try {
      realtimeComms.publish({
        type: 'DELETE_MESSAGE',
        messageId,
        channelId: target.channelId,
        forEveryone: true,
      });
    } catch {
      // ignore
    }
    return true;
  },

  // Delete message for current user only ("delete the message for only themself")
  deleteMessageForMe(messageId: string, userId: string): boolean {
    const messages = this.getMessages();
    const target = messages.find(m => m.id === messageId);
    if (!target) return false;

    const updated = messages.map(m => {
      if (m.id === messageId) {
        const deletedFor = Array.from(new Set([...(m.deletedForUserIds || []), userId]));
        return { ...m, deletedForUserIds: deletedFor };
      }
      return m;
    });

    this.saveMessages(updated);

    try {
      realtimeComms.publish({
        type: 'DELETE_MESSAGE',
        messageId,
        channelId: target.channelId,
        forEveryone: false,
        forUserId: userId,
      });
    } catch {
      // ignore
    }
    return true;
  },

  deleteMessage(messageId: string, requestingUserId: string, forEveryone: boolean = true): boolean {
    if (forEveryone) {
      return this.deleteMessageForEveryone(messageId, requestingUserId);
    }
    return this.deleteMessageForMe(messageId, requestingUserId);
  },

  // Notices
  getNotices(): ClassNotice[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.NOTICES);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.NOTICES, JSON.stringify(INITIAL_NOTICES));
        return INITIAL_NOTICES;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_NOTICES;
    }
  },

  // Personal Notes (Strictly private & saved locally on the user's own device/browser — no accounts, only visible to this user)
  getNotes(): StudentNote[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.NOTES);
      if (data) {
        const parsed: StudentNote[] = JSON.parse(data);
        return parsed.filter(
          n => !n.id.includes('welcome') && !n.title.toLowerCase().includes('welcome to your personal notebook')
        );
      }
      return [];
    } catch {
      return [];
    }
  },

  getAllNotes(): StudentNote[] {
    return this.getNotes();
  },

  saveNote(note: StudentNote): StudentNote {
    const notes = this.getNotes();
    const existingIndex = notes.findIndex(n => n.id === note.id);
    const updatedNote: StudentNote = {
      ...note,
      updatedAt: new Date().toISOString(),
    };

    let updatedList: StudentNote[];
    if (existingIndex >= 0) {
      updatedList = [...notes];
      updatedList[existingIndex] = updatedNote;
    } else {
      updatedList = [updatedNote, ...notes];
    }

    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(updatedList));
    return updatedNote;
  },

  deleteNote(noteId: string): void {
    const notes = this.getNotes();
    const target = notes.find(n => n.id === noteId);
    if (target?.attachments?.length) {
      void noteFileStorage.deleteFiles(target.attachments.map(a => a.id));
    }
    const updated = notes.filter(n => n.id !== noteId);
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(updated));
  },

  togglePinNote(noteId: string): boolean {
    const notes = this.getNotes();
    let newPinned = false;
    const updated = notes.map(n => {
      if (n.id === noteId) {
        newPinned = !n.isPinned;
        return { ...n, isPinned: newPinned, updatedAt: new Date().toISOString() };
      }
      return n;
    });
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(updated));
    return newPinned;
  },

  toggleChecklistItem(noteId: string, itemId: string): void {
    const notes = this.getNotes();
    const updated = notes.map(n => {
      if (n.id === noteId && n.checklist) {
        const updatedChecklist = n.checklist.map(item =>
          item.id === itemId ? { ...item, completed: !item.completed } : item
        );
        return { ...n, checklist: updatedChecklist, updatedAt: new Date().toISOString() };
      }
      return n;
    });
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(updated));
  },

  // Bulk reset
  resetAll(): void {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(INITIAL_STUDENTS));
    localStorage.setItem(STORAGE_KEYS.HOLIDAYS, JSON.stringify(INITIAL_HOLIDAYS));
    localStorage.setItem(STORAGE_KEYS.CANTEEN, JSON.stringify(INITIAL_CANTEEN_MENU));
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(INITIAL_MESSAGES));
    localStorage.setItem(STORAGE_KEYS.NOTICES, JSON.stringify(INITIAL_NOTICES));
    localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(INITIAL_GROUPS));
    localStorage.removeItem(STORAGE_KEYS.BANNED_USERS);
    localStorage.removeItem(STORAGE_KEYS.NOTES);

    // Clear all per-student isolated notes keys
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('school_portal_student_notes_')) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
    } catch {}
  },
};
