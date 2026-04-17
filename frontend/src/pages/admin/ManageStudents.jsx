import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Users, UserPlus, Trash2, Mail, ShieldCheck, Key, User, Plus, Search, AlertCircle, Info, CheckCircle2 } from "lucide-react";

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [newStudent, setNewStudent] = useState({
    username: "",
    email: "",
    password: ""
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await api.get("/users/students");
      setStudents(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      await api.post("/users/students", newStudent);
      setNewStudent({ username: "", email: "", password: "" });
      setShowAddForm(false);
      fetchStudents();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to create student.");
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student account? All their results and attempts will be removed.")) return;
    try {
      await api.delete(`/users/students/${id}`);
      fetchStudents();
    } catch (err) {
      console.error(err);
      alert("Failed to delete student.");
    }
  };

  const filteredStudents = students.filter(s => 
    s.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in transition-all duration-700">
      <div className="flex flex-col md:row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-6 relative group">
        <div>
           <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">Student Accounts</h2>
           <p className="text-slate-500 font-medium">Manage internal students and their access credentials</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)} 
          className={`h-14 px-8 rounded-2xl flex items-center gap-3 font-black transition-all shadow-xl active:scale-95 ${
            showAddForm ? "bg-slate-800 text-white" : "bg-primary-600 text-white shadow-primary-600/20 hover:bg-primary-700"
          }`}
        >
          {showAddForm ? <Trash2 size={24} /> : <UserPlus size={24} />}
          {showAddForm ? "Cancel Operation" : "Register New Student"}
        </button>
      </div>

      {showAddForm && (
        <div className="card space-y-8 p-10 border-none shadow-2xl bg-white border-t-8 border-primary-600 relative overflow-hidden animate-in slide-in-from-top-10 duration-500">
           <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2"></div>
           
           <div className="flex items-center gap-4 mb-2 relative z-10">
              <div className="w-10 h-10 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center font-black">
                 <UserPlus size={20} />
              </div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tighter">Onboard New Student</h3>
           </div>

           <form onSubmit={handleAddStudent} className="space-y-6 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                 <div className="space-y-3">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Username</label>
                    <div className="relative group">
                       <User size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600" />
                       <input
                        type="text"
                        className="input-field pl-12 h-14 bg-slate-50 font-bold"
                        placeholder="e.g. john_doe"
                        value={newStudent.username}
                        onChange={(e) => setNewStudent({...newStudent, username: e.target.value})}
                        required
                      />
                    </div>
                 </div>
                 <div className="space-y-3">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Email Address</label>
                    <div className="relative group">
                       <Mail size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600" />
                       <input
                        type="email"
                        className="input-field pl-12 h-14 bg-slate-50 font-bold"
                        placeholder="john@example.com"
                        value={newStudent.email}
                        onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                        required
                      />
                    </div>
                 </div>
                 <div className="space-y-3">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Initial Password</label>
                    <div className="relative group">
                       <Key size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600" />
                       <input
                        type="password"
                        className="input-field pl-12 h-14 bg-slate-50 font-bold"
                        placeholder="Min 6 characters"
                        value={newStudent.password}
                        onChange={(e) => setNewStudent({...newStudent, password: e.target.value})}
                        required
                      />
                    </div>
                 </div>
              </div>
              <div className="flex justify-end pt-4">
                 <button type="submit" className="btn-primary h-14 px-12 rounded-2xl flex items-center gap-3 font-black text-lg shadow-2xl shadow-primary-600/30 active:scale-95">
                   <ShieldCheck size={24} /> Finalize Registration
                 </button>
              </div>
           </form>
        </div>
      )}

      <div className="card p-0 border-none shadow-xl overflow-hidden bg-white">
        <div className="p-8 border-b border-slate-100 flex flex-col md:row items-center justify-between gap-4">
           <div className="relative w-full max-w-md group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600 transition-colors" size={20} />
              <input 
                type="text" 
                className="input-field pl-12 h-12 bg-slate-50 font-medium"
                placeholder="Filter by name or email..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
           </div>
           <div className="flex items-center gap-2 text-slate-400 text-xs font-black uppercase tracking-widest">
              <Users size={16} /> {filteredStudents.length} Students Listed
           </div>
        </div>

        <div className="overflow-x-auto">
           <table className="w-full text-left">
              <thead>
                 <tr className="bg-slate-50/50">
                    <th className="px-8 py-5 text-sm font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 italic">User Profile</th>
                    <th className="px-8 py-5 text-sm font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 italic">Account Status</th>
                    <th className="px-8 py-5 text-sm font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 italic text-right">Actions</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                 {filteredStudents.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/30 transition-colors group">
                       <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                             <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-2xl flex items-center justify-center font-black text-xl shadow-inner group-hover:bg-primary-600 group-hover:text-white transition-all duration-300">
                                {s.username.charAt(0).toUpperCase()}
                             </div>
                             <div>
                                <p className="font-black text-slate-800 text-lg group-hover:text-primary-700 transition-colors">{s.username}</p>
                                <p className="text-sm font-bold text-slate-400 flex items-center gap-1.5"><Mail size={14} /> {s.email}</p>
                             </div>
                          </div>
                       </td>
                       <td className="px-8 py-6">
                          <span className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 w-fit border border-emerald-100">
                             <CheckCircle2 size={14} /> Active Internal
                          </span>
                       </td>
                       <td className="px-8 py-6 text-right">
                          <button 
                            onClick={() => handleDeleteStudent(s.id)}
                            className="w-12 h-12 inline-flex items-center justify-center rounded-xl bg-rose-50 text-rose-300 hover:text-rose-600 hover:bg-rose-100 transition-all border border-rose-100/50"
                            title="Deactivate Student"
                          >
                             <Trash2 size={22} />
                          </button>
                       </td>
                    </tr>
                 ))}
                 {filteredStudents.length === 0 && !loading && (
                    <tr>
                       <td colSpan="3" className="px-8 py-20 text-center text-slate-400 italic">
                          <Users size={64} className="mx-auto mb-4 opacity-10" />
                          <p className="text-xl font-medium">No students found matches your search.</p>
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

export default ManageStudents;
