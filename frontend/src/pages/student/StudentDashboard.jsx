import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { 
  Clock, Calendar, BookOpen, ChevronRight, Play, 
  Trophy, CheckCircle2, Lock, Sparkles, TrendingUp 
} from "lucide-react";

const StudentDashboard = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [quizRes, resultRes] = await Promise.all([
          api.get("/student/quizzes/today"),
          api.get("/student/results")
        ]);
        setQuizzes(quizRes.data);
        setResults(resultRes.data);
      } catch (err) {
        console.error("Error fetching dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const categorizeQuizzes = () => {
    const now = new Date();
    const live = [];
    const upcoming = [];

    quizzes.forEach(quiz => {
        const startTime = new Date(quiz.scheduledTime);
        const endTime = new Date(startTime.getTime() + (quiz.durationInMinutes || 60) * 60000);

        if (now >= startTime && now <= endTime) {
            live.push(quiz);
        } else if (now < startTime) {
            upcoming.push(quiz);
        }
    });

    return { live, upcoming };
  };

  const { live, upcoming } = categorizeQuizzes();
  const stats = {
    totalAttempted: results.length,
    averageScore: results.length > 0 ? (results.reduce((a, b) => a + (b.percentage || 0), 0) / results.length).toFixed(1) : 0,
    bestScore: results.length > 0 ? Math.max(...results.map(r => r.percentage || 0)).toFixed(1) : 0
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 gap-6">
      <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-black uppercase tracking-widest text-sm italic">Synchronizing Dashboard...</p>
    </div>
  );

  return (
    <div className="space-y-12 animate-fade-in">
      {/* Hero Welcome Section */}
      <div className="glass rounded-[3rem] p-10 lg:p-16 relative overflow-hidden group shadow-2xl shadow-indigo-600/5">
        <div className="absolute top-0 right-0 w-1/3 h-full hidden lg:block">
           <img 
            src="/student_learning_illustration.png" 
            alt="Learning" 
            className="w-full h-full object-contain object-right p-8 transform group-hover:scale-110 transition-transform duration-1000"
            onError={(e) => { e.target.src = 'https://img.freepik.com/free-vector/online-education-concept_114360-1493.jpg'; }}
           />
        </div>
        <div className="relative z-10 max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-sm">
               <Sparkles size={16} />
               <span className="text-[10px] font-black uppercase tracking-widest">Knowledge Gateway</span>
            </div>
            <h1 className="text-5xl font-black text-slate-800 tracking-tighter leading-none uppercase italic">Welcome back, <br /><span className="text-indigo-600 not-italic">Scholar!</span></h1>
            <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-lg">
               Your academic performance is trending upwards. Check your scheduled quizzes for today or review your previous victories.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
                <Link to="/student/results" className="btn-primary px-8 h-16 shadow-2xl shadow-indigo-600/20">
                    My Academic Records <Trophy size={20} />
                </Link>
                <Link to="/student/password" className="px-8 py-4 rounded-[1.5rem] bg-white border-2 border-slate-100 text-slate-700 font-bold hover:bg-slate-50 transition-all flex items-center gap-2">
                    <Lock size={18} /> Update Profile
                </Link>
            </div>
        </div>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          icon={<CheckCircle2 className="text-emerald-600" />} 
          label="Attempted" 
          value={stats.totalAttempted} 
          theme="emerald"
        />
        <StatCard 
          icon={<TrendingUp className="text-indigo-600" />} 
          label="Avg Score" 
          value={`${stats.averageScore}%`} 
          theme="indigo"
        />
        <StatCard 
          icon={<Trophy className="text-amber-600" />} 
          label="Top Rank" 
          value={`${stats.bestScore}%`} 
          theme="amber"
        />
      </div>

      {/* Quizzes Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Live Now */}
        <div className="lg:col-span-8 space-y-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
               <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
                  <h2 className="text-2xl font-black text-slate-800 uppercase italic tracking-tight">Active Sessions</h2>
               </div>
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{live.length} Available</span>
            </div>
            
            {live.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {live.map((quiz) => (
                  <QuizCard key={quiz.id} quiz={quiz} isLive={true} />
                ))}
              </div>
            ) : (
              <div className="bg-slate-50 rounded-[2.5rem] p-12 text-center border-2 border-dashed border-slate-200">
                <p className="text-slate-400 font-black italic uppercase tracking-widest text-sm">No live examinations at this hour.</p>
              </div>
            )}
        </div>

        {/* Upcoming Sidebar */}
        <div className="lg:col-span-4 space-y-8">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
              <Calendar className="text-indigo-600" size={24} />
              <h2 className="text-2xl font-black text-slate-800 uppercase italic tracking-tight">Timeline</h2>
            </div>
            
            <div className="space-y-4">
                {upcoming.length > 0 ? (
                  upcoming.map((quiz) => (
                    <TimelineCard key={quiz.id} quiz={quiz} />
                  ))
                ) : (
                  <div className="bg-slate-50 rounded-[2rem] p-8 text-center border border-slate-100">
                    <p className="text-slate-400 font-bold text-xs italic">Schedule is clear for the coming days.</p>
                  </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, theme }) => {
    const themes = {
        emerald: "bg-emerald-50 border-emerald-100",
        indigo: "bg-indigo-50 border-indigo-100",
        amber: "bg-amber-50 border-amber-100",
    };
    return (
        <div className={`p-8 rounded-[2rem] border-2 flex items-center gap-6 group hover:-translate-y-1 transition-all duration-300 ${themes[theme]}`}>
            <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform">
                {React.cloneElement(icon, { size: 40 })}
            </div>
            <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{label}</p>
                <h3 className="text-4xl font-black text-slate-800 tracking-tight">{value}</h3>
            </div>
        </div>
    );
};

const QuizCard = ({ quiz, isLive }) => {
  const startTime = new Date(quiz.scheduledTime);
  
  return (
    <div className="glass rounded-[2.5rem] p-8 group hover:shadow-2xl hover:shadow-indigo-600/10 transition-all duration-500 border-none relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none transform group-hover:scale-150 transition-transform duration-1000">
          <BookOpen size={120} />
      </div>
      
      <div className="flex items-center justify-between mb-6">
        <div className="bg-indigo-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-600/20">
          {quiz.subject?.name}
        </div>
        <div className="flex items-center gap-2 text-slate-400 text-[10px] font-black uppercase tracking-tighter">
          <Clock size={16} className="text-indigo-500" /> {quiz.durationInMinutes} Minutes
        </div>
      </div>
      
      <h3 className="text-2xl font-black text-slate-800 mb-2 truncate uppercase italic tracking-tighter group-hover:text-indigo-600 transition-colors">
        {quiz.title}
      </h3>
      <p className="text-slate-500 text-sm font-bold flex items-center gap-2 mb-8">
        <div className="w-1.5 h-1.5 rounded-full bg-indigo-200"></div>
        {quiz.topic?.name}
      </p>

      <div className="space-y-4">
        <div className="flex items-center gap-3 text-[11px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <Calendar size={16} className="text-indigo-300" />
            {startTime.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
        </div>

        <Link 
            to={`/student/quiz/${quiz.id}`} 
            className="w-full btn-primary h-14 rounded-2xl flex items-center justify-center gap-3 text-sm font-black shadow-xl shadow-indigo-600/20 transition-all group-hover:bg-indigo-700"
        >
            Begin Examination <Play size={20} fill="currentColor" />
        </Link>
      </div>
    </div>
  );
};

const TimelineCard = ({ quiz }) => {
    const startTime = new Date(quiz.scheduledTime);
    return (
        <div className="bg-white border border-slate-100 p-6 rounded-[2rem] flex items-center gap-4 group hover:border-indigo-100 hover:bg-indigo-50/30 transition-all">
            <div className="w-14 h-14 rounded-2xl bg-slate-50 flex flex-col items-center justify-center text-slate-400 group-hover:bg-white group-hover:text-indigo-600 transition-all border border-transparent group-hover:border-indigo-100">
                <span className="text-[10px] font-black uppercase tracking-tighter">{startTime.toLocaleString([], { month: 'short' })}</span>
                <span className="text-xl font-black leading-none">{startTime.getDate()}</span>
            </div>
            <div className="flex-1 min-w-0">
                <h4 className="text-sm font-black text-slate-700 truncate uppercase tracking-tight">{quiz.title}</h4>
                <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 mt-1 uppercase">
                    <Clock size={12} /> {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
            </div>
            <Lock size={16} className="text-slate-200 group-hover:text-indigo-200 transition-colors" />
        </div>
    );
};

export default StudentDashboard;
