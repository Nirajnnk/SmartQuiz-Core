import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, BookOpen, User, ShieldCheck } from "lucide-react";

const Navbar = ({ user, logout }) => {
  const navigate = useNavigate();

  return (
    <nav className="bg-white border-b border-slate-200">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white shadow-lg group-hover:bg-primary-700 transition-colors">
            <BookOpen size={24} />
          </div>
          <span className="text-xl font-bold text-slate-800">Quiz<span className="text-primary-600">Master</span></span>
        </Link>

        {user && (
          <div className="flex items-center gap-6">
            {user.roles.includes("ROLE_ADMIN") ? (
              <div className="flex items-center gap-4 text-sm font-medium text-slate-600">
                <Link to="/admin" className="hover:text-primary-600 transition-colors">Dashboard</Link>
                <Link to="/admin/subjects" className="hover:text-primary-600 transition-colors">Subjects</Link>
                <Link to="/admin/quizzes" className="hover:text-primary-600 transition-colors">Quizzes</Link>
              </div>
            ) : (
              <div className="flex items-center gap-4 text-sm font-medium text-slate-600">
                <Link to="/student" className="hover:text-primary-600 transition-colors">Dashboard</Link>
                <Link to="/student/results" className="hover:text-primary-600 transition-colors">Results</Link>
              </div>
            )}

            <div className="h-6 w-px bg-slate-200"></div>

            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-slate-800 leading-none">{user.username}</p>
                <p className="text-xs text-slate-500 capitalize">{user.roles.includes("ROLE_ADMIN") ? "Trainer" : "Student"}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 border border-slate-200">
                {user.roles.includes("ROLE_ADMIN") ? <ShieldCheck size={20} /> : <User size={20} />}
              </div>
              
              <button 
                onClick={logout}
                className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        )}

        {!user && (
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-slate-600 font-medium px-4 py-2 hover:text-primary-600 transition-colors">Login</Link>
            <Link to="/register" className="btn-primary">Get Started</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
