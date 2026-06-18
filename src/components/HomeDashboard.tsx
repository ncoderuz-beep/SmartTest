/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { QuizCategory, UserProfile, TestResult, Question } from '../types';
import { 
  Sparkles, Terminal, Layers, MessageSquare, BookOpen, 
  Search, ArrowRight, Clock, Award, Filter, Flame, Zap,
  Clipboard, Check, AlertCircle, Copy, HelpCircle, Trash2, ChevronDown, Edit
} from 'lucide-react';
import { parsePastedTest, ensureExactly15, getSampleFormattedQuizText } from '../utils/testParser';

// Helper function to format questions array back to text format for editing
function formatQuestionsToText(questions: Question[]): string {
  return questions.map((q, idx) => {
    const letters = ['A', 'B', 'C', 'D'];
    const optionsText = q.options.map((opt, oIdx) => `${letters[oIdx]}) ${opt}`).join('\n');
    const correctLetter = letters[q.correctAnswerIndex] || 'A';
    return `${idx + 1}. ${q.text}\n${optionsText}\nJavob: ${correctLetter}`;
  }).join('\n\n');
}

interface HomeDashboardProps {
  categories: QuizCategory[];
  userProfile: UserProfile;
  testResults: TestResult[];
  onSelectCategory: (category: QuizCategory) => void;
  onAddCustomCategory?: (category: QuizCategory) => void;
  onDeleteCustomCategory?: (categoryId: string) => void;
  onEditCustomCategory?: (category: QuizCategory) => void;
  onClearAllData?: () => void;
}

// Wise educational quotes in Uzbek to bring premium content value!
const MOTIVATIONAL_QUOTES = [
  "Ilm ijodkorlikning poydevoridir. O'rganishdan to'xtamang!",
  "Siz bugun kechagidan ko'ra aqilliroqsiz. Yangi sinovlarni zabt eting!",
  "Muvaffaqiyat - har kuni takrorlanadigan kichik g'alabalar yig'indisi.",
  "Har bir xato - bu o'rganish va mukammallashish uchun ajoyib imkoniyatdir.",
  "Zukkolik va tezlik uyg'unligi har qanday maqsad eshiklarini ochadi."
];

export default function HomeDashboard({ 
  categories, 
  userProfile, 
  testResults, 
  onSelectCategory,
  onAddCustomCategory,
  onDeleteCustomCategory,
  onEditCustomCategory,
  onClearAllData
}: HomeDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');

  // Custom test creation states
  const [isCreatorOpen, setIsCreatorOpen] = useState(true);
  const [pastedText, setPastedText] = useState('');
  const [customSubject, setCustomSubject] = useState('');
  const [customDifficulty, setCustomDifficulty] = useState<QuizCategory['difficulty']>('O\'rtacha');
  const [creationStatus, setCreationStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);
  
  // Custom test deletion dropdown selection state
  const [selectedDeleteId, setSelectedDeleteId] = useState<string>('');
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
  const [showGlobalResetConfirm, setShowGlobalResetConfirm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

  // Daily solved tests calculation
  const todayISO = new Date().toISOString().split('T')[0];
  const solvedTodayCount = testResults.filter(r => r.date.startsWith(todayISO)).length;
  const dailyGoalPercent = Math.min(100, Math.round((solvedTodayCount / userProfile.dailyGoalQuizCount) * 100));

  // Category Icon Resolver
  const renderCategoryIcon = (iconName: string, color: string) => {
    const defaultClasses = "w-6 h-6 shrink-0";
    let colorStyle = "text-blue-400";
    
    if (color === 'emerald') colorStyle = "text-emerald-400";
    if (color === 'amber') colorStyle = "text-amber-400";
    if (color === 'violet') colorStyle = "text-violet-400";

    switch (iconName) {
      case 'Terminal':
        return <Terminal className={`${defaultClasses} ${colorStyle}`} />;
      case 'Layers':
        return <Layers className={`${defaultClasses} ${colorStyle}`} />;
      case 'MessageSquare':
        return <MessageSquare className={`${defaultClasses} ${colorStyle}`} />;
      case 'BookOpen':
        return <BookOpen className={`${defaultClasses} ${colorStyle}`} />;
      default:
        return <BookOpen className={`${defaultClasses} ${colorStyle}`} />;
    }
  };

  // Rotating quotes based on day of week or results count
  const quoteIdx = (testResults.length + new Date().getDay()) % MOTIVATIONAL_QUOTES.length;
  const quoteOfTheDay = MOTIVATIONAL_QUOTES[quoteIdx];

  // Handle auto loading example text
  const handleLoadSample = () => {
    setPastedText(getSampleFormattedQuizText());
    setCustomSubject('Aralash Fanlar (Kimyo, Tarix, IT)');
    setCustomDifficulty('O\'rtacha');
    setCreationStatus({ type: 'success', msg: 'Sifatli 15 talik test namunasi muvaffaqiyatli yuklandi!' });
    setTimeout(() => setCreationStatus(null), 3000);
  };

  // Process and save custom pasted quiz to dashboard
  const handleCreateCustomQuiz = () => {
    if (!customSubject.trim()) {
      setCreationStatus({ type: 'error', msg: 'Iltimos, avval test qaysi fanga tegishli ekanligini tanlang yoki nomini kiriting!' });
      return;
    }

    if (!pastedText.trim()) {
      setCreationStatus({ type: 'error', msg: 'Iltimos, avval test matnini nusxalab bu yerga tashlang!' });
      return;
    }
    
    const subjectName = customSubject.trim();
    
    // Parse the pasted questions
    const parsedQuestions = parsePastedTest(pastedText);
    
    // Guarantee EXACTLY 15 questions (padds if less, trims if more)
    const finalizedQuestions = ensureExactly15(parsedQuestions, subjectName);

    if (editingCategoryId) {
      const updatedCategory: QuizCategory = {
        id: editingCategoryId,
        name: subjectName,
        description: `Tahrirlangan maxsus 15 talik sinov testi.`,
        icon: 'MessageSquare',
        color: 'violet',
        difficulty: customDifficulty,
        questions: finalizedQuestions,
        isCustom: true
      };

      if (onEditCustomCategory) {
        onEditCustomCategory(updatedCategory);
        setCreationStatus({ 
          type: 'success', 
          msg: `"${subjectName}" testi muvaffaqiyatli tahrirlandi!` 
        });
        setPastedText('');
        setCustomSubject('');
        setEditingCategoryId(null);
        
        // Auto close block after 3s
        setTimeout(() => {
          setIsCreatorOpen(false);
          setCreationStatus(null);
        }, 3000);
      } else {
        setCreationStatus({ type: 'error', msg: 'Tizim xatoligi: custom category tahrirlash imkoni topilmadi.' });
      }
    } else {
      const newCategory: QuizCategory = {
        id: `custom-${Date.now()}`,
        name: subjectName,
        description: `Siz tomoningizdan nusxalangan matn asosida tuzilgan maxsus 15 talik sinov testi.`,
        icon: 'MessageSquare',
        color: 'violet',
        difficulty: customDifficulty,
        questions: finalizedQuestions,
        isCustom: true
      };

      if (onAddCustomCategory) {
        onAddCustomCategory(newCategory);
        setCreationStatus({ 
          type: 'success', 
          msg: `Sinf muvaffaqiyatli yaratildi! "${subjectName}" fani dashboardga 15 talik test sifatida nusxalandi!` 
        });
        setPastedText('');
        setCustomSubject('');
        
        // Auto close block after 3s
        setTimeout(() => {
          setIsCreatorOpen(false);
          setCreationStatus(null);
        }, 3500);
      } else {
        setCreationStatus({ type: 'error', msg: 'Tizim xatoligi: custom category qo\'shish imkoni topilmadi.' });
      }
    }
  };

  // Handle deletion of custom category via dropdown
  const handleDeleteSelectedCategory = () => {
    if (!selectedDeleteId) {
      setCreationStatus({ type: 'error', msg: 'Iltimos, o\'chirish uchun ro\'yxatdan avval biror testni tanlang!' });
      return;
    }
    const targetCat = categories.find(c => c.id === selectedDeleteId);
    if (targetCat && onDeleteCustomCategory) {
      onDeleteCustomCategory(selectedDeleteId);
      setCreationStatus({ type: 'success', msg: `"${targetCat.name}" testi muvaffaqiyatli o'chirildi.` });
      setSelectedDeleteId('');
      setTimeout(() => setCreationStatus(null), 3000);
    }
  };

  // Filtering search and difficulty
  const filteredCategories = categories.filter(cat => {
    const matchesSearch = cat.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          cat.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = selectedDifficulty === 'all' || cat.difficulty === selectedDifficulty;
    return matchesSearch && matchesDifficulty;
  });

  return (
    <div className="flex flex-col gap-6" id="home-dashboard-root">
      
      {/* MOTIVATION & DAILY GOAL BOARD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="home-widgets-container">
        
        {/* Quote of the Day */}
        <div className="md:col-span-2 bg-gradient-to-br from-[#111C35] to-[#0A1121] border border-slate-800 p-5 rounded-2xl relative overflow-hidden" id="widget-motivation">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl"></div>
          
          <div className="relative z-10 flex flex-col justify-between h-full" id="quotations-wrapper">
            <div>
              <span className="text-[10px] uppercase font-mono tracking-widest text-[#D4AF37] flex items-center gap-1">
                <Sparkles size={11} className="fill-[#D4AF37]/30" /> Kun hikmati
              </span>
              <p className="text-sm md:text-base font-semibold leading-relaxed text-slate-100 italic mt-2.5">
                "{quoteOfTheDay}"
              </p>
            </div>
            <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1 mt-4">
              <span>Ziyoli Tahlil Tizimi v2.5</span>
            </div>
          </div>
        </div>

        {/* Daily Study Goal tracker */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between" id="widget-daily-goal">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 block mb-1">Kunlik amaliy reja</span>
            <div className="flex items-baseline justify-between mt-1">
              <h3 className="text-xl font-extrabold text-white font-mono">
                {solvedTodayCount} <span className="text-xs text-slate-400 font-normal">/ {userProfile.dailyGoalQuizCount} marta</span>
              </h3>
              <span className="text-xs font-mono font-bold text-emerald-400">{dailyGoalPercent}%</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Siz bugun {solvedTodayCount} ta test topshirdingiz.</p>
          </div>

          {/* Goal progress indicator */}
          <div className="mt-4" id="goal-progress-bar-wrap">
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden border border-slate-850">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${dailyGoalPercent}%` }}
              />
            </div>
            {solvedTodayCount >= userProfile.dailyGoalQuizCount ? (
              <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 mt-2">
                🌟 Kunlik maqsadingiz muvaffaqiyatli bajarildi!
              </span>
            ) : (
              <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-2">
                Mashg'ulotlar yangi yutuqlarni beradi.
              </span>
            )}
          </div>
        </div>

      </div>

      {/* 📋 COPIED TEST CREATOR CARD (PASTE WIDGET) */}
      <div className="bg-gradient-to-br from-[#0c1427] to-[#080d19] border border-blue-900/40 rounded-2xl overflow-hidden shadow-xl" id="copied-test-creator-widget">
        
        {/* Toggleable Action Trigger Bar */}
        <button 
          onClick={() => setIsCreatorOpen(prev => !prev)}
          className="w-full text-left p-5 flex items-center justify-between gap-4 transition hover:bg-slate-900/40 cursor-pointer"
          id="btn-toggle-copied-creator"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-600/10 flex items-center justify-center border border-violet-500/20 text-violet-400">
              <Clipboard size={18} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-100 flex items-center gap-2">
                <span>{editingCategoryId ? "Matndan Olingan Testni Tahrirlash" : "Kopiya qilib test yaratish (Copy & Paste)"}</span>
                <span className="px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400 text-[9px] uppercase font-mono">{editingCategoryId ? "Tahrirlash Rejimi" : "Smart Panel"}</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">{editingCategoryId ? "Test sarlavhasi, darajasi va matnini o'zgartirib, o'zgarishlarni saqlang!" : "Matn nusxasini tashlang, tizim uni avtomatik ravishda 15 talik test qilib beradi!"}</p>
            </div>
          </div>
          
          <div className="px-3 py-1.5 rounded-lg border border-slate-800 text-xs font-mono font-medium text-slate-300 hover:bg-slate-850">
            {isCreatorOpen ? 'Yopish' : "O'tish"}
          </div>
        </button>

        {isCreatorOpen && (
          <div className="p-5 border-t border-slate-850 bg-slate-950/40 flex flex-col gap-4 animate-fadeIn" id="creator-workspace">
            
            {/* Subject option selection & Difficulty selectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5 font-mono">Qaysi fanga (Mavzu / Fan nomi)?</label>
                <input 
                  type="text" 
                  placeholder="Masalan: Kimyo mutaxassisligi, Geografiya, Fizika..."
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-violet-500 transition"
                  id="custom-subject-input"
                />
                <div className="flex items-center gap-2 mt-2.5" id="quick-subject-preset-dropdown-container">
                  <span className="text-[11px] text-slate-400 font-mono shrink-0">Fan tavsiyasi (tanlang):</span>
                  <select
                    value={['Matematika', 'Fizika', 'Kimyo', 'Tarix', 'Ona tili', 'Ingliz tili', 'Biologiya', 'Geografiya'].includes(customSubject) ? customSubject : ""}
                    onChange={(e) => {
                      if (e.target.value) {
                        setCustomSubject(e.target.value);
                      }
                    }}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-violet-500 font-semibold cursor-pointer font-sans"
                    id="quick-subject-preset-select"
                  >
                    <option value="" disabled>-- Tavsiya etilgan fanlar ro'yxati --</option>
                    {['Matematika', 'Fizika', 'Kimyo', 'Tarix', 'Ona tili', 'Ingliz tili', 'Biologiya', 'Geografiya'].map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5 font-mono">Qiyinchilik yoki Sertifikat (CEFR) tanlang:</label>
                <div className="flex flex-col gap-2" id="custom-difficulty-radios-container">
                  {/* Standard Difficulties */}
                  <div className="grid grid-cols-3 gap-2" id="custom-difficulty-radios">
                    {(['Oson', 'O\'rtacha', 'Qiyin'] as const).map(dif => (
                      <button
                        key={dif}
                        type="button"
                        onClick={() => setCustomDifficulty(dif)}
                        className={`py-2 rounded-xl text-xs font-bold font-mono transition border cursor-pointer ${
                          customDifficulty === dif
                          ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-600/15'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {dif}
                      </button>
                    ))}
                  </div>

                  {/* CEFR Certificates Row */}
                  <div className="grid grid-cols-6 gap-1.5" id="custom-cefr-radios">
                    {(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const).map(dif => (
                      <button
                        key={dif}
                        type="button"
                        onClick={() => setCustomDifficulty(dif)}
                        className={`py-2 rounded-xl text-xs font-extrabold font-mono transition border cursor-pointer ${
                          customDifficulty === dif
                          ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/15'
                          : 'bg-slate-900 border-slate-800/85 text-slate-400 hover:border-slate-700'
                        }`}
                        title={`${dif} darajali sertifikat testi`}
                      >
                        {dif}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Paste box area */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-slate-300 font-mono">Test matnini nusxasini bu yerga tashlang:</label>
                <button 
                  type="button"
                  onClick={handleLoadSample}
                  className="text-indigo-400 flex items-center gap-1 hover:text-indigo-300 animation cursor-pointer"
                  id="btn-load-text-sample"
                >
                  <Sparkles size={12} />
                  <span>Sinov uchun namuna yuklash</span>
                </button>
              </div>

              <textarea 
                rows={8}
                placeholder={`1. Savol matni?\nA) Variant\nB) Variant\nC) Variant\nD) Variant\nJavob: A`}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-xs font-mono text-slate-300 leading-normal focus:outline-none focus:border-violet-500 transition resize-none"
                id="custom-paste-textarea"
              />
              <span className="text-[10px] text-slate-400 leading-snug">
                * Agar kiritgan testlaringiz soni 15 tadan kam bo'lsa, tizim uni avtomatik tarzda <strong>15 talik to'liq test</strong> qilib berish uchun umumiy o'quv bazasidan fan bo'yicha mos savollar bilan to'ldiradi.
              </span>
            </div>

            {/* 🗑️ SELECT AND DELETE CUSTOM CREATIONS DROPDOWN */}
            {categories.some(c => c.isCustom) && (
              <div className="bg-slate-900/40 p-4 rounded-xl border border-rose-950/25 flex flex-col md:flex-row md:items-center justify-between gap-3 my-1" id="delete-custom-test-dropdown-section">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-300 font-mono flex items-center gap-1.5">
                    <Trash2 size={13} className="text-rose-500" />
                    <span>Kiritilgan ma'lumotlarni o'chirish (Dropdown):</span>
                  </span>
                  <p className="text-[10px] text-slate-400 mt-0.5">Avval kiritilgan test malumotlaridan birortasini butunlay o'chirib tashlang.</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select 
                    id="custom-delete-dropdown"
                    value={selectedDeleteId}
                    onChange={(e) => setSelectedDeleteId(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-500 font-mono cursor-pointer"
                  >
                    <option value="">-- Test fanini tanlang --</option>
                    {categories.filter(c => c.isCustom).map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.questions.length} savol)
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={handleDeleteSelectedCategory}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-xl text-xs transition flex items-center gap-1 cursor-pointer"
                    id="btn-delete-selected-custom"
                  >
                    <span>O'chirish</span>
                  </button>
                </div>
              </div>
            )}

            {/* Status notification box */}
            {creationStatus && (
              <div className={`p-3.5 rounded-xl text-xs flex items-start gap-2 border leading-normal ${
                creationStatus.type === 'success' 
                  ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-400' 
                  : 'bg-rose-950/40 border-rose-800/60 text-rose-400'
              }`} id="creator-status-badge">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{creationStatus.msg}</span>
              </div>
            )}

            {/* Action Buttons inside workspace */}
            <div className="flex flex-col sm:flex-row gap-3 justify-between items-center mt-2" id="creator-inner-actions">
              {onClearAllData ? (
                <div className="w-full sm:w-auto flex items-center gap-1.5" id="btn-global-data-wipe-wrapper">
                  <button
                    type="button"
                    onClick={() => setShowGlobalResetConfirm(true)}
                    className="w-full sm:w-auto px-4 py-2 bg-rose-600/15 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/25 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                    id="btn-global-data-wipe"
                  >
                    <Trash2 size={13} />
                    <span>Hamma Kiritilgan Narsalarni O'chirish</span>
                  </button>
                </div>
              ) : <div />}

              <div className="flex gap-2 w-full sm:w-auto justify-end">
                {editingCategoryId ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPastedText('');
                      setCustomSubject('');
                      setEditingCategoryId(null);
                      setCreationStatus(null);
                    }}
                    className="px-4 py-2 bg-rose-950/40 border border-rose-800/60 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-900/30 hover:text-white transition cursor-pointer"
                  >
                    Bekor qilish
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setPastedText('');
                      setCustomSubject('');
                      setCreationStatus(null);
                    }}
                    className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-medium text-slate-400 hover:bg-slate-850 hover:text-white transition cursor-pointer"
                  >
                    Tozalash
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCreateCustomQuiz}
                  className="px-6 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-violet-600/20 cursor-pointer"
                  id="btn-process-custom-quiz"
                >
                  <Check size={14} />
                  <span>{editingCategoryId ? "O'zgarishlarni Saqlash" : "Testni Yaratish & Dashboardga Joylash"}</span>
                </button>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* SEARCH AND FILTERING PANEL */}
      <div className="flex flex-col md:flex-row gap-3.5 items-center justify-between bg-slate-900/60 p-4 rounded-xl border border-slate-800/80" id="filter-panel">
        
        {/* Search input field wrapper */}
        <div className="relative w-full md:w-80" id="search-box">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
            <Search size={16} />
          </span>
          <input 
            type="text" 
            placeholder="Fan yoki mavzuni qidirish..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800/80 rounded-xl pl-9 pr-4 py-2.5 text-slate-200 text-sm focus:outline-none focus:border-indigo-600 transition"
          />
        </div>

        {/* Difficulty filter options */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto py-1 shrink-0 scrollbar-none" id="difficulty-filters">
          <span className="text-xs text-slate-400 mr-1 shrink-0 font-medium">Qiyinchilik:</span>
          {['all', 'Oson', 'O\'rtacha', 'Qiyin', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(dif => (
            <button
              key={dif}
              onClick={() => setSelectedDifficulty(dif)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                selectedDifficulty === dif
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              {dif === 'all' ? 'Barchasi' : dif}
            </button>
          ))}
        </div>

      </div>

      {/* CATEGORIES CARD GRID */}
      <div>
        <h4 className="text-slate-300 font-extrabold text-sm uppercase tracking-wider mb-4">Mavjud test yo'nalishlari</h4>
        
        {filteredCategories.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-slate-800 rounded-3xl" id="empty-search-state">
            <Filter className="mx-auto text-slate-600 mb-2" size={32} />
            <p className="text-sm text-slate-400">Qidiruvga mos keladigan fan yo'nalishlari topilmadi.</p>
            <button 
              onClick={() => { setSearchQuery(''); setSelectedDifficulty('all'); }} 
              className="text-xs text-indigo-400 underline mt-2 hover:text-indigo-300"
            >
              Filtrlarni tozalash
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="categories-grid-box">
            {filteredCategories.map(cat => {
              // Calculate if attempted
              const triedCount = testResults.filter(r => r.categoryId === cat.id).length;
              const bestRecord = triedCount > 0 
                ? Math.max(...testResults.filter(r => r.categoryId === cat.id).map(r => r.accuracy))
                : null;

              let cardGlow = cat.isCustom 
                ? "border-violet-950 hover:border-violet-600/50 hover:shadow-violet-950/20 bg-gradient-to-br from-slate-900/60 to-violet-950/10"
                : "hover:border-slate-700 hover:shadow-indigo-950/10";
              
              let badgeColor = "bg-slate-950 text-slate-400";

              if (cat.difficulty === 'Oson') {
                badgeColor = "bg-emerald-500/10 text-emerald-400 border border-emerald-500/11";
              } else if (cat.difficulty === 'O\'rtacha') {
                badgeColor = "bg-amber-500/10 text-amber-400 border border-amber-500/11";
              } else if (cat.difficulty === 'Qiyin') {
                badgeColor = "bg-rose-500/10 text-rose-400 border border-rose-500/11";
              } else if (['A1', 'A2'].includes(cat.difficulty)) {
                badgeColor = "bg-sky-500/10 text-sky-400 border border-sky-400/20";
              } else if (['B1', 'B2'].includes(cat.difficulty)) {
                badgeColor = "bg-indigo-500/10 text-indigo-400 border border-indigo-400/20";
              } else if (['C1', 'C2'].includes(cat.difficulty)) {
                badgeColor = "bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-400/20";
              }

              return (
                <div 
                  key={cat.id}
                  onClick={() => onSelectCategory(cat)}
                  className={`bg-slate-900/40 border border-slate-800 rounded-2xl p-5 cursor-pointer hover:bg-slate-900 transition flex flex-col justify-between gap-5 relative group ${cardGlow}`}
                  id={`cat-card-${cat.id}`}
                >
                  <div className="flex gap-4">
                    {/* Circle icon wrapping */}
                    <div className="w-12 h-12 rounded-xl bg-slate-950 flex items-center justify-center shrink-0 border border-slate-800 group-hover:scale-105 transition duration-200">
                      {renderCategoryIcon(cat.icon, cat.color)}
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-base text-slate-100 group-hover:text-indigo-400 transition flex items-center gap-1.5">
                          <span>{cat.name}</span>
                          {cat.isCustom && (
                            <span className="w-2 h-2 rounded-full bg-violet-400 shadow-sm shadow-violet-500" title="Maxsus Pasted Test" />
                          )}
                        </h3>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${badgeColor}`}>
                          {cat.difficulty}
                        </span>
                        {cat.isCustom && (
                          <span className="px-1.5 py-0.5 rounded bg-violet-600/20 text-violet-400 text-[9px] font-bold border border-violet-500/25">
                            Matndan olingan
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 leading-normal line-clamp-2 pr-2">{cat.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-850 pt-4 text-xs" id="card-foot">
                    <div className="flex gap-4 text-slate-400 font-mono">
                      <span className="flex items-center gap-1">
                        <Clock size={12} className="text-slate-500" />
                        <span>{cat.questions.length * 30}s jami</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Award size={12} className="text-[#D4AF37]" />
                        <span>+{cat.questions.reduce((s, q) => s + q.points, 0)} XP</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {cat.isCustom && onEditCustomCategory && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsCreatorOpen(true);
                            setEditingCategoryId(cat.id);
                            setCustomSubject(cat.name);
                            setCustomDifficulty(cat.difficulty);
                            setPastedText(formatQuestionsToText(cat.questions));
                            setTimeout(() => {
                              document.getElementById('copied-test-creator-widget')?.scrollIntoView({ behavior: 'smooth' });
                            }, 100);
                          }}
                          className="p-2 rounded-lg bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/15 hover:border-indigo-500/40 text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
                          title="Ushbu sinovni tahrirlash"
                        >
                          <Edit size={13} />
                        </button>
                      )}

                      {cat.isCustom && onDeleteCustomCategory && (
                        <div className="relative shrink-0 flex items-center z-25" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => setConfirmingDeleteId(cat.id)}
                            className="p-2 rounded-lg bg-rose-600/10 hover:bg-rose-600/20 border border-rose-500/15 hover:border-rose-500/40 text-rose-400 hover:text-rose-300 transition cursor-pointer"
                            title="Ushbu sinovni o'chirish"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      )}

                      <div className="flex items-center gap-1 text-indigo-400 bg-indigo-500/5 group-hover:bg-indigo-500/15 px-2.5 py-1.5 rounded-lg border border-indigo-500/10 transition">
                        <span className="font-semibold text-xs text-indigo-300">Yechish</span>
                        <ArrowRight size={13} className="group-hover:translate-x-1.5 transition duration-200" />
                      </div>
                    </div>
                  </div>

                  {/* Best Attempt badge */}
                  {triedCount > 0 && (
                    <div className="absolute top-3 right-3 bg-indigo-600/15 border border-indigo-500/20 text-[#D4AF37] px-2 py-0.5 rounded text-[9px] font-mono font-medium">
                      Eng yaxshi: {bestRecord}%
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 1. SINGLE CUSTOM TEST DELETION MODAL */}
      {confirmingDeleteId && (() => {
        const targetCat = categories.find(c => c.id === confirmingDeleteId);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn animate-duration-200" id="test-delete-ask-modal-overlay">
            <div className="bg-gradient-to-br from-[#0c1427] to-[#080d19] border border-rose-500/30 w-full max-w-md rounded-3xl p-6 shadow-2xl relative overflow-hidden text-center flex flex-col gap-5 animate-scaleUp" id="test-delete-ask-modal-box">
              <div className="absolute -top-16 -right-16 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl"></div>
              
              {/* Animated Warning Icon */}
              <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-600/15 border border-rose-500/30 flex items-center justify-center text-rose-500 animate-bounce">
                <AlertCircle size={32} className="stroke-[2.5]" />
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-[#FF4D4D] tracking-wide uppercase">
                  Testni O'chirish?
                </h3>
                <p className="text-[10px] font-mono tracking-widest text-[#D4AF37] mt-1 uppercase">
                  Ma'lumotlarni o'chirish
                </p>
              </div>

              <div className="text-xs text-slate-200 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-rose-950/45 text-left">
                <p className="font-bold text-slate-100 mb-1">Diqqat!</p>
                Siz haqiqatan ham ushbu <strong>"{targetCat?.name || 'maxsus test'}"</strong> testini o'chirib yubormoqchimisiz? Ushbu test va unga tegishli barcha materiallar butunlay o'chiriladi!
              </div>

              <div className="flex gap-3 justify-end mt-2">
                <button
                  type="button"
                  onClick={() => setConfirmingDeleteId(null)}
                  className="w-1/2 py-3 bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-850 hover:text-white transition active:scale-95 cursor-pointer"
                >
                  Yo'q, Qolsin
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onDeleteCustomCategory) {
                      onDeleteCustomCategory(confirmingDeleteId);
                    }
                    setConfirmingDeleteId(null);
                  }}
                  className="w-1/2 py-3 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs rounded-xl transition shadow-lg shadow-rose-600/20 active:scale-95 cursor-pointer"
                >
                  Ha, O'chirilsin
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 2. GLOBAL RESET SYSTEM DATA MODAL */}
      {showGlobalResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn animate-duration-200" id="global-reset-ask-modal-overlay">
          <div className="bg-gradient-to-br from-[#0c1427] to-[#080d19] border border-rose-500/30 w-full max-w-md rounded-3xl p-6 shadow-2xl relative overflow-hidden text-center flex flex-col gap-5 animate-scaleUp" id="global-reset-ask-modal-box">
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl"></div>
            
            {/* Animated Warning Icon */}
            <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-600/15 border border-rose-500/30 flex items-center justify-center text-rose-500 animate-bounce">
              <AlertCircle size={32} className="stroke-[2.5]" />
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-[#FF4D4D] tracking-wide uppercase">
                Tizimni Qayta Tiklash?
              </h3>
              <p className="text-[10px] font-mono tracking-widest text-[#D4AF37] mt-1 uppercase">
                Barcha ko'rsatkichlarni tozalash
              </p>
            </div>

            <div className="text-xs text-slate-200 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-rose-950/45 text-left">
              <p className="font-bold text-slate-100 mb-1">Xavfli amal!</p>
              Haqiqatan ham kiritilgan barcha darslik testlarini, to'plangan XP ballarni va yechilgan test natijalarini butunlay o'chirib yubormoqchimisiz? Ushbu amal ortga qaytarilmaydi!
            </div>

            <div className="flex gap-3 justify-end mt-2">
              <button
                type="button"
                onClick={() => setShowGlobalResetConfirm(false)}
                className="w-1/2 py-3 bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-850 hover:text-white transition active:scale-95 cursor-pointer"
              >
                Yo'q, Bekor tuzish
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onClearAllData) {
                    onClearAllData();
                  }
                  setShowGlobalResetConfirm(false);
                  setCreationStatus({ type: 'success', msg: "Tizimdagi barcha kiritilgan ma'lumotlar va natijalar butunlay o'chirildi!" });
                  setTimeout(() => setCreationStatus(null), 3000);
                }}
                className="w-1/2 py-3 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs rounded-xl transition shadow-lg shadow-rose-600/20 active:scale-95 cursor-pointer"
              >
                Ha, Barchasini o'chirish
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
