import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Plus, Trash2, Calendar, Clock, BookOpen, Layers, CheckCircle2, Save, Trash, AlertCircle, ChevronDown, ListPlus, Settings, LayoutGrid, Info, HelpCircle, RotateCcw, Hash } from "lucide-react";

const ManageQuizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [selectedTopicId, setSelectedTopicId] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  
  const [newQuiz, setNewQuiz] = useState({
    title: "",
    subject: null,
    topic: null,
    questions: [],
    durationInMinutes: 60,
    numberOfQuestions: 10,
    scheduledTime: "",
    isActive: true
  });

  useEffect(() => {
    fetchQuizzes();
    fetchSubjects();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const res = await api.get("/quizzes");
      setQuizzes(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async () => {
    try {
      const res = await api.get("/subjects");
      setSubjects(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchQuestionsByTopic = async (topicId) => {
    try {
      const res = await api.get(`/questions/topic/${topicId}`);
      setQuestions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchQuestionsBySubject = async (subId) => {
    try {
      const res = await api.get(`/questions/subject/${subId}`);
      setQuestions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTopicsBySubject = async (subId) => {
    try {
      const res = await api.get(`/topics/subject/${subId}`);
      setTopics(res.data);
    } catch (err) {
      console.error(err);
      setTopics([]);
    }
  };

  const handleSubjectChange = (e) => {
    const subId = e.target.value;
    if (!subId) {
       setNewQuiz({ ...newQuiz, subject: null, topic: null, questions: [] });
       setTopics([]);
       setSelectedTopicId("");
       setQuestions([]);
       return;
    }
    const sub = subjects.find(s => s.id === parseInt(subId));
    setNewQuiz({ ...newQuiz, subject: sub, topic: null, questions: [] });
    fetchTopicsBySubject(subId);
    fetchQuestionsBySubject(subId);
    setSelectedTopicId("");
  };

  const handleTopicChange = (e) => {
    const topId = e.target.value;
    if (!topId) {
      if (newQuiz.subject) fetchQuestionsBySubject(newQuiz.subject.id);
      setNewQuiz({ ...newQuiz, topic: null, questions: [] });
      setSelectedTopicId("");
      return;
    }
    const top = topics.find(t => t.id === parseInt(topId));
    if (top) {
      setNewQuiz(prev => ({ ...prev, topic: top, questions: [] }));
      setSelectedTopicId(topId);
      fetchQuestionsByTopic(topId);
    }
  };

  const toggleQuestionSelection = (q) => {
    setNewQuiz(prev => {
      const isSelected = prev.questions.some(item => item.id === q.id);
      const updatedQuestions = isSelected 
        ? prev.questions.filter(item => item.id !== q.id)
        : [...prev.questions, q];
        
      return { ...prev, questions: updatedQuestions };
    });
  };

  const handleSelectAll = (selectAll) => {
    if (selectAll) {
      setNewQuiz(prev => ({ ...prev, questions: [...questions] }));
    } else {
      setNewQuiz(prev => ({ ...prev, questions: [] }));
    }
  };

  const refreshQuestions = () => {
    if (selectedTopicId) {
      fetchQuestionsByTopic(selectedTopicId);
    } else if (newQuiz.subject) {
      fetchQuestionsBySubject(newQuiz.subject.id);
    }
  };

  const handleAddQuiz = async (e) => {
    e.preventDefault();
    if (!newQuiz.title || !newQuiz.topic || !newQuiz.subject || !newQuiz.scheduledTime) {
      alert("Please fill all required fields.");
      return;
    }

    if (newQuiz.questions.length === 0 && !newQuiz.numberOfQuestions) {
        alert("Please select questions or specify a number of questions for automatic retrieval.");
        return;
    }

    const payload = {
      title: newQuiz.title,
      subjectId: newQuiz.subject.id,
      topicId: newQuiz.topic.id,
      questionIds: newQuiz.questions.length > 0 ? newQuiz.questions.map((q) => q.id) : null,
      numberOfQuestions: newQuiz.questions.length === 0 ? parseInt(newQuiz.numberOfQuestions, 10) : null,
      durationInMinutes: parseInt(newQuiz.durationInMinutes, 10),
      scheduledTime: newQuiz.scheduledTime,
      isActive: newQuiz.isActive
    };

    try {
      await api.post("/quizzes", payload);
      setShowAddForm(false);
      setNewQuiz({
        title: "",
        subject: null,
        topic: null,
        questions: [],
        durationInMinutes: 60,
        numberOfQuestions: 10,
        scheduledTime: "",
        isActive: true
      });
      fetchQuizzes();
    } catch (err) {
      console.error(err);
      const errorMessage = err.response?.data || "Failed to schedule quiz.";
      alert(typeof errorMessage === 'string' ? errorMessage : "Failed to schedule quiz. Check console.");
    }
  };

  const handleDeleteQuiz = async (id) => {
    if (!window.confirm("Are you sure you want to delete this scheduled quiz?")) return;
    try {
      await api.delete(`/quizzes/${id}`);
      fetchQuizzes();
    } catch (err) {
      console.error(err);
      alert("Failed to delete quiz.");
    }
  };

  const getQuizStatus = (quiz) => {
    const now = new Date();
    const startTime = new Date(quiz.scheduledTime);
    const endTime = new Date(startTime.getTime() + quiz.durationInMinutes * 60000);

    if (now < startTime) return { label: "Upcoming", color: "bg-blue-500", text: "text-blue-600" };
    if (now >= startTime && now <= endTime) return { label: "Live Now", color: "bg-emerald-500", text: "text-emerald-600" };
    return { label: "Ended", color: "bg-slate-400", text: "text-slate-500" };
  };

  return (
    <div className="space-y-8 animate-in fade-in transition-all duration-700">
      <div className="flex flex-col md:row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-6 relative group">
        <div>
           <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">Scheduled Quizzes</h2>
           <p className="text-slate-500 font-medium">Design and manage real-time evaluation sessions</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)} 
          className={`h-14 px-8 rounded-2xl flex items-center gap-3 font-black transition-all shadow-xl active:scale-95 ${
            showAddForm ? "bg-slate-800 text-white shadow-slate-800/20" : "bg-primary-600 text-white shadow-primary-600/20 hover:bg-primary-700"
          }`}
        >
          {showAddForm ? <Trash2 size={24} /> : <Plus size={24} />}
          {showAddForm ? "Cancel Scheduling" : "New Quiz Schedule"}
        </button>
      </div>

      {showAddForm && (
        <div className="card space-y-8 p-10 border-none shadow-2xl bg-white border-t-8 border-primary-600 relative overflow-hidden animate-in slide-in-from-top-10 duration-500">
           <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2"></div>
           
           <div className="flex items-center gap-4 mb-2 relative z-10">
              <div className="w-10 h-10 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center font-black">
                 <Calendar size={20} />
              </div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tighter uppercase italic">Configure New Session</h3>
           </div>

          <form onSubmit={handleAddQuiz} className="space-y-8 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                 <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Quiz Title / Header</label>
                 <input
                  type="text"
                  className="input-field h-14 bg-slate-50 font-bold"
                  placeholder="e.g. Mid-term Java Evaluation"
                  value={newQuiz.title}
                  onChange={(e) => setNewQuiz({ ...newQuiz, title: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-3">
                 <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Launch Date & Time</label>
                 <input
                  type="datetime-local"
                  className="input-field h-14 bg-slate-50 font-bold uppercase tracking-tighter"
                  value={newQuiz.scheduledTime}
                  onChange={(e) => setNewQuiz({ ...newQuiz, scheduledTime: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                 <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Subject</label>
                 <div className="relative group">
                    <ChevronDown size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-primary-600 transition-colors pointer-events-none" />
                    <select
                      className="input-field h-14 appearance-none pr-12 cursor-pointer font-bold bg-slate-50"
                      value={newQuiz.subject?.id || ""}
                      onChange={handleSubjectChange}
                      required
                    >
                      <option value="">-- Select Subject --</option>
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                 </div>
              </div>
              <div className="space-y-3">
                 <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Topic</label>
                 <div className="relative group">
                    <ChevronDown size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-primary-600 transition-colors pointer-events-none" />
                    <select
                      className="input-field h-14 appearance-none pr-12 cursor-pointer font-bold bg-slate-50"
                      disabled={!newQuiz.subject}
                      value={selectedTopicId}
                      onChange={handleTopicChange}
                      required
                    >
                      <option value="">-- Choose Topic --</option>
                      {topics.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                 </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                 <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Time Limit (Mins)</label>
                 <div className="relative group">
                    <Clock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-primary-600 transition-colors" />
                    <input
                      type="number"
                      min="1"
                      className="input-field pl-12 h-14 bg-slate-50 font-bold"
                      placeholder="Minutes"
                      value={newQuiz.durationInMinutes}
                      onChange={(e) => setNewQuiz({ ...newQuiz, durationInMinutes: e.target.value })}
                      required
                    />
                 </div>
              </div>
              <div className="space-y-3">
                 <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Questions Count (Automated)</label>
                 <div className="relative group">
                    <Hash size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-primary-600 transition-colors" />
                    <input
                      type="number"
                      min="1"
                      className="input-field pl-12 h-14 bg-slate-50 font-bold"
                      placeholder="Auto Pick Count"
                      value={newQuiz.numberOfQuestions}
                      onChange={(e) => setNewQuiz({ ...newQuiz, numberOfQuestions: e.target.value })}
                      disabled={newQuiz.questions.length > 0}
                    />
                 </div>
                 {newQuiz.questions.length > 0 && <p className="text-[10px] text-primary-600 font-bold uppercase italic">Using manual selection</p>}
              </div>
            </div>

            {/* Questions Bank Visibility */}
            {newQuiz.subject && (
              <div className="space-y-4 bg-slate-50 p-8 rounded-3xl border-2 border-slate-100 animate-in fade-in transition-all">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                   <div className="flex items-center gap-2">
                       <HelpCircle className="text-primary-600" size={18} />
                       <label className="text-[10px] font-black text-slate-800 uppercase tracking-widest italic">
                        {selectedTopicId ? "Topic Questions Visibility" : `All ${newQuiz.subject.name} Questions`}
                       </label>
                   </div>
                   <div className="flex items-center gap-4">
                      <button 
                        type="button"
                        onClick={refreshQuestions}
                        className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-sm hover:bg-slate-50 transition-colors text-slate-500 hover:text-primary-600 group"
                        title="Refresh Questions from Bank"
                      >
                         <RotateCcw size={16} className="group-active:rotate-180 transition-transform duration-500" />
                         <span className="text-[10px] font-black uppercase tracking-widest">Refresh</span>
                      </button>
                      <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
                         <input 
                            type="checkbox" 
                            id="selectAll"
                            className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                            checked={questions.length > 0 && newQuiz.questions.length === questions.length}
                            onChange={(e) => handleSelectAll(e.target.checked)}
                         />
                         <label htmlFor="selectAll" className="text-[10px] font-black text-slate-600 uppercase tracking-widest cursor-pointer select-none">Select All ({questions.length})</label>
                      </div>
                      <div className="flex items-center gap-2">
                         <span className="bg-primary-600 text-white px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary-600/20">{newQuiz.questions.length} Manual</span>
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-tight">Marks: {newQuiz.questions.reduce((acc, q) => acc + (q.mark || 0), 0)}</span>
                      </div>
                   </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto p-2 scrollable-area">
                  {Array.isArray(questions) && questions.map((q) => {
                    const isSelected = newQuiz.questions?.some(item => item.id === q.id);
                    return (
                      <div 
                        key={q.id} 
                        onClick={() => toggleQuestionSelection(q)}
                        className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-4 group relative overflow-hidden ${
                          isSelected 
                            ? "bg-primary-50 border-primary-600 shadow-md ring-2 ring-primary-600/10" 
                            : "bg-white border-slate-100 hover:border-primary-200 hover:shadow-sm"
                        }`}
                      >
                         {isSelected && <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-primary-600"></div>}
                         <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                            isSelected ? "bg-primary-600 text-white scale-110" : "bg-slate-100 text-slate-300 group-hover:bg-slate-200"
                         }`}>
                            <CheckCircle2 size={18} strokeWidth={isSelected ? 3 : 2} />
                         </div>
                         <div className="flex-1 min-w-0">
                            <p className={`font-bold text-sm leading-relaxed ${isSelected ? "text-primary-900" : "text-slate-600"}`}>
                               {q.text}
                            </p>
                            <div className="mt-2 flex items-center gap-2">
                               <span className="text-[9px] font-black uppercase text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{q.type}</span>
                               <span className="text-[9px] font-black uppercase text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{q.mark} Mark</span>
                            </div>
                         </div>
                      </div>
                    );
                  })}
                  {(questions.length === 0) && (
                    <div className="col-span-2 text-center py-10 italic text-slate-400 font-bold flex flex-col items-center gap-2">
                       <HelpCircle size={32} className="opacity-20" />
                       <p className="text-[10px] uppercase tracking-widest">No questions found in bank</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-6">
               <button 
                type="submit" 
                className="btn-primary h-14 px-12 rounded-2xl flex items-center gap-3 font-black text-lg shadow-2xl shadow-primary-600/30 active:scale-95"
               >
                 <Save size={24} /> Schedule Launch
               </button>
            </div>
          </form>
        </div>
      )}

      {/* Quizzes List */}
      <div className="grid grid-cols-1 gap-6">
        {quizzes.map((quiz) => {
          const status = getQuizStatus(quiz);
          return (
            <div key={quiz.id} className="card border-none shadow-lg hover:shadow-2xl transition-all duration-300 bg-white border-t-8 border-slate-800 p-8 group">
              <div className="flex flex-col md:row items-start md:items-center justify-between gap-6 mb-6">
                <div className="space-y-2">
                   <div className="flex items-center gap-3">
                      <span className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{quiz.subject?.name}</span>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{quiz.topic?.name}</span>
                      <span className={`${status.color} text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse`}>{status.label}</span>
                   </div>
                   <h4 className="text-2xl font-black text-slate-800 tracking-tight group-hover:text-primary-600 transition-colors uppercase">{quiz.title}</h4>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                   <div className="bg-slate-50 border border-slate-100 px-4 py-2 rounded-xl flex items-center gap-2 text-slate-500">
                      <Calendar size={16} />
                      <span className="text-xs font-black uppercase tracking-tighter">{new Date(quiz.scheduledTime).toLocaleString()}</span>
                   </div>
                   <div className="bg-slate-50 border border-slate-100 px-4 py-2 rounded-xl flex items-center gap-2 text-slate-500">
                      <Clock size={16} />
                      <span className="text-xs font-black uppercase tracking-tighter">{quiz.durationInMinutes} mins</span>
                   </div>
                   <div className="bg-slate-50 border border-slate-100 px-4 py-2 rounded-xl flex items-center gap-2 text-slate-500">
                      <LayoutGrid size={16} />
                      <span className="text-xs font-black uppercase tracking-tighter">{quiz.questions?.length} Items</span>
                   </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                 <div className="flex items-center gap-3">
                    <span className={`w-3 h-3 rounded-full ${quiz.isActive ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                    <span className="text-xs font-black uppercase tracking-widest text-slate-800">{quiz.isActive ? 'Active Schedule' : 'Expired / Locked'}</span>
                 </div>
                 <div className="flex items-center gap-3">
                    <button className="h-10 w-10 flex items-center justify-center rounded-xl text-slate-300 hover:text-primary-600 hover:bg-primary-50 transition-all border border-slate-50">
                      <Settings size={20} />
                    </button>
                    <button 
                      onClick={() => handleDeleteQuiz(quiz.id)}
                      className="h-10 w-10 flex items-center justify-center rounded-xl text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-all border border-slate-50"
                    >
                      <Trash2 size={20} />
                    </button>
                 </div>
              </div>
            </div>
          );
        })}
        {loading && <div className="text-center py-20 italic text-slate-400 font-bold animate-pulse">Syncing Scheduled Events...</div>}
        {quizzes.length === 0 && !loading && (
           <div className="flex flex-col items-center justify-center py-24 text-center border-dashed border-4 border-slate-100 rounded-3xl opacity-40">
              <Info size={64} className="mb-4 text-slate-300" />
              <p className="text-xl font-black uppercase tracking-widest text-slate-400">No quizzes are currently scheduled</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default ManageQuizzes;
