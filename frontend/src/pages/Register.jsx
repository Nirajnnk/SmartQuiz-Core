import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthService from "../services/auth.service";
import { UserPlus, Mail, Lock, User, ShieldCheck, CheckCircle, AlertCircle } from "lucide-react";

const Register = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    role: "STUDENT",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await AuthService.register(
        formData.username,
        formData.email,
        formData.password,
        formData.role
      );
      setMessage(response.data.message);
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="flex justify-center items-center py-20 animate-in fade-in slide-in-from-bottom-5 duration-700">
      <div className="card w-full max-w-lg shadow-2xl p-10 border-t-4 border-primary-600">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary-100 text-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 scale-110 shadow-lg shadow-primary-600/10">
            <UserPlus size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Create Account</h1>
          <p className="text-slate-500 mt-2 text-lg">Join us today to start your learning journey</p>
        </div>

        {message && (
          <div className="bg-emerald-50 text-emerald-700 p-5 rounded-2xl mb-8 flex items-start gap-4 border border-emerald-100 animate-in zoom-in-95">
            <CheckCircle size={24} className="shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold">Success!</p>
              <p className="text-sm opacity-90">{message} Redirecting to login...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-rose-50 text-rose-600 p-5 rounded-2xl mb-8 flex items-start gap-4 border border-rose-100 animate-in zoom-in-95">
            <AlertCircle size={24} className="shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold">Oops!</p>
              <p className="text-sm opacity-90">{error}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 px-1 flex items-center gap-1.5">
                <User size={14} className="text-slate-400" /> Username
              </label>
              <input
                name="username"
                type="text"
                className="input-field h-12"
                placeholder="johndoe"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 px-1 flex items-center gap-1.5">
                <Mail size={14} className="text-slate-400" /> Email
              </label>
              <input
                name="email"
                type="email"
                className="input-field h-12"
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 px-1 flex items-center gap-1.5">
              <Lock size={14} className="text-slate-400" /> Password
            </label>
            <input
              name="password"
              type="password"
              className="input-field h-12"
              placeholder="Min. 8 characters"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={8}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 px-1 flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-slate-400" /> Register as
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: "STUDENT" })}
                className={`flex items-center justify-center p-3 rounded-xl border-2 transition-all ${
                  formData.role === "STUDENT"
                    ? "border-primary-600 bg-primary-50 text-primary-700 shadow-sm"
                    : "border-slate-100 bg-white text-slate-500 hover:border-slate-200"
                } font-bold text-sm`}
              >
                STUDENT
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: "ADMIN" })}
                className={`flex items-center justify-center p-3 rounded-xl border-2 transition-all ${
                  formData.role === "ADMIN"
                    ? "border-primary-600 bg-primary-50 text-primary-700 shadow-sm"
                    : "border-slate-100 bg-white text-slate-500 hover:border-slate-200"
                } font-bold text-sm`}
              >
                ADMIN
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full h-14 text-lg disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3 mt-4"
          >
            {loading ? (
              <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>Create Account <CheckCircle size={22}/></>
            )}
          </button>
        </form>

        <div className="mt-10 text-center text-slate-600">
          Already have an account?{" "}
          <Link to="/login" className="text-primary-600 font-bold hover:underline underline-offset-4 decoration-primary-600/30">
            Log in here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
