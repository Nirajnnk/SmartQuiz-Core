import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Plus, Trash2, BookOpen, Layers, ChevronRight, CheckCircle2, AlertCircle } from "lucide-react";

const ManageSubjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [newSubject, setNewSubject] = useState("");
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [newTopic, setNewTopic] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const res = await api.get("/subjects");
      setSubjects(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!newSubject) return;
    try {
      await api.post("/subjects", { name: newSubject });
      setNewSubject("");
      fetchSubjects();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTopicsForSubject = async (subId) => {
    try {
      const res = await api.get(`/topics/subject/${subId}`);
      const updatedSubjects = subjects.map(s => 
        s.id === parseInt(subId) ? { ...s, topics: res.data } : s
      );
      setSubjects(updatedSubjects);
      const activeSub = updatedSubjects.find(s => s.id === parseInt(subId));
      setSelectedSubject(activeSub);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTopic = async (e) => {
    e.preventDefault();
    if (!newTopic || !selectedSubject) return;
    try {
      await api.post(`/topics/subject/${selectedSubject.id}`, { name: newTopic });
      const currentSubId = selectedSubject.id;
      setNewTopic("");
      // Instead of just fetching subjects, fetch topics for the current one
      await fetchTopicsForSubject(currentSubId);
      fetchSubjects(); // keep subjects list in sync too
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSubject = async (id) => {
    if (!window.confirm("Are you sure? This will delete all topics under it.")) return;
    try {
      await api.delete(`/subjects/${id}`);
      if (selectedSubject?.id === id) setSelectedSubject(null);
      fetchSubjects();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in transition-all duration-700">
      {/* Subjects Column */}
      <div className="card border-none shadow-xl border-t-8 border-primary-600 p-8 space-y-6">
        <div className="flex items-center gap-3 mb-4">
           <BookOpen className="text-primary-600" size={28} />
           <h2 className="text-2xl font-black text-slate-800 tracking-tighter uppercase italic">Manage Subjects</h2>
        </div>
        
        <form onSubmit={handleAddSubject} className="flex gap-4 mb-8">
          <input
            type="text"
            className="input-field h-14"
            placeholder="New Subject Name..."
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
          />
          <button type="submit" className="btn-primary h-14 px-6 flex items-center gap-2 rounded-2xl shadow-lg shadow-primary-600/20 active:scale-95">
            <Plus size={24} /> Add
          </button>
        </form>

        <div className="space-y-3">
          {subjects.map((sub) => (
            <div 
              key={sub.id} 
              className={`group flex items-center justify-between p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                selectedSubject?.id === sub.id 
                  ? "border-primary-600 bg-primary-50 shadow-md scale-[1.02]" 
                  : "border-slate-50 bg-white hover:border-slate-200 hover:shadow-sm"
              }`}
              onClick={() => {
                setSelectedSubject(sub);
                fetchTopicsForSubject(sub.id);
              }}
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl transition-colors ${selectedSubject?.id === sub.id ? "bg-primary-600 text-white" : "bg-slate-100 text-slate-400 group-hover:bg-slate-200"}`}>
                   <BookOpen size={20} />
                </div>
                <span className={`font-black text-lg ${selectedSubject?.id === sub.id ? "text-primary-900" : "text-slate-700"}`}>{sub.name}</span>
              </div>
              <div className="flex items-center gap-4">
                 <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{sub.topics?.length || 0} Topics</span>
                 <button 
                  onClick={(e) => { e.stopPropagation(); handleDeleteSubject(sub.id); }}
                  className="text-slate-300 hover:text-rose-600 transition-colors p-2 rounded-lg hover:bg-rose-50"
                 >
                   <Trash2 size={20} />
                 </button>
              </div>
            </div>
          ))}
          {subjects.length === 0 && <div className="text-center py-10 italic text-slate-400 font-bold border-dashed border-2 border-slate-100 rounded-2xl animate-pulse">No subjects created yet.</div>}
        </div>
      </div>

      {/* Topics Column */}
      <div className={`card border-none shadow-xl border-t-8 border-slate-800 p-8 space-y-6 transition-all ${!selectedSubject ? "opacity-50 grayscale pointer-events-none" : "opacity-100"}`}>
        <div className="flex items-center gap-3 mb-4">
           <Layers className="text-slate-800" size={28} />
           <h2 className="text-2xl font-black text-slate-800 tracking-tighter uppercase italic">Topics for {selectedSubject?.name || "..."}</h2>
        </div>

        {selectedSubject ? (
          <>
            <form onSubmit={handleAddTopic} className="flex gap-4 mb-8">
              <input
                type="text"
                className="input-field h-14"
                placeholder="New Topic under this subject..."
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
              />
              <button type="submit" className="btn-primary h-14 px-6 flex items-center gap-2 rounded-2xl shadow-lg shadow-primary-600/20 active:scale-95 bg-slate-800 hover:bg-slate-900">
                <Plus size={24} /> Add
              </button>
            </form>

            <div className="space-y-3">
              {selectedSubject.topics?.map((topic) => (
                <div key={topic.id} className="flex items-center justify-between p-5 rounded-2xl bg-slate-50 border border-slate-100 group hover:border-slate-300 transition-all shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-2 h-2 bg-slate-400 rounded-full group-hover:bg-primary-500 transition-colors"></div>
                    <span className="font-bold text-slate-700 text-lg">{topic.name}</span>
                  </div>
                  <CheckCircle2 className="text-slate-200 group-hover:text-emerald-500 transition-colors" size={20} />
                </div>
              ))}
              {(!selectedSubject.topics || selectedSubject.topics.length === 0) && <div className="text-center py-10 italic text-slate-400 font-bold">No topics found for this subject.</div>}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 border-dashed border-4 border-slate-100 rounded-2xl">
             <AlertCircle size={48} className="text-slate-200" />
             <p className="text-slate-400 font-black uppercase tracking-widest text-sm">Select a subject on the left to manage its topics</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageSubjects;
