// Cross-tab and local network synchronization for chat messages and live incoming voice calls
import { ChatMessage, ChatGroup } from '../types';

export type LiveEventType = 
  | { type: 'NEW_MESSAGE'; payload: ChatMessage }
  | { type: 'START_CALL'; callerName: string; callerAvatar: string; callerId: string; channelId?: string; callId: string; targetStudentId?: string; targetStudentIds?: string[] }
  | { type: 'END_CALL'; callId: string }
  | { type: 'ACCEPT_CALL'; callId: string; acceptorName: string }
  | { type: 'GROUP_CREATED'; payload: ChatGroup }
  | { type: 'GROUP_UPDATED'; payload: ChatGroup }
  | { type: 'GROUP_DELETED'; groupId: string }
  | { type: 'USER_BAN_CHANGE'; studentId: string; isBanned: boolean; bannedBy?: string; banReason?: string }
  | { type: 'USER_BLOCKED'; blockerId: string; blockedId: string; blockerName?: string }
  | { type: 'USER_UNBLOCKED'; blockerId: string; blockedId: string }
  | { type: 'DELETE_MESSAGE'; messageId: string; channelId?: string; forEveryone?: boolean; forUserId?: string };

type EventListener = (event: LiveEventType) => void;

class RealtimeComms {
  private channel: BroadcastChannel | null = null;
  private listeners: Set<EventListener> = new Set();

  constructor() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.channel = new BroadcastChannel('classmate_hub_comms_v1');
        this.channel.onmessage = (e) => {
          if (e.data) {
            this.notifyListeners(e.data);
          }
        };
      } catch {
        this.channel = null;
      }
    }

    // Storage event fallback for older browsers or if BroadcastChannel is restricted
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === 'classmate_live_event_bridge' && e.newValue) {
          try {
            const data: LiveEventType = JSON.parse(e.newValue);
            this.notifyListeners(data);
          } catch {
            // ignore
          }
        }
      });
    }
  }

  public publish(event: LiveEventType): void {
    // 1. Send via BroadcastChannel
    if (this.channel) {
      try {
        this.channel.postMessage(event);
      } catch {
        // ignore
      }
    }

    // 2. Also send via localStorage bridge to notify other tabs/windows
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem(
          'classmate_live_event_bridge',
          JSON.stringify({ ...event, _t: Date.now() })
        );
      } catch {
        // ignore
      }
    }
  }

  public subscribe(listener: EventListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(event: LiveEventType): void {
    this.listeners.forEach((listener) => {
      try {
        listener(event);
      } catch {
        // ignore
      }
    });
  }
}

export const realtimeComms = new RealtimeComms();
