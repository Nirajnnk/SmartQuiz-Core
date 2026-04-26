import React, { useEffect, useState } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, BookOpen, HelpCircle, ClipboardList, Users, 
  PlusCircle, ShieldCheck, ChevronRight, TrendingUp, Users2 
} from "lucide-react";
import api from "../../services/api";
import ManageQuizzes from "./ManageQuizzes";
import ManageStudents from "./ManageStudents";
import ManageQuestions from "./ManageQuestions";
import ManageSubjects from "./ManageSubjects";

const AdminDashboard = () => {
  const location = useLocation();

  const menuItems = [
    { path: "/admin", icon: <LayoutDashboard />, label: "Overview" },
    { path: "/admin/subjects", icon: <BookOpen />, label: "Subjects & Topics" },
    { path: "/admin/questions", icon: <HelpCircle />, label: "Question Bank" },
    { path: "/admin/quizzes", icon: <ClipboardList />, label: "Quiz Management" },
    { path: "/admin/students", icon: <Users />, label: "Student Accounts" },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-8 animate-fade-in">
      {/* Sidebar - Redesigned with Glassmorphism */}
      <aside className="w-full lg:w-80 shrink-0">
        <div className="glass rounded-[2.5rem] p-8 space-y-8 sticky top-32">
          <div className="flex items-center gap-4 border-b border-slate-100 pb-8">
             <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-600/20">
                <ShieldCheck size={24} />
             </div>
             <div>
                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Trainer Panel</h2>
                <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Administrator</p>
             </div>
          </div>
          
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path || (item.path !== "/admin" && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center justify-between px-5 py-4 rounded-2xl font-bold transition-all ${
                    isActive 
                      ? "bg-indigo-600 text-white shadow-2xl shadow-indigo-600/30 scale-[1.02]" 
                      : "text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {React.cloneElement(item.icon, { size: 20 })}
                    {item.label}
                  </div>
                  {isActive && <ChevronRight size={18} className="animate-in slide-in-from-left-2" />}
                </Link>
              );
            })}
          </nav>

          <div className="pt-6">
             <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 px-1">Quick Actions</p>
                <div className="grid grid-cols-2 gap-3">
                   <Link to="/admin/questions" className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-600/5 transition-all text-indigo-600">
                      <PlusCircle size={20} />
                      <span className="text-[10px] font-black uppercase tracking-tighter">Add Quest</span>
                   </Link>
                   <Link to="/admin/quizzes" className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-600/5 transition-all text-indigo-600">
                      <PlusCircle size={20} />
                      <span className="text-[10px] font-black uppercase tracking-tighter">New Quiz</span>
                   </Link>
                </div>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0">
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="subjects" element={<ManageSubjects />} />
          <Route path="questions" element={<ManageQuestions />} />
          <Route path="quizzes" element={<ManageQuizzes />} />
          <Route path="students" element={<ManageStudents />} />
        </Routes>
      </main>
    </div>
  );
};

const Overview = () => {
    const [stats, setStats] = useState({
        totalQuizzes: 0,
        totalQuestions: 0,
        totalStudents: 0,
        totalSubjects: 0,
        totalAdmins: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get("/admin/stats");
                setStats(res.data);
            } catch (err) {
                console.error("Failed to fetch dashboard stats", err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-8">
                <div>
                   <h1 className="text-4xl font-black text-slate-800 tracking-tighter uppercase italic">Platform Overview</h1>
                   <p className="text-slate-500 font-medium text-lg mt-1">Real-time platform analytics & activity</p>
                </div>
                <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl border border-emerald-100">
                   <TrendingUp size={18} />
                   <span className="text-xs font-black uppercase tracking-widest">System Live</span>
                </div>
            </div>

            {/* Top Stats - 5 Cards for 5 metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <AnalyticCard label="Total Quizzes" value={loading ? "..." : stats.totalQuizzes} icon={<ClipboardList />} theme="indigo" />
                <AnalyticCard label="Question Bank" value={loading ? "..." : stats.totalQuestions} icon={<HelpCircle />} theme="emerald" />
                <AnalyticCard label="Total Students" value={loading ? "..." : stats.totalStudents} icon={<Users />} theme="amber" />
                <AnalyticCard label="Total Admins" value={loading ? "..." : stats.totalAdmins} icon={<Users2 />} theme="slate" />
                <AnalyticCard label="Subjects" value={loading ? "..." : stats.totalSubjects} icon={<BookOpen />} theme="indigo-light" />
            </div>

            {/* Hero Section with Illustration */}
            <div className="glass rounded-[3rem] p-10 relative overflow-hidden group border-none shadow-2xl shadow-indigo-600/5">
                <div className="absolute top-0 right-0 w-1/2 h-full hidden lg:block">
                   <img 
                    src="/admin_analytics_illustration.png" 
                    alt="Analytics" 
                    className="w-full h-full object-contain object-right p-8 transform group-hover:scale-105 transition-transform duration-1000"
                    onError={(e) => { e.target.src = 'https://img.freepik.com/free-vector/analytics-process-concept-illustration_114360-4456.jpg'; }}
                   />
                </div>
                <div className="relative z-10 max-w-xl space-y-6">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100">
                       <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"></span>
                       <span className="text-[10px] font-black uppercase tracking-widest">Action Center</span>
                    </div>
                    <h3 className="text-4xl font-black text-slate-800 tracking-tight leading-none uppercase">Manage Your <span className="text-indigo-600 italic">Academic</span> <br />Content Digitally.</h3>
                    <p className="text-slate-500 font-medium text-lg leading-relaxed">
                       Easily manage subjects, hierarchical topics, and your comprehensive question bank. 
                       Schedule time-bound exams with granular controls.
                    </p>
                    <div className="flex flex-wrap gap-4 pt-4">
                        <Link to="/admin/quizzes" className="btn-primary px-8 h-16 shadow-2xl shadow-indigo-600/20">
                            Launch New Quiz <PlusCircle size={20} />
                        </Link>
                        <Link to="/admin/students" className="px-8 py-4 rounded-2xl bg-white border-2 border-slate-100 text-slate-700 font-bold hover:bg-slate-50 transition-all flex items-center gap-2">
                            Manage Users
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AnalyticCard = ({ label, value, icon, theme }) => {
    const themes = {
        indigo: "bg-indigo-600 text-white shadow-indigo-600/20",
        emerald: "bg-emerald-500 text-white shadow-emerald-500/20",
        amber: "bg-amber-500 text-white shadow-amber-500/20",
        slate: "bg-slate-800 text-white shadow-slate-800/20",
        "indigo-light": "bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-none"
    };

    return (
        <div className={`${themes[theme]} p-6 rounded-[2rem] flex flex-col justify-between h-40 relative group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-2xl`}>
            <div className={`absolute -top-4 -right-4 p-8 opacity-10 transform group-hover:scale-125 transition-transform duration-700 ${theme === 'indigo-light' ? 'text-indigo-600' : 'text-white'}`}>
                {React.cloneElement(icon, { size: 80, strokeWidth: 1.5 })}
            </div>
            <div className="relative z-10">
                <p className={`font-black text-[10px] uppercase tracking-[0.2em] mb-1 ${theme === 'indigo-light' ? 'text-indigo-400' : 'text-white/60'}`}>{label}</p>
                <h3 className="text-3xl font-black tracking-tight">{value}</h3>
            </div>
            <div className="relative z-10 flex items-center gap-2">
                <div className={`w-8 h-1 rounded-full ${theme === 'indigo-light' ? 'bg-indigo-200' : 'bg-white/20'}`}></div>
                <span className="text-[10px] font-black uppercase opacity-60">Live</span>
            </div>
        </div>
    );
};

export default AdminDashboard;
