
export interface User {
  id: string;
  username: string;
  fullName: string;
  avatar: string;
  bio?: string;
  website?: string;
  isPrivate?: boolean;
  isFollowing?: boolean;
  followersCount: number;
  followingCount: number;
  postsCount: number;
}

export interface Post {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  type: 'image' | 'video';
  mediaUrl: string;
  caption: string;
  likes: number;
  isLiked: boolean;
  isSaved: boolean;
  timestamp: string;
  comments: Comment[];
  location?: string;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  text: string;
  timestamp: string;
  likes: number;
  isLiked: boolean;
  replies?: Comment[];
  mentions?: string[]; // Array of user IDs or usernames
}

export interface Story {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  mediaUrl: string;
  type: 'image' | 'video';
  hasSeen: boolean;
  createdAt: number;
  viewers: User[];
  music?: MusicTrack;
  filter?: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  audioUrl: string;
  duration: number;
}

export interface Reel {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  videoUrl: string;
  caption: string;
  likes: number;
  comments: Comment[]; // Changed from number to Comment array for threading
  music?: MusicTrack;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text?: string;
  timestamp: string;
  type: 'text' | 'image' | 'video' | 'voice' | 'call_log';
  mediaUrl?: string;
  callDuration?: string;
  callType?: 'audio' | 'video';
}

export interface ChatSession {
  id: string;
  user?: User; 
  groupName?: string; 
  groupAvatar?: string;
  isGroup: boolean;
  lastMessage: string;
  timestamp: string;
  messages: ChatMessage[];
  unread?: boolean;
  members?: User[];
}

export interface CallSession {
  id: string;
  type: 'audio' | 'video';
  status: 'ringing' | 'connected' | 'ended';
  remoteParticipant: { name: string; avatar: string }; 
  startTime?: number;
  isMuted: boolean;
  isCameraOff: boolean;
  isGroup: boolean;
}

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'mention' | 'reply';
  userId: string;
  username: string;
  userAvatar: string;
  timestamp: string;
  postMedia?: string;
  commentText?: string;
}
