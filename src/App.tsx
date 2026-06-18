/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { QuizCategory, UserProfile, TestResult } from './types';
import { quizCategories } from './data/quizData';
import HomeDashboard from './components/HomeDashboard';
import StatsDashboard from './components/StatsDashboard';
import ProfileCabinet from './components/ProfileCabinet';
import ActiveTest from './components/ActiveTest';
import { db } from './firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { 
  GraduationCap, BarChart2, User, Flame, 
  Award, Sparkles, AlertCircle, Gem, Plus, Receipt, FolderTree, Trash2
} from 'lucide-react';

const STORAGE_KEYS = {
  PROFILE: 'smarttest_user_profile',
  RESULTS: 'smarttest_quiz_results'
};

const DEFAULT_PROFILE: UserProfile = {
  name: 'Ziyoli Talaba',
  avatarSeed: 'indigo-cyber',
  targetAccuracy: 80,
  dailyGoalQuizCount: 2,
  level: 1,
  xp: 35, // starting xp to feel active
  streakDays: 1,
  lastSolvedDate: null,
  totalSolvedQuestions: 0,
  totalCorrectAnswers: 0,
  timeSpentTotal: 0
};

export default function App() {
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [activeTab, setActiveTab] = useState<'tests' | 'stats' | 'profile'>('tests');
  const [activeCategory, setActiveCategory] = useState<QuizCategory | null>(null);
  
  // Custom categories state from paste platform
  const [customCategories, setCustomCategories] = useState<QuizCategory[]>([]);
  
  // ID registration states to satisfy "testga kirishdan oldin idsini so'rasin" requirement
  const [isIdModalOpen, setIsIdModalOpen] = useState(false);
  const [pendingCategory, setPendingCategory] = useState<QuizCategory | null>(null);
  const [enteredStudentId, setEnteredStudentId] = useState<string>('');
  const [activeStudentId, setActiveStudentId] = useState<string>('');
  const [enteredStudentName, setEnteredStudentName] = useState<string>('');
  const [activeStudentName, setActiveStudentName] = useState<string>('');
  const [enteredStudentClass, setEnteredStudentClass] = useState<string>('');
  const [activeStudentClass, setActiveStudentClass] = useState<string>('');
  const [showClearHistoryConfirm, setShowClearHistoryConfirm] = useState(false);

  // Audio state warning placeholder
  const [levelUpAlert, setLevelUpAlert] = useState(false);
  const [firebaseSyncError, setFirebaseSyncError] = useState<string | null>(null);

  const uploadResultToFirestore = async (result: TestResult) => {
    try {
      await addDoc(collection(db, 'testResults'), {
        ...result,
        uploadedAt: serverTimestamp(),
      });
      setFirebaseSyncError(null);
    } catch (error) {
      console.error('Firebase upload failed:', error);
      setFirebaseSyncError('Test natijalari Firebase-ga yuborilmadi. Internetga ulanishni tekshiring.');
    }
  };

  // Restore states from localStorage on startup
  useEffect(() => {
    const rawProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
    const rawResults = localStorage.getItem(STORAGE_KEYS.RESULTS);
    const rawCustomCats = localStorage.getItem('smarttest_custom_categories');
    const savedStudentId = localStorage.getItem('smarttest_saved_student_id');
    const savedStudentName = localStorage.getItem('smarttest_saved_student_name');
    const savedStudentClass = localStorage.getItem('smarttest_saved_student_class');

    if (rawProfile) {
      try {
        setUserProfile(JSON.parse(rawProfile));
      } catch (e) {
        console.error("Error reading profile", e);
      }
    }
    if (rawResults) {
      try {
        setTestResults(JSON.parse(rawResults));
      } catch (e) {
        console.error("Error reading results", e);
      }
    }
    if (rawCustomCats) {
      try {
        setCustomCategories(JSON.parse(rawCustomCats));
      } catch (e) {
        console.error("Error reading custom categories", e);
      }
    }
    if (savedStudentId) {
      setEnteredStudentId(savedStudentId);
    }
    if (savedStudentName) {
      setEnteredStudentName(savedStudentName);
    }
    if (savedStudentClass) {
      setEnteredStudentClass(savedStudentClass);
    }
  }, []);

  // Save changes to profile helper
  const handleUpdateProfile = (updatedProfile: UserProfile) => {
    setUserProfile(updatedProfile);
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updatedProfile));
  };

  // Clear data functionality (including custom tests and cached IDs)
  const handleClearHistory = () => {
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
    localStorage.removeItem(STORAGE_KEYS.RESULTS);
    localStorage.removeItem('smarttest_custom_categories');
    localStorage.removeItem('smarttest_saved_student_id');
    localStorage.removeItem('smarttest_saved_student_name');
    localStorage.removeItem('smarttest_saved_student_class');
    
    setUserProfile({ ...DEFAULT_PROFILE, name: 'Ziyoli Talaba' });
    setTestResults([]);
    setCustomCategories([]);
    setEnteredStudentId('');
    setActiveStudentId('');
    setEnteredStudentName('');
    setActiveStudentName('');
    setEnteredStudentClass('');
    setActiveStudentClass('');
    setActiveTab('tests');
    setActiveCategory(null);
  };

  // Persists custom copy-pasted category
  const handleAddCustomCategory = (newCat: QuizCategory) => {
    const updated = [newCat, ...customCategories];
    setCustomCategories(updated);
    localStorage.setItem('smarttest_custom_categories', JSON.stringify(updated));
  };

  // Deletes custom copy-pasted category
  const handleDeleteCustomCategory = (categoryId: string) => {
    const updated = customCategories.filter(cat => cat.id !== categoryId);
    setCustomCategories(updated);
    localStorage.setItem('smarttest_custom_categories', JSON.stringify(updated));
  };

  // Updates/Edits custom copy-pasted category
  const handleEditCustomCategory = (updatedCat: QuizCategory) => {
    const updated = customCategories.map(cat => cat.id === updatedCat.id ? updatedCat : cat);
    setCustomCategories(updated);
    localStorage.setItem('smarttest_custom_categories', JSON.stringify(updated));
  };

  // Set selected category with preceding student ID check
  const handleInitSelectCategory = (cat: QuizCategory) => {
    setPendingCategory(cat);
    setIsIdModalOpen(true);
  };

  // Executes and activates active test after ID submission
  const handleConfirmStudentId = (studentId: string, studentName: string, studentClass: string) => {
    const validatedId = studentId.trim() || 'SINOV-TALABA';
    const validatedName = studentName.trim() || 'Ziyoli Talaba';
    const validatedClass = studentClass.trim() || 'Noma\'lum';
    
    setActiveStudentId(validatedId);
    setEnteredStudentId(validatedId);
    setActiveStudentName(validatedName);
    setEnteredStudentName(validatedName);
    setActiveStudentClass(validatedClass);
    setEnteredStudentClass(validatedClass);
    
    localStorage.setItem('smarttest_saved_student_id', validatedId);
    localStorage.setItem('smarttest_saved_student_name', validatedName);
    localStorage.setItem('smarttest_saved_student_class', validatedClass);

    // Sync with User Profile name as well so it looks real
    setUserProfile(prev => {
      const updated = { ...prev, name: validatedName };
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
      return updated;
    });
    
    setIsIdModalOpen(false);
    if (pendingCategory) {
      setActiveCategory(pendingCategory);
      setPendingCategory(null);
    }
  };

  // Saving final test results & gamification XP leveling
  const handleSaveResult = (newResult: TestResult) => {
    const resultWithStudentId: TestResult = {
      ...newResult,
      studentId: activeStudentId || 'STUDENT-ANON',
      studentName: activeStudentName || 'Ziyoli Talaba',
      studentClass: activeStudentClass || 'Noma\'lum'
    };
    const updatedResults = [resultWithStudentId, ...testResults];
    setTestResults(updatedResults);
    localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify(updatedResults));

    // Calculate level up and XP
    let addedXp = newResult.pointsGained;
    let currentXp = userProfile.xp + addedXp;
    let currentLvl = userProfile.level;

    // Level up happens for every 100 XP points!
    const targetXpForNextLvl = currentLvl * 100;
    let didLevelUp = false;

    if (currentXp >= targetXpForNextLvl) {
      currentLvl += 1;
      didLevelUp = true;
    }

    // Days streak solver base
    const todayStr = new Date().toISOString().split('T')[0];
    let newStreak = userProfile.streakDays;
    
    if (userProfile.lastSolvedDate) {
      if (userProfile.lastSolvedDate !== todayStr) {
        // Did they solve yesterday? If yes, keep building; if too old, reset
        const lastDate = new Date(userProfile.lastSolvedDate);
        const diffTime = Math.abs(new Date(todayStr).getTime() - lastDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          newStreak += 1;
        } else if (diffDays > 1) {
          newStreak = 1;
        }
      }
    } else {
      newStreak = 1;
    }

    const updatedProfile: UserProfile = {
      ...userProfile,
      xp: currentXp,
      level: currentLvl,
      streakDays: newStreak,
      lastSolvedDate: todayStr,
      totalSolvedQuestions: userProfile.totalSolvedQuestions + newResult.totalQuestions,
      totalCorrectAnswers: userProfile.totalCorrectAnswers + newResult.correctAnswers,
      timeSpentTotal: userProfile.timeSpentTotal + (newResult.avgTimePerQuestion * newResult.totalQuestions)
    };

    handleUpdateProfile(updatedProfile);
    uploadResultToFirestore(resultWithStudentId);

    if (didLevelUp) {
      setLevelUpAlert(true);
      setTimeout(() => setLevelUpAlert(false), 5000);
    }
  };

  return (
    <div className="min-h-screen bg-[#070D19] text-slate-100 flex flex-col font-sans relative antialiased" id="app-viewport">
      {/* Absolute ambient atmosphere backdrop glows */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-slate-900/45 to-transparent pointer-events-none z-0"></div>
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none z-0"></div>
      <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl pointer-events-none z-0"></div>

      {/* TOP HEADER STATUS PANEL (VISIBLE ON BOTH MOBILE & DESKTOP) */}
      <header className="sticky top-0 z-40 bg-[#070D19]/90 backdrop-blur-md border-b border-slate-800/80 px-4 md:px-8 py-3.5" id="app-main-header">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4" id="header-bar-aligner">
          
          {/* Logo Brand with custom display typography */}
          <div className="flex items-center gap-2.5 cursor-pointer shrink-0" onClick={() => { setActiveCategory(null); setActiveTab('tests'); }} id="logo-block">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center border border-indigo-400/20 font-bold text-[#D4AF37] shadow-lg shadow-indigo-600/10">
              <GraduationCap size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-200 tracking-tight">SmartTest</h1>
              <span className="text-[9px] uppercase font-mono tracking-widest text-[#D4AF37] block mt-[-2px]">REAL-TIME ANALYTICS</span>
            </div>
          </div>

          {/* DESKTOP HORIZONTAL NAVIGATION (COMPUTELLAR UCHUN ASOSIY NAVIGATSIYA) */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-900/60 border border-slate-800/60 p-1 rounded-xl" id="desktop-horizontal-nav">
            <button
              onClick={() => { setActiveCategory(null); setActiveTab('tests'); }}
              disabled={!!activeCategory}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition cursor-pointer font-sans ${
                activeTab === 'tests' && !activeCategory
                  ? 'bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 shadow-inner'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
              } ${activeCategory ? 'opacity-50 cursor-not-allowed' : ''}`}
              id="desktop-nav-btn-tests"
            >
              Testlar va Fanlar
            </button>

            <button
              onClick={() => { setActiveCategory(null); setActiveTab('stats'); }}
              disabled={!!activeCategory}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition cursor-pointer font-sans ${
                activeTab === 'stats' && !activeCategory
                  ? 'bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 shadow-inner'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
              } ${activeCategory ? 'opacity-50 cursor-not-allowed' : ''}`}
              id="desktop-nav-btn-stats"
            >
              Statistika va Tahlillar
            </button>

            <button
              onClick={() => { setActiveCategory(null); setActiveTab('profile'); }}
              disabled={!!activeCategory}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition cursor-pointer font-sans ${
                activeTab === 'profile' && !activeCategory
                  ? 'bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 shadow-inner'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
              } ${activeCategory ? 'opacity-50 cursor-not-allowed' : ''}`}
              id="desktop-nav-btn-profile"
            >
              Shaxsiy Kabinet
            </button>
          </nav>

          {/* User Quick Info Badge indicators */}
          <div className="flex items-center gap-3 shrink-0" id="quick-indicators">
            
            {/* Streak count flames */}
            <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 py-1.5 px-3 rounded-full text-xs font-mono font-bold text-amber-400 shadow-sm" title="Kunlik munosabat zanjiri">
              <Flame size={14} className="fill-amber-400/10 animate-bounce" />
              <span className="hidden sm:inline text-[9px] text-amber-500/80 uppercase font-sans tracking-wide">STREAK: </span>
              <span>{userProfile.streakDays} KUN</span>
            </div>

            {/* Exp stats level bar pill */}
            <div className="bg-slate-900 border border-slate-800 py-1.5 px-3 rounded-full text-xs flex items-center gap-2 font-mono shrink-0">
              <span className="text-slate-400 font-bold">LVL {userProfile.level}</span>
              <div className="w-12 h-1.5 bg-slate-850 rounded-full overflow-hidden">
                <div 
                  className="bg-indigo-500 h-full rounded-full transition-all duration-300" 
                  style={{ width: `${userProfile.xp % 100}%` }}
                />
              </div>
              <span className="text-indigo-400 font-bold">{userProfile.xp} XP</span>
            </div>

            {/* Clear History button in header for extra convenience on computer */}
            <button
              onClick={() => {
                setShowClearHistoryConfirm(true);
              }}
              className="hidden lg:flex items-center justify-center p-2 rounded-xl text-rose-500 hover:text-rose-400 hover:bg-rose-950/20 border border-transparent hover:border-rose-900/30 transition cursor-pointer"
              title="Barcha ma'lumotlarni tozalash"
              id="header-clear-btn"
            >
              <Trash2 size={16} />
            </button>

          </div>

        </div>
      </header>

      {firebaseSyncError && (
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-2">
          <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 text-rose-200 px-4 py-3 text-sm flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{firebaseSyncError}</span>
          </div>
        </div>
      )}

      {/* GAMIFICATION LEVEL UP POPUP ALERT */}
      {levelUpAlert && (
        <div className="fixed top-20 inset-x-4 max-w-sm mx-auto z-50 bg-gradient-to-r from-indigo-950 to-slate-900 border-2 border-[#D4AF37] p-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-bounce" id="level-alert">
          <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/10 flex items-center justify-center text-2xl border border-[#D4AF37]/30 shrink-0 text-[#D4AF37]">
            👑
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-white flex items-center gap-1">
              <span>YANGI DARAJA MARRASI!</span>
              <Sparkles size={14} className="text-[#D4AF37]" />
            </h4>
            <p className="text-xs text-slate-300 mt-0.5">Tasanno! Darajangiz muvaffaqiyatli ravishda <strong>{userProfile.level}-Lvl</strong>ga ko'tarildi!</p>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER LAYOUT WITHOUT SIDEBAR - DESKTOP OPTIMIZED */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-8 py-6 relative z-10 flex flex-col gap-6" id="main-layout-container">
        
        {/* MAIN VIEWPORT COMPONENT */}
        <main className="flex-1 min-w-0 animate-fadeIn" id="main-content-scroll">
          
          {/* DESKTOP COMPACT VISUAL PROGRESS STATUS CARD (XP, LEVEL & STREAK DETAILS FOR COMPUTER CLIENTS) */}
          {!activeCategory && (
            <div className="hidden md:flex items-center justify-between bg-slate-900/60 border border-slate-850 backdrop-blur-md rounded-2xl p-4 mb-3 shadow-md transition duration-200" id="desktop-profile-status-bar">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-lg border border-indigo-500/15 shadow-inner">
                  👋
                </div>
                <div>
                  <p className="text-sm font-extrabold text-slate-200">Xush kelibsiz, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-white">{userProfile.name}</span>!</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[9.5px] text-[#D4AF37] font-mono font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800 uppercase tracking-wider">TALABA KODI: {activeStudentId || enteredStudentId || "MAKTAB-SINOV"}</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs text-slate-400 font-medium">SmartTest Kompyuter Tizimi</p>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">Barcha statistik ma'lumotlar real vaqtda yangilanadi</p>
              </div>
            </div>
          )}

          {/* If a test is active, render Test Solving Area, otherwise standard tabs */}
          {activeCategory ? (
            <div className="flex flex-col gap-4">
              <div className="bg-slate-905 p-3 rounded-xl border border-slate-800 text-xs text-[#D4AF37] font-mono flex justify-between items-center bg-slate-900/60" id="active-session-id-header">
                <span>FAOL SEANS • TIZIM ID: <strong className="text-white bg-slate-950 px-2 py-0.5 rounded border border-slate-800">{activeStudentId}</strong></span>
                <span className="text-[10px] text-slate-400">O'quvchi ma'lumotlari real vaqtda tahlil qilinmoqda</span>
              </div>
              
              <ActiveTest 
                category={activeCategory} 
                userProfile={userProfile}
                onBack={() => setActiveCategory(null)}
                onSaveResult={handleSaveResult}
              />
            </div>
          ) : (
            <div id="tabs-pane-navigator">
              {activeTab === 'tests' && (
                <HomeDashboard 
                  categories={[...quizCategories, ...customCategories]}
                  userProfile={userProfile}
                  testResults={testResults}
                  onSelectCategory={handleInitSelectCategory}
                  onAddCustomCategory={handleAddCustomCategory}
                  onDeleteCustomCategory={handleDeleteCustomCategory}
                  onEditCustomCategory={handleEditCustomCategory}
                  onClearAllData={handleClearHistory}
                />
              )}

              {activeTab === 'stats' && (
                <StatsDashboard 
                  testResults={testResults}
                  userProfile={userProfile}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileCabinet 
                  userProfile={userProfile}
                  testResults={testResults}
                  onUpdateProfile={handleUpdateProfile}
                  onClearHistory={handleClearHistory}
                />
              )}
            </div>
          )}

        </main>
      </div>

      {/* BOTTOM MOBILE RESPONSIVE NAVIGATION BAR CONTAINER  */}
      {!activeCategory && (
        <footer className="bg-slate-950/95 sticky bottom-0 z-40 border-t border-slate-850 px-4 py-2 md:hidden" id="mobile-bottom-nav">
          <div className="max-w-lg mx-auto flex items-center justify-around" id="footer-buttons-wrapper">
            
            {/* Tab 1: Quizzes / Home */}
            <button
              onClick={() => setActiveTab('tests')}
              className={`flex flex-col items-center gap-1.5 py-1.5 px-4 rounded-xl transition cursor-pointer ${
                activeTab === 'tests' 
                ? 'text-indigo-400 font-semibold' 
                : 'text-slate-400 hover:text-slate-200'
              }`}
              id="footer-btn-tests"
            >
              <GraduationCap size={20} className={activeTab === 'tests' ? 'scale-105 transition' : ''} />
              <span className="text-[10px] uppercase font-mono tracking-wider">Testlar</span>
            </button>

            {/* Tab 2: Statistics */}
            <button
              onClick={() => setActiveTab('stats')}
              className={`flex flex-col items-center gap-1.5 py-1.5 px-4 rounded-xl transition cursor-pointer ${
                activeTab === 'stats' 
                ? 'text-indigo-400 font-semibold' 
                : 'text-slate-400 hover:text-slate-200'
              }`}
              id="footer-btn-stats"
            >
              <BarChart2 size={20} className={activeTab === 'stats' ? 'scale-105 transition' : ''} />
              <span className="text-[10px] uppercase font-mono tracking-wider">Tahlillar</span>
            </button>

            {/* Tab 3: Personal Cabinet */}
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex flex-col items-center gap-1.5 py-1.5 px-4 rounded-xl transition cursor-pointer ${
                activeTab === 'profile' 
                ? 'text-indigo-400 font-semibold' 
                : 'text-slate-400 hover:text-slate-200'
              }`}
              id="footer-btn-profile"
            >
              <User size={20} className={activeTab === 'profile' ? 'scale-105 transition' : ''} />
              <span className="text-[10px] uppercase font-mono tracking-wider">Kabinet</span>
            </button>

          </div>
        </footer>
      )}

      {/* FOOTER GENERAL GREETINGS FOR LARGE SCREENS ONLY */}
      <footer className="text-center text-[11px] text-slate-500 py-6 border-t border-slate-900/40 bg-slate-950/20 mt-12 mb-4 hidden md:block" id="desktop-footer">
        <p>© 2026 SmartTest Mobil va Web platformasi. Ilm izlashdan to'xtamang!</p>
        <p className="mt-1">Foydalanuvchi ma'lumotlari mahalliy keshda (localStorage) xavfsiz saqlanadi.</p>
      </footer>

      {/* 🔐 STUDENT ID REGISTRATION POPUP MODAL */}
      {isIdModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn" id="student-id-modal-overlay">
          <div className="bg-gradient-to-br from-[#0c1427] to-[#080d19] border border-blue-900/50 w-full max-w-md rounded-3xl p-6 shadow-2xl relative overflow-hidden" id="student-id-modal-container">
            {/* Subtle brand glow inside modal */}
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-indigo-600/10 rounded-full blur-2xl"></div>
            
            <div className="relative z-10 flex flex-col gap-4">
              
              {/* Modal header */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/20 flex items-center justify-center text-[#D4AF37]">
                  🔐
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">Testga Kirish Ruxsati</h3>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#D4AF37]">Xavfsiz identifikatsiya</p>
                </div>
              </div>

              {/* Informative text */}
              <div className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3.5 rounded-xl border border-slate-850">
                <p>Iltimos, fan bo'yicha test topshirishni boshlashdan avval o'zingizning <strong>O'quvchi ID raqami</strong> yoki <strong>Guruh paroli</strong>ni kiriting. Ushbu ID hakamlik va real vaqt tahlillarida saqlab qolinadi:</p>
              </div>

              {/* ID Input Form wrapper (supports hit Enter) */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const elements = e.currentTarget.elements;
                  const nameVal = (elements.namedItem('studentNameInput') as HTMLInputElement)?.value || '';
                  const classVal = (elements.namedItem('studentClassInput') as HTMLSelectElement)?.value || '';
                  const idVal = (elements.namedItem('studentIdInput') as HTMLInputElement)?.value || '';
                  handleConfirmStudentId(idVal, nameVal, classVal);
                }}
                className="flex flex-col gap-4"
              >
                <div>
                  <label htmlFor="studentNameInput" className="text-xs font-bold text-slate-300 block mb-1.5 flex items-center gap-1.5 font-mono">
                    <User size={13} className="text-[#D4AF37]" />
                    Ismingiz va familiyangizni kiriting:
                  </label>
                  <input 
                    type="text" 
                    id="studentNameInput"
                    name="studentNameInput"
                    required
                    defaultValue={enteredStudentName || (userProfile.name !== 'Ziyoli Talaba' ? userProfile.name : '')}
                    placeholder="Masalan: Asilbek Olimov"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                    autoFocus
                  />
                </div>

                <div>
                  <label htmlFor="studentClassInput" className="text-xs font-bold text-slate-300 block mb-1.5 flex items-center gap-1.5 font-mono">
                    <GraduationCap size={14} className="text-[#D4AF37]" />
                    Sinfingizni tanlang:
                  </label>
                  <select 
                    id="studentClassInput"
                    name="studentClassInput"
                    required
                    defaultValue={enteredStudentClass || "9-sinf"}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition cursor-pointer"
                  >
                    <option value="" disabled>-- Sinfni tanlang --</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(n => (
                      <option key={n} value={`${n}-sinf`}>{n}-sinf</option>
                    ))}
                    <option value="Litsey / Kollej">Litsey / Kollej</option>
                    <option value="Talaba">Oliy ta'lim (Talaba)</option>
                    <option value="Mustaqil">Mustaqil o'rganuvchi</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="studentIdInput" className="text-xs font-bold text-slate-400 block mb-1.5 flex items-center gap-1.5 font-mono">
                    <span className="text-xs text-[#D4AF37]">🆔</span>
                    ID raqami yoki Guruh paroli (Ixtiyoriy):
                  </label>
                  <input 
                    type="text" 
                    id="studentIdInput"
                    name="studentIdInput"
                    defaultValue={enteredStudentId}
                    placeholder="Masalan: STUDENT-33, ALGORITM-2026..."
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition font-mono uppercase"
                  />
                </div>

                {/* Modal actions */}
                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsIdModalOpen(false);
                      setPendingCategory(null);
                    }}
                    className="px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-850 hover:text-white transition cursor-pointer"
                  >
                    Bekor qilish
                  </button>

                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 font-bold text-xs text-white rounded-xl shadow-lg shadow-indigo-600/15 cursor-pointer"
                    id="btn-confirm-student-id"
                  >
                    Tizimga kirish va Boshlash
                  </button>
                </div>
              </form>

            </div>
          </div>
        </div>
      )}

      {/* CUSTOM CONFIRMATION DIALOG MODAL */}
      {showClearHistoryConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn" id="custom-global-confirm-overlay">
          <div className="bg-gradient-to-br from-[#0c1427] to-[#080d19] border border-rose-900/40 w-full max-w-sm rounded-3xl p-6 shadow-2xl relative overflow-hidden" id="custom-global-confirm-box">
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-rose-600/5 rounded-full blur-2xl"></div>
            
            <div className="relative z-10 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500">
                  <Trash2 size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">Tizimni Tozalash</h3>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-rose-400">Ishonchingiz komilmi?</p>
                </div>
              </div>

              <div className="text-xs text-slate-300 leading-normal bg-slate-900/40 p-3.5 rounded-xl border border-slate-850">
                <p>Barcha ma'lumotlarni, o'zingiz kiritgan kastom imtihonlarni va barcha yechilish natijalari tarixini butunlay o'chirib yuborishni xohlaysizmi? Ushbu amal ortga qaytarilmaydi!</p>
              </div>

              <div className="flex gap-2.5 justify-end">
                <button
                  type="button"
                  onClick={() => setShowClearHistoryConfirm(false)}
                  className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-850 hover:text-white transition cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleClearHistory();
                    setShowClearHistoryConfirm(false);
                  }}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-600/15 cursor-pointer animate-pulse"
                >
                  Ha, Tozalansin
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
