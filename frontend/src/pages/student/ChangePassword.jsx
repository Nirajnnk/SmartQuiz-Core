import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { Key, ShieldCheck, AlertCircle, Save, ArrowLeft, Lock } from "lucide-react";

const ChangePassword = () => {
  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      setMessage({ type: "error", text: "New passwords do not match!" });
      return;
    }
    
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await api.put("/users/change-password", {
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword
      });
      setMessage({ type: "success", text: "Password updated successfully! Redirecting..." });
      setTimeout(() => navigate("/student"), 2000);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Failed to update password." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 animate-in fade-in slide-in-from-bottom-5 duration-700">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-400 hover:text-primary-600 font-black uppercase tracking-widest text-xs mb-8 transition-colors group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Go Back
      </button>

      <div className="card p-12 border-none shadow-2xl bg-white border-t-8 border-primary-600 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2"></div>
        
        <div className="flex items-center gap-4 mb-10 relative z-10">
          <div className="w-14 h-14 bg-primary-100 text-primary-600 rounded-2xl flex items-center justify-center shadow-inner">
            <Lock size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">Security Shield</h2>
            <p className="text-slate-500 font-medium">Rotate your access credentials regularly</p>
          </div>
        </div>

        {message.text && (
          <div className={`p-5 rounded-2xl flex items-center gap-3 mb-8 animate-in zoom-in-95 duration-300 ${
            message.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-rose-50 text-rose-700 border border-rose-100"
          }`}>
            {message.type === "success" ? <ShieldCheck size={20} /> : <AlertCircle size={20} />}
            <p className="font-bold">{message.text}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
          <div className="space-y-3">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Current Password</label>
            <div className="relative group">
               <Key size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600" />
               <input
                type="password"
                className="input-field pl-12 h-14 bg-slate-50 font-bold"
                placeholder="Required for verification"
                value={passwords.oldPassword}
                onChange={(e) => setPasswords({...passwords, oldPassword: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">New Password</label>
              <input
                type="password"
                className="input-field h-14 bg-slate-50 font-bold"
                placeholder="Min 6 characters"
                value={passwords.newPassword}
                onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
                required
              />
            </div>
            <div className="space-y-3">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Confirm New Password</label>
              <input
                type="password"
                className="input-field h-14 bg-slate-50 font-bold"
                placeholder="Repeat new password"
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-primary h-14 rounded-2xl flex items-center justify-center gap-3 font-black text-lg shadow-2xl shadow-primary-600/30 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? "Updating..." : <Save size={24} />}
            {loading ? "Processing..." : "Update Credentials"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
