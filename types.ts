export enum UserRole {
  STUDENT = 'STUDENT',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  year?: string; // e.g., "3rd Year", "Alumni"
  avatar?: string;
  bio?: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: 'Full-time' | 'Internship' | 'Part-time';
  postedDate: string;
  deadline: string;
  description: string;
  applicationLink: string;
}

export interface Question {
  id: string;
  company: string;
  role: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  text: string;
  submittedBy: string; // User ID
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface Note {
  id: string;
  title: string;
  content: string; // Markdown or Text
  category: string;
  authorId: string;
  authorName: string;
  date: string;
}

export interface ExtractedResumeData {
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    links: string[];
  };
  summary?: string; // The candidate's own summary found in the text
  keySkills: string[];
  technicalSkills: string[];
  softSkills: string[];
  projects: { name: string; techStack: string[]; description: string }[];
  workExperience: { role: string; company: string; duration: string; description: string }[];
  education: { degree: string; institution: string; year: string }[];
  achievements: string[];
  certifications: string[];
}

export interface ResumeAnalysis {
  extractedData: ExtractedResumeData;
  score: number;
  atsCompatibility: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  missingSkills: string[];
  optimizedPoints: { original: string; optimized: string; reason: string }[];
  summary: string; // AI generated summary/verdict
}

export interface RoadmapStage {
  stageName: string; // e.g., "Fundamentals", "Intermediate"
  description: string;
  items: {
    topic: string;
    reason: string;
    timeEstimate: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    resources?: string[];
  }[];
}

export interface Roadmap {
  targetDomain: string;
  stages: RoadmapStage[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  channel: string;
}

export interface Channel {
  id: string;
  name: string;
  description: string;
}

export interface InterviewFeedback {
  score: number;
  strengths: string[];
  mistakes: string[];
  improvements: string[];
  communicationTips: string[];
  technicalTips: string[];
  correctedAnswers: { question: string; originalAnswer: string; idealAnswer: string }[]; // New
  roadmap: string[];
}