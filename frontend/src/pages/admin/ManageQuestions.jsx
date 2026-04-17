import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Plus, Trash2, HelpCircle, Code, AlignLeft, CheckCircle2, Save, Trash, AlertCircle, ChevronDown, ListPlus, Terminal } from "lucide-react";

const ManageQuestions = () => {
  const [questions, setQuestions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newQuestion, setNewQuestion] = useState({
    text: "",
    type: "MCQ",
    topicId: "",
    options: ["", "", "", ""],
    correctAnswer: "",
    codeSnippet: "",
    mark: 1
  });
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuestions();
    fetchSubjects();
    fetchTopics();
  }, []);

  const fetchQuestions = async () => {
    try {
      const res = await api.get("/questions");
      setQuestions(res.data);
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

  const fetchTopics = async () => {
    try {
      const res = await api.get("/topics");
      setTopics(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubjectChange = (e) => {
    const subId = e.target.value;
    setSelectedSubjectId(subId);
    setNewQuestion({ ...newQuestion, topicId: "" });
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!newQuestion.topicId || !newQuestion.text) return;
    try {
      await api.post(`/questions/topic/${newQuestion.topicId}`, newQuestion);
      setShowAddForm(false);
      setNewQuestion({
        text: "",
        type: "MCQ",
        topicId: "",
        options: ["", "", "", ""],
        correctAnswer: "",
        codeSnippet: "",
        mark: 1
      });
      setBulkFile(null);
      setUploadMessage("");
      setSelectedSubjectId("");
      fetchQuestions();
    } catch (err) {
      console.error(err);
    }
  };

  const handleBulkUpload = async (e) => {
    e.preventDefault();
    setUploadMessage("");

    if (!newQuestion.topicId) {
      setUploadMessage("Select a topic before bulk uploading.");
      return;
    }
    if (!bulkFile) {
      setUploadMessage("Please select a CSV file to upload.");
      return;
    }

    const formData = new FormData();
    formData.append("file", bulkFile);
    setBulkUploading(true);

    try {
      const res = await api.post(`/questions/bulk-upload/topic/${newQuestion.topicId}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
      setUploadMessage(`Imported ${res.data?.length || 0} questions successfully.`);
      setBulkFile(null);
      fetchQuestions();
    } catch (err) {
      console.error(err);
      setUploadMessage("Bulk upload failed. Check the selected file and try again.");
    } finally {
      setBulkUploading(false);
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await api.delete(`/questions/${id}`);
      fetchQuestions();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in transition-all duration-700">
      <div className="flex flex-col md:row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-6 relative group">
        <div>
           <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">Question Bank</h2>
           <p className="text-slate-500 font-medium">Manage and organize your MCQ & Descriptive questions</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)} 
          className={`h-14 px-8 rounded-2xl flex items-center gap-3 font-black transition-all shadow-xl active:scale-95 ${
            showAddForm ? "bg-slate-800 text-white shadow-slate-800/20" : "btn-primary shadow-primary-600/20"
          }`}
        >
          {showAddForm ? <Trash2 size={24} /> : <Plus size={24} />}
          {showAddForm ? "Cancel Adding" : "Add Question"}
        </button>
      </div>

      {showAddForm && (
        <div className="card space-y-8 p-10 border-none shadow-2xl bg-white border-t-8 border-primary-600 relative overflow-hidden animate-in slide-in-from-top-10 duration-500">
           <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2"></div>
           
           <div className="flex items-center gap-4 mb-2 relative z-10">
              <div className="w-10 h-10 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center font-black">
                 <ListPlus size={20} />
              </div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tighter">Compose New Entry</h3>
           </div>

          <form onSubmit={handleAddQuestion} className="space-y-8 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">1. Select Subject</label>
                <div className="relative group">
                   <ChevronDown size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-primary-600 transition-colors pointer-events-none" />
                   <select
                     className="input-field h-14 appearance-none pr-12 cursor-pointer font-bold text-slate-700 bg-slate-50"
                     value={selectedSubjectId}
                     onChange={handleSubjectChange}
                     required
                   >
                     <option value="">-- Choose Subject --</option>
                     {subjects.map((s) => (
                       <option key={s.id} value={s.id}>{s.name}</option>
                     ))}
                   </select>
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">2. Choose Topic</label>
                <div className="relative group">
                   <ChevronDown size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-primary-600 transition-colors pointer-events-none" />
                   <select
                     className="input-field h-14 appearance-none pr-12 cursor-pointer font-bold text-slate-700 bg-slate-50"
                     value={newQuestion.topicId}
                     disabled={!selectedSubjectId}
                     onChange={(e) => setNewQuestion({ ...newQuestion, topicId: e.target.value })}
                     required
                   >
                     <option value="">-- Choose a Topic --</option>
                     {topics.filter(t => t.subject?.id === parseInt(selectedSubjectId)).map((t) => (
                       <option key={t.id} value={t.id}>{t.name}</option>
                     ))}
                   </select>
                </div>
              </div>
              <div className="space-y-3">
                 <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Question Type</label>
                 <div className="grid grid-cols-2 gap-4">
                    <button 
                      type="button" 
                      onClick={() => setNewQuestion({...newQuestion, type: "MCQ"})}
                      className={`h-14 rounded-2xl border-2 flex items-center justify-center gap-2 font-black transition-all ${newQuestion.type === "MCQ" ? "bg-primary-50 border-primary-600 text-primary-700 shadow-sm" : "bg-white border-slate-100 text-slate-400 hover:border-slate-200"}`}
                    >
                       <HelpCircle size={18} /> MCQ
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setNewQuestion({...newQuestion, type: "DESCRIPTIVE"})}
                      className={`h-14 rounded-2xl border-2 flex items-center justify-center gap-2 font-black transition-all ${newQuestion.type === "DESCRIPTIVE" ? "bg-primary-50 border-primary-600 text-primary-700 shadow-sm" : "bg-white border-slate-100 text-slate-400 hover:border-slate-200"}`}
                    >
                       <AlignLeft size={18} /> TEXT
                    </button>
                 </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Question Statement</label>
              <textarea
                className="input-field min-h-[120px] p-4 text-lg font-bold rounded-2xl resize-none shadow-inner"
                placeholder="What would you like to ask?"
                value={newQuestion.text}
                onChange={(e) => setNewQuestion({ ...newQuestion, text: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Marks</label>
                <input
                  type="number"
                  min="1"
                  className="input-field h-14 bg-slate-50 font-bold"
                  value={newQuestion.mark}
                  onChange={(e) => setNewQuestion({ ...newQuestion, mark: parseInt(e.target.value || "1", 10) })}
                />
              </div>
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Correct Answer (optional)</label>
                <input
                  type="text"
                  className="input-field h-14 bg-slate-50 font-bold"
                  placeholder="Correct answer or model answer"
                  value={newQuestion.correctAnswer}
                  onChange={(e) => setNewQuestion({ ...newQuestion, correctAnswer: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
                 <Code size={14} className="text-primary-600" /> Optional Code Snippet
              </label>
              <textarea
                className="input-field min-h-[150px] font-mono p-4 text-emerald-600 bg-slate-900 border-slate-800 rounded-2xl resize-none shadow-2xl"
                placeholder="// Paste code snippet here..."
                value={newQuestion.codeSnippet}
                onChange={(e) => setNewQuestion({ ...newQuestion, codeSnippet: e.target.value })}
              />
            </div>

            {newQuestion.type === "MCQ" && (
              <div className="space-y-6 bg-slate-50 p-8 rounded-3xl border-2 border-slate-100">
                <div className="flex items-center gap-2 mb-2">
                   <HelpCircle size={18} className="text-primary-600" />
                   <label className="text-xs font-black text-slate-800 uppercase tracking-widest">MCQ Options & Correct Choice</label>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {newQuestion.options.map((opt, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex items-center gap-3 relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-200 text-slate-500 font-black text-[10px] flex items-center justify-center transition-all group-focus-within:bg-primary-600 group-focus-within:text-white">
                           {String.fromCharCode(65 + idx)}
                        </div>
                        <input
                          type="text"
                          className="input-field pl-12 h-14 bg-white font-bold"
                          placeholder={`Option ${String.fromCharCode(65 + idx)}...`}
                          value={opt}
                          onChange={(e) => {
                            const newOptions = [...newQuestion.options];
                            newOptions[idx] = e.target.value;
                            setNewQuestion({ ...newQuestion, options: newOptions });
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setNewQuestion({ ...newQuestion, correctAnswer: opt })}
                          className={`shrink-0 h-10 w-10 flex items-center justify-center rounded-xl transition-all shadow-sm ${
                            newQuestion.correctAnswer === opt && opt !== "" 
                              ? "bg-emerald-500 text-white shadow-emerald-500/20 scale-110" 
                              : "bg-white text-slate-300 hover:text-emerald-500 border border-slate-200"
                          }`}
                          title="Set as Correct Answer"
                        >
                          <CheckCircle2 size={24} strokeWidth={3} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {newQuestion.correctAnswer && (
                   <p className="text-[10px] font-black uppercase text-emerald-600 tracking-widest italic animate-in fade-in transition-all">Correct answer defined: <span className="underline decoration-emerald-200">{newQuestion.correctAnswer}</span></p>
                )}
              </div>
            )}

            {newQuestion.type === "DESCRIPTIVE" && (
                <div className="space-y-3 bg-emerald-50/50 p-6 rounded-2xl border-2 border-emerald-100/50 animate-in fade-in">
                    <label className="text-xs font-black text-emerald-800 uppercase tracking-widest px-1">Ideal Model Answer (Optional)</label>
                    <textarea
                        className="input-field min-h-[100px] p-4 text-sm font-medium rounded-xl border-emerald-100 bg-white"
                        placeholder="Key points or summary for reference..."
                        value={newQuestion.correctAnswer}
                        onChange={(e) => setNewQuestion({ ...newQuestion, correctAnswer: e.target.value })}
                    />
                </div>
            )}

            <div className="flex justify-end pt-6">
               <button type="submit" className="btn-primary h-14 px-12 rounded-2xl flex items-center gap-3 font-black text-lg shadow-2xl shadow-primary-600/30 active:scale-95">
                 <Save size={24} /> Save to Database
               </button>
            </div>
          </form>

          <div className="space-y-6 bg-slate-50 p-8 rounded-3xl border border-slate-200">
            <div className="flex flex-col md:row items-start md:items-center gap-4">
              <div>
                <h3 className="text-xl font-black text-slate-800">Bulk Upload Questions</h3>
                <p className="text-sm text-slate-500">Upload many MCQ or descriptive questions from a CSV file under the selected topic.</p>
              </div>
              <span className="px-3 py-2 rounded-full bg-primary-600 text-white text-xs font-black uppercase tracking-[0.2em]">CSV Bulk Import</span>
            </div>

            <form onSubmit={handleBulkUpload} className="grid grid-cols-1 gap-6">
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Choose CSV File</label>
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
                  className="file-input w-full"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Required Topic</p>
                  <p className="text-sm text-slate-600">Select the topic above before uploading so new rows map to the right topic.</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">CSV Template</p>
                  <pre className="bg-white p-3 rounded-2xl text-xs text-slate-600 overflow-x-auto">text,type,mark,optionA,optionB,optionC,optionD,correctAnswer,codeSnippet</pre>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  type="submit"
                  disabled={bulkUploading}
                  className="btn-primary h-14 px-8 rounded-2xl flex items-center justify-center gap-3 font-black text-lg shadow-2xl shadow-primary-600/20 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Save size={20} /> {bulkUploading ? "Uploading..." : "Upload CSV"}
                </button>
                {uploadMessage && <p className="text-sm font-medium text-slate-600">{uploadMessage}</p>}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Questions List */}
      <div className="grid grid-cols-1 gap-6">
        {questions.map((q) => (
          <div key={q.id} className="card border-none shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 bg-white border-l-8 border-primary-600 p-8 flex flex-col md:row items-start md:items-center justify-between gap-6 group">
            <div className="flex-1 space-y-3 min-w-0">
               <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-widest ${q.type === 'MCQ' ? 'bg-primary-100 text-primary-700' : 'bg-slate-100 text-slate-700'}`}>
                    {q.type}
                  </span>
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest italic">{q.topic?.name} ({q.topic?.subject?.name})</span>
               </div>
               <h4 className="text-xl font-bold text-slate-800 truncate leading-relaxed group-hover:text-primary-700 transition-colors">{q.text}</h4>
               {q.codeSnippet && <div className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase italic opacity-50"><Terminal size={12} /> Includes Code Snippet</div>}
            </div>
            
            <div className="flex items-center gap-4 shrink-0">
               <div className="text-right hidden sm:block">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Weightage</p>
                  <p className="text-lg font-black text-slate-800">{q.mark} Mark</p>
               </div>
               <button 
                onClick={() => handleDeleteQuestion(q.id)}
                className="w-12 h-12 flex items-center justify-center rounded-xl bg-rose-50 text-rose-300 hover:text-rose-600 hover:bg-rose-100 transition-all border border-rose-100/50"
               >
                 <Trash size={20} />
               </button>
            </div>
          </div>
        ))}
        {loading && <div className="text-center py-20 italic text-slate-400 font-bold animate-pulse">Scanning Question Database...</div>}
        {questions.length === 0 && !loading && (
           <div className="flex flex-col items-center justify-center py-24 text-center border-dashed border-4 border-slate-100 rounded-3xl opacity-40">
              <AlertCircle size={64} className="mb-4 text-slate-300" />
              <p className="text-xl font-black uppercase tracking-widest text-slate-400">Question bank is currently empty</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default ManageQuestions;
