/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { QuizCategory, Question, TestResult, UserProfile } from '../types';
import { 
  ArrowLeft, ArrowRight, Clock, Award, CheckCircle2, 
  XCircle, AlertCircle, Zap, Sparkles, TrendingUp, RotateCcw, Download 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ActiveTestProps {
  category: QuizCategory;
  userProfile: UserProfile;
  onBack: () => void;
  onSaveResult: (result: TestResult) => void;
}

export default function ActiveTest({ category, userProfile, onBack, onSaveResult }: ActiveTestProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
  const [questionTimings, setQuestionTimings] = useState<{ [key: number]: number }>({});
  const [showExplanation, setShowExplanation] = useState(false);
  
  // Real-time tracking per question timer
  const [questionTimeLeft, setQuestionTimeLeft] = useState(category.questions[currentIdx]?.recommendedTimeSeconds || 30);
  const [totalElapsedTime, setTotalElapsedTime] = useState(0);
  const [testCompleted, setTestCompleted] = useState(false);

  // Proctoring warning states
  const [warnings, setWarnings] = useState<number>(0);
  const [showWarningModal, setShowWarningModal] = useState<boolean>(false);
  const [isExcluded, setIsExcluded] = useState<boolean>(false);
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);
  const lastFocusLossRef = useRef<number>(0);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const questionStartTimeRef = useRef<number>(Date.now());
  const autoAdvanceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const currentQuestion: Question = category.questions[currentIdx];

  const handleCurrentResultFileDownload = () => {
    try {
      const livePointsGained = category.questions.reduce((score, q) => {
        const ans = selectedAnswers[q.id];
        if (ans !== undefined && ans === q.correctAnswerIndex) {
          const timeSpent = questionTimings[q.id] || q.recommendedTimeSeconds;
          const isSpeedy = timeSpent < (q.recommendedTimeSeconds / 2);
          return score + (isSpeedy ? Math.round(q.points * 1.2) : q.points);
        }
        return score;
      }, 0);

      const correctCount = category.questions.filter(q => selectedAnswers[q.id] === q.correctAnswerIndex).length;
      const incorrectCount = category.questions.length - correctCount;
      const accuracyValue = Math.round((correctCount / category.questions.length) * 100);

      const dateObj = new Date();
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');
      const hours = String(dateObj.getHours()).padStart(2, '0');
      const minutes = String(dateObj.getMinutes()).padStart(2, '0');
      
      const dateStr = `${year}-${month}-${day}`;
      const timeStr = `${hours}-${minutes}`;
      const rawSubject = category.name.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_а-яА-ЯёЁ]/g, '');
      const filename = `${dateStr}_${rawSubject}_${timeStr}.txt`;

      const reportText = `========================================================
📚 SMART TEST - KUNLIK MASHG'ULOT IMTIHON HISOBOTI 📚
========================================================

📅 SANASI        : ${dateStr}
⏰ TOPSHIRILGAN VAQT : ${hours}:${minutes}:${String(dateObj.getSeconds()).padStart(2, '0')}
📚 FAN / MAVZU     : ${category.name}
👤 TALABA ID (KOD) : ${userProfile.name || 'SINOV-TALABA'}
🔑 PROTOKOL SEANS : ACTIVE_${Math.random().toString(36).substring(2, 6).toUpperCase()}

📊 BILIM DARAJASI & TAHLIL KO'RSATKICHLARI:
--------------------------------------------------------
✅ To'g'ri javoblar     : ${correctCount} ta / ${category.questions.length} tadan
❌ Noto'g'ri javoblar    : ${incorrectCount} ta
📈 Umumiy aniqlik foni  : ${accuracyValue}%
⏱️ O'rtacha sarflangan vaqt : ${category.questions.length > 0 ? Math.round(totalElapsedTime / category.questions.length) : 0} soniya
🏆 To'plangan tajriba ball : +${livePointsGained} XP
⚡ Imtihon yakuni holati  : ${isExcluded ? '⚠️ CHETLATILGAN (Chalg\'ish tufayli)' : '✅ BITIRILGAN MO\'TADIL'}

========================================================
Tashxis: ${accuracyValue >= 80 ? "ALO! Fan bo'yicha mustahkam yuqori bilim" : accuracyValue >= 50 ? "YAXSHI. Ma'lum takrorlashlar zarur" : "QONIQARSIZ. Nazariyani chuqur o'rganish lozim"}

Smart Test tizimi v2.5. Barcha huquqlar himoyalangan. © 2026.
========================================================`;

      const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Xatolik yuklashda:", err);
    }
  };

  const handleExclusionFinish = (currentAnswersSoFar: { [key: number]: number }, timingsSoFar: { [key: number]: number }) => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (autoAdvanceTimeoutRef.current) clearTimeout(autoAdvanceTimeoutRef.current);

    let correctCount = 0;
    let gainedPoints = 0;
    let totalTimeTaken = 0;

    category.questions.forEach(q => {
      const userAns = currentAnswersSoFar[q.id];
      const timeForQ = timingsSoFar[q.id] || q.recommendedTimeSeconds;
      totalTimeTaken += timeForQ;

      if (userAns !== undefined && userAns === q.correctAnswerIndex) {
        correctCount++;
        const isSpeedy = timeForQ < (q.recommendedTimeSeconds / 2);
        gainedPoints += isSpeedy ? Math.round(q.points * 1.2) : q.points;
      }
    });

    const incorrectCount = category.questions.length - correctCount;
    const accuracyValue = Math.round((correctCount / category.questions.length) * 100);
    const avgTimeVal = Math.round(totalTimeTaken / category.questions.length);

    const result: TestResult = {
      id: Math.random().toString(36).substring(2, 9),
      date: new Date().toISOString(),
      categoryName: category.name,
      categoryId: category.id,
      totalQuestions: category.questions.length,
      correctAnswers: correctCount,
      incorrectAnswers: incorrectCount,
      accuracy: accuracyValue,
      avgTimePerQuestion: avgTimeVal,
      pointsGained: gainedPoints,
      isExcluded: true
    };

    onSaveResult(result);
    setTestCompleted(true);
    setIsExcluded(true);
  };

  // Focus loss & tab-switching tracking
  useEffect(() => {
    if (testCompleted || isExcluded) return;

    const handleFocusLoss = () => {
      const now = Date.now();
      if (now - lastFocusLossRef.current < 1500) return;
      lastFocusLossRef.current = now;

      if (testCompleted || isExcluded) return;

      setWarnings(prev => {
        const nextWarnings = prev + 1;
        if (nextWarnings >= 3) {
          setIsExcluded(true);
          setShowWarningModal(true);
          handleExclusionFinish(selectedAnswers, questionTimings);
        } else {
          setShowWarningModal(true);
        }
        return nextWarnings;
      });
    };

    window.addEventListener('blur', handleFocusLoss);
    
    const handleVisChange = () => {
      if (document.visibilityState === 'hidden') {
        handleFocusLoss();
      }
    };
    document.addEventListener('visibilitychange', handleVisChange);

    return () => {
      window.removeEventListener('blur', handleFocusLoss);
      document.removeEventListener('visibilitychange', handleVisChange);
    };
  }, [testCompleted, isExcluded, selectedAnswers, questionTimings]);

  // Start timers
  useEffect(() => {
    // Reset question timer when index changes
    const reqTime = category.questions[currentIdx]?.recommendedTimeSeconds || 30;
    setQuestionTimeLeft(reqTime);
    questionStartTimeRef.current = Date.now();
    setShowExplanation(selectedAnswers[currentQuestion.id] !== undefined);

    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      if (showWarningModal) return; // Freeze timers while warning modal is open
      
      setTotalElapsedTime(prev => prev + 1);
      
      setQuestionTimeLeft(prev => {
        if (prev <= 1) {
          // Time is up for current question if not yet answered
          if (selectedAnswers[currentQuestion.id] === undefined) {
            // Auto select nothing or handle timeout
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (autoAdvanceTimeoutRef.current) clearTimeout(autoAdvanceTimeoutRef.current);
    };
  }, [currentIdx, category, showWarningModal]);

  // Keep track of time spent on the current question when an answer is selected
  const handleSelectOption = (optionIdx: number) => {
    if (selectedAnswers[currentQuestion.id] !== undefined) return; // already answered

    const timeSpent = Math.max(1, Math.round((Date.now() - questionStartTimeRef.current) / 1000));
    
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionIdx
    }));

    setQuestionTimings(prev => ({
      ...prev,
      [currentQuestion.id]: timeSpent
    }));

    setShowExplanation(true);

    // Auto advance to the next question automatically after 1200ms
    if (autoAdvanceTimeoutRef.current) clearTimeout(autoAdvanceTimeoutRef.current);
    autoAdvanceTimeoutRef.current = setTimeout(() => {
      if (currentIdx < category.questions.length - 1) {
        setCurrentIdx(prev => prev + 1);
      } else {
        finishQuiz();
      }
    }, 1200);
  };

  const handleNext = () => {
    if (autoAdvanceTimeoutRef.current) clearTimeout(autoAdvanceTimeoutRef.current);
    
    if (currentIdx < category.questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      // Calculate final analytics
      finishQuiz();
    }
  };

  const handlePrev = () => {
    if (autoAdvanceTimeoutRef.current) clearTimeout(autoAdvanceTimeoutRef.current);
    
    if (currentIdx > 0) {
      setCurrentIdx(prev => prev - 1);
    }
  };

  const finishQuiz = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    let correctCount = 0;
    let gainedPoints = 0;
    let totalTimeTaken = 0;

    category.questions.forEach(q => {
      const userAns = selectedAnswers[q.id];
      const timeForQ = questionTimings[q.id] || q.recommendedTimeSeconds;
      totalTimeTaken += timeForQ;

      if (userAns === q.correctAnswerIndex) {
        correctCount++;
        // Speed bonus: if answered in less than 50% of recommended time, give extra 20% points!
        const isSpeedy = timeForQ < (q.recommendedTimeSeconds / 2);
        gainedPoints += isSpeedy ? Math.round(q.points * 1.2) : q.points;
      }
    });

    const incorrectCount = category.questions.length - correctCount;
    const accuracyValue = Math.round((correctCount / category.questions.length) * 100);
    const avgTimeVal = Math.round(totalTimeTaken / category.questions.length);

    const result: TestResult = {
      id: Math.random().toString(36).substring(2, 9),
      date: new Date().toISOString(),
      categoryName: category.name,
      categoryId: category.id,
      totalQuestions: category.questions.length,
      correctAnswers: correctCount,
      incorrectAnswers: incorrectCount,
      accuracy: accuracyValue,
      avgTimePerQuestion: avgTimeVal,
      pointsGained: gainedPoints
    };

    onSaveResult(result);
    setTestCompleted(true);
  };

  // Real-time analysis metrics calculated during test solving
  const totalQuestions = category.questions.length;
  const answeredQuestionsCount = Object.keys(selectedAnswers).length;
  
  let currentCorrectCount = 0;
  Object.keys(selectedAnswers).forEach(qIdStr => {
    const qId = parseInt(qIdStr);
    const qObj = category.questions.find(q => q.id === qId);
    if (qObj && selectedAnswers[qId] === qObj.correctAnswerIndex) {
      currentCorrectCount++;
    }
  });

  const liveAccuracy = answeredQuestionsCount > 0 
    ? Math.round((currentCorrectCount / answeredQuestionsCount) * 100) 
    : 100;

  // Expected point yield
  let projectPoints = 0;
  category.questions.forEach(q => {
    const ans = selectedAnswers[q.id];
    if (ans !== undefined && ans === q.correctAnswerIndex) {
      projectPoints += q.points;
    }
  });

  // Color logic for recommended timing
  const isOverRecommendedTime = (currentQuestion.recommendedTimeSeconds - questionTimeLeft) > currentQuestion.recommendedTimeSeconds;
  const timeProgressPercent = Math.min(100, Math.round((questionTimeLeft / currentQuestion.recommendedTimeSeconds) * 100));
  
  let timerBarColor = 'bg-emerald-500';
  if (timeProgressPercent < 25) {
    timerBarColor = 'bg-rose-500 animate-pulse';
  } else if (timeProgressPercent < 60) {
    timerBarColor = 'bg-amber-500';
  }

  // Get diagnostic insight
  const getDiagnosticMessage = (accuracy: number, speed: number) => {
    if (accuracy >= 85) {
      if (speed < 15) return {
        title: "Chaqmoq tezlik va Yuqori aniqlik",
        desc: "Siz mavzuni mukammal o'zlashtiribsiz! Ham yuqori aniqlik, ham favqulodda tezkor fikrlash qobiliyatini namoyish etdingiz.",
        color: "text-emerald-400 bg-emerald-950/40 border-emerald-800/50"
      };
      return {
        title: "Mukammal Natija",
        desc: "Juda ajoyib ko'rsatkich. Mavzudagi barcha murakkab jihatlarni tahlil qila olgansiz.",
        color: "text-cyan-400 bg-cyan-950/40 border-cyan-800/50"
      };
    } else if (accuracy >= 60) {
      return {
        title: "Yaxshi O'zlashtirish",
        desc: "Asosiy tushunchalarni bilasiz, ammo ba'zi qoidalarni qayta ko'rib chiqish va tezlik ustida ishlash tavsiya etiladi.",
        color: "text-amber-400 bg-amber-950/40 border-amber-800/50"
      };
    } else {
      return {
        title: "Qo'shimcha Tayyorgarlik Zarur",
        desc: "Mavzu bo'yicha nazariy manbalarni qaytadan o'qib chiqing. Har bir noto'g'ri javob uchun berilgan izohlarni puxta o'rganing.",
        color: "text-rose-400 bg-rose-950/40 border-rose-800/50"
      };
    }
  };

  return (
    <div className="min-full flex flex-col justify-between py-2 text-slate-100" id="active-test-view">
      
      {/* Header Panel */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4" id="test-header">
        <button 
          onClick={() => {
            if (!testCompleted) {
              setShowExitConfirm(true);
            } else {
              onBack();
            }
          }} 
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition"
          id="btn-back-to-home"
        >
          <ArrowLeft size={16} />
          <span>Chiqish</span>
        </button>

        <div className="text-center" id="test-title-cat">
          <span className="text-xs font-mono uppercase tracking-widest text-[#D4AF37]">
            {category.difficulty} • {category.questions.length} Savollar
          </span>
          <h2 className="text-lg font-bold text-slate-100">{category.name}</h2>
        </div>

        {/* Real-time small live indicator */}
        <div className="flex items-center gap-3 bg-slate-900/80 border border-slate-800 px-3 py-1.5 rounded-full text-xs font-mono" id="realtime-header-pill">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>LIVE TAHLIL</span>
          </div>
        </div>
      </div>

      {!testCompleted ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="test-active-arena">
          
          {/* LEFT/CENTER: Quiz question card */}
          <div className="lg:col-span-2 flex flex-col gap-4" id="quiz-question-column">
            
            {/* Question Progress and Live Stats Bar */}
            <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80" id="question-progress-wrap">
              <div className="flex justify-between items-center text-sm mb-2">
                <span className="text-slate-400">Savol: <strong className="text-white font-mono">{currentIdx + 1}/{totalQuestions}</strong></span>
                <span className="flex items-center gap-1 text-slate-300 font-mono">
                  <Clock size={14} className="text-cyan-400" />
                  Tavsiya etilgan vaqt: {currentQuestion.recommendedTimeSeconds}s / qolgan: 
                  <strong className={`ml-1 ${timeProgressPercent < 30 ? 'text-rose-400 animate-pulse' : 'text-slate-100'}`}>
                    {questionTimeLeft}s
                  </strong>
                </span>
              </div>
              
              {/* Timing progress bar */}
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden" id="timing-progress-bg">
                <motion.div 
                  className={`h-full ${timerBarColor} transition-all duration-1000`}
                  style={{ width: `${timeProgressPercent}%` }}
                  layoutId="timing-bar"
                />
              </div>
            </div>

            {/* Core Question Card */}
            <div className="bg-gradient-to-br from-slate-900 to-[#111C35] border border-slate-800/90 rounded-3xl p-6 shadow-2xl relative overflow-hidden" id="core-question-card">
              {/* Subtle background glow */}
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl"></div>
              
              <div className="relative z-10">
                {/* Question Info */}
                <div className="flex items-center justify-between mb-4">
                  <span className="px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg text-xs font-mono font-medium">
                    +{currentQuestion.points} XP Ball
                  </span>
                  {selectedAnswers[currentQuestion.id] !== undefined && (
                    <span className="flex items-center gap-1.5 text-xs text-slate-400">
                      Muddati: {questionTimings[currentQuestion.id] || 0} soniya sarflandi
                    </span>
                  )}
                </div>

                <h3 className="text-lg md:text-xl font-medium leading-relaxed mb-6 text-slate-100" id="question-text-content">
                  {currentQuestion.text}
                </h3>

                {/* Options List */}
                <div className="flex flex-col gap-3" id="options-container">
                  {currentQuestion.options.map((option, index) => {
                    const isSelected = selectedAnswers[currentQuestion.id] === index;
                    const isCorrect = currentQuestion.correctAnswerIndex === index;
                    const hasBeenAnswered = selectedAnswers[currentQuestion.id] !== undefined;
                    
                    let optionStyle = "border-slate-800 bg-slate-950/40 hover:bg-slate-900 hover:border-slate-700";
                    let iconNode = null;

                    if (hasBeenAnswered) {
                      if (isSelected) {
                        if (isCorrect) {
                          optionStyle = "border-emerald-500/50 bg-emerald-500/10 text-emerald-300";
                          iconNode = <CheckCircle2 className="text-emerald-400 shrink-0" size={18} />;
                        } else {
                          optionStyle = "border-rose-500/50 bg-rose-500/10 text-rose-300";
                          iconNode = <XCircle className="text-rose-400 shrink-0" size={18} />;
                        }
                      } else if (isCorrect) {
                        optionStyle = "border-emerald-500/30 bg-emerald-500/5 text-emerald-200/80";
                        iconNode = <CheckCircle2 className="text-emerald-500/60 shrink-0" size={18} />;
                      } else {
                        optionStyle = "border-slate-800 opacity-60 bg-slate-950/20";
                      }
                    }

                    return (
                      <button
                        key={index}
                        disabled={hasBeenAnswered}
                        onClick={() => handleSelectOption(index)}
                        className={`w-full text-left p-4 rounded-2xl border text-sm md:text-base font-normal flex items-start justify-between gap-4 transition duration-200 cursor-pointer ${optionStyle}`}
                        id={`option-btn-${index}`}
                      >
                        <div className="flex gap-3">
                          <span className="w-6 h-6 rounded-full bg-slate-800 text-xs text-slate-400 flex items-center justify-center shrink-0 font-bold border border-slate-700 font-mono">
                            {String.fromCharCode(65 + index)}
                          </span>
                          <span className="text-slate-200">{option}</span>
                        </div>
                        {iconNode}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Explanation card (AnimatePresence slide down) */}
            <AnimatePresence>
              {showExplanation && (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="bg-slate-900 border border-slate-800 p-5 rounded-2xl"
                  id="explanation-box"
                >
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-cyan-400 mb-2">
                    <AlertCircle size={16} />
                    <span>Tizim Tushuntirishi & Javob Tahlili</span>
                  </h4>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {currentQuestion.explanation}
                  </p>
                  
                  {/* Correct / Incorrect alert message */}
                  <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono" id="timing-verdict">
                    <span className="text-slate-400">
                      Tavsiya etilgan: {currentQuestion.recommendedTimeSeconds}s • Sarfladingiz: {questionTimings[currentQuestion.id] || 0}s
                    </span>

                    {questionTimings[currentQuestion.id] && questionTimings[currentQuestion.id] < (currentQuestion.recommendedTimeSeconds / 2) && selectedAnswers[currentQuestion.id] === currentQuestion.correctAnswerIndex && (
                      <span className="text-[#D4AF37] flex items-center gap-1">
                        <Zap size={12} className="fill-[#D4AF37]" /> Double XP (Tezkorlik Bonusi!)
                      </span>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Back/Next Control buttons */}
            <div className="flex items-center justify-between mt-3" id="navigation-controls">
              <button
                onClick={handlePrev}
                disabled={currentIdx === 0}
                className={`py-3 px-5 rounded-xl text-sm font-medium flex items-center gap-2 border transition ${
                  currentIdx === 0 
                  ? 'border-slate-800 text-slate-600 cursor-not-allowed' 
                  : 'border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
                id="btn-prev-question"
              >
                <ArrowLeft size={16} />
                <span>Oldingisi</span>
              </button>

              <button
                onClick={handleNext}
                disabled={selectedAnswers[currentQuestion.id] === undefined}
                className={`py-3 px-6 rounded-2xl text-sm font-semibold flex items-center gap-2 transition ${
                  selectedAnswers[currentQuestion.id] === undefined
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-indigo-600/20 cursor-pointer'
                }`}
                id="btn-next-question"
              >
                <span>{currentIdx === totalQuestions - 1 ? 'Natijalarni Tahlil Qilish' : 'Keyingisi'}</span>
                <ArrowRight size={16} />
              </button>
            </div>

          </div>

          {/* RIGHT: Live Real-time Analytics Display Card */}
          <div className="bg-slate-900/45 border border-slate-800/90 rounded-3xl p-5 flex flex-col gap-6" id="realtime-analytics-deck">
            <div>
              <h3 className="font-bold text-slate-100 flex items-center gap-2 text-base">
                <TrendingUp size={18} className="text-[#D4AF37]" />
                <span>Jonli Analiz & Metrikalar</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">Har bir yechilgan savol natijasi real vaqtda qayta ishlanadi</p>
            </div>

            {/* LIVE ACCURACY PROGRESS */}
            <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/60 flex items-center justify-between" id="live-accuracy-meter">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Hozirgi Aniqlik</p>
                <p className="text-2xl font-bold font-mono mt-1 text-slate-100">{liveAccuracy}%</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {answeredQuestionsCount} tadan {currentCorrectCount} tasi to'g'ri
                </p>
              </div>

              {/* Dynamic SVG Donut Chart */}
              <div className="relative w-16 h-16 shrink-0" id="live-accuracy-donut">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    className="stroke-slate-800"
                    strokeWidth="5"
                    fill="transparent"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    className="stroke-cyan-500 transition-all duration-500"
                    strokeWidth="5"
                    fill="transparent"
                    strokeDasharray={163.3}
                    strokeDashoffset={163.3 - (163.3 * liveAccuracy) / 100}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-mono text-cyan-400">
                  {liveAccuracy}%
                </div>
              </div>
            </div>

            {/* DYNAMIC PROGRESS GRID */}
            <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/60" id="live-questions-map">
              <span className="text-xs text-slate-400 block mb-2 uppercase tracking-wider">Savollar xaritasi</span>
              <div className="grid grid-cols-5 gap-2" id="grid-status-questions">
                {category.questions.map((q, idx) => {
                  const ans = selectedAnswers[q.id];
                  const isCurrent = idx === currentIdx;
                  
                  let cellStyle = "bg-slate-900 border-slate-800 text-slate-500";
                  if (ans !== undefined) {
                    cellStyle = ans === q.correctAnswerIndex 
                      ? "bg-emerald-500/20 border-emerald-500/60 text-emerald-400 font-bold" 
                      : "bg-rose-500/20 border-rose-500/60 text-rose-400 font-bold";
                  } else if (isCurrent) {
                    cellStyle = "bg-blue-500/10 border-blue-500 text-blue-400 rounded-xl animate-pulse";
                  }

                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-10 text-xs font-mono font-bold rounded-lg border flex items-center justify-center transition cursor-pointer ${cellStyle}`}
                      id={`question-map-btn-${idx}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SPEED CONTRAST METER */}
            <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/60" id="live-speed-contrast">
              <span className="text-xs text-slate-400 block mb-2 uppercase tracking-wider">Sinflangan Tezlik Ko'rsatkichi</span>
              <div className="flex items-end justify-between font-mono text-xs text-slate-400 mb-1">
                <span>Jami sarflangan vaqt</span>
                <span className="text-slate-200">{totalElapsedTime} soniya</span>
              </div>
              <div className="flex items-end justify-between font-mono text-xs text-slate-400 mb-2">
                <span>Savol boshi o'rtacha</span>
                <span className="text-slate-200">
                  {answeredQuestionsCount > 0 ? Math.round(totalElapsedTime / answeredQuestionsCount) : 0}s
                </span>
              </div>
              
              <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-xs text-slate-300 leading-normal" id="speed-indicator-description">
                {liveAccuracy >= 80 ? (
                  <span className="text-emerald-400 flex items-center gap-1.5 font-medium">
                    <Sparkles size={14} /> Aniqlik ajoyib, tempni ushlab turing!
                  </span>
                ) : answeredQuestionsCount > 0 ? (
                  <span className="text-amber-400 flex items-center gap-1.5 font-medium">
                    <AlertCircle size={14} /> Shoshilmang! Aniqlik ustuvor bo'lsin.
                  </span>
                ) : (
                  <span>Savollarga javob berishni boshlang...</span>
                )}
              </div>
            </div>

            {/* ESTIMATED XP PROJECTOR */}
            <div className="bg-gradient-to-r from-blue-950/40 to-slate-950 p-4 rounded-2xl border border-blue-950 flex items-center gap-3.5" id="xp-projector">
              <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/10 flex items-center justify-center border border-[#D4AF37]/30 text-[#D4AF37]">
                <Award size={20} />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest block">Proyeksiyalangan Ball</span>
                <span className="text-lg font-bold font-mono text-white">{projectPoints} <span className="text-xs text-slate-400">/ {category.questions.reduce((sum, q) => sum + q.points, 0)} max</span></span>
              </div>
            </div>

          </div>

        </div>
      ) : (
        /* QUIZ COMPLETED: SHOW FULL GRAPHICAL MULTI-METER ANALYSIS */
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-3xl mx-auto shadow-2xl"
          id="quiz-summary-panel"
        >
          <div className="text-center mb-8" id="summary-header">
            <div className="inline-flex p-4 rounded-full bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30 mb-4 animate-bounce">
              <Award size={48} />
            </div>
            <span className="text-xs uppercase tracking-widest text-slate-400 font-mono block mb-1">Sinov yakunlandi</span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white">Tahlil & Erishilgan Ko'rsatkichlar</h2>
            <p className="text-sm text-slate-400 mt-2">Sizning real vaqtdagi intellektual salohiyat tahlilingiz tayyor bo'ldi</p>
          </div>

          {isExcluded && (
            <div className="bg-rose-950/40 border border-rose-800/80 p-4 rounded-2xl mb-6 flex items-start gap-3 text-left animate-pulse" id="exclusion-top-warning-banner">
              <span className="text-xl">⚠️</span>
              <div>
                <h4 className="text-amber-400 font-semibold text-xs uppercase tracking-wider font-mono">Imtihondan Chetlatish Qayd Etildi!</h4>
                <p className="text-xs text-rose-300 mt-1 leading-relaxed">
                  Siz ushbu test jarayonida <strong>3 marta boshqa sahifaga / dasturga chalg'iganingiz tufayli</strong> tizim tomonidan chetlatildingiz. Shunga qaramay, bilimingizni tahlil qilish imkoniyati saqlanib qoldi va hozirgacha belgilagan javoblaringiz asosida test natijasi muvaffaqiyatli baholandi.
                </p>
              </div>
            </div>
          )}

          {/* Graphical metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8" id="metrics-graphical-grid">
            
            {/* Accuracy card */}
            <div className="bg-slate-950/80 rounded-2xl p-5 border border-slate-800 text-center flex flex-col items-center justify-center" id="summary-card-accuracy">
              {/* Radial Accuracy Indicator */}
              <div className="relative w-24 h-24 mb-3" id="radial-acc-box">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    className="stroke-slate-800"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    className="stroke-blue-500"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * liveAccuracy) / 100}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center font-mono text-center">
                  <span className="text-lg font-bold text-white">{liveAccuracy}%</span>
                  <span className="text-[9px] text-slate-400">Aniqlik</span>
                </div>
              </div>
              <div className="mt-2.5 flex flex-col gap-1.5 w-full bg-slate-900/80 p-3 rounded-xl border border-slate-800/60">
                <div className="flex justify-between items-center text-xs font-medium">
                  <span className="text-emerald-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                    To'g'ri javoblar:
                  </span>
                  <span className="text-slate-100 font-bold font-mono">{currentCorrectCount} ta</span>
                </div>
                <div className="flex justify-between items-center text-xs font-medium">
                  <span className="text-rose-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500 inline-block"></span>
                    Xato javoblar:
                  </span>
                  <span className="text-slate-100 font-bold font-mono">{category.questions.length - currentCorrectCount} ta</span>
                </div>
              </div>
            </div>

            {/* Time efficiency card */}
            <div className="bg-slate-950/80 rounded-2xl p-5 border border-slate-800 text-center flex flex-col items-center justify-center" id="summary-card-speed">
              <div className="w-12 h-12 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-3 font-mono">
                <Clock size={24} />
              </div>
              <span className="text-xs text-slate-400 uppercase tracking-wider block">O'rtacha Tezlik</span>
              <span className="text-2xl font-bold font-mono text-white mt-1">
                {answeredQuestionsCount > 0 ? Math.round(totalElapsedTime / answeredQuestionsCount) : 0}s
              </span>
              <p className="text-[11px] text-slate-500 mt-2">
                Tavsiya qilingan me\'yor: {Math.round(category.questions.reduce((sum, q) => sum + q.recommendedTimeSeconds, 0) / category.questions.length)}s
              </p>
            </div>

            {/* Exp gained card */}
            <div className="bg-slate-950/80 rounded-2xl p-5 border border-slate-800 text-center flex flex-col items-center justify-center" id="summary-card-points">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3 font-mono">
                <Zap size={24} className="fill-emerald-400/20" />
              </div>
              <span className="text-xs text-slate-400 uppercase tracking-wider block">Kiritildi (Tutuq XP)</span>
              <span className="text-2xl font-bold font-mono text-emerald-400 mt-1">
                +{category.questions.reduce((score, q) => {
                  const ans = selectedAnswers[q.id];
                  if (ans !== undefined && ans === q.correctAnswerIndex) {
                    const timeSpent = questionTimings[q.id] || q.recommendedTimeSeconds;
                    const isSpeedy = timeSpent < (q.recommendedTimeSeconds / 2);
                    return score + (isSpeedy ? Math.round(q.points * 1.2) : q.points);
                  }
                  return score;
                }, 0)} XP
              </span>
              <p className="text-[11px] text-slate-500 mt-2">
                Yangi daraja (Level) yuksalishiga yordam beradi
              </p>
            </div>

          </div>

          {/* Diagnostic Box based on liveAccuracy */}
          {(() => {
            const diag = getDiagnosticMessage(liveAccuracy, answeredQuestionsCount > 0 ? Math.round(totalElapsedTime / answeredQuestionsCount) : 30);
            return (
              <div className={`p-5 rounded-2xl border mb-6 leading-relaxed ${diag.color}`} id="diagnostic-verdict-box">
                <span className="font-bold flex items-center gap-1 text-sm md:text-base">
                  <Sparkles size={16} /> Mutaxassis Tavsiyasi: {diag.title}
                </span>
                <p className="text-xs md:text-sm mt-1.5 opacity-90">{diag.desc}</p>
              </div>
            );
          })()}

          {/* Breakdown list per Question */}
          <div className="bg-slate-950/60 rounded-2xl border border-slate-800 p-4 mb-8" id="detailed-question-analysis-list">
            <h4 className="text-slate-300 font-bold text-xs uppercase tracking-wider mb-3">Har bir savol bo'yicha batafsil hisobot</h4>
            <div className="flex flex-col gap-2" id="breakdown-list">
              {category.questions.map((q, idx) => {
                const userAns = selectedAnswers[q.id];
                const isCorrect = userAns === q.correctAnswerIndex;
                const timeTaken = questionTimings[q.id] || 0;

                return (
                  <div 
                    key={q.id} 
                    className="flex justify-between items-center p-3 rounded-xl bg-slate-900 border border-slate-800/60"
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center font-mono ${
                        isCorrect ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                      }`}>
                        {idx + 1}
                      </span>
                      <div className="text-xs">
                        <p className="text-slate-200 line-clamp-1 max-w-[200px] md:max-w-md">{q.text}</p>
                        <span className="text-slate-550 text-[10px]">
                          Tanlovingiz: <strong className={isCorrect ? 'text-emerald-400' : 'text-rose-400'}>{q.options[userAns] || 'Javobsiz'}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="text-right text-xs shrink-0 pl-2">
                      <span className="font-mono text-slate-400">{timeTaken}s</span>
                      <span className="text-[10px] text-slate-500 block">Tavsiya: {q.recommendedTimeSeconds}s</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-center" id="summary-actions">
            <button
              onClick={handleCurrentResultFileDownload}
              className="w-full sm:w-auto px-6 py-3 bg-[#D4AF37]/10 hover:bg-[#D4AF37] text-[#D4AF37] hover:text-[#0a1121] border border-[#D4AF37]/35 rounded-2xl flex items-center justify-center gap-2 transition duration-200 cursor-pointer font-bold"
              id="btn-quiz-download-file"
            >
              <Download size={16} />
              <span>Hisobotni Yuklash (.txt)</span>
            </button>

            <button
              onClick={() => {
                // reset quiz states
                setCurrentIdx(0);
                setSelectedAnswers({});
                setQuestionTimings({});
                setShowExplanation(false);
                setQuestionTimeLeft(category.questions[0].recommendedTimeSeconds);
                setTotalElapsedTime(0);
                setTestCompleted(false);
                setWarnings(0);
                setIsExcluded(false);
                setShowWarningModal(false);
              }}
              className="w-full sm:w-auto px-6 py-3 border border-slate-700 hover:bg-slate-850 text-slate-300 font-semibold rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer"
              id="btn-quiz-retry"
            >
              <RotateCcw size={16} />
              <span>Qaytadan yechish</span>
            </button>

            <button
              onClick={onBack}
              className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-indigo-600/30"
              id="btn-quiz-close"
            >
              <span>Bosh sahifaga Qaytish</span>
              <ArrowRight size={16} />
            </button>
          </div>

        </motion.div>
      )}

      {/* ⚠️ PROCTORING WARNING MODAL OVERLAY */}
      {showWarningModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn" id="proctoring-warning-overlay">
          <div className="bg-gradient-to-br from-[#120a15] to-[#1a0808] border border-rose-500/50 w-full max-w-md rounded-3xl p-6 shadow-2xl relative overflow-hidden" id="proctoring-warning-container">
            {/* Pulsing red decorative highlight */}
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-rose-600/20 rounded-full blur-2xl animate-pulse"></div>
            
            <div className="relative z-10 flex flex-col gap-4 text-center">
              
              {/* Animated Warning Icon */}
              <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-600/15 border border-rose-500/30 flex items-center justify-center text-rose-500 animate-bounce">
                <AlertCircle size={32} className="stroke-[2.5]" />
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-[#FF4D4D] tracking-wide uppercase">
                  {warnings >= 3 ? "Tizimdan Chetlatildingiz!" : "Diqqat! Ogohlantirish"}
                </h3>
                <p className="text-[10px] font-mono tracking-widest text-[#D4AF37] mt-1 uppercase">
                  Xavfsiz Nazorat Tizimi
                </p>
              </div>

              {/* Informative text according to warning strike counts */}
              <div className="text-xs text-slate-200 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-rose-950/45 text-left">
                {warnings === 1 && (
                  <p>
                    ⚠️ <strong>1-OGOHLANTIRISH!</strong> Test jarayonida boshqa sahifaga, tabga yoki dasturlarga o'tish taqiqlanadi. <br/><br/>
                    Iltimos, diqqatni jamlab testni bajaring. Keyingi safar qoidabuzarlik jiddiy ogohlantirishga olib keladi.
                  </p>
                )}
                {warnings === 2 && (
                  <p className="text-amber-300">
                    ⚠️⚠️ <strong>2-OGOHLANTIRISH (OXIRGI IMKONIYAT)!</strong> <br/><br/>
                    Siz yana bir bor sahifani tark etdingiz! Agar yana <strong>bir marta</strong> chalg'isangiz, imtihondan <strong>avtomatik tarzda chetlatilasiz</strong>! Natijangiz esa shu yergacha ishlangan qismi bo'yicha saqlanadi.
                  </p>
                )}
                {warnings >= 3 && (
                  <p className="text-rose-400 font-medium">
                    ❌ <strong>Siz 3 marta qoidani buzdingiz!</strong> <br/><br/>
                    Sahifadan chalg'ishlar soni 3 marta qayd etildi. Shu sababli tizim sizni imtihondan <strong>chetlatdi</strong> va natijalarni avtomatik saqlagan holda testni to'xtatdi.
                  </p>
                )}
              </div>

              {/* Action buttons inside warning modal */}
              <div className="mt-2 flex justify-center">
                {warnings >= 3 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setShowWarningModal(false);
                    }}
                    className="w-full py-3 bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 font-bold text-xs text-white rounded-xl shadow-lg shadow-rose-600/20 cursor-pointer text-center"
                    id="btn-confirm-exclusion-view"
                  >
                    Natijalarni ko'rish va Izohlar tahlili
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowWarningModal(false);
                    }}
                    className="w-full py-3 bg-[#D4AF37] hover:bg-[#cba531] font-bold text-xs text-slate-950 rounded-xl shadow-lg cursor-pointer text-center"
                    id="btn-dismiss-warning-modal"
                  >
                    Tushundim, Qayta takrorlamayman
                  </button>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* CUSTOM CONFIRMATION DIALOG MODAL ON LEAVING ACTIVE TEST */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn animate-duration-200" id="custom-test-exit-confirm-overlay">
          <div className="bg-gradient-to-br from-[#0c1427] to-[#080d19] border border-amber-500/30 w-full max-w-sm rounded-3xl p-6 shadow-2xl relative overflow-hidden" id="custom-test-exit-confirm-box">
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl"></div>
            
            <div className="relative z-10 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                  <ArrowLeft size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">Testdan Chiqish</h3>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-amber-400">Jarayon to'xtatiladi</p>
                </div>
              </div>

              <div className="text-xs text-slate-300 leading-normal bg-slate-900/40 p-3.5 rounded-xl border border-slate-850">
                <p>Haqiqatan ham ushbu testni yakunlamasdan chiqmoqchimisiz? Hozirgi barcha natijalaringiz va sarflangan vaqtingiz saqlanmaydi!</p>
              </div>

              <div className="flex gap-2.5 justify-end">
                <button
                  type="button"
                  onClick={() => setShowExitConfirm(false)}
                  className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-850 hover:text-white transition cursor-pointer"
                >
                  Yo'q, Davom etish
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowExitConfirm(false);
                    onBack();
                  }}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-600/15 cursor-pointer"
                >
                  Ha, Chiqish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
