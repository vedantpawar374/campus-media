import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { User, Job, Question, Note, UserRole, ChatMessage, Channel, ExtractedResumeData } from '../types';

interface ResumeContextState {
  rawText: string;
  extractedData: ExtractedResumeData | null;
}

interface AppContextType {
  currentUser: User | null;
  users: User[];
  jobs: Job[];
  questions: Question[];
  notes: Note[];
  messages: ChatMessage[];
  channels: Channel[];
  resumeContext: ResumeContextState;
  
  login: (email: string) => void;
  logout: () => void;
  register: (name: string, email: string, role: UserRole, year?: string) => boolean;
  addJob: (job: Omit<Job, 'id' | 'postedDate'>) => void;
  addQuestion: (question: Omit<Question, 'id' | 'status' | 'submittedBy'>) => void;
  updateQuestionStatus: (id: string, status: 'APPROVED' | 'REJECTED') => void;
  addNote: (note: Omit<Note, 'id' | 'date' | 'authorId' | 'authorName'>) => void;
  sendMessage: (text: string, channel: string) => void;
  updateResumeContext: (text: string, data: ExtractedResumeData | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Mock Data
const MOCK_USERS: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@campus.edu', role: UserRole.ADMIN },
  { id: '2', name: 'John Doe', email: 'john@student.edu', role: UserRole.STUDENT, year: '4th Year' },
  { id: '3', name: 'Alice Smith', email: 'alice@student.edu', role: UserRole.STUDENT, year: '2nd Year' },
];

const MOCK_JOBS: Job[] = [
  {
    id: '1',
    title: 'Software Engineer Intern',
    company: 'TechCorp',
    location: 'Remote',
    type: 'Internship',
    postedDate: '2023-10-25',
    deadline: '2023-11-15',
    description: 'Looking for React developers.',
    applicationLink: 'https://example.com'
  },
  {
    id: '2',
    title: 'Junior Data Analyst',
    company: 'DataFlow',
    location: 'New York, NY',
    type: 'Full-time',
    postedDate: '2023-10-20',
    deadline: '2023-11-01',
    description: 'SQL and Python required.',
    applicationLink: 'https://example.com'
  }
];

const MOCK_QUESTIONS: Question[] = [
  {
    id: '1',
    company: 'Google',
    role: 'SDE',
    difficulty: 'Medium',
    text: 'Explain the difference between TCP and UDP.',
    submittedBy: '2',
    status: 'APPROVED'
  },
];

const MOCK_NOTES: Note[] = [
  {
    id: '1',
    title: 'Operating System Basics',
    content: '## Processes vs Threads\n\nA process is an instance of a program...',
    category: 'CS Fundamentals',
    authorId: '2',
    authorName: 'John Doe',
    date: '2023-10-26'
  }
];

const MOCK_CHANNELS: Channel[] = [
  { id: 'general', name: 'General Lounge', description: 'Hangout and chat about anything.' },
  { id: 'interview', name: 'Interview Prep', description: 'Mock interviews, tips, and experiences.' },
  { id: 'resume', name: 'Resume Review', description: 'Get feedback on your resume.' },
];

const MOCK_MESSAGES: ChatMessage[] = [
  { id: '1', senderId: '3', senderName: 'Alice Smith', text: 'Hey seniors, any tips for Amazon OA?', timestamp: Date.now() - 100000, channel: 'interview' },
  { id: '2', senderId: '2', senderName: 'John Doe', text: 'Focus on DP and sliding window problems!', timestamp: Date.now() - 50000, channel: 'interview' }
];

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load from localStorage or use mock
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('users');
    return saved ? JSON.parse(saved) : MOCK_USERS;
  });

  const [jobs, setJobs] = useState<Job[]>(() => {
    const saved = localStorage.getItem('jobs');
    return saved ? JSON.parse(saved) : MOCK_JOBS;
  });

  const [questions, setQuestions] = useState<Question[]>(() => {
    const saved = localStorage.getItem('questions');
    return saved ? JSON.parse(saved) : MOCK_QUESTIONS;
  });

  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('notes');
    return saved ? JSON.parse(saved) : MOCK_NOTES;
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('messages');
    return saved ? JSON.parse(saved) : MOCK_MESSAGES;
  });

  const [resumeContext, setResumeContext] = useState<ResumeContextState>(() => {
    const saved = localStorage.getItem('resumeContext');
    return saved ? JSON.parse(saved) : { rawText: '', extractedData: null };
  });

  const channels = MOCK_CHANNELS;

  // Persistence Effects
  useEffect(() => localStorage.setItem('currentUser', JSON.stringify(currentUser)), [currentUser]);
  useEffect(() => localStorage.setItem('users', JSON.stringify(users)), [users]);
  useEffect(() => localStorage.setItem('jobs', JSON.stringify(jobs)), [jobs]);
  useEffect(() => localStorage.setItem('questions', JSON.stringify(questions)), [questions]);
  useEffect(() => localStorage.setItem('notes', JSON.stringify(notes)), [notes]);
  useEffect(() => localStorage.setItem('messages', JSON.stringify(messages)), [messages]);
  useEffect(() => localStorage.setItem('resumeContext', JSON.stringify(resumeContext)), [resumeContext]);

  const login = (email: string) => {
    const user = users.find(u => u.email === email);
    if (user) {
      setCurrentUser(user);
    } else {
      alert("User not found. Please register.");
    }
  };

  const logout = () => setCurrentUser(null);

  const register = (name: string, email: string, role: UserRole, year?: string): boolean => {
    if (users.some(u => u.email === email)) {
      return false; // User already exists
    }
    const newUser: User = { id: Date.now().toString(), name, email, role, year };
    setUsers([...users, newUser]);
    setCurrentUser(newUser);
    return true;
  };

  const addJob = (jobData: Omit<Job, 'id' | 'postedDate'>) => {
    const newJob: Job = {
      ...jobData,
      id: Date.now().toString(),
      postedDate: new Date().toISOString().split('T')[0]
    };
    setJobs([newJob, ...jobs]);
  };

  const addQuestion = (qData: Omit<Question, 'id' | 'status' | 'submittedBy'>) => {
    if (!currentUser) return;
    
    // Check duplicates
    const isDuplicate = questions.some(q => 
      q.text.toLowerCase().trim() === qData.text.toLowerCase().trim() && 
      q.company.toLowerCase() === qData.company.toLowerCase()
    );

    if (isDuplicate) {
      alert("This question already exists in the bank.");
      return;
    }

    const newQ: Question = {
      ...qData,
      id: Date.now().toString(),
      status: currentUser.role === UserRole.ADMIN ? 'APPROVED' : 'PENDING',
      submittedBy: currentUser.id
    };
    setQuestions([newQ, ...questions]);
  };

  const updateQuestionStatus = (id: string, status: 'APPROVED' | 'REJECTED') => {
    setQuestions(questions.map(q => q.id === id ? { ...q, status } : q));
  };

  const addNote = (noteData: Omit<Note, 'id' | 'date' | 'authorId' | 'authorName'>) => {
    if (!currentUser) return;
    const newNote: Note = {
      ...noteData,
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      authorId: currentUser.id,
      authorName: currentUser.name
    };
    setNotes([newNote, ...notes]);
  };

  const sendMessage = (text: string, channel: string) => {
    if (!currentUser) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg && lastMsg.senderId === currentUser.id && lastMsg.text === text) {
      return; 
    }

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      senderName: currentUser.name,
      text,
      timestamp: Date.now(),
      channel
    };
    setMessages([...messages, newMsg]);
  };

  const updateResumeContext = (text: string, data: ExtractedResumeData | null) => {
    setResumeContext({ rawText: text, extractedData: data });
  };

  return (
    <AppContext.Provider value={{
      currentUser, users, jobs, questions, notes, messages, channels, resumeContext,
      login, logout, register, addJob, addQuestion, updateQuestionStatus, addNote, sendMessage, updateResumeContext
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};
