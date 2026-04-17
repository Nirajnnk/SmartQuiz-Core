import React, { useEffect, useState } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, BookOpen, HelpCircle, ClipboardList, Users, PlusCircle, BarChart3, Settings, ShieldCheck, ChevronRight } from "lucide-react";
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
    <div className="flex flex-col lg:flex-row gap-8 animate-in fade-in transition-all duration-700">
      {/* Sidebar */}
      <aside className="w-full lg:w-72 shrink-0">
        <div className="card border-none shadow-xl border-t-8 border-slate-800 p-8 space-y-8 sticky top-8 bg-white overflow-hidden group">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-6 relative z-10">
             <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white rotate-3 shadow-lg group-hover:rotate-0 transition-transform">
                <ShieldCheck size={22} />
             </div>
             <h2 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Trainer Panel</h2>
          </div>
          
          <nav className="space-y-3 relative z-10">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path || (item.path !== "/admin" && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center justify-between p-4 rounded-2xl font-black text-sm tracking-wide transition-all ${
                    isActive 
                      ? "bg-primary-600 text-white shadow-xl shadow-primary-600/20 scale-[1.03]" 
                      : "text-slate-500 hover:bg-slate-50 hover:text-primary-600"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {React.cloneElement(item.icon, { size: 20, strokeWidth: 2.5 })}
                    {item.label}
                  </div>
                  {isActive && <ChevronRight size={18} className="animate-in slide-in-from-left-2" />}
                </Link>
              );
            })}
          </nav>

          <div className="pt-8 border-t border-slate-100 relative z-10">
             <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2 px-1">Quick Actions</p>
                <div className="grid grid-cols-2 gap-2">
                   <Link to="/admin/quizzes" className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white border border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-all text-primary-600">
                      <PlusCircle size={18} />
                      <span className="text-[10px] font-black uppercase">Quiz</span>
                   </Link>
                   <button className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white border border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-all text-primary-600">
                      <Settings size={18} />
                      <span className="text-[10px] font-black uppercase">Config</span>
                   </button>
                </div>
             </div>
          </div>

          <div className="absolute bottom-0 right-0 w-32 h-32 bg-primary-600 rounded-full blur-3xl opacity-50 translate-y-1/2 translate-x-1/2"></div>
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
        totalSubjects: 0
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
        <div className="space-y-8 animate-in fade-in transition-all duration-700">
            <div className="flex flex-col gap-2 border-b border-slate-200 pb-6 relative group">
                <h1 className="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">Dashboard Overview</h1>
                <p className="text-slate-500 font-medium text-lg">Real-time platform analytics & activity</p>
                <div className="absolute bottom-0 left-0 w-1/4 h-1 bg-primary-600 rounded-full group-hover:w-1/2 transition-all duration-1000"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <AnalyticCard label="Total Quizzes" value={loading ? "..." : stats.totalQuizzes} trends="Live Data" icon={<ClipboardList />} color="bg-primary-600 text-white shadow-primary-600/20" />
                <AnalyticCard label="Total Subjects" value={loading ? "..." : stats.totalSubjects} trends="Live Data" icon={<BookOpen />} color="bg-slate-800 text-white shadow-slate-800/20" />
                <AnalyticCard label="Active Questions" value={loading ? "..." : stats.totalQuestions} trends="Live Data" icon={<HelpCircle />} color="bg-emerald-600 text-white shadow-emerald-600/20" />
                <AnalyticCard label="Total Students" value={loading ? "..." : stats.totalStudents} trends="Live Data" icon={<Users />} color="bg-primary-600 text-white shadow-primary-600/20" />
            </div>

            <div className="card border-none shadow-2xl p-10 bg-white relative overflow-hidden group border-t-8 border-primary-600">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2 group-hover:scale-125 transition-transform duration-1000"></div>
                <div className="relative z-10 flex flex-col md:row items-center justify-between gap-8">
                    <div className="max-w-xl space-y-4">
                        <h3 className="text-3xl font-black text-slate-800 tracking-tight leading-tight uppercase">Ready to launch a new <span className="text-primary-600 underline underline-offset-8 decoration-primary-600/20">Learning Session?</span></h3>
                        <p className="text-slate-500 font-medium text-lg">Create subjects, define topics, build your question bank, and schedule time-bound quizzes for your students in minutes.</p>
                        <div className="flex gap-4 pt-4">
                            <Link to="/admin/quizzes" className="btn-primary h-14 px-8 rounded-2xl flex items-center gap-3 text-lg font-black shadow-xl shadow-primary-600/30 active:scale-95">
                                Start Scheduling <PlusCircle size={22} />
                            </Link>
                            <button className="px-8 py-4 rounded-2xl border-2 border-slate-100 text-slate-500 font-black hover:border-slate-200 hover:bg-slate-50 transition-all text-sm uppercase tracking-widest shadow-sm">Review Results</button>
                        </div>
                    </div>
                    <div className="hidden lg:flex w-64 h-64 bg-slate-100 rounded-3xl items-center justify-center text-slate-500 border-4 border-white shadow-2xl skew-x-3 group-hover:skew-x-0 transition-transform duration-700">
                        <LayoutDashboard size={96} strokeWidth={1} />
                    </div>
                </div>
            </div>
        </div>
    );
};

const AnalyticCard = ({ label, value, trends, icon, color }) => (
    <div className={`card ${color} border-none p-8 flex flex-col justify-between h-48 shadow-2xl relative group overflow-hidden`}>
        <div className="absolute top-0 right-0 p-6 opacity-20 transform group-hover:scale-150 transition-transform duration-700">
            {React.cloneElement(icon, { size: 64, strokeWidth: 1.5 })}
        </div>
        <div className="relative z-10">
            <p className="text-white/60 font-black text-xs uppercase tracking-[0.2em] mb-1">{label}</p>
            <h3 className="text-4xl font-black tracking-tight">{value}</h3>
        </div>
        <div className="relative z-10 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 w-fit">
            <p className="text-[10px] font-black uppercase italic tracking-tighter">{trends}</p>
        </div>
    </div>
);

export default AdminDashboard;
