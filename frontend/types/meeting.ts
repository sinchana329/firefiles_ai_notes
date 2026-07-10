export interface Participant {
  id: number;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface MeetingListItem {
  id: number;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  participants: Participant[];
}

export interface Chapter {
  id: number;
  title: string;
  summary: string | null;
  start_time_seconds: number;
  end_time_seconds: number;
  sequence: number;
}

export interface ActionItem {
  id: number;
  meeting_id: number;
  description: string;
  assignee: string | null;
  due_date: string | null;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Summary {
  id: number;
  meeting_id: number;
  overview: string;
  key_points: string;
  created_at: string;
  updated_at: string;
}

export interface MeetingDetail extends MeetingListItem {
  chapters: Chapter[];
  action_items: ActionItem[];
  summary: Summary | null;
}

export interface MeetingCreatePayload {
  title: string;
  description?: string | null;
  start_time: string;
  end_time?: string | null;
  status?: string;
  participant_ids?: number[];
}

export interface MeetingUpdatePayload {
  title?: string;
  description?: string | null;
  start_time?: string;
  end_time?: string | null;
  status?: string;
  participant_ids?: number[];
}

export interface MeetingFilters {
  search?: string;
  participant?: string;
  date_from?: string;
  date_to?: string;
}

export interface TranscriptSegment {
  id: number;
  meeting_id: number;
  participant_id: number | null;
  speaker_name: string;
  content: string;
  start_time_seconds: number;
  end_time_seconds: number;
  sequence: number;
}

export interface ActionItemCreatePayload {
  description: string;
  assignee?: string | null;
  due_date?: string | null;
  is_completed?: boolean;
}

export interface ActionItemUpdatePayload {
  description?: string;
  assignee?: string | null;
  due_date?: string | null;
  is_completed?: boolean;
}

export type WorkspaceTab = "notes" | "transcript" | "chat";
