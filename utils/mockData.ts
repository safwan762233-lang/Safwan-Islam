
import { User, Post, Story, Reel, ChatSession, Notification, MusicTrack, Comment } from '../types';

export const currentUser: User = {
  id: 'me',
  username: 'safwan_official',
  fullName: 'Safwan',
  avatar: 'https://images.unsplash.com/photo-1622219809260-ce065fc5277f?q=80&w=1000&auto=format&fit=crop',
  bio: 'The official SAFWAN Matrix Core node. 🚀✨ | Building the future of social media.',
  website: 'https://safwan.dev',
  isPrivate: false,
  followersCount: 12500,
  followingCount: 432,
  postsCount: 84
};

export const mockUsers: User[] = [
  {
    id: 'u1',
    username: 'cristiano',
    fullName: 'Cristiano Ronaldo',
    avatar: 'https://picsum.photos/seed/cr7/200',
    followersCount: 600000000,
    followingCount: 500,
    postsCount: 3500,
    isFollowing: true
  },
  {
    id: 'u2',
    username: 'nasa',
    fullName: 'NASA',
    avatar: 'https://picsum.photos/seed/nasa/200',
    followersCount: 95000000,
    followingCount: 100,
    postsCount: 4000
  },
  {
    id: 'u3',
    username: 'natgeo',
    fullName: 'National Geographic',
    avatar: 'https://picsum.photos/seed/natgeo/200',
    followersCount: 280000000,
    followingCount: 150,
    postsCount: 25000
  }
];

export const mockMusic: MusicTrack[] = [
  { id: 'm1', title: 'Starboy', artist: 'The Weeknd', coverUrl: 'https://picsum.photos/seed/m1/100', audioUrl: '', duration: 30 },
  { id: 'm2', title: 'Blinding Lights', artist: 'The Weeknd', coverUrl: 'https://picsum.photos/seed/m2/100', audioUrl: '', duration: 30 },
  { id: 'm3', title: 'Flowers', artist: 'Miley Cyrus', coverUrl: 'https://picsum.photos/seed/m3/100', audioUrl: '', duration: 30 },
  { id: 'm4', title: 'Cruel Summer', artist: 'Taylor Swift', coverUrl: 'https://picsum.photos/seed/m4/100', audioUrl: '', duration: 30 },
];

export const mockStories: Story[] = [
  { 
    id: 's1', userId: 'u1', username: 'cristiano', userAvatar: 'https://picsum.photos/seed/cr7/200', 
    mediaUrl: 'https://picsum.photos/400/700?random=1', type: 'image', hasSeen: false, createdAt: Date.now(),
    viewers: [mockUsers[1], mockUsers[2]]
  },
  { 
    id: 's2', userId: 'me', username: 'safwan_official', userAvatar: 'https://images.unsplash.com/photo-1622219809260-ce065fc5277f?q=80&w=1000&auto=format&fit=crop', 
    mediaUrl: 'https://picsum.photos/400/700?random=9', type: 'image', hasSeen: false, createdAt: Date.now(),
    viewers: [mockUsers[0], mockUsers[1]]
  }
];

export const mockChats: ChatSession[] = [
  {
    id: 'ch1',
    user: mockUsers[0],
    isGroup: false,
    lastMessage: 'Check out this new training drill.',
    timestamp: '12:45 PM',
    unread: true,
    messages: [
      { id: 'm1', senderId: 'u1', text: 'Hey man!', timestamp: '10:00 AM', type: 'text' },
      { id: 'm3', senderId: 'u1', text: 'Check out this new training drill.', timestamp: '12:45 PM', type: 'text' }
    ]
  },
  {
    id: 'ch2',
    isGroup: true,
    groupName: 'Dev Team 🔥',
    groupAvatar: 'https://picsum.photos/seed/devgroup/200',
    members: [currentUser, mockUsers[1], mockUsers[2]],
    lastMessage: 'Nasa: We just landed on Mars!',
    timestamp: '1:30 PM',
    messages: [
      { id: 'gm1', senderId: 'u2', text: 'We just landed on Mars!', timestamp: '1:30 PM', type: 'text' }
    ]
  }
];

export const mockPosts: Post[] = [
  {
    id: 'p1',
    userId: 'u1',
    username: 'cristiano',
    userAvatar: 'https://picsum.photos/seed/cr7/200',
    type: 'image',
    mediaUrl: 'https://picsum.photos/800/800?random=11',
    caption: 'Great win tonight! Proud of the team. SIUUUU! ⚽🔥 #football #victory',
    likes: 1250000,
    isLiked: false,
    isSaved: false,
    timestamp: '2h',
    comments: [
      { 
        id: 'c1', 
        userId: 'u99', 
        username: 'user99', 
        userAvatar: 'https://picsum.photos/seed/u99/100', 
        text: 'Goat!', 
        timestamp: '1h', 
        likes: 150, 
        isLiked: false 
      },
    ],
    location: 'Lisbon, Portugal'
  }
];

export const mockReels: Reel[] = [
  {
    id: 'r1',
    userId: 'u1',
    username: 'cristiano',
    userAvatar: 'https://picsum.photos/seed/cr7/200',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-tree-with-yellow-leaves-low-angle-shot-1476-large.mp4',
    caption: 'Training hard for the next season! 💪⚽ @safwan_official check this out!',
    likes: 2400000,
    comments: [
      {
        id: 'rc1',
        userId: 'u2',
        username: 'nasa',
        userAvatar: 'https://picsum.photos/seed/nasa/200',
        text: 'Great work @cristiano! 🚀',
        timestamp: '2h',
        likes: 1200,
        isLiked: false,
        replies: [
          {
            id: 'rc1_r1',
            userId: 'u1',
            username: 'cristiano',
            userAvatar: 'https://picsum.photos/seed/cr7/200',
            text: 'Thanks NASA! ⚽',
            timestamp: '1h',
            likes: 500,
            isLiked: false
          }
        ]
      }
    ],
    music: mockMusic[0]
  }
];

export const mockNotifications: Notification[] = [
  { id: 'n1', type: 'like', userId: 'u1', username: 'cristiano', userAvatar: 'https://picsum.photos/seed/cr7/200', timestamp: '2m', postMedia: 'https://picsum.photos/200/200?random=11' }
];
