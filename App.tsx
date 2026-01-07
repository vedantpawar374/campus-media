import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { ResumeAnalyzer } from './pages/ResumeAnalyzer';
import { MockInterview } from './pages/MockInterview';
import { QuestionBank } from './pages/QuestionBank';
import { JobBoard } from './pages/JobBoard';
import { AdminPanel } from './pages/AdminPanel';
import { MentorshipChat } from './pages/MentorshipChat';
import { RoadmapGenerator } from './pages/RoadmapGenerator';
import { UserRole } from './types';

const LoginScreen: React.FC = () => {
  const { login, register } = useApp();
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.STUDENT);
  const [year, setYear] = useState('1st Year');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegistering) {
      if (register(name, email, role, role === UserRole.STUDENT ? year : undefined)) {
        setIsRegistering(false);
        alert("Registration successful! Please login.");
      } else {
        alert("User already exists.");
      }
    } else {
      login(email);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
            C
          </div>
          <h1 className="text-3xl font-bold text-slate-800">Campus Media</h1>
          <p className="text-slate-500 mt-2">Your Career Acceleration Ecosystem</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistering && (
             <div className="space-y-4">
               <input
                 type="text"
                 placeholder="Full Name"
                 className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                 value={name}
                 onChange={(e) => setName(e.target.value)}
                 required
               />
               <select 
                 className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                 value={role}
                 onChange={(e) => setRole(e.target.value as UserRole)}
               >
                 <option value={UserRole.STUDENT}>Student</option>
                 <option value={UserRole.ADMIN}>Admin</option>
               </select>
               
               {role === UserRole.STUDENT && (
                 <select 
                   className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                   value={year}
                   onChange={(e) => setYear(e.target.value)}
                 >
                   <option>1st Year</option>
                   <option>2nd Year</option>
                   <option>3rd Year</option>
                   <option>4th Year</option>
                   <option>Alumni</option>
                 </select>
               )}
             </div>
          )}
          <input
            type="email"
            placeholder="Email Address"
            className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button 
            type="submit" 
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
          >
            {isRegistering ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
           <button 
             onClick={() => setIsRegistering(!isRegistering)}
             className="text-sm text-indigo-600 hover:underline font-medium"
           >
             {isRegistering ? 'Already have an account? Sign In' : 'New here? Create Account'}
           </button>
        </div>
        
        {!isRegistering && (
          <div className="mt-8 pt-6 border-t border-slate-100 text-center text-xs text-slate-400">
             <p>Demo Accounts:</p>
             <p>Admin: admin@campus.edu</p>
             <p>Student: john@student.edu</p>
          </div>
        )}
      </div>
    </div>
  );
};

const AppContent: React.FC = () => {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <LoginScreen />;
  }

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="resume" element={<ResumeAnalyzer />} />
        <Route path="interview" element={<MockInterview />} />
        <Route path="roadmap" element={<RoadmapGenerator />} />
        <Route path="chat" element={<MentorshipChat />} />
        <Route path="questions" element={<QuestionBank />} />
        <Route path="jobs" element={<JobBoard />} />
        <Route path="admin" element={<AdminPanel />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <AppContent />
      </HashRouter>
    </AppProvider>
  );
};

export default App;
