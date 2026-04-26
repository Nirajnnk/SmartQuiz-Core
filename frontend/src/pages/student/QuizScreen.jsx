import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { 
  Clock, CheckCircle, ChevronLeft, ChevronRight, 
  Grid, AlertCircle, HelpCircle, Save, X, Info 
} from "lucide-react";

const QuizScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const startQuiz = async () => {
      try {
        const response = await api.post(`/student/quiz/${id}/start`);
        const attemptData = response.data;
        setAttempt(attemptData);
        setQuiz(attemptData.quiz);
        setAnswers(attemptData.answers || {});
        
        const startTime = new Date(attemptData.startTime).getTime();
        const durationMs = attemptData.quiz.durationInMinutes * 60 * 1000;
        const now = new Date().getTime();
        const remaining = Math.max(0, durationMs - (now - startTime));
        setTimeLeft(Math.floor(remaining / 1000));
      } catch (err) {
        console.error("Error starting quiz", err);
        navigate("/student");
      }
    };
    startQuiz();
  }, [id, navigate]);

  useEffect(() => {
    if (timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleSubmit(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [timeLeft]);

  const handleAnswerChange = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async (isAutoSubmitting = false) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await api.post(`/student/quiz/${id}/submit`, { answers });
      navigate("/student/results");
    } catch (err) {
      console.error("Error submitting quiz", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  if (!quiz) return (
    <div className="flex flex-col items-center justify-center py-32 gap-6">
      <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-black uppercase tracking-widest text-sm italic animate-pulse">Initializing Secure Examination Environment...</p>
    </div>
  );

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const totalQuestions = quiz.questions.length;

  const getQuestionStatus = (index) => {
    if (index === currentQuestionIndex) return "viewing";
    if (answers[quiz.questions[index].id]) return "attempted";
    return "not-attempted";
  };

  return (
    <div className="animate-fade-in fixed inset-0 z-[100] bg-slate-50 flex flex-col pt-0">
      {/* Top Bar - Immersive and Clean */}
      <header className="glass h-24 flex items-center justify-between px-8 lg:px-12 z-10">
        <div className="flex items-center gap-6">
           <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl">
             <HelpCircle size={28} />
           </div>
           <div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tighter uppercase italic">{quiz.title}</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Candidate: Verified Session</p>
           </div>
        </div>

        <div className="flex items-center gap-8">
            <div className="hidden md:flex flex-col items-end">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Time Remaining</p>
               <div className={`flex items-center gap-3 px-6 py-2.5 rounded-2xl font-black text-2xl shadow-sm border-2 ${timeLeft < 300 ? "bg-rose-50 border-rose-600 text-rose-600 animate-pulse shadow-rose-600/10" : "bg-white border-slate-100 text-slate-800"}`}>
                  <Clock size={24} className={timeLeft < 300 ? "animate-bounce" : "text-indigo-600"} /> {formatTime(timeLeft)}
               </div>
            </div>
            <button 
              onClick={() => setShowConfirmSubmit(true)}
              className="btn-primary py-4 px-8 rounded-2xl shadow-indigo-600/20"
            >
              Submit Quiz <Save size={20} />
            </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left: Interactive Navigation Sidebar */}
        <aside className="w-full lg:w-96 bg-white border-r border-slate-200 overflow-y-auto hidden lg:flex flex-col p-8 space-y-8">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Grid className="text-indigo-600" size={24} />
                  <h4 className="text-xl font-black text-slate-800 tracking-tight uppercase italic">Navigator</h4>
                </div>
                <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-3 py-1 rounded-full uppercase tracking-widest">{currentQuestionIndex + 1}/{totalQuestions}</span>
            </div>
            
            <div className="grid grid-cols-4 gap-4">
                {quiz.questions.map((_, idx) => {
                    const status = getQuestionStatus(idx);
                    return (
                        <button
                            key={idx}
                            onClick={() => setCurrentQuestionIndex(idx)}
                            className={`w-full h-14 rounded-2xl flex items-center justify-center font-black text-xl transition-all ${
                                status === "viewing" 
                                    ? "bg-indigo-600 text-white shadow-2xl shadow-indigo-600/30 ring-4 ring-indigo-100 scale-110 z-10" 
                                    : status === "attempted" 
                                    ? "bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-500/10" 
                                    : "bg-slate-50 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-100"
                            }`}
                        >
                            {idx + 1}
                        </button>
                    );
                })}
            </div>

            <div className="space-y-4 pt-10 border-t border-slate-100">
                <div className="flex items-center gap-3 text-xs font-black uppercase text-slate-400 tracking-widest">
                    <Info size={16} className="text-indigo-400" />
                    <span>Legend</span>
                </div>
                <LegendItem color="bg-emerald-500" label="Attempted" />
                <LegendItem color="bg-indigo-600 shadow-indigo-600/20" label="Current View" />
                <LegendItem color="bg-slate-100 border border-slate-200" label="Not Seen" />
            </div>

            <div className="mt-auto bg-slate-900 rounded-3xl p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-600 rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
                <h5 className="text-white text-sm font-black uppercase tracking-widest mb-4">Exam Guidelines</h5>
                <ul className="space-y-3 text-[11px] font-bold text-slate-400">
                    <li className="flex gap-2"><span>—</span> Do not refresh the page during the session.</li>
                    <li className="flex gap-2"><span>—</span> System monitors active windows.</li>
                    <li className="flex gap-2"><span>—</span> Auto-submit is enabled globally.</li>
                </ul>
            </div>
        </aside>

        {/* Center: Immersive Question Area */}
        <main className="flex-1 bg-slate-50 overflow-y-auto p-4 md:p-12 lg:p-20 relative">
            <div className="max-w-4xl mx-auto space-y-12 animate-fade-in">
                {/* Question Info Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="bg-indigo-50 text-indigo-600 px-6 py-2 rounded-2xl text-xs font-black uppercase tracking-[0.2em] w-fit shadow-sm border border-indigo-100">
                        {quiz.topic?.name}
                    </div>
                    <div className="flex items-center gap-4 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                        <span>Difficulty: Medium</span>
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                        <span>Type: {currentQuestion.type}</span>
                    </div>
                </div>

                {/* The Content */}
                <div className="card border-none shadow-2xl p-8 md:p-16 min-h-[500px] flex flex-col justify-between group">
                    <div className="space-y-12">
                        <h3 className="text-3xl md:text-4xl font-black text-slate-800 leading-[1.2] tracking-tighter uppercase">
                            <span className="text-indigo-600 mr-4 opacity-30 italic">Q{currentQuestionIndex + 1}</span> 
                            {currentQuestion.text}
                        </h3>
                        
                        {currentQuestion.codeSnippet && (
                          <pre className="bg-slate-900 text-indigo-300 p-8 rounded-3xl overflow-x-auto border-2 border-indigo-500/10 shadow-2xl font-mono text-sm leading-relaxed relative group/code">
                            <div className="absolute top-4 right-6 text-[10px] uppercase font-black text-white/20 tracking-widest">Code Sample</div>
                            <code>{currentQuestion.codeSnippet}</code>
                          </pre>
                        )}

                        {currentQuestion.type === "MCQ" ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {currentQuestion.options.map((option, idx) => (
                              <label 
                                key={idx} 
                                className={`group/option flex items-center gap-6 p-6 rounded-3xl border-3 cursor-pointer transition-all duration-300 relative ${
                                  answers[currentQuestion.id] === option 
                                    ? "bg-indigo-50 border-indigo-600 text-indigo-800 shadow-xl shadow-indigo-600/5 scale-[1.03]" 
                                    : "bg-white border-slate-100 hover:border-indigo-100 hover:bg-slate-50 text-slate-600"
                                }`}
                              >
                                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm border-2 transition-all ${
                                    answers[currentQuestion.id] === option 
                                    ? "bg-indigo-600 border-indigo-600 text-white" 
                                    : "bg-slate-50 border-slate-100 text-slate-400 group-hover/option:bg-white group-hover/option:border-indigo-200 group-hover/option:text-indigo-600"
                                }`}>
                                    {String.fromCharCode(65 + idx)}
                                </div>
                                <input
                                  type="radio"
                                  name={`question-${currentQuestion.id}`}
                                  className="hidden"
                                  checked={answers[currentQuestion.id] === option}
                                  onChange={() => handleAnswerChange(currentQuestion.id, option)}
                                />
                                <span className="text-lg font-black tracking-tight uppercase">{option}</span>
                                {answers[currentQuestion.id] === option && (
                                    <div className="absolute top-1/2 -right-4 -translate-y-1/2 w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-xl shadow-indigo-600/30 animate-fade-in">
                                        <CheckCircle size={18} />
                                    </div>
                                )}
                              </label>
                            ))}
                          </div>
                        ) : (
                          <textarea
                            className="w-full bg-slate-50 p-8 text-xl font-medium rounded-3xl border-2 border-slate-100 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all min-h-[300px] shadow-inner"
                            placeholder="Type your comprehensive response here..."
                            value={answers[currentQuestion.id] || ""}
                            onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                          />
                        )}
                    </div>

                    {/* Controls */}
                    <div className="flex items-center justify-between mt-16 pt-10 border-t border-slate-100">
                        <button
                          onClick={() => setCurrentQuestionIndex((p) => Math.max(0, p - 1))}
                          disabled={currentQuestionIndex === 0}
                          className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-white border-2 border-slate-100 text-slate-500 font-black hover:bg-slate-50 disabled:opacity-20 disabled:cursor-not-allowed transition-all uppercase tracking-widest text-xs"
                        >
                          <ChevronLeft size={20} /> Prev Question
                        </button>
                        
                        <div className="flex items-center gap-3">
                            {currentQuestionIndex === totalQuestions - 1 ? (
                                <button
                                onClick={() => setShowConfirmSubmit(true)}
                                className="flex items-center gap-4 px-12 py-5 rounded-2xl bg-indigo-600 text-white font-black hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-600/40 active:scale-95 uppercase tracking-widest text-sm"
                                >
                                Complete Exam <Save size={20} />
                                </button>
                            ) : (
                                <button
                                onClick={() => setCurrentQuestionIndex((p) => Math.min(totalQuestions - 1, p + 1))}
                                className="flex items-center gap-4 px-12 py-5 rounded-2xl bg-slate-900 text-white font-black hover:bg-black transition-all shadow-2xl active:scale-95 uppercase tracking-widest text-sm"
                                >
                                Next Question <ChevronRight size={20} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </main>
      </div>

      {showConfirmSubmit && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[200] p-4 animate-fade-in">
          <div className="bg-white rounded-[3rem] w-full max-w-xl p-12 lg:p-16 relative overflow-hidden shadow-2xl border-none text-center">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Save size={200} />
            </div>
            <div className="w-24 h-24 bg-indigo-50 text-indigo-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-indigo-600/10">
              <AlertCircle size={48} />
            </div>
            <h3 className="text-4xl font-black text-slate-800 mb-4 tracking-tighter uppercase italic">Submit Results?</h3>
            <p className="text-slate-500 mb-10 font-medium text-lg leading-relaxed">
              Verify your responses carefully. Once you commit, your academic entry will be finalized and sent for analysis.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => setShowConfirmSubmit(false)}
                className="flex-1 py-5 px-8 rounded-2xl bg-slate-100 text-slate-500 font-black hover:bg-slate-200 transition-all uppercase tracking-widest text-xs"
              >
                Back to Exam
              </button>
              <button 
                onClick={() => handleSubmit()}
                className="flex-1 py-5 px-8 rounded-2xl bg-indigo-600 text-white font-black hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-600/30 uppercase tracking-widest text-xs"
              >
                Finalize & Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const LegendItem = ({ color, label }) => (
  <div className="flex items-center gap-4 text-xs font-black text-slate-600 uppercase tracking-widest">
    <div className={`w-6 h-6 rounded-xl ${color} shadow-sm shrink-0`}></div>
    <span>{label}</span>
  </div>
);

export default QuizScreen;
