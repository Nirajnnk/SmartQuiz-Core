import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, BookOpen, User, ShieldCheck, LayoutDashboard, ClipboardCheck } from "lucide-react";

const Navbar = ({ user, logout }) => {
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 pt-4">
      <div className="container mx-auto">
        <div className="glass rounded-[2rem] px-8 h-20 flex items-center justify-between shadow-2xl shadow-indigo-600/5">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-600/30 group-hover:rotate-6 transition-all duration-300">
              <BookOpen size={26} />
            </div>
            <span className="text-2xl font-black text-slate-800 tracking-tighter">Quiz<span className="text-indigo-600">Master</span></span>
          </Link>

          {user && (
            <div className="flex items-center gap-8">
              <div className="hidden md:flex items-center gap-2">
                {user.roles.includes("ROLE_ADMIN") ? (
                  <>
                    <NavLink to="/admin" icon={<LayoutDashboard size={18} />} label="Dashboard" />
                    <NavLink to="/admin/subjects" icon={<BookOpen size={18} />} label="Subjects" />
                    <NavLink to="/admin/quizzes" icon={<ClipboardCheck size={18} />} label="Quizzes" />
                  </>
                ) : (
                  <>
                    <NavLink to="/student" icon={<LayoutDashboard size={18} />} label="Dashboard" />
                    <NavLink to="/student/results" icon={<ClipboardCheck size={18} />} label="My Results" />
                  </>
                )}
              </div>

              <div className="h-10 w-px bg-slate-200/50 hidden md:block"></div>

              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-black text-slate-800 leading-none">{user.username}</p>
                  <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mt-1 opacity-70">
                    {user.roles.includes("ROLE_ADMIN") ? "Trainer / Admin" : "Candidate / Student"}
                  </p>
                </div>
                
                <div className="group relative">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 border-2 border-white shadow-md group-hover:scale-105 transition-all">
                    {user.roles.includes("ROLE_ADMIN") ? <ShieldCheck size={24} /> : <User size={24} />}
                  </div>
                </div>
                
                <button 
                  onClick={logout}
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all border-2 border-transparent hover:border-red-100 group"
                  title="Logout"
                >
                  <LogOut size={22} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          )}

          {!user && (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-slate-600 font-black text-sm uppercase tracking-widest px-6 py-2 hover:text-indigo-600 transition-colors">Login</Link>
              <Link to="/register" className="btn-primary py-3">Join Platform</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

const NavLink = ({ to, icon, label }) => (
  <Link to={to} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-slate-500 font-bold text-sm hover:bg-slate-50 hover:text-indigo-600 transition-all">
    {icon}
    {label}
  </Link>
);

export default Navbar;
