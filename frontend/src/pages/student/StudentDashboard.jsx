import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { Clock, Calendar, BookOpen, ChevronRight, Play, Trophy, CheckCircle2, AlertCircle, Lock } from "lucide-react";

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
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium">Loading your dashboard...</p>
    </div>
  );

  return (
    <div className="space-y-12 animate-in fade-in transition-all duration-700">
      <div className="flex flex-col md:row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight uppercase italic">Student Dashboard</h1>
          <p className="text-slate-500 mt-1">Track your progress and attempt scheduled quizzes.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/student/password" className="flex items-center gap-2 text-slate-500 font-bold hover:text-primary-600 bg-white border border-slate-200 px-6 py-3 rounded-2xl transition-all shadow-sm">
            <Lock size={18} /> Change Password
          </Link>
          <Link to="/student/results" className="flex items-center gap-2 text-primary-600 font-bold hover:underline bg-primary-50 px-6 py-3 rounded-2xl transition-all shadow-sm border border-primary-100">
            <Trophy size={20} /> View Performance <ChevronRight size={18} />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          icon={<CheckCircle2 className="text-emerald-600" />} 
          label="Attempted" 
          value={stats.totalAttempted} 
          color="bg-emerald-50"
        />
        <StatCard 
          icon={<Play className="text-blue-600" />} 
          label="Avg Score" 
          value={`${stats.averageScore}%`} 
          color="bg-blue-50"
        />
        <StatCard 
          icon={<Trophy className="text-amber-600" />} 
          label="Top Score" 
          value={`${stats.bestScore}%`} 
          color="bg-amber-50"
        />
      </div>

      {/* Live Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-emerald-500 rounded-full animate-ping"></div>
          <h2 className="text-2xl font-black text-slate-800 uppercase italic tracking-tight">Live Now</h2>
        </div>
        
        {live.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {live.map((quiz) => (
              <QuizCard key={quiz.id} quiz={quiz} isLive={true} />
            ))}
          </div>
        ) : (
          <div className="card text-center py-10 bg-slate-50 border-dashed border-2 border-slate-200 italic text-slate-400 font-bold">
            No live sessions at the moment.
          </div>
        )}
      </section>

      {/* Upcoming Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <Calendar className="text-primary-600" size={24} />
          <h2 className="text-2xl font-black text-slate-800 uppercase italic tracking-tight">Upcoming Quizzes</h2>
        </div>
        
        {upcoming.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 opacity-80">
            {upcoming.map((quiz) => (
              <QuizCard key={quiz.id} quiz={quiz} isLive={false} />
            ))}
          </div>
        ) : (
          <div className="card text-center py-10 bg-slate-50 border-dashed border-2 border-slate-200 italic text-slate-400 font-bold">
            No upcoming quizzes scheduled.
          </div>
        )}
      </section>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }) => (
  <div className={`card flex items-center gap-6 border-none shadow-md hover:shadow-lg transition-all ${color}`}>
    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm">
      {React.cloneElement(icon, { size: 32 })}
    </div>
    <div>
      <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">{label}</p>
      <h3 className="text-3xl font-black text-slate-800 mt-1">{value}</h3>
    </div>
  </div>
);

const QuizCard = ({ quiz, isLive }) => {
  const startTime = new Date(quiz.scheduledTime);
  
  return (
    <div className={`card group hover:shadow-xl transition-all duration-300 flex flex-col border-none shadow-lg ${!isLive ? 'opacity-70 bg-slate-50' : 'bg-white'}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
          {quiz.subject?.name}
        </div>
        <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-black uppercase tracking-tighter">
          <Clock size={16} /> {quiz.durationInMinutes}m
        </div>
      </div>
      
      <h3 className="text-xl font-black text-slate-800 mb-2 truncate group-hover:text-primary-600 transition-colors uppercase">
        {quiz.title}
      </h3>
      <p className="text-slate-500 text-xs font-bold flex items-center gap-2 mb-6">
        <BookOpen size={14} className="text-slate-400" />
        {quiz.topic?.name}
      </p>

      <div className="mt-auto space-y-4">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 border-t border-slate-100 pt-4">
            <Calendar size={14} />
            {startTime.toLocaleString()}
        </div>

        {isLive ? (
            <Link 
            to={`/student/quiz/${quiz.id}`} 
            className="w-full btn-primary h-12 flex items-center justify-center gap-3 text-sm font-black rounded-xl shadow-lg shadow-primary-600/20 active:scale-95"
            >
            Start Now <Play size={18} fill="currentColor" />
            </Link>
        ) : (
            <button 
            disabled
            className="w-full h-12 flex items-center justify-center gap-3 text-sm font-black rounded-xl bg-slate-200 text-slate-400 cursor-not-allowed uppercase"
            >
            Locked <Clock size={18} />
            </button>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
