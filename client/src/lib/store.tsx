import React, { createContext, useContext, useState, ReactNode } from 'react';

// Types
export interface User {
  id: string;
  name: string;
  avatar: string;
  familyId: string;
}

export interface Family {
  id: string;
  name: string;
  passcode: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  category: string;
  url: string; // Using placeholder images for mock
  thumbnail: string;
  userId: string;
  createdAt: string;
  likes: number;
}

export interface Request {
  id: string;
  title: string;
  description: string;
  requesterId: string;
  targetUserId: string;
  votes: string[]; // User IDs who voted
  messages: Message[];
  status: 'pending' | 'fulfilled';
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
}

// Simple ID generator
const nanoid = () => Math.random().toString(36).substr(2, 9);

// Mock Data
const MOCK_FAMILY: Family = {
  id: 'fam_1',
  name: 'The Andersons',
  passcode: '1234',
};

const MOCK_USERS: User[] = [
  { id: 'user_1', name: 'Sarah (Mom)', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah', familyId: 'fam_1' },
  { id: 'user_2', name: 'Mike (Dad)', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike', familyId: 'fam_1' },
  { id: 'user_3', name: 'Emma', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma', familyId: 'fam_1' },
  { id: 'user_4', name: 'Grandma Joy', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Joy', familyId: 'fam_1' },
];

const MOCK_VIDEOS: Video[] = [
  {
    id: 'vid_1',
    title: 'Grandma\'s Secret Cookie Recipe',
    description: 'Finally sharing the secret ingredient!',
    category: 'Recipes',
    url: 'https://images.unsplash.com/photo-1499636138143-bd630f5cf386?auto=format&fit=crop&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1499636138143-bd630f5cf386?auto=format&fit=crop&q=80',
    userId: 'user_4',
    createdAt: '2023-10-15',
    likes: 5,
  },
  {
    id: 'vid_2',
    title: 'How to fix the sink',
    description: 'Quick tutorial for the kids',
    category: 'Home Skills',
    url: 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&q=80',
    userId: 'user_2',
    createdAt: '2023-10-20',
    likes: 3,
  },
  {
    id: 'vid_3',
    title: 'Piano Practice - Moonlight Sonata',
    description: 'Getting better every day!',
    category: 'Talents',
    url: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?auto=format&fit=crop&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?auto=format&fit=crop&q=80',
    userId: 'user_3',
    createdAt: '2023-11-01',
    likes: 8,
  },
];

const MOCK_REQUESTS: Request[] = [
  {
    id: 'req_1',
    title: 'Teach us how to knit',
    description: 'I really want to learn how to make those scarves!',
    requesterId: 'user_3',
    targetUserId: 'user_4',
    votes: ['user_3', 'user_1'],
    messages: [
      { id: 'msg_1', senderId: 'user_3', text: 'Grandma, please make a video on casting on!', createdAt: '2023-11-02' }
    ],
    status: 'pending',
    createdAt: '2023-11-02',
  },
];

// Context
interface AppContextType {
  currentUser: User | null;
  family: Family | null;
  users: User[];
  videos: Video[];
  requests: Request[];
  login: (userId: string) => void;
  logout: () => void;
  addVideo: (video: Omit<Video, 'id' | 'createdAt' | 'likes'>) => void;
  addRequest: (req: Omit<Request, 'id' | 'createdAt' | 'votes' | 'messages' | 'status'>) => void;
  voteRequest: (requestId: string) => void;
  addMessage: (requestId: string, text: string) => void;
  toggleLikeVideo: (videoId: string) => void;
  updateUser: (userId: string, data: Partial<User>) => void;
  deleteVideo: (videoId: string) => void;
  updateVideoThumbnail: (videoId: string, thumbnailUrl: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [family, setFamily] = useState<Family | null>(null); // Start null, simulate login
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [videos, setVideos] = useState<Video[]>(MOCK_VIDEOS);
  const [requests, setRequests] = useState<Request[]>(MOCK_REQUESTS);

  const login = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
      setFamily(MOCK_FAMILY);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setFamily(null);
  };

  const updateUser = (userId: string, data: Partial<User>) => {
    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, ...data } : user
    ));
    if (currentUser?.id === userId) {
      setCurrentUser(prev => prev ? { ...prev, ...data } : null);
    }
  };

  const deleteVideo = (videoId: string) => {
    setVideos(prev => prev.filter(v => v.id !== videoId));
  };

  const updateVideoThumbnail = (videoId: string, thumbnailUrl: string) => {
    setVideos(prev => prev.map(v => v.id === videoId ? { ...v, thumbnail: thumbnailUrl } : v));
  };

  const addVideo = (videoData: Omit<Video, 'id' | 'createdAt' | 'likes'>) => {
    const newVideo: Video = {
      ...videoData,
      id: `vid_${nanoid()}`,
      createdAt: new Date().toISOString(),
      likes: 0,
    };
    setVideos(prev => [newVideo, ...prev]);
  };

  const addRequest = (reqData: Omit<Request, 'id' | 'createdAt' | 'votes' | 'messages' | 'status'>) => {
    const newRequest: Request = {
      ...reqData,
      id: `req_${nanoid()}`,
      createdAt: new Date().toISOString(),
      votes: [reqData.requesterId],
      messages: [],
      status: 'pending',
    };
    setRequests(prev => [newRequest, ...prev]);
  };

  const voteRequest = (requestId: string) => {
    if (!currentUser) return;
    setRequests(prev => prev.map(req => {
      if (req.id === requestId) {
        const hasVoted = req.votes.includes(currentUser.id);
        const newVotes = hasVoted 
          ? req.votes.filter(id => id !== currentUser.id)
          : [...req.votes, currentUser.id];
        return { ...req, votes: newVotes };
      }
      return req;
    }));
  };

  const addMessage = (requestId: string, text: string) => {
    if (!currentUser) return;
    setRequests(prev => prev.map(req => {
      if (req.id === requestId) {
        return {
          ...req,
          messages: [...req.messages, {
            id: `msg_${nanoid()}`,
            senderId: currentUser.id,
            text,
            createdAt: new Date().toISOString(),
          }]
        };
      }
      return req;
    }));
  };

  const toggleLikeVideo = (videoId: string) => {
      setVideos(prev => prev.map(vid => {
          if (vid.id === videoId) {
             // Simple toggle simulation (in real app would track who liked)
             return { ...vid, likes: vid.likes + 1 };
          }
          return vid;
      }))
  }

  return (
    <AppContext.Provider value={{ 
      currentUser, family, users, videos, requests, 
      login, logout, addVideo, addRequest, voteRequest, addMessage, toggleLikeVideo, updateUser, deleteVideo, updateVideoThumbnail 
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
