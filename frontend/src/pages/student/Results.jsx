import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Trophy, Calendar, CheckCircle, XCircle, TrendingUp, BarChart3, Award, FileText, ChevronRight } from "lucide-react";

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
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium">Calculating your achievements...</p>
    </div>
  );

  const completedResults = results.filter(r => r.status === 'COMPLETED');
  const stats = {
    total: completedResults.length,
    avg: completedResults.length > 0 ? (completedResults.reduce((a, b) => a + b.percentage, 0) / completedResults.length).toFixed(1) : 0,
    best: completedResults.length > 0 ? Math.max(...completedResults.map(r => r.percentage)).toFixed(1) : 0
  };

  return (
    <div className="space-y-10 animate-in fade-in transition-all duration-700">
      <div className="flex items-center gap-4 border-b border-slate-200 pb-8 relative group">
        <div className="w-16 h-16 bg-primary-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-primary-600/20 rotate-3 group-hover:rotate-0 transition-transform duration-500">
          <Award size={36} />
        </div>
        <div>
          <h1 className="text-4xl font-black text-slate-800 tracking-tight">Performance Summary</h1>
          <p className="text-slate-500 mt-1 text-lg font-medium">Comprehensive report of your quiz attempts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <SummaryCard label="Total Quizzes Attempted" value={stats.total} icon={<FileText />} color="bg-slate-800 text-white" />
        <SummaryCard label="Average Performance" value={`${stats.avg}%`} icon={<TrendingUp />} color="bg-primary-600 text-white" />
        <SummaryCard label="Highest Achievement" value={`${stats.best}%`} icon={<Trophy />} color="bg-emerald-600 text-white" />
      </div>

      <div className="card border-none shadow-2xl p-0 overflow-hidden bg-white/40 backdrop-blur-xl">
        <div className="bg-slate-800 px-8 py-5 flex items-center justify-between border-b border-slate-700 shadow-md">
          <div className="flex items-center gap-3">
             <BarChart3 className="text-primary-400" size={22} />
             <h2 className="text-lg font-black text-white uppercase tracking-widest">Attempt History</h2>
          </div>
          <span className="bg-slate-700 text-slate-300 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-widest">{results.length} Entries Found</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-5 text-sm font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 italic">Quiz Details</th>
                <th className="px-8 py-5 text-sm font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 italic">Date</th>
                <th className="px-8 py-5 text-sm font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 italic text-center">Score / Marks</th>
                <th className="px-8 py-5 text-sm font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 italic text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {results.sort((a,b) => new Date(b.calculationDate) - new Date(a.calculationDate)).map((res, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors shadow-inner ${
                        res.status === 'COMPLETED' ? 'bg-slate-100 text-slate-400 group-hover:bg-primary-50 group-hover:text-primary-600' : 'bg-rose-50 text-rose-300'
                      }`}>
                        <BarChart3 size={20} />
                      </div>
                      <div>
                        <p className="font-black text-slate-800 text-lg group-hover:text-primary-700 transition-colors">{res.attempt.quiz.title}</p>
                        <p className="text-sm font-bold text-slate-400 flex items-center gap-1.5 mt-0.5 capitalize">{res.attempt.quiz.subject.name} &bull; {res.attempt.quiz.topic.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2.5 text-slate-600 font-bold">
                       <Calendar size={18} className="text-slate-400" />
                       {new Date(res.calculationDate).toLocaleDateString(undefined, {
                         year: 'numeric', month: 'short', day: 'numeric'
                       })}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="text-center">
                      {res.status === 'COMPLETED' ? (
                        <>
                          <p className={`text-2xl font-black ${res.percentage >= 50 ? 'text-emerald-600' : 'text-rose-600'}`}>{res.percentage.toFixed(0)}%</p>
                          <p className="text-xs font-black text-slate-400 uppercase tracking-tighter mt-1">{res.obtainedMarks} / {res.totalMarks} Marks</p>
                        </>
                      ) : (
                        <p className="text-xl font-black text-slate-300">N/A</p>
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex justify-center">
                      <span className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center gap-2 shadow-sm border ${
                        res.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'
                      }`}>
                        {res.status === 'COMPLETED' ? <CheckCircle size={16} /> : <XCircle size={16} />}
                        {res.status}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
              {results.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-8 py-20 text-center text-slate-400 italic">
                    <Award size={64} className="mx-auto mb-4 opacity-10" />
                    <p className="text-xl font-medium">No quiz attempts recorded yet.</p>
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

const SummaryCard = ({ label, value, icon, color }) => (
  <div className={`card ${color} border-none p-10 flex flex-col justify-between h-48 shadow-2xl relative overflow-hidden group`}>
    <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 scale-150 group-hover:scale-[2] transition-transform duration-700 opacity-20"></div>
    <div className="flex justify-between items-start">
      <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md shadow-inner text-white">
        {React.cloneElement(icon, { size: 28, strokeWidth: 2.5 })}
      </div>
      <ChevronRight size={24} className="text-white/40 group-hover:translate-x-1 transition-transform" />
    </div>
    <div>
      <p className="text-white/60 font-black text-xs uppercase tracking-[0.2em] mb-1">{label}</p>
      <h3 className="text-4xl font-black">{value}</h3>
    </div>
  </div>
);

export default Results;
