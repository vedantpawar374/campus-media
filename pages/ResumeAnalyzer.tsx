import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, Lightbulb, TrendingUp, Sparkles, ArrowRight, User, BookOpen, Briefcase, GraduationCap, Award, RefreshCw } from 'lucide-react';
import { analyzeResume } from '../services/geminiService';
import { ResumeAnalysis } from '../types';
import { useApp } from '../context/AppContext';

export const ResumeAnalyzer: React.FC = () => {
  const { updateResumeContext } = useApp();
  const [role, setRole] = useState('');
  const [level, setLevel] = useState('Entry-Level');
  
  // State for Input (File or Text)
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [inputMode, setInputMode] = useState<'file' | 'text'>('file');

  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResumeText(''); // Clear text if file selected
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Remove "data:application/pdf;base64," prefix
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputMode === 'text' && !resumeText.trim()) {
        alert("Please paste your resume text to proceed.");
        return;
    }
    if (inputMode === 'file' && !file) {
        alert("Please select a resume file.");
        return;
    }
    if (!role) {
        alert("Please enter a target job role.");
        return;
    }

    setLoading(true);
    setAnalysis(null);
    try {
      let inputData: { text?: string; fileData?: string; mimeType?: string } = {};

      if (inputMode === 'file' && file) {
          const base64 = await fileToBase64(file);
          inputData = { 
            fileData: base64, 
            mimeType: file.type 
          };
      } else {
          inputData = { text: resumeText };
      }

      const result = await analyzeResume(inputData, role, level);
      setAnalysis(result);
      
      // Save globally for Interview and Roadmap (save text if available, or just extracted data)
      updateResumeContext(resumeText || "Extracted from PDF", result.extractedData);
    } catch (error) {
      console.error("Analysis failed", error);
      alert("Failed to analyze resume. Please ensure the file is a valid PDF or Text.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-6rem)] grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Input Column */}
      <div className="lg:col-span-4 flex flex-col gap-6 overflow-y-auto pr-2">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
            <Upload className="text-indigo-600" /> Resume Setup
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            Upload a PDF or paste text. The AI will strict extract and analyze data without hallucination.
          </p>
          
          <form onSubmit={handleAnalyze} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Target Job Role</label>
              <input 
                type="text"
                className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. Full Stack Developer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Experience Level</label>
              <select 
                className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                <option>Entry-Level (0-2 years)</option>
                <option>Mid-Level (3-5 years)</option>
                <option>Senior (5+ years)</option>
              </select>
            </div>

            {/* Input Method Toggle */}
            <div className="flex gap-4 border-b border-slate-100 pb-2">
               <button 
                 type="button" 
                 onClick={() => setInputMode('file')}
                 className={`text-sm font-medium pb-1 ${inputMode === 'file' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}
               >
                 Upload PDF
               </button>
               <button 
                 type="button" 
                 onClick={() => setInputMode('text')}
                 className={`text-sm font-medium pb-1 ${inputMode === 'text' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}
               >
                 Paste Text
               </button>
            </div>

            {inputMode === 'file' ? (
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors cursor-pointer relative group">
                   <input 
                     type="file" 
                     accept=".pdf"
                     onChange={handleFileUpload}
                     className="absolute inset-0 opacity-0 cursor-pointer"
                   />
                   <FileText className="mx-auto text-slate-400 mb-2 group-hover:scale-110 transition-transform" size={32} />
                   <p className="text-sm font-medium text-slate-600">
                     {file ? file.name : "Click to Upload PDF"}
                   </p>
                   <p className="text-xs text-slate-400 mt-1">
                     {file ? `${(file.size / 1024).toFixed(1)} KB` : "Supports standard PDF resumes"}
                   </p>
                </div>
            ) : (
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Resume Text</label>
                   <textarea 
                     className="w-full p-3 border border-slate-200 rounded-lg h-48 text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                     placeholder="Paste extracted text here..."
                     value={resumeText}
                     onChange={(e) => setResumeText(e.target.value)}
                   />
                </div>
            )}

            <button 
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg text-white font-bold transition-all ${
                loading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                   <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"/> {inputMode === 'file' ? 'Reading PDF...' : 'Analyzing...'}
                </span>
              ) : 'Extract & Analyze'}
            </button>
          </form>
        </div>
      </div>

      {/* Analysis Results Column */}
      <div className="lg:col-span-8 overflow-y-auto">
        {analysis ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
            {/* Header Scores */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                 <div>
                    <p className="text-slate-500 font-medium text-sm">Resume Score</p>
                    <p className="text-4xl font-bold text-indigo-600">{analysis.score}</p>
                 </div>
                 <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
                    <TrendingUp size={24} />
                 </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                 <div>
                    <p className="text-slate-500 font-medium text-sm">ATS Match</p>
                    <p className={`text-4xl font-bold ${analysis.atsCompatibility > 70 ? 'text-green-600' : 'text-amber-500'}`}>
                      {analysis.atsCompatibility}%
                    </p>
                 </div>
                 <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-green-600">
                    <CheckCircle size={24} />
                 </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                 <div>
                    <p className="text-slate-500 font-medium text-sm">Action Items</p>
                    <p className="text-xl font-bold text-red-500">{analysis.suggestions.length}</p>
                 </div>
                 <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center text-red-500">
                    <AlertTriangle size={24} />
                 </div>
              </div>
            </div>

            {/* Extracted Data Visualization */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
               <div className="bg-slate-800 p-4 border-b border-slate-700 flex justify-between items-center">
                  <h3 className="font-bold text-white flex items-center gap-2">
                    <FileText className="text-indigo-300" size={20} /> Extracted Information
                  </h3>
                  <span className="text-xs text-slate-400 uppercase tracking-wide">Strict Extraction</span>
               </div>
               
               <div className="p-6 grid grid-cols-1 gap-6">
                  {/* Personal */}
                  <div className="flex items-start gap-4">
                     <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 flex-shrink-0">
                        <User size={20} />
                     </div>
                     <div>
                        <h4 className="font-bold text-slate-800">
                           {analysis.extractedData.personalInfo?.name || <span className="text-red-400 italic">Name not found</span>}
                        </h4>
                        <div className="text-sm text-slate-500">
                           {analysis.extractedData.personalInfo?.email && <p>{analysis.extractedData.personalInfo.email}</p>}
                           {analysis.extractedData.personalInfo?.phone && <p>{analysis.extractedData.personalInfo.phone}</p>}
                           <div className="flex gap-2 mt-1">
                             {analysis.extractedData.personalInfo?.links?.map((link, i) => (
                               <a key={i} href={link} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline text-xs">{link}</a>
                             ))}
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Summary */}
                  {analysis.extractedData.summary ? (
                     <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 text-sm text-slate-700 italic">
                        <span className="text-xs font-bold text-slate-400 uppercase block mb-1">Candidate Summary</span>
                        "{analysis.extractedData.summary}"
                     </div>
                  ) : (
                     <div className="text-sm text-slate-400 italic border-l-2 border-slate-200 pl-3">No summary section found in resume.</div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Experience */}
                      <div className="space-y-3">
                         <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                            <Briefcase size={16}/> Experience ({analysis.extractedData.workExperience.length})
                         </h4>
                         {analysis.extractedData.workExperience.length === 0 ? (
                           <p className="text-sm text-slate-400 italic">No experience found.</p>
                         ) : (
                           analysis.extractedData.workExperience.map((exp, i) => (
                             <div key={i} className="text-sm border-l-2 border-slate-200 pl-3">
                                <p className="font-bold text-slate-800">{exp.role}</p>
                                <p className="text-slate-500 text-xs">{exp.company} • {exp.duration}</p>
                             </div>
                           ))
                         )}
                      </div>

                      {/* Projects */}
                      <div className="space-y-3">
                         <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                            <BookOpen size={16}/> Projects ({analysis.extractedData.projects.length})
                         </h4>
                         {analysis.extractedData.projects.length === 0 ? (
                           <p className="text-sm text-slate-400 italic">No projects found.</p>
                         ) : (
                           analysis.extractedData.projects.map((proj, i) => (
                             <div key={i} className="text-sm border-l-2 border-slate-200 pl-3">
                                <p className="font-bold text-slate-800">{proj.name}</p>
                                <p className="text-slate-500 text-xs truncate">{proj.techStack.join(', ')}</p>
                             </div>
                           ))
                         )}
                      </div>
                  </div>
                  
                  {/* Skills */}
                  <div>
                      <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2 mb-2">
                          <Award size={16}/> Skills Detected
                      </h4>
                      <div className="flex flex-wrap gap-2">
                          {[...analysis.extractedData.keySkills, ...analysis.extractedData.technicalSkills].map((skill, i) => (
                             <span key={i} className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs font-medium border border-slate-200">
                               {skill}
                             </span>
                          ))}
                          {[...analysis.extractedData.keySkills, ...analysis.extractedData.technicalSkills].length === 0 && (
                             <span className="text-sm text-slate-400 italic">No specific skills found.</span>
                          )}
                      </div>
                  </div>
               </div>
            </div>

            {/* AI Summary Verdict */}
            <div className="bg-indigo-900 text-white p-6 rounded-xl shadow-md">
               <h3 className="font-bold text-indigo-200 mb-2 flex items-center gap-2">
                 <Sparkles size={18} /> AI Verdict
               </h3>
               <p className="leading-relaxed opacity-90">{analysis.summary}</p>
            </div>

            {/* Optimization Comparison */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
               <div className="bg-slate-50 p-4 border-b border-slate-100">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Lightbulb className="text-amber-500" size={20} /> Smart Optimizations
                  </h3>
               </div>
               <div className="divide-y divide-slate-100">
                  {analysis.optimizedPoints.map((point, i) => (
                    <div key={i} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <span className="text-xs font-bold text-red-500 uppercase tracking-wide">Original (Weak)</span>
                          <p className="text-slate-600 text-sm italic">"{point.original}"</p>
                       </div>
                       <div className="space-y-2 relative">
                          <span className="text-xs font-bold text-green-600 uppercase tracking-wide">Optimized (Strong)</span>
                          <p className="text-slate-800 font-medium text-sm bg-green-50 p-3 rounded-lg border border-green-100">
                            {point.optimized}
                          </p>
                          <p className="text-xs text-slate-400 mt-1 italic">Reason: {point.reason}</p>
                          <ArrowRight className="absolute -left-3 top-1/2 -translate-y-1/2 text-slate-300 hidden md:block" />
                       </div>
                    </div>
                  ))}
                  {analysis.optimizedPoints.length === 0 && (
                    <div className="p-6 text-center text-slate-500 text-sm">
                      No points required optimization, or resume content was insufficient.
                    </div>
                  )}
               </div>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                  <h3 className="font-bold text-green-700 mb-4">Strengths</h3>
                  <ul className="space-y-2">
                     {analysis.strengths.map((s, i) => (
                       <li key={i} className="flex items-start gap-2 text-sm text-green-800">
                          <CheckCircle size={16} className="mt-0.5 flex-shrink-0" /> {s}
                       </li>
                     ))}
                  </ul>
               </div>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                  <h3 className="font-bold text-red-600 mb-4">Weaknesses & Gaps</h3>
                  <ul className="space-y-2">
                     {analysis.weaknesses.map((s, i) => (
                       <li key={i} className="flex items-start gap-2 text-sm text-red-800">
                          <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" /> {s}
                       </li>
                     ))}
                     {analysis.missingSkills.length > 0 && (
                        <li className="flex items-start gap-2 text-sm text-red-800 font-bold mt-2">
                           <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" /> Missing: {analysis.missingSkills.join(', ')}
                        </li>
                     )}
                  </ul>
               </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 p-10 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
             <FileText size={64} className="mb-4 opacity-20" />
             <h3 className="text-lg font-bold text-slate-600">Resume Intelligence Engine</h3>
             <p className="text-sm max-w-md text-center mt-2">
               Upload a PDF or text. The AI will strictly extract data and analyze it without generating fake content.
             </p>
          </div>
        )}
      </div>
    </div>
  );
};