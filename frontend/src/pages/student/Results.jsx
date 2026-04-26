import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { 
  Trophy, Calendar, CheckCircle, XCircle, TrendingUp, 
  BarChart3, Award, FileText, ChevronRight, Download, 
  Target, Zap, Star
} from "lucide-react";

const Results = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await api.get("/student/results");
        setResults(response.data);
      } catch (err) {
        console.error("Error fetching results", err);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 gap-6">
      <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-black uppercase tracking-widest text-sm italic">Analyzing Academic Data...</p>
    </div>
  );

  const completedResults = results.filter(r => r.status === 'COMPLETED');
  const stats = {
    total: completedResults.length,
    avg: completedResults.length > 0 ? (completedResults.reduce((a, b) => a + b.percentage, 0) / completedResults.length).toFixed(1) : 0,
    best: completedResults.length > 0 ? Math.max(...completedResults.map(r => r.percentage)).toFixed(1) : 0,
    totalMarks: completedResults.reduce((a, b) => a + b.obtainedMarks, 0)
  };

  return (
    <div className="space-y-12 animate-fade-in">
      {/* Header with Hero-like Performance Overview */}
      <div className="glass rounded-[3rem] p-10 lg:p-16 relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-12 shadow-2xl shadow-indigo-600/5">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        
        <div className="flex-1 space-y-6 text-center lg:text-left">
           <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm">
              <Zap size={16} />
              <span className="text-[10px] font-black uppercase tracking-widest">Growth Analytics</span>
           </div>
           <h1 className="text-5xl font-black text-slate-800 tracking-tighter leading-none uppercase italic">Academic <br /><span className="text-indigo-600 not-italic">Performance</span></h1>
           <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-lg">
              Comprehensive report of your quiz sessions, accuracy rates, and skill progression across all subjects.
           </p>
           <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-4">
               <button className="btn-primary px-8 h-16 shadow-2xl shadow-indigo-600/20">
                  Export Report <Download size={20} />
               </button>
           </div>
        </div>

        {/* Big Circular Progress Animated */}
        <div className="relative w-64 h-64 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform">
                <circle
                    cx="128"
                    cy="128"
                    r="110"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="transparent"
                    className="text-slate-100"
                />
                <circle
                    cx="128"
                    cy="128"
                    r="110"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 110}
                    strokeDashoffset={2 * Math.PI * 110 * (1 - stats.avg / 100)}
                    strokeLinecap="round"
                    className="text-indigo-600 transition-all duration-1000 ease-out"
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-black text-slate-800 tracking-tighter">{stats.avg}%</span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Average Score</span>
            </div>
        </div>
      </div>

      {/* Modern Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsTile label="Quizzes Taken" value={stats.total} icon={<FileText />} theme="indigo" trend="+2 this week" />
        <StatsTile label="Highest Proficiency" value={`${stats.best}%`} icon={<Trophy />} theme="amber" trend="Top 5%" />
        <StatsTile label="Total Marks Earned" value={stats.totalMarks} icon={<Target />} theme="emerald" trend="Consistent" />
        <StatsTile label="Current Streak" value="5" icon={<Star />} theme="indigo-light" trend="Excellent" />
      </div>

      {/* Results Table Section */}
      <div className="glass rounded-[3rem] p-0 overflow-hidden shadow-2xl shadow-indigo-600/5 relative">
        <div className="bg-slate-900 px-10 py-8 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-600/20">
                 <BarChart3 size={24} />
              </div>
              <div>
                  <h2 className="text-xl font-black text-white uppercase italic tracking-tight">Attempt History</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Chronological Session Log</p>
              </div>
           </div>
           <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/60">
              <span className="text-xs font-black uppercase tracking-widest">{results.length} Entries</span>
           </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white border-b border-slate-100">
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic">Session Details</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic">Examination Date</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic">Efficiency / Marks</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 bg-white">
              {results.sort((a,b) => new Date(b.calculationDate) - new Date(a.calculationDate)).map((res, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-all group">
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-6">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all bg-slate-50 group-hover:bg-indigo-50 border border-slate-100 group-hover:border-indigo-100 ${
                        res.status === 'COMPLETED' ? 'text-indigo-600' : 'text-rose-400'
                      }`}>
                        <TrendingUp size={24} />
                      </div>
                      <div>
                        <p className="font-black text-slate-800 text-xl tracking-tight leading-tight group-hover:text-indigo-600 transition-colors uppercase italic">{res.attempt.quiz.title}</p>
                        <p className="text-[10px] font-black text-slate-400 flex items-center gap-2 mt-1 uppercase tracking-widest">
                            {res.attempt.quiz.subject.name} &bull; {res.attempt.quiz.topic.name}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex flex-col gap-1">
                       <div className="flex items-center gap-2 text-slate-600 font-bold text-sm">
                          <Calendar size={16} className="text-indigo-400" />
                          {new Date(res.calculationDate).toLocaleDateString(undefined, {
                            month: 'long', day: 'numeric', year: 'numeric'
                          })}
                       </div>
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-6">Calculated at {new Date(res.calculationDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-6">
                        <div className="flex-1 max-w-[120px] h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                            <div 
                                className={`h-full transition-all duration-1000 ${res.percentage >= 50 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                                style={{ width: `${res.status === 'COMPLETED' ? res.percentage : 0}%` }}
                            ></div>
                        </div>
                        <div>
                        {res.status === 'COMPLETED' ? (
                            <>
                            <p className={`text-2xl font-black tracking-tighter ${res.percentage >= 50 ? 'text-emerald-600' : 'text-rose-600'}`}>{res.percentage.toFixed(0)}%</p>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{res.obtainedMarks} / {res.totalMarks} Marks</p>
                            </>
                        ) : (
                            <p className="text-xl font-black text-slate-300 italic uppercase tracking-widest">Pending</p>
                        )}
                        </div>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex justify-center">
                      <span className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-sm border-2 ${
                        res.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'
                      }`}>
                        {res.status === 'COMPLETED' ? <CheckCircle size={16} className="text-emerald-600" /> : <XCircle size={16} />}
                        {res.status}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
              {results.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-10 py-32 text-center text-slate-400 italic">
                    <div className="w-24 h-24 bg-slate-50 text-slate-200 rounded-[2rem] flex items-center justify-center mx-auto mb-6 border-2 border-dashed border-slate-100">
                        <Award size={64} />
                    </div>
                    <p className="text-xl font-black uppercase tracking-widest opacity-30">No Achievements Documented Yet</p>
                    <p className="text-sm mt-2 opacity-50 font-bold">Start attempt quizzes to see your report here.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatsTile = ({ label, value, icon, theme, trend }) => {
    const themes = {
        indigo: "border-indigo-100 bg-white hover:border-indigo-600 text-indigo-600",
        amber: "border-amber-100 bg-white hover:border-amber-600 text-amber-600",
        emerald: "border-emerald-100 bg-white hover:border-emerald-600 text-emerald-600",
        "indigo-light": "border-slate-100 bg-slate-900 text-white"
    };
    return (
        <div className={`p-8 rounded-[2.5rem] border-2 transition-all group flex flex-col justify-between h-48 hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-600/10 ${themes[theme]}`}>
            <div className="flex justify-between items-start">
               <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:rotate-6 ${theme === 'indigo-light' ? 'bg-white/10 text-white' : 'bg-slate-50 text-slate-600 group-hover:bg-indigo-600 group-hover:text-white'}`}>
                  {React.cloneElement(icon, { size: 24 })}
               </div>
               <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${theme === 'indigo-light' ? 'bg-white/10' : 'bg-slate-50 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600'}`}>
                  {trend}
               </span>
            </div>
            <div>
               <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 ${theme === 'indigo-light' ? 'text-white/40' : 'text-slate-400'}`}>{label}</p>
               <h3 className={`text-4xl font-black tracking-tighter ${theme === 'indigo-light' ? 'text-white' : 'text-slate-800'}`}>{value}</h3>
            </div>
        </div>
    );
};

export default Results;
