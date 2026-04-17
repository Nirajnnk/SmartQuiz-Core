import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { Clock, CheckCircle, ChevronLeft, ChevronRight, Grid, AlertCircle, HelpCircle, Save } from "lucide-react";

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
        
        // Calculate remaining time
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
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium tracking-wide animate-pulse">Initializing Secure Quiz Environment...</p>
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
    <div className="flex flex-col lg:flex-row gap-8 animate-in fade-in transition-all duration-700">
      {/* Left: Question Area */}
      <div className="flex-1 space-y-6">
        <div className="card flex items-center justify-between border-none shadow-lg py-4 px-6 bg-white sticky top-4 z-10 scale-[1.01]">
          <div className="flex items-center gap-3">
            <HelpCircle className="text-primary-600" size={24} />
            <h2 className="text-xl font-black text-slate-800 tracking-tight">Question {currentQuestionIndex + 1} of {totalQuestions}</h2>
          </div>
          <div className={`flex items-center gap-3 px-6 py-2.5 rounded-2xl font-black text-lg shadow-sm border ${timeLeft < 300 ? "bg-rose-50 border-rose-100 text-rose-600 animate-pulse" : "bg-primary-50 border-primary-100 text-primary-700"}`}>
            <Clock size={22} className={timeLeft < 300 ? "animate-bounce" : ""} /> {formatTime(timeLeft)}
          </div>
        </div>

        <div className="card min-h-[450px] flex flex-col border-none shadow-xl border-t-8 border-primary-600">
          <div className="flex-1 p-4">
            <h3 className="text-2xl font-bold text-slate-800 leading-relaxed mb-8">{currentQuestion.text}</h3>
            
            {currentQuestion.codeSnippet && (
              <pre className="bg-slate-900 text-emerald-400 p-6 rounded-2xl mb-8 overflow-x-auto border-2 border-slate-800 shadow-inner font-mono text-sm leading-relaxed">
                <code>{currentQuestion.codeSnippet}</code>
              </pre>
            )}

            {currentQuestion.type === "MCQ" ? (
              <div className="space-y-4">
                {currentQuestion.options.map((option, idx) => (
                  <label 
                    key={idx} 
                    className={`flex items-center gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                      answers[currentQuestion.id] === option 
                        ? "bg-primary-50 border-primary-600 text-primary-700 shadow-md scale-[1.02]" 
                        : "bg-white border-slate-100 hover:border-primary-100 hover:bg-slate-50 text-slate-600"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${currentQuestion.id}`}
                      className="w-5 h-5 accent-primary-600"
                      checked={answers[currentQuestion.id] === option}
                      onChange={() => handleAnswerChange(currentQuestion.id, option)}
                    />
                    <span className="text-lg font-semibold">{option}</span>
                  </label>
                ))}
              </div>
            ) : (
              <textarea
                className="input-field min-h-[250px] p-6 text-lg rounded-2xl resize-none shadow-inner"
                placeholder="Type your detailed answer here..."
                value={answers[currentQuestion.id] || ""}
                onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
              />
            )}
          </div>

          <div className="flex items-center justify-between pt-10 mt-8 border-t border-slate-100">
            <button
              onClick={() => setCurrentQuestionIndex((p) => Math.max(0, p - 1))}
              disabled={currentQuestionIndex === 0}
              className="flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft size={20} /> Previous
            </button>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setCurrentQuestionIndex((p) => Math.min(totalQuestions - 1, p + 1))}
                disabled={currentQuestionIndex === totalQuestions - 1}
                className="flex items-center gap-2 px-8 py-3 rounded-xl bg-slate-800 text-white font-bold hover:bg-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg"
              >
                Next <ChevronRight size={20} />
              </button>
              {currentQuestionIndex === totalQuestions - 1 && (
                <button
                  onClick={() => setShowConfirmSubmit(true)}
                  className="flex items-center gap-3 px-8 py-3 rounded-xl bg-emerald-600 text-white font-black hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/20 active:scale-95"
                >
                  <Save size={20} /> Final Submit
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Question Navigation Panel */}
      <div className="w-full lg:w-96 space-y-6">
        <div className="card border-none shadow-xl p-8 bg-white border-t-8 border-slate-800">
          <div className="flex items-center gap-3 mb-8">
            <Grid className="text-slate-800" size={24} />
            <h4 className="text-xl font-black text-slate-800 tracking-tight">Question Navigation</h4>
          </div>
          
          <div className="space-y-8">
            {Array.from({ length: Math.ceil(quiz.questions.length / 4) }).map((_, groupIdx) => (
              <div key={groupIdx} className="space-y-4">
                <div className="flex items-center gap-2">
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Set {groupIdx * 4 + 1}—{Math.min((groupIdx + 1) * 4, quiz.questions.length)}</span>
                   <div className="flex-1 h-px bg-slate-100"></div>
                </div>
                <div className="grid grid-cols-4 gap-4">
                  {quiz.questions.slice(groupIdx * 4, (groupIdx + 1) * 4).map((_, idx) => {
                    const actualIdx = groupIdx * 4 + idx;
                    const status = getQuestionStatus(actualIdx);
                    return (
                      <button
                        key={actualIdx}
                        onClick={() => setCurrentQuestionIndex(actualIdx)}
                        className={`w-full h-14 rounded-2xl flex items-center justify-center font-black text-xl transition-all shadow-sm ${
                          status === "viewing" 
                            ? "bg-amber-500 text-white ring-4 ring-amber-500/20 shadow-lg scale-110" 
                            : status === "attempted" 
                            ? "bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-500/10" 
                            : "bg-rose-500 text-white hover:bg-rose-600 shadow-rose-500/10"
                        }`}
                      >
                        {actualIdx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-6 border-t border-slate-100">
            <LegendItem color="bg-emerald-500" label="Attempted" />
            <LegendItem color="bg-amber-500" label="Currently Viewing" />
            <LegendItem color="bg-rose-500" label="Not Attempted" />
          </div>
        </div>

        <div className="card bg-primary-900 text-white border-none shadow-xl p-8 overflow-hidden relative group">
           <div className="absolute top-0 right-0 w-32 h-32 bg-primary-600 rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
           <div className="relative z-10">
              <h5 className="text-xl font-black mb-2">Instructions</h5>
              <ul className="space-y-4 text-primary-100 text-sm font-medium">
                <li className="flex gap-3"><span className="w-2 h-2 bg-primary-400 rounded-full mt-1.5 shrink-0"></span> Each question carries 1 mark.</li>
                <li className="flex gap-3"><span className="w-2 h-2 bg-primary-400 rounded-full mt-1.5 shrink-0"></span> Use navigation to skip questions.</li>
                <li className="flex gap-3"><span className="w-2 h-2 bg-primary-400 rounded-full mt-1.5 shrink-0"></span> Timer auto-submits.</li>
              </ul>
           </div>
        </div>
      </div>

      {showConfirmSubmit && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="card w-full max-w-md p-10 text-center shadow-2xl border-none animate-in zoom-in-95 duration-500">
            <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <AlertCircle size={44} />
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-3">Submit your quiz?</h3>
            <p className="text-slate-500 mb-8 font-medium leading-relaxed">Please ensure you have reviewed all your answers. Once submitted, actions cannot be reversed.</p>
            <div className="flex gap-4">
              <button 
                onClick={() => setShowConfirmSubmit(false)}
                className="flex-1 py-4 px-6 rounded-2xl bg-slate-100 text-slate-600 font-bold hover:bg-slate-200 transition-all font-bold"
              >
                No, Review
              </button>
              <button 
                onClick={() => handleSubmit()}
                className="flex-1 py-4 px-6 rounded-2xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-all font-black shadow-lg shadow-emerald-600/20"
              >
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const LegendItem = ({ color, label }) => (
  <div className="flex items-center gap-3 text-sm font-bold text-slate-600">
    <div className={`w-5 h-5 rounded-lg ${color} shadow-sm shrink-0`}></div>
    <span>{label}</span>
  </div>
);

export default QuizScreen;
