export type ResourceType = 'lecture' | 'infographic' | 'worksheet' | 'collection' | 'video';

export type Grade = 10 | 11 | 12;

export interface Resource {
  id: string;
  title: string;
  description: string;
  type: ResourceType;
  grade: Grade;
  topic: string;
  author: string;
  downloadUrl: string;
  views: number;
  downloads: number;
  size: string;
  uploadDate: string;
  thumbnail?: string;
  videoUrl?: string;
  contentSnippet?: string; // Sơ lược nội dung
  tags: string[];
  status?: 'pending' | 'approved' | 'rejected'; // Moderation status
  approvedBy?: string;
}

export type UserRole = 'guest' | 'student' | 'teacher';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  grade?: Grade;
  avatarUrl?: string;
  schoolName?: string;
  isAdmin?: boolean;
  isModerator?: boolean;  // Sole moderator flag
}

export interface UserProgress {
  userId: string;
  viewedResourceIds: string[];
  downloadedResourceIds: string[];
  completedResourceIds: string[];
  quizScores: { [resourceId: string]: number };
  lastActive: string;
}

export interface SyncItem {
  id: string;
  action: 'view' | 'download' | 'complete' | 'score' | 'update_profile';
  resourceId?: string;
  payload: any;
  timestamp: string;
  status: 'pending' | 'synced' | 'failed';
}

export interface LearningReport {
  studentName: string;
  email: string;
  grade: Grade;
  school: string;
  exportDate: string;
  viewedCount: number;
  downloadedCount: number;
  completedCount: number;
  averageQuizScore: number;
  activityHistory: {
    date: string;
    action: string;
    details: string;
  }[];
}
