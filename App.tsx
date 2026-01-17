
import React, { useState, useEffect, useRef } from 'react';
import { 
  Home, Search, PlusSquare, Heart, MessageCircle, User as UserIcon, Compass, 
  Film, Settings, LogOut, Send, Bookmark, MoreHorizontal,
  ChevronLeft, Camera, Mic, Image as ImageIcon, Smile, Play, Grid,
  Bookmark as BookmarkIcon, Tag as TagIcon, X, Video, Phone, PhoneOff,
  MicOff, VideoOff, Music, Scissors, Eye, Trash2, Globe, Lock,
  Share2, MessageSquare, ChevronRight, UserPlus, Volume2, VolumeX, AlertTriangle,
  Zap, Clock, Wand2, Check, RotateCcw, Save, Trash, Wand, Search as SearchIcon,
  Copy, Download, Link, Facebook, Twitter, Instagram, Radio, Ghost, ShieldCheck, Key,
  Menu, Info, Filter, Type as TypeIcon, Music as MusicIcon, Sticker, MoreVertical
} from 'lucide-react';
import { 
  mockPosts as initialPosts, mockStories as initialStories, currentUser as initialUser, mockUsers as initialUsers, mockReels as initialReels, 
  mockChats as initialChats, mockNotifications, mockMusic 
} from './utils/mockData';
import { 
  Post, User, Story, Reel, ChatSession, Notification as NotificationType, 
  CallSession, MusicTrack, ChatMessage, Comment
} from './types';
import { generateAICaption } from './services/geminiService';

const SAFWAN_AVATAR = "https://images.unsplash.com/photo-1622219809260-ce065fc5277f?q=80&w=1000&auto=format&fit=crop"; 

enum View {
  AUTH = 'AUTH',
  HOME = 'HOME',
  EXPLORE = 'EXPLORE',
  REELS = 'REELS',
  MESSAGES = 'MESSAGES',
  PROFILE = 'PROFILE',
  NOTIFICATIONS = 'NOTIFICATIONS',
  CREATE = 'CREATE',
  SETTINGS = 'SETTINGS',
  EDIT_PROFILE = 'EDIT_PROFILE',
  USER_PROFILE = 'USER_PROFILE',
  SEARCH = 'SEARCH',
  LIVE = 'LIVE'
}

const Logo: React.FC<{ size?: number; showText?: boolean; className?: string }> = ({ size = 32, showText = true, className = "" }) => (
  <div className={`flex items-center space-x-3 select-none ${className}`}>
    <div className="relative shrink-0">
      <div className="absolute -inset-1 bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 rounded-full blur-[1px]"></div>
      <img 
        src={SAFWAN_AVATAR} 
        alt="Safwan Logo" 
        className="rounded-full object-cover border-2 border-white dark:border-black relative shadow-sm"
        style={{ width: size, height: size }}
      />
    </div>
    {showText && <span className="text-xl font-black italic tracking-tighter uppercase">SAFWAN</span>}
  </div>
);

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>(View.AUTH);
  const [currentUser, setCurrentUser] = useState<User>({
    ...initialUser,
    avatar: SAFWAN_AVATAR,
    fullName: "Safwan",
    username: "safwan_official"
  });
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [stories, setStories] = useState<Story[]>(initialStories);
  const [reels, setReels] = useState<Reel[]>(initialReels);
  const [chats, setChats] = useState<ChatSession[]>(initialChats);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [selectedChat, setSelectedChat] = useState<ChatSession | null>(null);
  const [activeCall, setActiveCall] = useState<CallSession | null>(null);
  const [activeStory, setActiveStory] = useState<{ story: Story; index: number } | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [viewedUser, setViewedUser] = useState<User | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [shareData, setShareData] = useState<{ id: string, type: string } | null>(null);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  const handleLike = (postId: string) => {
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 } : p));
  };

  const handleSave = (postId: string) => {
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, isSaved: !p.isSaved } : p));
  };

  const handleFollow = (userId: string) => {
    if (userId === 'me') return;
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const isFollowing = !u.isFollowing;
        return { 
          ...u, 
          isFollowing, 
          followersCount: isFollowing ? u.followersCount + 1 : u.followersCount - 1 
        };
      }
      return u;
    }));
  };

  const startCall = (session: ChatSession, type: 'audio' | 'video') => {
    const remote = session.isGroup 
      ? { name: session.groupName!, avatar: session.groupAvatar! } 
      : { name: session.user!.fullName, avatar: session.user!.avatar };

    setActiveCall({
      id: `call_${Date.now()}`,
      type,
      status: 'ringing',
      remoteParticipant: remote,
      isMuted: false,
      isCameraOff: false,
      isGroup: session.isGroup
    });

    setTimeout(() => {
      setActiveCall(prev => prev ? { ...prev, status: 'connected', startTime: Date.now() } : null);
    }, 2000);
  };

  const endCall = () => {
    if (activeCall && selectedChat) {
      const callLog: ChatMessage = {
        id: `m_${Date.now()}`,
        senderId: 'me',
        type: 'call_log',
        callType: activeCall.type,
        timestamp: 'Just now',
        callDuration: activeCall.startTime ? `${Math.floor((Date.now() - activeCall.startTime) / 1000)}s` : 'Missed'
      };
      const updatedChats = chats.map(c => 
        c.id === selectedChat.id ? { ...c, messages: [...c.messages, callLog], lastMessage: `Call Ended` } : c
      );
      setChats(updatedChats);
      setSelectedChat(updatedChats.find(c => c.id === selectedChat.id) || null);
    }
    setActiveCall(null);
  };

  const sendMessage = (chatId: string, text: string, mediaUrl?: string, type: 'text' | 'image' | 'video' = 'text') => {
    const newMessage: ChatMessage = {
      id: `m_${Date.now()}`,
      senderId: 'me',
      text: type === 'text' ? text : undefined,
      mediaUrl,
      timestamp: 'Just now',
      type: type
    };
    const updatedChats = chats.map(c => 
      c.id === chatId ? { ...c, messages: [...c.messages, newMessage], lastMessage: mediaUrl ? `Shared a ${type}` : text, timestamp: 'Just now' } : c
    );
    setChats(updatedChats);
    if (selectedChat?.id === chatId) {
      setSelectedChat(updatedChats.find(c => c.id === chatId) || null);
    }
  };

  const openUserProfile = (user: User) => {
    setViewedUser(user);
    setActiveView(View.USER_PROFILE);
  };

  const navItems = [
    { label: 'Home', icon: Home, view: View.HOME },
    { label: 'Search', icon: SearchIcon, view: View.SEARCH },
    { label: 'Explore', icon: Compass, view: View.EXPLORE },
    { label: 'Reels', icon: Film, view: View.REELS },
    { label: 'Messages', icon: MessageCircle, view: View.MESSAGES },
    { label: 'Notifications', icon: Heart, view: View.NOTIFICATIONS },
    { label: 'Create', icon: PlusSquare, view: View.CREATE },
    { label: 'Profile', icon: UserIcon, view: View.PROFILE },
  ];

  if (activeView === View.AUTH) {
    return <AuthView onLogin={() => setActiveView(View.HOME)} />;
  }

  return (
    <div className="flex h-screen bg-white dark:bg-black text-black dark:text-white transition-all duration-300 font-['Inter']">
      {/* Sidebar - Desktop */}
      <aside className="hidden xl:flex flex-col border-r border-zinc-200 dark:border-zinc-800 p-3 w-[245px] fixed h-screen z-50">
        <div className="px-4 py-8 mb-4">
          <button onClick={() => setActiveView(View.HOME)} className="hover:opacity-80 transition-opacity">
            <Logo size={42} />
          </button>
        </div>
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => setActiveView(item.view)}
              className={`w-full flex items-center p-3 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all group ${activeView === item.view ? 'font-bold' : 'font-normal'}`}
            >
              <item.icon size={24} className={`mr-4 ${activeView === item.view ? 'scale-110' : 'text-zinc-700 dark:text-zinc-300'}`} strokeWidth={activeView === item.view ? 3 : 2} />
              <span className="text-[16px]">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="mt-auto pb-4 px-2">
          <button onClick={() => setShowSettings(true)} className="w-full flex items-center p-3 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all">
            <Menu size={24} className="mr-4" />
            <span className="text-[16px]">More</span>
          </button>
        </div>
      </aside>

      {/* Sidebar - Tablet */}
      <aside className="hidden lg:flex xl:hidden flex-col border-r border-zinc-200 dark:border-zinc-800 p-3 w-[73px] fixed h-screen z-50 items-center">
        <div className="py-8 mb-4">
          <Logo size={32} showText={false} />
        </div>
        <nav className="flex-1 space-y-4">
          {navItems.map((item) => (
            <button key={item.view} onClick={() => setActiveView(item.view)} className="p-3 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all">
              <item.icon size={26} strokeWidth={activeView === item.view ? 3 : 2} />
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-[73px] xl:ml-[245px] relative overflow-y-auto no-scrollbar pb-16 lg:pb-0">
        <header className="lg:hidden sticky top-0 bg-white/95 dark:bg-black/95 backdrop-blur-md z-40 flex items-center justify-between px-4 h-12 border-b border-zinc-200 dark:border-zinc-800">
          <button onClick={() => setActiveView(View.HOME)}>
            <Logo size={28} />
          </button>
          <div className="flex items-center space-x-4">
            <Heart size={24} onClick={() => setActiveView(View.NOTIFICATIONS)} />
            <MessageCircle size={24} onClick={() => setActiveView(View.MESSAGES)} />
          </div>
        </header>

        <div className="w-full">
          {activeView === View.HOME && (
            <div className="max-w-[935px] mx-auto flex justify-center py-8 px-4">
              <HomeFeed posts={posts} stories={stories} users={users} currentUser={currentUser} onLike={handleLike} onSave={handleSave} onShare={(id) => setShareData({id, type:'post'})} onStoryClick={(s, i) => setActiveStory({ story: s, index: i })} onUserClick={openUserProfile} onLiveClick={() => setActiveView(View.LIVE)} onFollow={handleFollow} />
            </div>
          )}
          {activeView === View.SEARCH && <div className="max-w-[600px] mx-auto py-8 px-4"><SearchView users={users} onUserClick={openUserProfile} onFollow={handleFollow} /></div>}
          {activeView === View.EXPLORE && <div className="max-w-[975px] mx-auto py-8 px-4"><ExploreView onPostClick={setSelectedPost} posts={posts} /></div>}
          {activeView === View.REELS && <ReelsView reels={reels} users={users} currentUser={currentUser} onLike={(id) => setReels(prev => prev.map(r => r.id === id ? {...r, likes: r.likes+1} : r))} onShare={(id) => setShareData({id, type: 'reel'})} onUserClick={openUserProfile} onUpdateReels={setReels} />}
          {activeView === View.MESSAGES && <MessagesView chats={chats} onSelectChat={setSelectedChat} selectedChat={selectedChat} onSendMessage={sendMessage} onStartCall={startCall} currentUser={currentUser} />}
          {activeView === View.PROFILE && <div className="max-w-[935px] mx-auto py-8 px-4"><ProfileView user={currentUser} posts={posts} setView={setActiveView} onPostClick={setSelectedPost} onHighlightClick={(s) => setActiveStory({ story: s, index: 0 })} /></div>}
          {activeView === View.USER_PROFILE && viewedUser && <div className="max-w-[935px] mx-auto py-8 px-4"><ProfileView user={viewedUser} posts={posts.filter(p => p.userId === viewedUser.id)} setView={setActiveView} onPostClick={setSelectedPost} isOtherUser onFollow={() => handleFollow(viewedUser.id)} onHighlightClick={(s) => setActiveStory({ story: s, index: 0 })} /></div>}
          {activeView === View.NOTIFICATIONS && <div className="max-w-[600px] mx-auto py-8 px-4"><NotificationsView notifications={mockNotifications} /></div>}
          {activeView === View.LIVE && <LiveView onClose={() => setActiveView(View.HOME)} />}
          {activeView === View.EDIT_PROFILE && <div className="max-w-[600px] mx-auto py-8 px-4"><EditProfileView user={currentUser} setUser={setCurrentUser} onBack={() => setActiveView(View.PROFILE)} /></div>}
          {activeView === View.CREATE && <CreateWizard onCreated={(p, type) => { 
            if (type === 'post') setPosts([p as Post, ...posts]); 
            else if (type === 'reel') setReels([p as Reel, ...reels]);
            else if (type === 'story') setStories([p as Story, ...stories]);
            setActiveView(View.HOME); 
          }} onClose={() => setActiveView(View.HOME)} currentUser={currentUser} />}
        </div>

        {/* Global Overlays */}
        {selectedPost && <PostDetailModal post={selectedPost} onClose={() => setSelectedPost(null)} onLike={() => handleLike(selectedPost.id)} onSave={() => handleSave(selectedPost.id)} onUserClick={(uId) => {
          const u = users.find(x => x.id === uId) || (uId === 'me' ? currentUser : null);
          if (u) { openUserProfile(u); setSelectedPost(null); }
        }} />}
        {activeCall && <CallOverlay call={activeCall} onEnd={endCall} />}
        {activeStory && <StoryOverlay story={activeStory.story} user={currentUser} onClose={() => setActiveStory(null)} />}
        {showSettings && <SettingsDrawer onClose={() => setShowSettings(false)} darkMode={isDarkMode} setDarkMode={setIsDarkMode} />}
        {shareData && <ShareSheet onClose={() => setShareData(null)} />}

        {/* Mobile Nav */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-black border-t border-zinc-200 dark:border-zinc-800 h-12 flex items-center justify-around z-40">
          {[View.HOME, View.SEARCH, View.REELS, View.CREATE, View.MESSAGES].map((v) => {
            const Icon = v === View.HOME ? Home : v === View.SEARCH ? SearchIcon : v === View.REELS ? Film : v === View.CREATE ? PlusSquare : MessageCircle;
            return (
              <button key={v} onClick={() => setActiveView(v)}>
                <Icon size={24} className={`${activeView === v ? 'text-black dark:text-white' : 'text-zinc-500'}`} />
              </button>
            )
          })}
          <button onClick={() => setActiveView(View.PROFILE)}>
             <img src={currentUser.avatar} className={`w-6 h-6 rounded-full object-cover border ${activeView === View.PROFILE ? 'border-black dark:border-white' : 'border-transparent'}`} />
          </button>
        </nav>
      </main>
    </div>
  );
};

/* --- ENHANCED REELS VIEW WITH ROBUST COMMENTS & REPLIES --- */

const ReelsView: React.FC<{ 
  reels: Reel[], 
  onLike: (id: string) => void, 
  onShare: (id: string) => void, 
  onUserClick: (u: User) => void, 
  users: User[], 
  currentUser: User,
  onUpdateReels: (reels: Reel[]) => void
}> = ({ reels, onLike, onShare, onUserClick, users, currentUser, onUpdateReels }) => {
  return (
    <div className="h-[calc(100vh-48px)] lg:h-screen w-full flex flex-col items-center overflow-y-scroll snap-y snap-mandatory no-scrollbar bg-black">
       {reels.map((r) => (
         <ReelItem 
           key={r.id} 
           reel={r} 
           onLike={onLike} 
           onShare={onShare} 
           onUserClick={onUserClick} 
           users={users} 
           currentUser={currentUser} 
           onUpdateReel={(updated) => onUpdateReels(reels.map(x => x.id === updated.id ? updated : x))}
         />
       ))}
    </div>
  );
};

const ReelItem: React.FC<{ 
  reel: Reel, 
  onLike: (id: string) => void, 
  onShare: (id: string) => void, 
  onUserClick: (u: User) => void, 
  users: User[], 
  currentUser: User,
  onUpdateReel: (r: Reel) => void
}> = ({ reel, onLike, onShare, onUserClick, users, currentUser, onUpdateReel }) => {
  const [showComments, setShowComments] = useState(false);

  return (
    <div className="relative w-full max-w-[420px] h-[calc(100vh-100px)] snap-start shrink-0 my-4 flex flex-col justify-end overflow-hidden rounded-xl shadow-2xl border border-white/5">
      <video src={reel.videoUrl} className="absolute inset-0 w-full h-full object-cover" autoPlay loop muted playsInline />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
      
      <div className="z-10 p-4 flex items-end justify-between text-white">
        <div className="space-y-4 max-w-[80%]">
          <div className="flex items-center space-x-3">
            <img src={reel.userAvatar} className="w-9 h-9 rounded-full border border-white/20 shadow-sm cursor-pointer" onClick={() => onUserClick({id: reel.userId, username: reel.username, avatar: reel.userAvatar, fullName: reel.username, followersCount: 0, followingCount: 0, postsCount: 0})} />
            <span className="font-bold text-sm drop-shadow-md">{reel.username}</span>
            <button className="text-xs font-black uppercase tracking-widest border border-white px-3 py-1 rounded-full hover:bg-white/10 transition-colors">Follow</button>
          </div>
          <p className="text-sm line-clamp-2 drop-shadow-md font-medium">{reel.caption}</p>
        </div>
        <div className="flex flex-col items-center space-y-6 pb-4">
          <div className="flex flex-col items-center cursor-pointer group" onClick={() => onLike(reel.id)}>
            <Heart size={30} className="drop-shadow-lg group-hover:scale-110 transition-all text-white fill-transparent group-active:fill-red-500 group-active:text-red-500" /> 
            <span className="text-xs font-bold mt-1">{(reel.likes/1000).toFixed(0)}k</span>
          </div>
          <div className="flex flex-col items-center cursor-pointer group" onClick={() => setShowComments(true)}>
            <MessageCircle size={30} className="drop-shadow-lg group-hover:scale-110 transition-all" /> 
            <span className="text-xs font-bold mt-1">{reel.comments.length}</span>
          </div>
          <div className="flex flex-col items-center cursor-pointer group" onClick={() => onShare(reel.id)}>
            <Send size={30} className="drop-shadow-lg group-hover:scale-110 transition-all" />
          </div>
          <div className="cursor-pointer hover:bg-white/10 p-1 rounded-full transition-colors">
            <MoreVertical size={24} className="drop-shadow-lg" />
          </div>
          <div className="w-8 h-8 rounded-lg border-2 border-white overflow-hidden animate-spin-slow">
            <img src={reel.userAvatar} className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      {showComments && (
        <ReelsCommentDrawer 
          reel={reel} 
          onClose={() => setShowComments(false)} 
          users={users} 
          currentUser={currentUser} 
          onUpdateComments={(comments) => onUpdateReel({...reel, comments})}
        />
      )}
    </div>
  );
};

const ReelsCommentDrawer: React.FC<{ 
  reel: Reel, 
  onClose: () => void, 
  users: User[], 
  currentUser: User,
  onUpdateComments: (comments: Comment[]) => void
}> = ({ reel, onClose, users, currentUser, onUpdateComments }) => {
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [localComments, setLocalComments] = useState(reel.comments);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCommentText(val);

    const mentionMatch = val.match(/@(\w*)$/);
    if (mentionMatch) {
      const query = mentionMatch[1].toLowerCase();
      const filtered = users.filter(u => u.username.toLowerCase().includes(query));
      setFilteredUsers(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setShowSuggestions(false);
    }
  };

  const insertMention = (username: string) => {
    const newVal = commentText.replace(/@(\w*)$/, `@${username} `);
    setCommentText(newVal);
    setShowSuggestions(false);
  };

  const handlePostComment = () => {
    if (!commentText.trim()) return;

    const newComment: Comment = {
      id: `c_${Date.now()}`,
      userId: currentUser.id,
      username: currentUser.username,
      userAvatar: currentUser.avatar,
      text: commentText,
      timestamp: 'Just now',
      likes: 0,
      isLiked: false,
      replies: []
    };

    let updated;
    if (replyTo) {
      updated = localComments.map(c => {
        if (c.id === replyTo.id) {
          return { ...c, replies: [...(c.replies || []), newComment] };
        }
        // Also check sub-replies if nested deeper, but IG usually only has 1 level deep threading.
        return c;
      });
      setReplyTo(null);
    } else {
      updated = [newComment, ...localComments];
    }

    setLocalComments(updated);
    onUpdateComments(updated);
    setCommentText('');
  };

  const renderTextWithMentions = (text: string) => {
    const parts = text.split(/(@\w+)/);
    return parts.map((part, i) => {
      if (part.startsWith('@')) {
        return <span key={i} className="text-blue-500 font-bold cursor-pointer hover:underline">{part}</span>;
      }
      return part;
    });
  };

  return (
    <div className="absolute inset-0 bg-white dark:bg-black z-50 flex flex-col animate-in slide-in-from-bottom-full duration-300">
      <div className="p-4 border-b dark:border-zinc-800 flex items-center justify-between">
        <span className="font-black italic uppercase tracking-tighter text-sm">Transmissions</span>
        <button onClick={onClose} className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-full transition-colors"><X size={24} /></button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
        {localComments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full opacity-30">
            <MessageCircle size={64} className="mb-4" />
            <p className="font-black uppercase tracking-widest text-xs">No Signal Data Found</p>
          </div>
        ) : localComments.map(c => (
          <div key={c.id} className="space-y-4">
            <div className="flex space-x-3">
              <img src={c.userAvatar} className="w-8 h-8 rounded-full shadow-sm object-cover border" />
              <div className="flex-1">
                <p className="text-sm">
                  <span className="font-bold mr-2">{c.username}</span>
                  {renderTextWithMentions(c.text)}
                </p>
                <div className="flex items-center space-x-4 mt-2 text-[9px] text-zinc-500 font-black uppercase tracking-widest">
                  <span>{c.timestamp}</span>
                  <span className="cursor-pointer hover:text-black dark:hover:text-white" onClick={() => {
                    setReplyTo(c);
                    setCommentText(`@${c.username} `);
                  }}>Reply</span>
                </div>
              </div>
              <div className="flex flex-col items-center">
                <Heart size={14} className="text-zinc-300 hover:text-red-500 cursor-pointer transition-colors" />
                <span className="text-[10px] text-zinc-400 font-bold">{c.likes > 0 ? c.likes : ''}</span>
              </div>
            </div>
            
            {c.replies && c.replies.length > 0 && (
              <div className="ml-11 border-l-2 dark:border-zinc-800 pl-4 space-y-4">
                {c.replies.map(r => (
                  <div key={r.id} className="flex space-x-3">
                    <img src={r.userAvatar} className="w-6 h-6 rounded-full object-cover border" />
                    <div className="flex-1">
                      <p className="text-sm">
                        <span className="font-bold mr-2">{r.username}</span>
                        {renderTextWithMentions(r.text)}
                      </p>
                      <div className="flex items-center space-x-4 mt-1 text-[9px] text-zinc-500 font-black uppercase tracking-widest">
                        <span>{r.timestamp}</span>
                      </div>
                    </div>
                    <Heart size={12} className="text-zinc-300 hover:text-red-500 cursor-pointer" />
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {showSuggestions && (
        <div className="absolute bottom-20 left-4 right-4 bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-2xl shadow-[0_10px_50px_rgba(0,0,0,0.3)] max-h-48 overflow-y-auto z-50">
          {filteredUsers.map(u => (
            <button key={u.id} className="w-full p-4 flex items-center space-x-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 border-b dark:border-zinc-800 last:border-0 transition-colors" onClick={() => insertMention(u.username)}>
              <img src={u.avatar} className="w-10 h-10 rounded-full border shadow-sm" />
              <div className="text-left">
                <p className="text-sm font-bold">{u.username}</p>
                <p className="text-xs text-zinc-500 font-medium">{u.fullName}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {replyTo && (
        <div className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 flex items-center justify-between text-[10px] font-black uppercase tracking-widest border-t dark:border-zinc-800">
          <span className="text-zinc-500">Replying to {replyTo.username}</span>
          <button onClick={() => { setReplyTo(null); setCommentText(''); }} className="text-zinc-400 hover:text-red-500"><X size={14} /></button>
        </div>
      )}

      <div className="p-4 border-t dark:border-zinc-800 flex items-center space-x-3 bg-white dark:bg-black">
        <img src={currentUser.avatar} className="w-10 h-10 rounded-full border shadow-sm" />
        <div className="flex-1 bg-zinc-100 dark:bg-zinc-900 rounded-full px-5 py-3 flex items-center focus-within:shadow-inner transition-shadow">
          <input 
            type="text" 
            placeholder="Add a transmission..." 
            className="flex-1 bg-transparent border-none outline-none text-sm font-bold placeholder:text-zinc-400" 
            value={commentText} 
            onChange={handleInputChange}
            onKeyDown={e => e.key === 'Enter' && handlePostComment()}
          />
          <button 
            className={`text-blue-500 font-black text-xs uppercase tracking-widest ml-3 transition-opacity ${commentText.trim() ? 'opacity-100' : 'opacity-0 cursor-default'}`} 
            onClick={handlePostComment}
          >
            Post
          </button>
        </div>
      </div>
    </div>
  );
};

/* --- MESSAGES VIEW WITH ROBUST MEDIA TRANSFERS --- */

const MessagesView: React.FC<{ 
  chats: ChatSession[], 
  onSelectChat: (c: ChatSession) => void, 
  selectedChat: ChatSession | null, 
  onSendMessage: (chatId: string, t: string, media?: string, type?: 'text' | 'image' | 'video') => void, 
  onStartCall: (s: ChatSession, t: 'audio' | 'video') => void, 
  currentUser: User 
}> = ({ chats, onSelectChat, selectedChat, onSendMessage, onStartCall, currentUser }) => {
  const [msgInput, setMsgInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedChat) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const url = ev.target?.result as string;
        const type = file.type.startsWith('video') ? 'video' : 'image';
        onSendMessage(selectedChat.id, '', url, type);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex h-[calc(100vh-48px)] lg:h-screen bg-white dark:bg-black overflow-hidden border-l dark:border-zinc-800 shadow-2xl">
      <div className={`${selectedChat ? 'hidden md:flex' : 'flex'} w-full md:w-[350px] flex-col border-r dark:border-zinc-800`}>
        <div className="p-6 flex items-center justify-between border-b dark:border-zinc-900 bg-white dark:bg-black z-10">
           <div className="flex items-center space-x-2">
             <h2 className="font-black text-xl italic tracking-tighter uppercase">{currentUser.username}</h2>
             <ChevronLeft size={16} className="-rotate-90 opacity-40" />
           </div>
           <PlusSquare size={26} className="text-zinc-400 hover:text-black dark:hover:text-white cursor-pointer transition-colors" />
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar">
           {chats.map(c => (
             <button key={c.id} onClick={() => onSelectChat(c)} className={`w-full flex items-center p-5 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all group ${selectedChat?.id === c.id ? 'bg-zinc-50 dark:bg-zinc-900 border-l-4 border-blue-500 shadow-inner' : 'border-l-4 border-transparent'}`}>
                <div className="relative shrink-0 mr-4">
                  <img src={c.isGroup ? c.groupAvatar : c.user?.avatar} className="w-14 h-14 rounded-full object-cover shadow-md border-2 border-white dark:border-zinc-800 group-hover:scale-105 transition-transform" />
                  {!c.isGroup && <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white dark:border-zinc-900" />}
                </div>
                <div className="flex-1 text-left min-w-0">
                   <p className="font-black text-[15px] truncate tracking-tight text-zinc-900 dark:text-zinc-100">{c.isGroup ? c.groupName : c.user?.fullName}</p>
                   <p className={`text-[10px] font-black uppercase tracking-[0.1em] truncate mt-0.5 ${c.unread ? 'text-blue-500' : 'text-zinc-400'}`}>
                     {c.unread && <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-500 mr-2 animate-pulse" />}
                     {c.lastMessage} • {c.timestamp}
                   </p>
                </div>
             </button>
           ))}
        </div>
      </div>
      
      {selectedChat ? (
        <div className="flex-1 flex flex-col animate-in slide-in-from-right duration-500 relative bg-zinc-50/10 dark:bg-zinc-950/10">
           <div className="p-4 border-b dark:border-zinc-800 flex items-center justify-between bg-white/90 dark:bg-black/90 backdrop-blur-xl z-10 shadow-sm">
              <div className="flex items-center space-x-4">
                 <button onClick={() => onSelectChat(null as any)} className="md:hidden p-2 hover:bg-zinc-100 rounded-full transition-all"><ChevronLeft size={24} /></button>
                 <div className="relative">
                   <img src={selectedChat.isGroup ? selectedChat.groupAvatar : selectedChat.user?.avatar} className="w-10 h-10 rounded-full object-cover border dark:border-zinc-800 shadow-sm" />
                   <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-black" />
                 </div>
                 <div>
                    <span className="font-black text-base tracking-tight">{selectedChat.isGroup ? selectedChat.groupName : selectedChat.user?.fullName}</span>
                    <p className="text-[9px] font-black uppercase tracking-widest text-emerald-500 leading-none mt-1">Active Signal</p>
                 </div>
              </div>
              <div className="flex items-center space-x-6 text-zinc-400">
                 <button className="hover:text-blue-500 transition-all hover:scale-110" onClick={() => onStartCall(selectedChat, 'audio')}><Phone size={24} /></button>
                 <button className="hover:text-blue-500 transition-all hover:scale-110" onClick={() => onStartCall(selectedChat, 'video')}><Video size={24} /></button>
                 <Info size={24} className="hover:text-zinc-600 cursor-pointer" />
              </div>
           </div>

           <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
              <div className="flex flex-col items-center py-10 opacity-30 text-center">
                <img src={selectedChat.isGroup ? selectedChat.groupAvatar : selectedChat.user?.avatar} className="w-24 h-24 rounded-full mb-6 border-4 border-white dark:border-zinc-800 shadow-2xl" />
                <h3 className="font-black italic tracking-tighter uppercase text-xl">{selectedChat.isGroup ? selectedChat.groupName : selectedChat.user?.fullName}</h3>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] mt-2">SAFWAN Secure Neural Link Verified</p>
              </div>
              
              {selectedChat.messages.map(m => (
                <div key={m.id} className={`flex ${m.senderId === 'me' ? 'justify-end' : 'justify-start'} group/msg`}>
                   <div className={`max-w-[80%] relative ${m.senderId === 'me' ? 'items-end' : 'items-start'}`}>
                      {m.type === 'text' && (
                        <div className={`px-5 py-3 rounded-2xl text-[14px] font-medium shadow-sm transition-all hover:shadow-md ${m.senderId === 'me' ? 'bg-blue-600 text-white rounded-br-none shadow-blue-500/20' : 'bg-white dark:bg-zinc-900 text-black dark:text-zinc-100 rounded-bl-none border dark:border-zinc-800'}`}>
                          {m.text}
                        </div>
                      )}
                      {m.type === 'image' && (
                        <div className="rounded-2xl overflow-hidden shadow-2xl border dark:border-zinc-800 group/img relative">
                          <img src={m.mediaUrl} className="max-w-[300px] h-auto rounded-xl hover:scale-105 transition-transform duration-500" />
                          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                            <Download className="text-white" />
                          </div>
                        </div>
                      )}
                      {m.type === 'video' && (
                        <div className="rounded-2xl overflow-hidden shadow-2xl border dark:border-zinc-800 relative group/vid">
                          <video src={m.mediaUrl} className="max-w-[300px] h-auto rounded-xl" controls />
                        </div>
                      )}
                      {m.type === 'call_log' && (
                        <div className="px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center space-x-3 bg-zinc-100/50 dark:bg-zinc-800/50 backdrop-blur-md border dark:border-zinc-700">
                          {m.callType === 'video' ? <Video size={12} className="text-blue-500" /> : <Phone size={12} className="text-blue-500" />}
                          <span>{m.callType} session ended • {m.callDuration}</span>
                        </div>
                      )}
                      <span className={`text-[8px] font-black uppercase tracking-widest text-zinc-400 mt-1 block opacity-0 group-hover/msg:opacity-100 transition-opacity ${m.senderId === 'me' ? 'text-right' : 'text-left'}`}>
                        {m.timestamp} • Delivered
                      </span>
                   </div>
                </div>
              ))}
           </div>

           <div className="p-5 border-t dark:border-zinc-800 bg-white/90 dark:bg-black/90 backdrop-blur-xl">
              <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 rounded-full px-6 py-3 border-2 border-transparent focus-within:border-blue-500/20 transition-all shadow-inner">
                 <Smile size={24} className="text-zinc-400 cursor-pointer hover:text-yellow-500 transition-colors" />
                 <input 
                   type="text" 
                   placeholder="Transmit signal..." 
                   className="bg-transparent flex-1 outline-none text-sm font-bold ml-4 placeholder:text-zinc-400" 
                   value={msgInput} 
                   onChange={e => setMsgInput(e.target.value)} 
                   onKeyDown={e => { if (e.key === 'Enter' && msgInput.trim()) { onSendMessage(selectedChat.id, msgInput); setMsgInput(''); } }} 
                 />
                 <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/*" onChange={handleFileSelect} />
                 <div className="flex items-center space-x-5 ml-4 text-zinc-400">
                   <Mic size={24} className={`cursor-pointer transition-colors ${isRecording ? 'text-red-500 animate-pulse' : 'hover:text-blue-500'}`} onClick={() => setIsRecording(!isRecording)} />
                   <ImageIcon size={24} className="hover:text-blue-500 transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()} />
                   {msgInput.trim() ? (
                     <button className="text-blue-500 font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all" onClick={() => { onSendMessage(selectedChat.id, msgInput); setMsgInput(''); }}>Send</button>
                   ) : <Heart size={24} className="hover:text-red-500 transition-colors cursor-pointer active:scale-150" />}
                 </div>
              </div>
           </div>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 flex-col items-center justify-center space-y-8 p-20 text-center bg-zinc-50 dark:bg-black/20">
           <div className="relative group">
             <div className="absolute -inset-10 bg-blue-500/10 rounded-full blur-[80px] group-hover:bg-blue-500/20 transition-all animate-pulse"></div>
             <div className="w-32 h-32 rounded-3xl border-4 border-black dark:border-white flex items-center justify-center shadow-2xl relative bg-white dark:bg-black group-hover:scale-110 transition-transform duration-700"><MessageCircle size={64} className="text-zinc-900 dark:text-white" /></div>
             <div className="absolute -bottom-4 -right-4 bg-blue-600 p-4 rounded-2xl shadow-xl animate-bounce"><Send size={28} className="text-white" /></div>
           </div>
           <div>
             <h2 className="text-4xl font-black italic tracking-tighter uppercase mb-4">Neural Direct DMs</h2>
             <p className="text-zinc-500 text-lg font-medium max-w-sm leading-relaxed">Encrypted high-fidelity signal nodes active. Initiate transmission to begin data sync.</p>
           </div>
           <button className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-4 rounded-2xl font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-blue-500/20 hover:scale-105 active:scale-95">Initiate Protocol</button>
        </div>
      )}
    </div>
  );
};

/* --- ENHANCED PROFILE EDITING WITH REAL UPDATES --- */

const EditProfileView: React.FC<{ 
  user: User, 
  setUser: (u: User) => void, 
  onBack: () => void 
}> = ({ user, setUser, onBack }) => {
  const [fd, setFd] = useState(user);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setFd({ ...fd, avatar: ev.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-10 animate-in slide-in-from-bottom-4 duration-500 py-10">
       <div className="flex items-center justify-between border-b dark:border-zinc-800 pb-6">
         <button onClick={onBack} className="p-3 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-full transition-all"><ChevronLeft size={28} /></button>
         <h2 className="text-2xl font-black italic tracking-tighter uppercase">Edit Core Profile</h2>
         <button className="text-blue-500 font-black uppercase tracking-widest hover:text-blue-600 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl" onClick={() => { setUser(fd); onBack(); }}>Apply</button>
       </div>

       <div className="flex flex-col items-center bg-zinc-50 dark:bg-zinc-900 p-8 rounded-3xl space-y-6 shadow-inner border dark:border-zinc-800">
          <div className="relative group cursor-pointer" onClick={() => fileRef.current?.click()}>
            <div className="absolute -inset-1 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-full blur-[2px] opacity-40 group-hover:opacity-100 transition-opacity"></div>
            <img src={fd.avatar} className="w-32 h-32 rounded-full object-cover border-4 border-white dark:border-black relative shadow-2xl group-hover:scale-105 transition-transform" />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
              <Camera size={32} className="text-white drop-shadow-lg" />
            </div>
            <input type="file" ref={fileRef} className="hidden" accept="image/*" onChange={handleAvatarChange} />
          </div>
          <div className="text-center">
             <p className="font-black text-xl italic tracking-tighter uppercase">{fd.username}</p>
             <button className="text-blue-500 font-black text-xs uppercase tracking-widest mt-2 hover:underline" onClick={() => fileRef.current?.click()}>Update Identification Photo</button>
          </div>
       </div>

       <div className="space-y-8 px-2">
          {[{l:'Full Identity',k:'fullName', p: 'Legal node name'}, {l:'Identifier Handle',k:'username', p: 'Unique matrix ID'}, {l:'Signal Description',k:'bio', p: 'Describe your signal...'}, {l:'Neural Web Link',k:'website', p: 'https://'}].map(f => (
            <div key={f.k} className="space-y-2">
               <label className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em]">{f.l}</label>
               <input 
                 type="text" 
                 placeholder={f.p}
                 value={(fd as any)[f.k]} 
                 onChange={e => setFd({...fd, [f.k]: e.target.value})} 
                 className="w-full bg-white dark:bg-zinc-900 border-2 border-zinc-100 dark:border-zinc-800 p-4 rounded-2xl outline-none focus:border-blue-500 transition-all text-sm font-bold shadow-sm" 
               />
            </div>
          ))}
          
          <div className="pt-6 border-t dark:border-zinc-800">
            <h3 className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em] mb-4">Node Privacy Protocol</h3>
            <div className="flex items-center justify-between p-5 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border dark:border-zinc-800 shadow-sm cursor-pointer hover:bg-zinc-100 transition-colors" onClick={() => setFd({...fd, isPrivate: !fd.isPrivate})}>
               <div className="flex items-center space-x-4">
                 <div className={`p-3 rounded-xl ${fd.isPrivate ? 'bg-blue-500 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'}`}>
                   <Lock size={20} />
                 </div>
                 <div>
                    <span className="text-sm font-black uppercase tracking-tighter italic">Stealth Mode</span>
                    <p className="text-[10px] text-zinc-500 font-bold">Only approved nodes can access data.</p>
                 </div>
               </div>
               <div className={`w-12 h-6 rounded-full relative p-1 transition-colors ${fd.isPrivate ? 'bg-blue-500' : 'bg-zinc-300 dark:bg-zinc-700'}`}>
                  <div className={`w-4 h-4 rounded-full bg-white transition-all shadow-md ${fd.isPrivate ? 'ml-6' : 'ml-0'}`} />
               </div>
            </div>
          </div>
       </div>
    </div>
  );
};

/* --- COMPREHENSIVE MULTI-TYPE CREATE WIZARD (POST, REEL, STORY) --- */

const CreateWizard: React.FC<{ 
  onCreated: (p: Post | Reel | Story, type: 'post' | 'reel' | 'story') => void, 
  onClose: () => void, 
  currentUser: User 
}> = ({ onCreated, onClose, currentUser }) => {
  const [step, setStep] = useState(1);
  const [type, setType] = useState<'post' | 'reel' | 'story'>('post');
  const [media, setMedia] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [caption, setCaption] = useState('');
  const [filter, setFilter] = useState('none');
  const [stickerText, setStickerText] = useState('');
  const [privacy, setPrivacy] = useState('public');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMediaType(file.type.startsWith('video') ? 'video' : 'image');
      const reader = new FileReader();
      reader.onload = (ev) => {
        setMedia(ev.target?.result as string);
        setStep(2);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleComplete = () => {
    if (!media) return;
    
    if (type === 'post') {
      const post: Post = {
        id: `p_${Date.now()}`,
        userId: currentUser.id,
        username: currentUser.username,
        userAvatar: currentUser.avatar,
        type: mediaType,
        mediaUrl: media,
        caption,
        likes: 0,
        isLiked: false,
        isSaved: false,
        timestamp: 'Just now',
        comments: []
      };
      onCreated(post, 'post');
    } else if (type === 'reel') {
      const reel: Reel = {
        id: `r_${Date.now()}`,
        userId: currentUser.id,
        username: currentUser.username,
        userAvatar: currentUser.avatar,
        videoUrl: media,
        caption,
        likes: 0,
        comments: []
      };
      onCreated(reel, 'reel');
    } else if (type === 'story') {
      const story: Story = {
        id: `s_${Date.now()}`,
        userId: currentUser.id,
        username: currentUser.username,
        userAvatar: currentUser.avatar,
        mediaUrl: media,
        type: mediaType,
        hasSeen: false,
        createdAt: Date.now(),
        viewers: [],
        filter: filter !== 'none' ? filter : undefined
      };
      onCreated(story, 'story');
    }
  };

  const filters = [
    { name: 'Normal', value: 'none' },
    { name: 'Clarendon', value: 'contrast(1.2) brightness(1.1)' },
    { name: 'Gingham', value: 'sepia(0.2) contrast(0.9) brightness(1.1)' },
    { name: 'Moon', value: 'grayscale(1) contrast(1.1) brightness(1.1)' },
    { name: 'Lark', value: 'brightness(1.1) contrast(1.2) saturate(1.2)' },
    { name: 'Reyes', value: 'sepia(0.3) brightness(1.2) contrast(0.8)' }
  ];

  return (
    <div className="fixed inset-0 z-[110] bg-black/90 flex items-center justify-center p-4 backdrop-blur-3xl animate-in zoom-in-95 duration-500" onClick={onClose}>
      <div className="bg-white dark:bg-zinc-950 w-full max-w-4xl h-[85vh] rounded-[40px] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)] flex flex-col border border-white/10" onClick={e => e.stopPropagation()}>
         <div className="p-6 border-b dark:border-zinc-900 flex items-center justify-between font-black italic uppercase tracking-tighter">
            <button onClick={onClose} className="p-3 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-full transition-all active:scale-90"><X size={28} /></button>
            <div className="flex space-x-6">
              {['post', 'reel', 'story'].map(t => (
                <button key={t} onClick={() => setType(t as any)} className={`text-lg transition-all ${type === t ? 'text-black dark:text-white scale-110' : 'text-zinc-500 opacity-40 hover:opacity-100'}`}>{t}</button>
              ))}
            </div>
            {step === 2 ? (
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all" onClick={handleComplete}>Broadcast</button>
            ) : <div className="w-12" />}
         </div>

         <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-zinc-50 dark:bg-black">
            {step === 1 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-20 space-y-10">
                 <div className="relative group cursor-pointer" onClick={() => fileRef.current?.click()}>
                   <div className="absolute -inset-10 bg-blue-600/10 rounded-full blur-[80px] group-hover:bg-blue-600/20 transition-all animate-pulse"></div>
                   <div className="w-48 h-48 bg-white dark:bg-zinc-900 rounded-[60px] flex items-center justify-center text-zinc-300 border-4 border-zinc-100 dark:border-zinc-800 relative shadow-3xl group-hover:scale-105 group-hover:rotate-3 transition-all duration-700">
                     {type === 'reel' ? <Film size={80} /> : type === 'story' ? <Camera size={80} /> : <PlusSquare size={80} />}
                   </div>
                 </div>
                 <div className="text-center space-y-3">
                   <h2 className="text-3xl font-black italic tracking-tighter uppercase leading-none">Select Core {type} Material</h2>
                   <p className="text-zinc-400 font-bold tracking-tight">Deploy high-fidelity assets from your node storage.</p>
                 </div>
                 <input type="file" ref={fileRef} className="hidden" accept={type === 'reel' ? 'video/*' : 'image/*,video/*'} onChange={handleFileChange} />
                 <div className="flex space-x-4">
                   <button onClick={() => fileRef.current?.click()} className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 px-12 py-5 rounded-[24px] font-black uppercase tracking-[0.2em] text-xs shadow-2xl transition-all hover:shadow-blue-500/20 active:scale-95">Browse Node</button>
                   <button className="p-5 bg-white dark:bg-zinc-800 rounded-[24px] shadow-xl border dark:border-zinc-700 hover:bg-zinc-50 transition-colors"><Camera size={24} /></button>
                 </div>
              </div>
            ) : (
              <>
                <div className="flex-1 bg-black flex items-center justify-center relative group">
                   {mediaType === 'image' ? (
                     <img src={media!} className="max-h-full w-full object-contain" style={{ filter }} />
                   ) : (
                     <video src={media!} className="max-h-full w-full object-contain" autoPlay loop muted style={{ filter }} />
                   )}
                   {stickerText && (
                     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/30 font-black italic uppercase tracking-tighter text-white text-3xl shadow-2xl transform rotate-[-5deg]">
                       {stickerText}
                     </div>
                   )}
                   <div className="absolute bottom-6 left-6 right-6 flex justify-center space-x-3 overflow-x-auto py-4 no-scrollbar">
                     {filters.map(f => (
                       <button 
                         key={f.name} 
                         onClick={() => setFilter(f.value)}
                         className={`px-4 py-2 rounded-full whitespace-nowrap text-[10px] font-black uppercase tracking-widest border transition-all ${filter === f.value ? 'bg-white text-black border-transparent shadow-lg' : 'bg-black/40 text-white border-white/20 hover:bg-black/60'}`}
                       >
                         {f.name}
                       </button>
                     ))}
                   </div>
                </div>
                
                <div className="w-full md:w-[400px] p-8 flex flex-col space-y-8 border-l dark:border-zinc-900 bg-white dark:bg-zinc-950 overflow-y-auto no-scrollbar">
                   <div className="flex items-center space-x-4 bg-zinc-50 dark:bg-zinc-900/50 p-4 rounded-3xl border dark:border-zinc-800 shadow-inner">
                     <img src={currentUser.avatar} className="w-12 h-12 rounded-2xl shadow-md border-2 border-white dark:border-zinc-800 object-cover" />
                     <div>
                       <span className="font-black italic uppercase tracking-tighter text-lg leading-none">{currentUser.username}</span>
                       <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mt-1">Status: Operational</p>
                     </div>
                   </div>
                   
                   <div className="space-y-2">
                     <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 px-1">Neural Signal Caption</label>
                     <textarea 
                       value={caption} 
                       onChange={e => setCaption(e.target.value)} 
                       placeholder="Inject transmission details..." 
                       className="w-full h-32 bg-zinc-50 dark:bg-zinc-900/50 p-5 rounded-[24px] border-none outline-none text-sm font-bold resize-none shadow-inner placeholder:opacity-30 focus:shadow-blue-500/10 transition-shadow"
                     />
                   </div>

                   <div className="space-y-4">
                     <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 px-1">Enhance Signal Assets</p>
                     <div className="grid grid-cols-2 gap-4">
                       <button className="flex items-center space-x-4 p-5 bg-zinc-50 dark:bg-zinc-900 rounded-[24px] hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all group border dark:border-zinc-800">
                         <div className="p-2 bg-blue-500 text-white rounded-xl shadow-lg group-hover:scale-110 transition-transform"><MusicIcon size={20} /></div>
                         <span className="text-[10px] font-black uppercase tracking-widest">Audio</span>
                       </button>
                       <button className="flex items-center space-x-4 p-5 bg-zinc-50 dark:bg-zinc-900 rounded-[24px] hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all group border dark:border-zinc-800" onClick={() => setStickerText(stickerText ? '' : 'SAFWAN')}>
                         <div className="p-2 bg-purple-500 text-white rounded-xl shadow-lg group-hover:scale-110 transition-transform"><Sticker size={20} /></div>
                         <span className="text-[10px] font-black uppercase tracking-widest">Stickers</span>
                       </button>
                       <button className="flex items-center space-x-4 p-5 bg-zinc-50 dark:bg-zinc-900 rounded-[24px] hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all group border dark:border-zinc-800">
                         <div className="p-2 bg-orange-500 text-white rounded-xl shadow-lg group-hover:scale-110 transition-transform"><TagIcon size={20} /></div>
                         <span className="text-[10px] font-black uppercase tracking-widest">Tags</span>
                       </button>
                       <button className="flex items-center space-x-4 p-5 bg-zinc-50 dark:bg-zinc-900 rounded-[24px] hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all group border dark:border-zinc-800">
                         <div className="p-2 bg-emerald-500 text-white rounded-xl shadow-lg group-hover:scale-110 transition-transform"><Globe size={20} /></div>
                         <span className="text-[10px] font-black uppercase tracking-widest">Maps</span>
                       </button>
                     </div>
                   </div>

                   <div className="space-y-4 pt-4 border-t dark:border-zinc-900">
                     <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 px-1">Network Protocols</p>
                     <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border dark:border-zinc-800">
                       <span className="text-xs font-black uppercase tracking-tighter">Public Broadcast</span>
                       <div className="w-10 h-5 bg-blue-600 rounded-full relative p-0.5 cursor-pointer" onClick={() => setPrivacy(privacy === 'public' ? 'private' : 'public')}>
                         <div className={`w-4 h-4 rounded-full bg-white transition-all shadow-md ${privacy === 'public' ? 'ml-5' : 'ml-0'}`} />
                       </div>
                     </div>
                   </div>
                </div>
              </>
            )}
         </div>
      </div>
    </div>
  );
};

/* --- SHARED HOME FEED & PROFILE COMPONENTS WITH FIXES --- */

const HomeFeed: React.FC<{ 
  posts: Post[], 
  stories: Story[], 
  users: User[], 
  currentUser: User, 
  onLike: (id: string) => void, 
  onSave: (id: string) => void, 
  onStoryClick: (s: Story, i: number) => void, 
  onUserClick: (u: User) => void, 
  onShare: (id: string) => void, 
  onLiveClick: () => void, 
  onFollow: (id: string) => void 
}> = ({ posts, stories, users, currentUser, onLike, onSave, onStoryClick, onUserClick, onShare, onLiveClick, onFollow }) => (
  <div className="flex w-full space-x-8">
    <div className="w-full max-w-[630px] space-y-4">
      <div className="bg-white dark:bg-black border dark:border-zinc-800 rounded-[24px] py-6 px-4 flex space-x-5 overflow-x-auto no-scrollbar shadow-sm">
        <div className="flex flex-col items-center shrink-0 space-y-2 cursor-pointer group" onClick={onLiveClick}>
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-full blur-[1px] opacity-40 group-hover:opacity-100 transition-opacity"></div>
            <img src={currentUser.avatar} className="w-16 h-16 rounded-full border-4 border-white dark:border-black p-0.5 object-cover relative shadow-lg" />
            <div className="absolute bottom-0 right-0 bg-red-600 rounded-full border-2 border-white dark:border-black p-1 shadow-lg animate-pulse"><Radio size={12} className="text-white" /></div>
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Live Sync</span>
        </div>
        {stories.map((s, i) => (
          <button key={s.id} onClick={() => onStoryClick(s, i)} className="flex flex-col items-center shrink-0 space-y-2 group">
            <div className={`p-0.5 rounded-full ${s.hasSeen ? 'opacity-40 grayscale-[0.5]' : 'bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600'} transition-all group-hover:scale-105 shadow-md`}>
              <div className="p-0.5 rounded-full bg-white dark:bg-black"><img src={s.userAvatar} className="w-14 h-14 rounded-full object-cover border" /></div>
            </div>
            <span className="text-[10px] font-bold truncate w-16 text-center">{s.username}</span>
          </button>
        ))}
      </div>
      <div className="space-y-8 pb-20">
        {posts.map(p => (
          <article key={p.id} className="bg-white dark:bg-black border dark:border-zinc-800 rounded-[32px] overflow-hidden shadow-xl border-white/5">
             <div className="flex items-center justify-between p-4 px-6">
                <div className="flex items-center space-x-4 cursor-pointer" onClick={() => onUserClick({id: p.userId, username: p.username, avatar: p.userAvatar, fullName: p.username, followersCount: 0, followingCount: 0, postsCount: 0})}>
                  <img src={p.userAvatar} className="w-10 h-10 rounded-2xl border dark:border-zinc-800 object-cover shadow-sm" />
                  <div>
                    <p className="font-black italic uppercase tracking-tighter text-sm leading-tight">{p.username}</p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{p.location || 'Original Broadcast'}</p>
                  </div>
                </div>
                <MoreHorizontal size={20} className="text-zinc-500 cursor-pointer hover:text-black dark:hover:text-white" />
             </div>
             <div className="relative aspect-square bg-zinc-100 dark:bg-zinc-950 group">
               <img src={p.mediaUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" onDoubleClick={() => onLike(p.id)} loading="lazy" />
               <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-active:opacity-100 transition-opacity">
                 <Heart size={100} className="text-white fill-white drop-shadow-2xl animate-ping" />
               </div>
             </div>
             <div className="p-6 space-y-4">
                <div className="flex items-center justify-between text-zinc-700 dark:text-zinc-300">
                  <div className="flex items-center space-x-6">
                    <Heart size={28} className={p.isLiked ? 'fill-red-500 text-red-500 scale-125 transition-all' : 'hover:scale-110 hover:text-red-400 transition-all cursor-pointer'} onClick={() => onLike(p.id)} />
                    <MessageCircle size={28} className="hover:scale-110 hover:text-blue-500 transition-all cursor-pointer" />
                    <Send size={28} className="hover:scale-110 hover:text-blue-400 hover:translate-x-1 transition-all cursor-pointer" onClick={() => onShare(p.id)} />
                  </div>
                  <Bookmark size={28} className={p.isSaved ? 'fill-black dark:fill-white scale-110 transition-all' : 'hover:scale-110 transition-all cursor-pointer'} onClick={() => onSave(p.id)} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-black uppercase tracking-tighter">{p.likes.toLocaleString()} neural appreciates</p>
                  <p className="text-sm font-medium leading-relaxed">
                     <span className="font-black italic uppercase tracking-tighter mr-2 text-blue-500">{p.username}</span>{p.caption}
                  </p>
                </div>
                {p.comments.length > 0 && <button className="text-xs font-black uppercase tracking-[0.1em] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors">Access Discussion Nodes ({p.comments.length})</button>}
                <div className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-300">Signal established {p.timestamp} ago</div>
             </div>
          </article>
        ))}
      </div>
    </div>

    <div className="hidden xl:block w-[320px] pt-4 space-y-10">
       <div className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/50 p-5 rounded-3xl border dark:border-zinc-800 shadow-sm">
          <div className="flex items-center space-x-4">
             <img src={currentUser.avatar} className="w-14 h-14 rounded-2xl border-2 border-white dark:border-zinc-800 object-cover shadow-lg" />
             <div>
                <p className="font-black italic uppercase tracking-tighter text-sm leading-tight">{currentUser.username}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mt-1">{currentUser.fullName}</p>
             </div>
          </div>
          <button className="text-blue-500 font-black text-xs uppercase tracking-widest hover:text-blue-600">Switch</button>
       </div>
       <div className="px-2">
         <div className="flex items-center justify-between mb-6">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">Node Suggestions</span>
            <button className="text-[10px] font-black uppercase tracking-widest hover:opacity-70">See All</button>
         </div>
         <div className="space-y-5">
            {users.map(u => (
              <div key={u.id} className="flex items-center justify-between group">
                 <div className="flex items-center space-x-4 cursor-pointer" onClick={() => onUserClick(u)}>
                    <img src={u.avatar} className="w-10 h-10 rounded-xl border object-cover shadow-sm group-hover:scale-110 transition-transform" />
                    <div>
                      <p className="font-black uppercase tracking-tighter text-xs leading-tight">{u.username}</p>
                      <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400 mt-1">Network overlap: 85%</p>
                    </div>
                 </div>
                 <button onClick={() => onFollow(u.id)} className="text-blue-500 font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all">{u.isFollowing ? 'Following' : 'Connect'}</button>
              </div>
            ))}
         </div>
       </div>
       <div className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-300 leading-relaxed px-2 opacity-50">
          <div className="flex flex-wrap gap-x-4 gap-y-2 mb-6">
            <span>About</span><span>Help</span><span>Press</span><span>API</span><span>Jobs</span><span>Privacy</span><span>Terms</span>
          </div>
          <div className="italic tracking-tighter text-sm">© 2025 SAFWAN PREMIER SYSTEM</div>
       </div>
    </div>
  </div>
);

const ProfileView: React.FC<{ 
  user: User, 
  posts: Post[], 
  setView: (v: View) => void, 
  onPostClick: (p: Post) => void, 
  onHighlightClick: (s: Story) => void, 
  isOtherUser?: boolean, 
  onFollow?: () => void 
}> = ({ user, posts, setView, onPostClick, onHighlightClick, isOtherUser, onFollow }) => {
  const [activeTab, setActiveTab] = useState<'posts' | 'saved' | 'tagged'>('posts');
  const highlights = [
    { id: 'h1', title: 'Signals', cover: 'https://picsum.photos/seed/signals/200' },
    { id: 'h2', title: 'Nodes', cover: 'https://picsum.photos/seed/nodes/200' },
    { id: 'h3', title: 'Studio', cover: 'https://picsum.photos/seed/studio/200' },
  ];

  const userPosts = posts; // Filtered externally
  const savedPosts = posts.filter(p => p.isSaved);

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <div className="flex flex-col md:flex-row items-center md:items-start space-y-10 md:space-y-0 md:space-x-20 mb-20">
        <div className="shrink-0 relative group">
          <div className="absolute -inset-2 bg-gradient-to-tr from-blue-500 via-red-500 to-purple-600 rounded-full blur-[2px] opacity-40 group-hover:opacity-80 transition-all duration-700"></div>
          <img src={user.avatar} className="w-32 h-32 md:w-44 md:h-44 rounded-full object-cover border-4 border-white dark:border-black relative shadow-2xl group-hover:scale-105 transition-transform" />
        </div>
        <div className="flex-1 space-y-8 text-center md:text-left">
          <div className="flex flex-col md:flex-row md:items-center md:space-x-6 space-y-6 md:space-y-0">
             <h1 className="text-3xl font-black italic uppercase tracking-tighter">{user.username}</h1>
             <div className="flex space-x-3 justify-center md:justify-start">
                {isOtherUser ? (
                  <button onClick={onFollow} className={`px-8 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl transition-all active:scale-95 ${user.isFollowing ? 'bg-zinc-100 dark:bg-zinc-800 text-black dark:text-white' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/20'}`}>{user.isFollowing ? 'Following' : 'Connect'}</button>
                ) : (
                  <>
                    <button onClick={() => setView(View.EDIT_PROFILE)} className="px-6 py-2.5 bg-white dark:bg-zinc-900 border-2 dark:border-zinc-800 rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg hover:bg-zinc-50 transition-all active:scale-95">Core Sync</button>
                    <button className="px-6 py-2.5 bg-white dark:bg-zinc-900 border-2 dark:border-zinc-800 rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg hover:bg-zinc-50 transition-all active:scale-95">Analytics</button>
                  </>
                )}
                <button className="p-2.5 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border dark:border-zinc-800 hover:scale-110 transition-transform shadow-md"><Settings size={22} /></button>
             </div>
          </div>
          <div className="flex justify-center md:justify-start space-x-12">
             <div className="text-center"><span className="block text-xl font-black italic tracking-tighter leading-none">{user.postsCount}</span><span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Broadcasts</span></div>
             <div className="text-center cursor-pointer hover:opacity-70"><span className="block text-xl font-black italic tracking-tighter leading-none">{(user.followersCount/1000).toFixed(1)}k</span><span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Approved Nodes</span></div>
             <div className="text-center cursor-pointer hover:opacity-70"><span className="block text-xl font-black italic tracking-tighter leading-none">{user.followingCount}</span><span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Linked</span></div>
          </div>
          <div className="space-y-2">
             <div className="font-black italic uppercase tracking-tighter text-lg">{user.fullName}</div>
             <p className="text-zinc-600 dark:text-zinc-400 text-sm font-medium leading-relaxed max-w-md">{user.bio}</p>
             {user.website && <a href={user.website} target="_blank" className="text-blue-600 dark:text-blue-400 font-black text-sm block mt-2 hover:underline">{user.website.replace('https://','')}</a>}
          </div>
        </div>
      </div>

      <div className="flex space-x-10 overflow-x-auto no-scrollbar py-6 mb-16 border-t border-b dark:border-zinc-900">
        {!isOtherUser && (
          <button className="flex flex-col items-center space-y-3 shrink-0 group">
            <div className="w-18 h-18 md:w-20 md:h-20 rounded-[30px] border-2 border-dashed border-zinc-200 dark:border-zinc-800 flex items-center justify-center bg-zinc-50/50 dark:bg-zinc-950/50 group-hover:bg-zinc-100 transition-all group-hover:rotate-12"><PlusSquare size={32} className="text-zinc-400" /></div>
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 group-hover:text-black dark:group-hover:text-white">Add Node</span>
          </button>
        )}
        {highlights.map(h => (
          <button key={h.id} className="flex flex-col items-center space-y-3 shrink-0 group" onClick={() => onHighlightClick({id: h.id, userId: user.id, username: user.username, userAvatar: user.avatar, mediaUrl: h.cover, type: 'image', hasSeen: false, createdAt: Date.now(), viewers: []})}>
            <div className="p-1 rounded-[30px] border-2 border-zinc-100 dark:border-zinc-800 shadow-sm group-hover:scale-105 group-hover:-rotate-3 transition-all">
              <img src={h.cover} className="w-18 h-18 md:w-20 md:h-20 rounded-[24px] object-cover shadow-inner" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-100">{h.title}</span>
          </button>
        ))}
      </div>

      <div className="flex justify-center space-x-20 mb-10">
         {['posts', 'saved', 'tagged'].map(tab => (
           <button key={tab} onClick={() => setActiveTab(tab as any)} className={`pb-4 border-b-2 text-[11px] font-black uppercase tracking-[0.2em] flex items-center space-x-3 transition-all ${activeTab === tab ? 'border-black dark:border-white text-black dark:text-white scale-110' : 'border-transparent text-zinc-400 opacity-50 hover:opacity-100'}`}>
             {tab === 'posts' ? <Grid size={16} /> : tab === 'saved' ? <BookmarkIcon size={16} /> : <TagIcon size={16} />}
             <span>{tab}</span>
           </button>
         ))}
      </div>
      <div className="grid grid-cols-3 gap-1 md:gap-8 pb-32">
         {(activeTab === 'posts' ? userPosts : activeTab === 'saved' ? savedPosts : []).map(p => (
           <div key={p.id} className="aspect-square bg-zinc-100 dark:bg-zinc-900 cursor-pointer overflow-hidden relative group rounded-2xl shadow-lg border dark:border-zinc-800" onClick={() => onPostClick(p)}>
             <img src={p.mediaUrl} className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 group-hover:rotate-1" />
             <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white space-x-8 transition-all backdrop-blur-[3px]">
                <span className="flex flex-col items-center font-black italic"><Heart size={24} className="fill-white mb-1" /> {p.likes >= 1000 ? (p.likes/1000).toFixed(0)+'k' : p.likes}</span>
                <span className="flex flex-col items-center font-black italic"><MessageCircle size={24} className="fill-white mb-1" /> {p.comments.length}</span>
             </div>
           </div>
         ))}
      </div>
    </div>
  );
};

const HelpBubble: React.FC<{ size?: number }> = ({ size = 24 }) => <div className="p-1 rounded-full border-2 border-current flex items-center justify-center" style={{ width: size, height: size }}><span className="text-[10px] font-bold">i</span></div>;

const SearchView: React.FC<{ users: User[], onUserClick: (u: User) => void, onFollow: (id: string) => void }> = ({ users, onUserClick, onFollow }) => {
  const [q, setQ] = useState('');
  return (
    <div className="space-y-10 animate-in fade-in duration-700 pt-6">
       <h2 className="text-3xl font-black italic tracking-tighter uppercase">Search Matrix</h2>
       <div className="bg-zinc-100 dark:bg-zinc-900 flex items-center px-6 py-4 rounded-[24px] border-2 border-transparent focus-within:border-blue-500/20 transition-all shadow-inner">
         <SearchIcon size={20} className="text-zinc-500 mr-4" />
         <input type="text" placeholder="Identify signal nodes..." className="bg-transparent flex-1 outline-none text-sm font-bold" value={q} onChange={e => setQ(e.target.value)} />
       </div>
       <div className="space-y-6">
          {users.filter(u => u.username.includes(q)).map(u => (
            <div key={u.id} className="flex items-center justify-between cursor-pointer group p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900 rounded-[24px] transition-all" onClick={() => onUserClick(u)}>
               <div className="flex items-center space-x-5">
                  <div className="relative">
                    <div className="absolute -inset-1 bg-blue-500/10 rounded-full blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <img src={u.avatar} className="w-14 h-14 rounded-2xl object-cover shadow-md border-2 border-white dark:border-zinc-800 relative group-hover:scale-105 transition-transform" />
                  </div>
                  <div>
                    <p className="font-black italic uppercase tracking-tighter text-sm leading-tight">{u.username}</p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mt-1">{u.fullName}</p>
                  </div>
               </div>
               <button onClick={(e) => { e.stopPropagation(); onFollow(u.id); }} className={`px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all ${u.isFollowing ? 'bg-zinc-200 dark:bg-zinc-800 text-black dark:text-white' : 'bg-blue-600 text-white shadow-blue-500/20 hover:bg-blue-700'}`}>{u.isFollowing ? 'Linked' : 'Connect'}</button>
            </div>
          ))}
       </div>
    </div>
  );
};

/* --- MISSING COMPONENTS IMPLEMENTATION --- */

// AuthView Component
const AuthView: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
  return (
    <div className="h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-6">
      <div className="w-full max-w-sm space-y-12 text-center">
        <Logo size={80} className="justify-center scale-150 mb-12" />
        <div className="space-y-4">
          <h1 className="text-4xl font-black italic tracking-tighter uppercase">Protocol Entry</h1>
          <p className="text-zinc-500 font-medium">Connect to the Safwan Premier Matrix Core.</p>
        </div>
        <div className="space-y-3">
          <input type="text" placeholder="Identifier" className="w-full p-4 bg-white dark:bg-zinc-900 border-2 dark:border-zinc-800 rounded-2xl outline-none focus:border-blue-500 transition-all font-bold" defaultValue="safwan_official" />
          <input type="password" placeholder="Access Code" className="w-full p-4 bg-white dark:bg-zinc-900 border-2 dark:border-zinc-800 rounded-2xl outline-none focus:border-blue-500 transition-all font-bold" defaultValue="••••••••" />
          <button onClick={onLogin} className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-[0.3em] shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-95">Initiate Sync</button>
        </div>
        <div className="pt-10 flex items-center justify-center space-x-6 opacity-40 grayscale">
          <Facebook size={20} /> <Twitter size={20} /> <Instagram size={20} />
        </div>
      </div>
    </div>
  );
};

// ExploreView Component
const ExploreView: React.FC<{ onPostClick: (p: Post) => void, posts: Post[] }> = ({ onPostClick, posts }) => {
  return (
    <div className="grid grid-cols-3 gap-1 md:gap-4 animate-in fade-in duration-1000">
      {posts.map(p => (
        <div key={p.id} className="aspect-square relative group cursor-pointer overflow-hidden rounded-xl md:rounded-3xl" onClick={() => onPostClick(p)}>
          <img src={p.mediaUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white space-x-6 transition-all">
            <span className="flex items-center font-bold"><Heart size={20} className="fill-white mr-2" /> {p.likes}</span>
            <span className="flex items-center font-bold"><MessageCircle size={20} className="fill-white mr-2" /> {p.comments.length}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

// NotificationsView Component
const NotificationsView: React.FC<{ notifications: NotificationType[] }> = ({ notifications }) => {
  return (
    <div className="space-y-8 pt-6">
      <h2 className="text-3xl font-black italic tracking-tighter uppercase">Alert Logs</h2>
      <div className="space-y-4">
        {notifications.map(n => (
          <div key={n.id} className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-3xl border dark:border-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer group">
            <div className="flex items-center space-x-4">
              <img src={n.userAvatar} className="w-12 h-12 rounded-2xl object-cover border dark:border-zinc-800 shadow-sm group-hover:scale-105 transition-transform" />
              <div className="text-sm">
                <span className="font-black italic uppercase tracking-tighter text-blue-500 mr-2">{n.username}</span>
                <span className="font-medium text-zinc-600 dark:text-zinc-400">
                  {n.type === 'like' ? 'appreciated your transmission' : n.type === 'comment' ? 'left a message on your node' : 'followed your signal'}
                </span>
                <span className="block text-[10px] font-black uppercase tracking-widest text-zinc-300 mt-1">{n.timestamp} ago</span>
              </div>
            </div>
            {n.postMedia && <img src={n.postMedia} className="w-12 h-12 rounded-lg object-cover" />}
          </div>
        ))}
      </div>
    </div>
  );
};

// LiveView Component
const LiveView: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[120] bg-black flex flex-col">
      <div className="absolute top-6 left-6 z-10 flex items-center space-x-4">
        <div className="bg-red-600 text-white px-3 py-1 rounded-lg font-black text-xs uppercase tracking-widest animate-pulse flex items-center">
          <Radio size={12} className="mr-2" /> LIVE
        </div>
        <div className="bg-black/40 backdrop-blur-md text-white px-3 py-1 rounded-lg font-black text-xs uppercase tracking-widest flex items-center">
          <Eye size={12} className="mr-2" /> 12.4k
        </div>
      </div>
      <button onClick={onClose} className="absolute top-6 right-6 z-10 p-2 bg-black/40 backdrop-blur-md text-white rounded-full hover:bg-black/60 transition-colors">
        <X size={24} />
      </button>
      <div className="flex-1 bg-zinc-900 flex items-center justify-center">
        <video src="https://assets.mixkit.co/videos/preview/mixkit-man-working-on-his-laptop-in-a-coffee-shop-40340-large.mp4" className="w-full h-full object-cover" autoPlay loop muted />
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black to-transparent space-y-6">
        <div className="flex items-center space-x-4">
          <img src={SAFWAN_AVATAR} className="w-12 h-12 rounded-2xl border-2 border-white object-cover" />
          <div>
            <p className="font-black italic uppercase tracking-tighter text-white">safwan_official</p>
            <p className="text-xs text-white/60 font-medium">The future of social matrix is here.</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <input type="text" placeholder="Say something..." className="flex-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-6 py-3 text-white outline-none focus:bg-white/20 transition-all font-medium" />
          <button className="p-4 bg-white text-black rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all">Send</button>
        </div>
      </div>
    </div>
  );
};

// PostDetailModal Component
const PostDetailModal: React.FC<{ post: Post; onClose: () => void; onLike: () => void; onSave: () => void; onUserClick: (uId: string) => void }> = ({ post, onClose, onLike, onSave, onUserClick }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in zoom-in duration-300" onClick={onClose}>
      <div className="bg-white dark:bg-black w-full max-w-6xl h-[90vh] rounded-[40px] overflow-hidden flex flex-col md:flex-row shadow-2xl border border-white/10" onClick={e => e.stopPropagation()}>
        <div className="flex-1 bg-zinc-100 dark:bg-zinc-950 flex items-center justify-center">
          <img src={post.mediaUrl} className="max-h-full w-full object-contain" />
        </div>
        <div className="w-full md:w-[450px] flex flex-col bg-white dark:bg-black border-l dark:border-zinc-800">
          <div className="p-6 border-b dark:border-zinc-800 flex items-center justify-between">
            <div className="flex items-center space-x-4 cursor-pointer" onClick={() => onUserClick(post.userId)}>
              <img src={post.userAvatar} className="w-10 h-10 rounded-2xl object-cover" />
              <span className="font-black italic uppercase tracking-tighter">{post.username}</span>
            </div>
            <MoreHorizontal size={20} className="text-zinc-500" />
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
            <div className="flex space-x-4">
              <img src={post.userAvatar} className="w-8 h-8 rounded-xl object-cover" />
              <div>
                <p className="text-sm font-medium"><span className="font-black italic uppercase tracking-tighter text-blue-500 mr-2">{post.username}</span>{post.caption}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-300 mt-2">{post.timestamp} ago</p>
              </div>
            </div>
            {post.comments.map(c => (
              <div key={c.id} className="flex space-x-4">
                <img src={c.userAvatar} className="w-8 h-8 rounded-xl object-cover" />
                <div>
                  <p className="text-sm font-medium"><span className="font-black italic uppercase tracking-tighter mr-2">{c.username}</span>{c.text}</p>
                  <div className="flex items-center space-x-4 mt-2 text-[9px] font-black uppercase tracking-widest text-zinc-400">
                    <span>{c.timestamp}</span>
                    <span>{c.likes} likes</span>
                    <button>Reply</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="p-6 border-t dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <Heart size={28} className={post.isLiked ? 'fill-red-500 text-red-500' : ''} onClick={onLike} />
                <MessageCircle size={28} />
                <Send size={28} />
              </div>
              <Bookmark size={28} className={post.isSaved ? 'fill-black dark:fill-white' : ''} onClick={onSave} />
            </div>
            <p className="text-sm font-black uppercase tracking-tighter">{post.likes.toLocaleString()} appreciates</p>
            <div className="flex items-center space-x-4 pt-2">
              <Smile size={24} className="text-zinc-400" />
              <input type="text" placeholder="Add a comment..." className="flex-1 bg-transparent outline-none text-sm font-bold" />
              <button className="text-blue-500 font-black text-xs uppercase tracking-widest">Post</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// CallOverlay Component
const CallOverlay: React.FC<{ call: CallSession; onEnd: () => void }> = ({ call, onEnd }) => {
  return (
    <div className="fixed inset-0 z-[150] bg-zinc-950 flex flex-col items-center justify-center text-white animate-in slide-in-from-bottom duration-500">
      <div className="absolute inset-0 opacity-20 overflow-hidden">
        <img src={call.remoteParticipant.avatar} className="w-full h-full object-cover blur-3xl scale-150" />
      </div>
      <div className="relative flex flex-col items-center space-y-12">
        <div className="relative group">
          <div className="absolute -inset-8 bg-blue-500/20 rounded-full blur-[60px] animate-pulse"></div>
          <img src={call.remoteParticipant.avatar} className="w-40 h-40 md:w-56 md:h-56 rounded-[60px] border-4 border-white/10 shadow-3xl object-cover relative" />
          <div className="absolute -bottom-4 bg-emerald-500 px-6 py-2 rounded-2xl font-black uppercase tracking-[0.3em] text-xs shadow-xl animate-bounce">
            {call.status === 'ringing' ? 'Encrypted Link Request' : 'Signal Connected'}
          </div>
        </div>
        <div className="text-center space-y-4">
          <h2 className="text-4xl md:text-6xl font-black italic tracking-tighter uppercase">{call.remoteParticipant.name}</h2>
          <p className="text-zinc-400 font-black uppercase tracking-[0.4em] text-sm italic">
            {call.status === 'ringing' ? 'Initiating Node Connection...' : 'Secure Stream Active'}
          </p>
        </div>
        <div className="flex items-center space-x-8 md:space-x-12 pt-12">
          <button className="p-6 md:p-8 bg-zinc-800/80 backdrop-blur-xl rounded-[32px] hover:bg-zinc-700 transition-all active:scale-90"><MicOff size={32} /></button>
          <button className="p-6 md:p-8 bg-zinc-800/80 backdrop-blur-xl rounded-[32px] hover:bg-zinc-700 transition-all active:scale-90"><VideoOff size={32} /></button>
          <button onClick={onEnd} className="p-8 md:p-10 bg-red-600 rounded-[32px] hover:bg-red-700 transition-all active:scale-90 shadow-2xl shadow-red-500/40"><PhoneOff size={40} /></button>
        </div>
      </div>
    </div>
  );
};

// StoryOverlay Component
const StoryOverlay: React.FC<{ story: Story; user: User; onClose: () => void }> = ({ story, onClose }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          onClose();
          return 100;
        }
        return prev + 1;
      });
    }, 50);
    return () => clearInterval(timer);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[140] bg-black flex items-center justify-center animate-in fade-in duration-300">
      <div className="w-full max-w-[480px] h-[90vh] relative rounded-[40px] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-white/10">
        <div className="absolute top-0 left-0 right-0 z-20 p-6 space-y-4 bg-gradient-to-b from-black/60 to-transparent">
          <div className="flex space-x-1">
            <div className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white transition-all duration-100 ease-linear" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center space-x-3">
              <img src={story.userAvatar} className="w-10 h-10 rounded-2xl border-2 border-white/20 object-cover" />
              <span className="font-black italic uppercase tracking-tighter text-sm">{story.username}</span>
              <span className="text-[10px] font-bold opacity-60">Just now</span>
            </div>
            <div className="flex items-center space-x-4">
              <MoreHorizontal size={20} />
              <X size={24} className="cursor-pointer" onClick={onClose} />
            </div>
          </div>
        </div>
        {story.type === 'image' ? (
          <img src={story.mediaUrl} className="w-full h-full object-cover" style={{ filter: story.filter }} />
        ) : (
          <video src={story.mediaUrl} className="w-full h-full object-cover" autoPlay muted loop style={{ filter: story.filter }} />
        )}
        <div className="absolute bottom-0 left-0 right-0 p-8 flex items-center space-x-4 bg-gradient-to-t from-black/60 to-transparent">
          <input type="text" placeholder="Send transmission..." className="flex-1 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl px-6 py-3 text-white text-sm outline-none font-bold" />
          <Send size={24} className="text-white hover:scale-110 transition-transform cursor-pointer" />
        </div>
      </div>
    </div>
  );
};

// SettingsDrawer Component
const SettingsDrawer: React.FC<{ onClose: () => void; darkMode: boolean; setDarkMode: (d: boolean) => void }> = ({ onClose, darkMode, setDarkMode }) => {
  return (
    <div className="fixed inset-0 z-[130] flex justify-end animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-[350px] bg-white dark:bg-zinc-950 h-full p-8 shadow-2xl animate-in slide-in-from-right duration-500 flex flex-col">
        <div className="flex items-center justify-between mb-12">
          <h2 className="text-2xl font-black italic tracking-tighter uppercase">Matrix Config</h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-full transition-colors"><X size={24} /></button>
        </div>
        <div className="flex-1 space-y-10">
          <div className="space-y-4">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Interface Protocol</p>
            <div className="flex items-center justify-between p-5 bg-zinc-50 dark:bg-zinc-900 rounded-3xl border dark:border-zinc-800 cursor-pointer" onClick={() => setDarkMode(!darkMode)}>
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-zinc-200 dark:bg-zinc-800 rounded-2xl text-zinc-600 dark:text-zinc-300"><Ghost size={20} /></div>
                <div>
                  <span className="text-sm font-black italic uppercase tracking-tighter">Dark UI Node</span>
                  <p className="text-[9px] font-bold text-zinc-500">Enable stealth appearance.</p>
                </div>
              </div>
              <div className={`w-10 h-5 rounded-full relative p-0.5 transition-colors ${darkMode ? 'bg-blue-600' : 'bg-zinc-300 dark:bg-zinc-700'}`}>
                <div className={`w-4 h-4 rounded-full bg-white shadow-md transition-all ${darkMode ? 'ml-5' : 'ml-0'}`} />
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Security Layers</p>
            {[
              { icon: ShieldCheck, label: 'Neural Encryption', sub: 'Status: Optimal' },
              { icon: Key, label: 'Access Codes', sub: 'Biometric verified' },
              { icon: Radio, label: 'Sync Status', sub: 'Last sync: 1m ago' }
            ].map((item, i) => (
              <div key={i} className="flex items-center space-x-4 p-5 hover:bg-zinc-50 dark:hover:bg-zinc-900 rounded-3xl transition-colors cursor-pointer group">
                <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-2xl group-hover:bg-blue-500 group-hover:text-white transition-all"><item.icon size={20} /></div>
                <div>
                  <span className="text-sm font-black italic uppercase tracking-tighter">{item.label}</span>
                  <p className="text-[9px] font-bold text-zinc-500">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <button className="w-full py-5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 rounded-[24px] font-black uppercase tracking-[0.3em] text-xs shadow-2xl active:scale-95 transition-all flex items-center justify-center space-x-3">
          <LogOut size={18} /> <span>Terminate Session</span>
        </button>
      </div>
    </div>
  );
};

// ShareSheet Component
const ShareSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[140] flex items-end animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-2xl mx-auto bg-white dark:bg-zinc-950 rounded-t-[40px] p-8 shadow-2xl animate-in slide-in-from-bottom duration-500">
        <div className="w-12 h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full mx-auto mb-8 cursor-pointer" onClick={onClose}></div>
        <h2 className="text-xl font-black italic tracking-tighter uppercase mb-8 text-center">Relay Transmission</h2>
        <div className="grid grid-cols-4 gap-8 mb-10 px-4">
          {[
            { icon: Link, label: 'Copy Link' },
            { icon: Send, label: 'Direct DM' },
            { icon: Instagram, label: 'Story' },
            { icon: Facebook, label: 'Timeline' },
            { icon: Twitter, label: 'Feed' },
            { icon: Download, label: 'Archive' },
            { icon: Share2, label: 'External' },
            { icon: MessageSquare, label: 'WhatsApp' }
          ].map((item, i) => (
            <button key={i} className="flex flex-col items-center space-y-3 group">
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center border dark:border-zinc-800 shadow-sm group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all">
                <item.icon size={24} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{item.label}</span>
            </button>
          ))}
        </div>
        <button onClick={onClose} className="w-full py-5 bg-zinc-100 dark:bg-zinc-900 rounded-[24px] font-black uppercase tracking-widest text-xs hover:bg-zinc-200 transition-colors">Abort Relay</button>
      </div>
    </div>
  );
};

export default App;
