import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { Check, X, Trash2, PlusCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AdminPanel: React.FC = () => {
  const { currentUser, questions, updateQuestionStatus, addJob } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'questions' | 'jobs'>('questions');

  // Job Form State
  const [jobForm, setJobForm] = useState({
    title: '', company: '', location: '', type: 'Full-time' as const,
    deadline: '', description: '', applicationLink: ''
  });

  // Protect Route
  if (!currentUser || currentUser.role !== UserRole.ADMIN) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <h2 className="text-2xl font-bold text-red-600">Access Denied</h2>
        <button onClick={() => navigate('/')} className="mt-4 text-indigo-600 hover:underline">Go Home</button>
      </div>
    );
  }

  const handleAddJob = (e: React.FormEvent) => {
    e.preventDefault();
    addJob(jobForm);
    alert("Job Posted Successfully!");
    setJobForm({
      title: '', company: '', location: '', type: 'Full-time',
      deadline: '', description: '', applicationLink: ''
    });
  };

  const pendingQuestions = questions.filter(q => q.status === 'PENDING');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Admin Panel</h1>
        <p className="text-slate-500">Manage platform content and approvals.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button 
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeTab === 'questions' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          onClick={() => setActiveTab('questions')}
        >
          Pending Questions ({pendingQuestions.length})
        </button>
        <button 
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeTab === 'jobs' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          onClick={() => setActiveTab('jobs')}
        >
          Post Jobs
        </button>
      </div>

      {activeTab === 'questions' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
          {pendingQuestions.length === 0 ? (
             <div className="bg-white p-8 rounded-xl text-center text-slate-500 border border-slate-100">
               No pending questions to review.
             </div>
          ) : (
             pendingQuestions.map(q => (
              <div key={q.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex justify-between items-start">
                 <div className="flex-1">
                   <div className="flex gap-2 mb-2">
                     <span className="font-bold text-slate-700">{q.company}</span>
                     <span className="text-slate-400">•</span>
                     <span className="text-slate-600">{q.role}</span>
                     <span className="bg-slate-100 text-xs px-2 py-1 rounded ml-2">{q.difficulty}</span>
                   </div>
                   <p className="text-slate-800">{q.text}</p>
                 </div>
                 <div className="flex gap-2 ml-4">
                    <button 
                      onClick={() => updateQuestionStatus(q.id, 'APPROVED')}
                      className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                      title="Approve"
                    >
                      <Check size={20} />
                    </button>
                    <button 
                      onClick={() => updateQuestionStatus(q.id, 'REJECTED')}
                      className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                      title="Reject"
                    >
                      <X size={20} />
                    </button>
                 </div>
              </div>
             ))
          )}
        </div>
      )}

      {activeTab === 'jobs' && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 max-w-2xl animate-in fade-in slide-in-from-bottom-2">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><PlusCircle size={20}/> Post New Job</h2>
          <form onSubmit={handleAddJob} className="space-y-4">
             <div className="grid grid-cols-2 gap-4">
               <input type="text" placeholder="Job Title" required className="p-2 border rounded-lg w-full" 
                 value={jobForm.title} onChange={e => setJobForm({...jobForm, title: e.target.value})} />
               <input type="text" placeholder="Company" required className="p-2 border rounded-lg w-full"
                 value={jobForm.company} onChange={e => setJobForm({...jobForm, company: e.target.value})} />
             </div>
             <div className="grid grid-cols-2 gap-4">
               <input type="text" placeholder="Location" required className="p-2 border rounded-lg w-full"
                 value={jobForm.location} onChange={e => setJobForm({...jobForm, location: e.target.value})} />
               <select className="p-2 border rounded-lg w-full"
                 value={jobForm.type} onChange={e => setJobForm({...jobForm, type: e.target.value as any})}>
                 <option>Full-time</option><option>Internship</option><option>Part-time</option>
               </select>
             </div>
             <div className="grid grid-cols-2 gap-4">
               <input type="date" required className="p-2 border rounded-lg w-full"
                 value={jobForm.deadline} onChange={e => setJobForm({...jobForm, deadline: e.target.value})} />
               <input type="url" placeholder="Application URL" required className="p-2 border rounded-lg w-full"
                 value={jobForm.applicationLink} onChange={e => setJobForm({...jobForm, applicationLink: e.target.value})} />
             </div>
             <textarea placeholder="Job Description" required className="p-2 border rounded-lg w-full h-32"
                value={jobForm.description} onChange={e => setJobForm({...jobForm, description: e.target.value})} />
             <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700">Post Job</button>
          </form>
        </div>
      )}
    </div>
  );
};
