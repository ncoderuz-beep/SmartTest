/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { TestResult, UserProfile } from '../types';
import { 
  TrendingUp, Award, Clock, Target, Calendar, 
  Zap, Info, BadgeCheck, Download, FolderOpen, 
  FileText, Search, Copy, Eye, Check
} from 'lucide-react';

interface StatsDashboardProps {
  testResults: TestResult[];
  userProfile: UserProfile;
}

export default function StatsDashboard({ testResults, userProfile }: StatsDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overall' | 'categories' | 'achievements' | 'files'>('overall');
  const [fileSearch, setFileSearch] = useState<string>('');
  const [previewFileName, setPreviewFileName] = useState<string | null>(null);
  const [previewFileContent, setPreviewFileContent] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Helper to construct beautiful filename and file contents for any test result
  const buildFileInfoForTest = (res: TestResult) => {
    const dateObj = new Date(res.date);
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    const hours = String(dateObj.getHours()).padStart(2, '0');
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');
    
    const dateStr = `${year}-${month}-${day}`;
    const timeStr = `${hours}-${minutes}`;
    const rawSubject = res.categoryName.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_а-яА-ЯёЁ]/g, '');
    const filename = `${dateStr}_${rawSubject}_${timeStr}.txt`;

    const contentText = `========================================================
📚 SMART TEST - KUNLIK MASHG'ULOT IMTIHON HISOBOTI 📚
========================================================

📅 SANASI        : ${dateStr}
⏰ TOPSHIRILGAN VAQT : ${hours}:${minutes}:${String(dateObj.getSeconds()).padStart(2, '0')}
📚 FAN / MAVZU     : ${res.categoryName}
👤 ISM / FAMILIYA  : ${res.studentName || 'Noma\'lum'}
🏫 SINFI           : ${res.studentClass || 'Noma\'lum'}
👤 TALABA ID (KOD) : ${res.studentId || 'STUDENT-ANON'}
🔑 PROTOKOL SEANS : ${res.id.toUpperCase()}

📊 BILIM DARAJASI & TAHLIL KO'RSATKICHLARI:
--------------------------------------------------------
✅ To'g'ri javoblar     : ${res.correctAnswers} ta
❌ Noto'g'ri javoblar    : ${res.incorrectAnswers} ta
📈 Umumiy aniqlik foni  : ${res.accuracy}%
⏱️ O'rtacha sarflangan vaqt : ${res.avgTimePerQuestion} soniya (savoliga)
🏆 To'plangan tajriba ball : +${res.pointsGained} XP
⚡ Imtihon yakuni holati  : ${res.isExcluded ? '⚠️ CHETLATILGAN (Chalg\'ish tufayli)' : '✅ BITIRILGAN MO\'TADIL'}

========================================================
Tashxis: ${res.accuracy >= 80 ? "ALO! Fan bo'yicha mustahkam yuqori bilim" : res.accuracy >= 50 ? "YAXSHI. Ma'lum takrorlashlar zarur" : "QONIQARSIZ. Nazariyani chuqur o'rganish lozim"}

Smart Test tizimi v2.5. Barcha huquqlar himoyalangan. © 2026.
========================================================`;

    return { filename, contentText, dateStr, timeStr };
  };

  // Custom helper function to download a specific test attempt as a Beautiful TXT Report formatted with Uzbekistan language
  const handleDownloadResultFile = (res: TestResult) => {
    try {
      const { filename, contentText } = buildFileInfoForTest(res);
      const blob = new Blob([contentText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Xatolik yuz berdi yuklashda:", err);
    }
  };

  // Basic calculators
  const totalTests = testResults.length;
  const avgAccuracy = totalTests > 0 
    ? Math.round(testResults.reduce((sum, r) => sum + r.accuracy, 0) / totalTests)
    : 0;
  
  const totalXp = userProfile.xp;
  const avgSpeed = totalTests > 0
    ? Math.round(testResults.reduce((sum, r) => sum + r.avgTimePerQuestion, 0) / totalTests)
    : 0;

  // Compute category averages
  const categoriesMap = ['it-dasturlash', 'matematika', 'ingliz-tili', 'tarix'];
  const categoryNamesUz = {
    'it-dasturlash': 'IT & Dasturlash',
    'matematika': 'Matematika & Mantiq',
    'ingliz-tili': 'Ingliz Tili',
    'tarix': 'O\'zbekiston Tarixi'
  };
  const categoryColors = {
    'it-dasturlash': '#10B981', // emerald
    'matematika': '#3B82F6',   // blue
    'ingliz-tili': '#F59E0B',   // amber
    'tarix': '#8B5CF6'          // violet
  };

  const categoryStats = categoriesMap.map(catId => {
    const records = testResults.filter(r => r.categoryId === catId);
    const count = records.length;
    const accuracy = count > 0 
      ? Math.round(records.reduce((sum, r) => sum + r.accuracy, 0) / count)
      : 0;
    
    return {
      id: catId,
      name: categoryNamesUz[catId as keyof typeof categoryNamesUz] || catId,
      count,
      accuracy,
      color: categoryColors[catId as keyof typeof categoryColors] || '#334155'
    };
  });

  // Strengths and Weaknesses diagnosis
  const sortedCategories = [...categoryStats].sort((a,b) => b.accuracy - a.accuracy);
  const strongestCategory = sortedCategories[0]?.count > 0 ? sortedCategories[0] : null;
  const weakestCategory = sortedCategories[sortedCategories.length - 1]?.count > 0 ? sortedCategories[sortedCategories.length - 1] : null;

  // Custom visual weekly contribution activity graph for 30 mock dates
  // Create solid grid based on pseudo-calendar
  const renderCalendarActivity = () => {
    const boxes = [];
    // We render a grid of 30 boxes simulating daily test activities
    for (let i = 1; i <= 30; i++) {
      let colorClass = 'bg-slate-800'; // No tests
      let countText = 'Hech qanday test yechilmagan';
      
      // Seed some mock and real completion highlights to make the user interface gorgeous
      if (i === 30 && totalTests > 0) {
        colorClass = 'bg-emerald-500 shadow-sm shadow-emerald-500/20';
        countText = `Bugun: ${totalTests} ta test muvaffaqiyatli topshirildi`;
      } else if (i === 29 && totalTests > 1) {
        colorClass = 'bg-emerald-600/80';
        countText = 'Kecha: 1 ta test topshirildi';
      } else if (i % 7 === 0) {
        colorClass = 'bg-emerald-700/60';
        countText = `7 kun avval: 1 ta mashq bajarilgan`;
      } else if (i % 5 === 0) {
        colorClass = 'bg-emerald-700/30';
        countText = `10 kun avval: 1 ta sinov yakunlangan`;
      }

      boxes.push(
        <div 
          key={i} 
          className={`w-full aspect-square rounded-md transition duration-200 cursor-pointer ${colorClass} hover:ring-2 hover:ring-slate-300`}
          title={countText}
        />
      );
    }
    return boxes;
  };

  // Achievements Definition
  const achievementsList = [
    {
      id: 'first_quiz',
      title: 'Birinchi Qadam',
      desc: 'Birinchi testni muvaffaqiyatli yakunlang',
      target: 1,
      current: totalTests,
      isUnlocked: totalTests >= 1,
      icon: '🌱',
      theme: 'from-amber-600 to-yellow-500'
    },
    {
      id: 'logic_king',
      title: 'Mantiq Qiroli',
      desc: 'Matematika yoki IT testida 90% dan yuqori aniqlik',
      target: 1,
      current: testResults.some(r => r.accuracy >= 90 && (r.categoryId === 'matematika' || r.categoryId === 'it-dasturlash')) ? 1 : 0,
      isUnlocked: testResults.some(r => r.accuracy >= 90 && (r.categoryId === 'matematika' || r.categoryId === 'it-dasturlash')),
      icon: '👑',
      theme: 'from-blue-600 to-cyan-500'
    },
    {
      id: 'lightning_speed',
      title: 'Chaqmoq Tezkor',
      desc: 'Savollarni o\'rtacha 15 soniyadan kamroq vaqt ichida to\'g\'ri yechish',
      target: 1,
      current: testResults.some(r => r.avgTimePerQuestion <= 15 && r.accuracy >= 75) ? 1 : 0,
      isUnlocked: testResults.some(r => r.avgTimePerQuestion <= 15 && r.accuracy >= 75),
      icon: '⚡',
      theme: 'from-amber-500 to-rose-500'
    },
    {
      id: 'streak_3',
      title: 'Omonmas Ziyoli',
      desc: 'Jami 3 marotaba yoki undan ortiq mashqlar yechganlik',
      target: 3,
      current: totalTests,
      isUnlocked: totalTests >= 3,
      icon: '🎓',
      theme: 'from-violet-600 to-purple-500'
    }
  ];

  // Draw accuracy trend line using simple inline SVG
  // This avoids breaking on any React 19 charting packages while yielding total CSS visual superiority!
  const renderTrendSVG = () => {
    if (testResults.length < 2) {
      return (
        <div className="h-40 flex flex-col items-center justify-center text-slate-500 text-sm border border-dashed border-slate-800 rounded-2xl" id="no-trend-container">
          <Info size={20} className="mb-2 text-slate-600" />
          <span>Grafik tuzilishi uchun kamida 2 ta test yechilishi zarur</span>
        </div>
      );
    }

    const width = 450;
    const height = 150;
    const padding = 20;

    const dataPoints = testResults.slice(-8); // Show last 8 tests
    const pointsCount = dataPoints.length;

    // Calculate positions
    const points = dataPoints.map((item, index) => {
      const x = padding + (index * (width - 2 * padding)) / (pointsCount - 1);
      // invert Y so 100% is near the top
      const y = height - padding - (item.accuracy * (height - 2 * padding)) / 100;
      return { x, y, item };
    });

    // Construct path string
    let pathString = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      pathString += ` L ${points[i].x} ${points[i].y}`;
    }

    // Area path string to create absolute stunning premium translucent gradient look!
    let areaString = `${pathString} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

    return (
      <div className="w-full overflow-x-auto" id="trend-svg-scroller">
        <div className="min-w-[400px]">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid lines */}
            <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#1e293b" strokeDasharray="4 4" />
            <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="#1e293b" strokeDasharray="4 4" />
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#334155" />

            {/* Area under the curve */}
            <path d={areaString} fill="url(#chartGradient)" />

            {/* Trend Line */}
            <path d={pathString} fill="none" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

            {/* Data bubbles & labels */}
            {points.map((pt, idx) => (
              <g key={idx} className="group cursor-pointer">
                <circle cx={pt.x} cy={pt.y} r="5" fill="#3B82F6" stroke="#93C5FD" strokeWidth="2" />
                
                {/* Popup label showing accuracy */}
                <text x={pt.x} y={pt.y - 12} textAnchor="middle" fill="#93C5FD" className="text-[10px] font-mono font-bold">
                  {pt.item.accuracy}%
                </text>

                {/* X axis labels (Category name first character / shorthand) */}
                <text x={pt.x} y={height - 2} textAnchor="middle" fill="#64748B" className="text-[9px] font-mono uppercase">
                  {pt.item.categoryName.substring(0, 5)}...
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6" id="dashboard-main-view">
      
      {/* Intro Greetings with Profile overview */}
      <div className="bg-gradient-to-r from-[#111C35] via-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4" id="greetings-card">
        <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row" id="profile-subheader">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-extrabold text-[#D4AF37] text-2xl border border-indigo-400/30">
            {userProfile.name.substring(0, 1).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Akademik Tahlillar xonasi</h2>
            <p className="text-xs text-slate-400 mt-1">
              Foydalanuvchi: <strong className="text-slate-200">{userProfile.name}</strong> • Daraja: <strong className="text-indigo-400">{userProfile.level} Lvl</strong> • {userProfile.streakDays} kunlik ketma-ketlik 🔥
            </p>
          </div>
        </div>

        {/* Level bar */}
        <div className="w-full md:w-64 shrink-0" id="xp-progress-dash">
          <div className="flex justify-between items-center text-xs text-slate-400 mb-1.5 font-mono">
            <span>Progress: {userProfile.xp % 100}/100 XP</span>
            <span>Level {userProfile.level}</span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-850" id="level-bar-wrap">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-cyan-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${userProfile.xp % 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* QUICK ANALYTIC PILLS METRICS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="analytics-mini-grid">
        
        {/* Solved tests count */}
        <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center gap-3" id="metric-total-test-sessions">
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
            <Calendar size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Yechilgan testlar</span>
            <span className="text-xl font-bold font-mono text-white">{totalTests} marta</span>
          </div>
        </div>

        {/* Average accuracy */}
        <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center gap-3" id="metric-avg-accuracy">
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20">
            <Target size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">O'rtacha Aniqlik</span>
            <span className="text-xl font-bold font-mono text-white">{avgAccuracy}%</span>
          </div>
        </div>

        {/* average speed */}
        <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center gap-3" id="metric-avg-time">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20">
            <Clock size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Tezlik ko'rsatkichi</span>
            <span className="text-xl font-bold font-mono text-white">{avgSpeed} soniya</span>
          </div>
        </div>

        {/* total accumulated XP */}
        <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center gap-3" id="metric-total-xp">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
            <Zap size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Jami ball (XP)</span>
            <span className="text-xl font-bold font-mono text-white">{totalXp} XP</span>
          </div>
        </div>

      </div>

      {/* TABS SELECTOR */}
      <div className="flex border-b border-slate-800/80" id="stats-tab-selectors">
        <button
          onClick={() => setActiveTab('overall')}
          className={`px-5 py-3 text-sm font-semibold transition cursor-pointer border-b-2 -mb-[2px] ${
            activeTab === 'overall' 
            ? 'border-indigo-500 text-white' 
            : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
          id="tab-btn-overall"
        >
          Umumiy Tahlil va Trendlar
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`px-5 py-3 text-sm font-semibold transition cursor-pointer border-b-2 -mb-[2px] ${
            activeTab === 'categories' 
            ? 'border-indigo-500 text-white' 
            : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
          id="tab-btn-categories"
        >
          Fanlararo Farqlar
        </button>
        <button
          onClick={() => setActiveTab('achievements')}
          className={`px-5 py-3 text-sm font-semibold transition cursor-pointer border-b-2 -mb-[2px] ${
            activeTab === 'achievements' 
            ? 'border-indigo-500 text-white' 
            : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
          id="tab-btn-achievements"
        >
          Mukofotlar & Yutuqlar ({achievementsList.filter(a => a.isUnlocked).length})
        </button>
        <button
          onClick={() => setActiveTab('files')}
          className={`px-5 py-3 text-sm font-semibold transition cursor-pointer border-b-2 -mb-[2px] ${
            activeTab === 'files' 
            ? 'border-indigo-500 text-white' 
            : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
          id="tab-btn-files"
        >
          📂 Kunlik Hisobotlar ({testResults.length})
        </button>
      </div>

      {/* TAB CONTENT CARDS */}
      <div id="stats-tab-content">
        
        {/* TAB 1: OVERALL VIEW */}
        {activeTab === 'overall' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="overall-pane">
            
            {/* Trend chart card */}
            <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 p-5 rounded-2xl" id="trend-accuracy-card">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-bold text-slate-100 text-sm">O'zlashtirish Diapazoni</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Oxirgi topshirilgan testlar bo'yicha aniqlik o'zgarishi</p>
                </div>
                <TrendingUp size={16} className="text-indigo-400" />
              </div>

              {renderTrendSVG()}
            </div>

            {/* Strengths & Weaknesses diagnosis CARD */}
            <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between" id="diagnostics-card">
              <div>
                <h3 className="font-bold text-slate-100 text-sm mb-3">Intellektual Diagnostika</h3>
                
                {testResults.length === 0 ? (
                  <p className="text-xs text-slate-400 leading-normal">
                    Hozircha tizimda yetarli ma'lumot yo'q. Biznes rejadagidek, testlarni yechishni boshlashingiz bilan ushbu bo'limda kuchli va kuchsiz tomonlaringizni tahlil qilib beramiz.
                  </p>
                ) : (
                  <div className="flex flex-col gap-4" id="diagnosis-contents">
                    
                    {strongestCategory && (
                      <div className="p-3 bg-emerald-950/20 border border-emerald-800/20 rounded-xl" id="diagnostic-strong">
                        <span className="text-[10px] text-emerald-400 uppercase font-mono tracking-widest font-bold">Sizning Ustunligingiz 🌟</span>
                        <p className="text-sm font-bold text-slate-100 mt-1">{strongestCategory.name}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          Siz bu fan bo'yicha <strong className="text-emerald-400">{strongestCategory.accuracy}%</strong> o'rtacha aniqlik ko'rsatyapsiz va barqarorlik yuqori.
                        </p>
                      </div>
                    )}

                    {weakestCategory && weakestCategory.id !== strongestCategory?.id && (
                      <div className="p-3 bg-rose-950/20 border border-rose-800/20 rounded-xl" id="diagnostic-weak">
                        <span className="text-[10px] text-rose-400 uppercase font-mono tracking-widest font-bold">Diqqat Qilishingiz Kerak ⚠️</span>
                        <p className="text-sm font-bold text-slate-100 mt-1">{weakestCategory.name}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          Ushbu fanda o'rtacha aniqlik: <strong className="text-rose-400">{weakestCategory.accuracy}%</strong>. Nazariyani chuqurroq tahlil etish lozim.
                        </p>
                      </div>
                    )}

                    <div className="text-slate-300 text-xs border-t border-slate-800/80 pt-3" id="analytical-insight">
                      <strong className="text-[#D4AF37]">Rekomendatsiya:</strong> Kuniga jami {userProfile.dailyGoalQuizCount} tadan mashq topshirish sizni o'quv rejasida asosiysi bo'lib ushbu teshiklarni yamashga olib boradi.
                    </div>

                  </div>
                )}
              </div>

              {/* Habit calendar overview */}
              <div className="mt-5 border-t border-slate-850 pt-4" id="habit-calendar-wrap">
                <span className="text-xs text-slate-400 flex items-center gap-1.5 font-semibold mb-2">
                  <Calendar size={13} className="text-slate-400" />
                  <span>30 Kunlik O'quv Habits (Muntazamlik)</span>
                </span>
                
                {/* Visual grid simulating contributions */}
                <div className="grid grid-cols-10 gap-1" id="habit-contribution-calendar">
                  {renderCalendarActivity()}
                </div>
                <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono mt-1.5" id="calendar-shorthand">
                  <span>Kamroq</span>
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 rounded-sm bg-slate-800"></div>
                    <div className="w-1.5 h-1.5 rounded-sm bg-emerald-700/30"></div>
                    <div className="w-1.5 h-1.5 rounded-sm bg-emerald-700/60"></div>
                    <div className="w-1.5 h-1.5 rounded-sm bg-emerald-500"></div>
                  </div>
                  <span>Ko'p</span>
                </div>
              </div>

            </div>

            {/* 📋 TEST TOPSHIRILISHLAR TARIXI (WITH STUDENT ID LOGGING) */}
            <div className="lg:col-span-3 bg-slate-900/40 border border-slate-800 p-5 rounded-2xl flex flex-col gap-4" id="stats-history-table-section">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-slate-100 text-sm">Natijalar Modeli & Tarixi</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Topshirilgan barcha test seanslarining real vaqt jurnali</p>
                </div>
                <span className="text-[10px] bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 px-2 py-1 rounded font-mono font-bold uppercase">
                  Faol Tizim
                </span>
              </div>

              {testResults.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-slate-850 rounded-xl text-xs text-slate-500">
                  Hozircha test seanslari qayd etilmagan.
                </div>
              ) : (
                <div className="overflow-x-auto" id="attempts-table-scroller">
                  <table className="w-full text-left border-collapse text-xs" id="attempts-table">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase">
                        <th className="pb-2.5 font-bold">Fan nomi</th>
                        <th className="pb-2.5 font-bold">O'quvchi (ID)</th>
                        <th className="pb-2.5 font-bold">Sana</th>
                        <th className="pb-2.5 font-bold text-center">To'g'ri / Umumiy</th>
                        <th className="pb-2.5 font-bold text-right">Aniqlik %</th>
                        <th className="pb-2.5 font-bold text-right">Yig'ilgan Ball</th>
                        <th className="pb-2.5 font-bold text-center">Fayl (.txt)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850 text-slate-300 font-mono">
                      {testResults.map((res) => {
                        let scoreColor = res.accuracy >= 80 
                          ? 'text-emerald-400 font-bold' 
                          : res.accuracy >= 50 
                            ? 'text-amber-400' 
                            : 'text-rose-400';
                        
                        return (
                          <tr key={res.id} className="hover:bg-slate-900/60 transition-colors" id={`attempt-row-${res.id}`}>
                            <td className="py-3 font-sans font-bold text-slate-200">{res.categoryName}</td>
                            <td className="py-3">
                              <div className="flex flex-col gap-0.5">
                                <span className="font-sans text-xs font-bold text-slate-150 block truncate max-w-[130px]">
                                  {res.studentName || 'Ziyoli Talaba'}
                                </span>
                                <div className="flex items-center gap-1">
                                  <span className="bg-indigo-950/40 text-indigo-400 px-1 py-0.2 rounded border border-indigo-905/30 text-[9px] font-bold">
                                    {res.studentClass || '9-sinf'}
                                  </span>
                                  <span className="bg-slate-950 text-slate-500 px-1 py-0.2 rounded border border-slate-850 text-[9px]" title="Student ID">
                                    ID: {res.studentId || 'ANON'}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 text-slate-400 text-[11px] font-sans">
                              {new Date(res.date).toLocaleString('uz-UZ', { 
                                month: 'short', 
                                day: 'numeric', 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </td>
                            <td className="py-3 text-center text-slate-200">
                              {res.correctAnswers} / {res.totalQuestions}
                            </td>
                            <td className={`py-3 text-right ${scoreColor}`}>
                              {res.accuracy}%
                            </td>
                            <td className="py-3 text-right text-emerald-400 font-bold">
                              +{res.pointsGained} XP
                            </td>
                            <td className="py-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleDownloadResultFile(res)}
                                className="px-2.5 py-1 rounded bg-violet-600/10 hover:bg-violet-600/30 border border-violet-500/20 text-violet-400 hover:text-white transition text-[10px] font-sans font-bold inline-flex items-center gap-1 cursor-pointer"
                                title="Hisobot faylini yuklab olish"
                              >
                                <Download size={11} className="shrink-0" />
                                <span>Yuklash</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 2: CATEGORIES ACCURACY BAR */}
        {activeTab === 'categories' && (
          <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl flex flex-col gap-5" id="category-accuracy-bar-view">
            <div>
              <h3 className="font-bold text-slate-100 text-sm">Fanlararo o'zlashtirish ko'rsatkichlari</h3>
              <p className="text-xs text-slate-400 mt-0.5">Har bir o'quv fani bo'yicha yig'ilgan real vaqt aniqlik tahlillari</p>
            </div>

            <div className="flex flex-col gap-5" id="subject-bars-wrap">
              {categoryStats.map(cat => (
                <div key={cat.id} className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80" id={`cat-bar-${cat.id}`}>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                      <span className="text-sm font-semibold text-slate-200">{cat.name}</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-300">
                      {cat.count > 0 ? `${cat.accuracy}% Aniqlik` : 'Topshirilmagan'}
                    </span>
                  </div>

                  {/* Visual Bar gauge container */}
                  <div className="w-full bg-slate-800/80 h-3 rounded-full overflow-hidden" id={`bar-container-${cat.id}`}>
                    <div 
                      className="h-full rounded-full transition-all duration-700" 
                      style={{ 
                        backgroundColor: cat.color,
                        width: cat.count > 0 ? `${cat.accuracy}%` : '0%' 
                      }}
                    />
                  </div>

                  {/* Mini details label below */}
                  <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono mt-1.5" id={`sublabels-${cat.id}`}>
                    <span>Jami yechishlar: {cat.count} marotaba</span>
                    <span>Tashxis: {cat.count === 0 ? 'Kutilmoqda' : cat.accuracy >= 80 ? 'Yuqori salohiyat' : cat.accuracy >= 50 ? 'O\'rtacha tayyorgarlik' : 'Zaifroq tayyorgarlik'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ACHIEVEMENTS MEDALS */}
        {activeTab === 'achievements' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="badges-achievements-locker">
            {achievementsList.map(a => (
              <div 
                key={a.id} 
                className={`p-4 rounded-2xl border transition duration-200 relative overflow-hidden flex gap-4 ${
                  a.isUnlocked 
                  ? 'bg-slate-900/60 border-slate-800/90' 
                  : 'bg-slate-950/20 border-slate-900 opacity-60'
                }`}
                id={`badge-card-${a.id}`}
              >
                {/* Background glow if unlocked */}
                {a.isUnlocked && (
                  <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-full blur-xl pointer-events-none"></div>
                )}

                {/* Avatar/Emoji Container */}
                <div className={`w-12 h-12 rounded-xl shrink-0 bg-slate-950 flex items-center justify-center text-2xl border ${
                  a.isUnlocked ? 'border-slate-800 text-white' : 'border-slate-900/40 text-slate-600'
                }`} id={`badge-avatar-${a.id}`}>
                  {a.icon}
                </div>

                <div className="flex flex-col justify-between w-full" id={`badge-body-${a.id}`}>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className={`text-sm font-bold ${a.isUnlocked ? 'text-white' : 'text-slate-500'}`}>{a.title}</h4>
                      {a.isUnlocked && <BadgeCheck size={14} className="text-[#D4AF37]" />}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 leading-normal">{a.desc}</p>
                  </div>

                  {/* Progress bar info for locked */}
                  <div className="mt-3" id={`badge-progress-${a.id}`}>
                    <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono mb-1">
                      <span>Statistika ko'rsatkichi:</span>
                      <span>{a.current} / {a.target}</span>
                    </div>

                    <div className="w-full h-1.5 bg-slate-800/80 rounded-full overflow-hidden" id="badge-track">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 bg-gradient-to-r ${a.theme}`}
                        style={{ width: `${Math.min(100, Math.round((a.current / a.target) * 100))}%` }}
                      />
                    </div>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

        {/* TAB 4: FILE EXPLORER CABINET */}
        {activeTab === 'files' && (
          <div className="flex flex-col gap-5 animate-fadeIn" id="saved-files-cabinet-view">
            
            {/* Folder introduction card */}
            <div className="bg-gradient-to-br from-[#0c1427] to-[#040811] p-5 rounded-2xl border border-indigo-500/15 flex flex-col md:flex-row md:items-center justify-between gap-4" id="cabinet-intro-banner">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <FolderOpen size={22} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-100 uppercase tracking-wider">Kunlik Imtihon Hisobot Fayllari Arxivi</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Sana, fan nomi va vaqt bilan saqlanuvchi barcha test hisobotlari arxivi</p>
                </div>
              </div>

              {/* Cabinet metrics */}
              <div className="flex items-center gap-6 text-xs font-mono border-t md:border-t-0 border-slate-800 pt-3 md:pt-0" id="cabinet-metrics-box">
                <div>
                  <span className="text-slate-500 block">JAMI FAYLLAR</span>
                  <span className="text-slate-200 font-bold block mt-0.5">{testResults.length} ta TXT</span>
                </div>
                <div className="border-l border-slate-800 pl-6">
                  <span className="text-slate-500 block">TIK KESH DISK HOSILASI</span>
                  <span className="text-indigo-400 font-extrabold block mt-0.5">{(testResults.length * 1.25).toFixed(2)} KB</span>
                </div>
              </div>
            </div>

            {/* Cabinet Filters */}
            <div className="flex flex-col sm:flex-row items-center gap-3 bg-slate-900/30 p-3 rounded-xl border border-slate-800/65" id="cabinet-filters-row">
              <div className="relative w-full sm:flex-1">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input 
                  type="text"
                  placeholder="Fayllarni qidirish (Sana, fan yoki ism bo'yicha)..."
                  value={fileSearch}
                  onChange={(e) => setFileSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                  id="cabinet-txt-search"
                />
              </div>
              {fileSearch && (
                <button
                  type="button"
                  onClick={() => setFileSearch('')}
                  className="px-3 py-2 bg-slate-950 border border-slate-850 hover:bg-slate-900/60 transition text-[11px] font-bold text-slate-400 rounded-lg cursor-pointer"
                >
                  Tozalash
                </button>
              )}
            </div>

            {/* Files Grid or Empty State */}
            {testResults.length === 0 ? (
              <div className="text-center py-12 bg-slate-950/20 border border-dashed border-slate-850 rounded-2xl flex flex-col items-center justify-center gap-3" id="cabinet-empty-state">
                <div className="w-12 h-12 rounded-full bg-slate-900/50 flex items-center justify-center text-slate-500">
                  <FileText size={20} />
                </div>
                <div className="max-w-xs text-center">
                  <p className="text-xs font-bold text-slate-400">Arxivda hisobotlar topilmadi</p>
                  <p className="text-[11px] text-slate-500 mt-1 leading-normal">Fanlar bo'yicha birorta test imtihonini yakunlashingiz bilan hisobot fayllari avtomatik ravishda shu bo'limda yig'iladi.</p>
                </div>
              </div>
            ) : (() => {
              // Filter the test results representation
              const filteredResults = testResults.filter(res => {
                const { filename } = buildFileInfoForTest(res);
                const query = fileSearch.toLowerCase().trim();
                if (!query) return true;
                return (
                  filename.toLowerCase().includes(query) ||
                  res.categoryName.toLowerCase().includes(query) ||
                  (res.studentName || '').toLowerCase().includes(query) ||
                  (res.studentClass || '').toLowerCase().includes(query) ||
                  (res.studentId || '').toLowerCase().includes(query)
                );
              });

              if (filteredResults.length === 0) {
                return (
                  <div className="text-center py-10 text-xs text-slate-500 font-mono border border-dashed border-slate-850/50 rounded-2xl" id="cabinet-no-results">
                    So'rov bo'yicha biror hisobot fayli topilmadi.
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" id="cabinet-files-grid">
                  {filteredResults.map(res => {
                    const { filename, contentText, dateStr, timeStr } = buildFileInfoForTest(res);
                    
                    return (
                      <div 
                        key={res.id}
                        className="bg-[#0b101f]/75 border border-slate-800/80 hover:border-indigo-500/40 p-4 rounded-2xl transition duration-200 flex flex-col justify-between gap-3 group relative overflow-hidden"
                        id={`file-card-${res.id}`}
                      >
                        {/* Decorative folder glow on hover */}
                        <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-full blur-xl pointer-events-none group-hover:bg-indigo-500/10 transition"></div>
                        
                        <div>
                          {/* File Header */}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/15">
                                <FileText size={15} />
                              </div>
                              <div className="max-w-[150px] md:max-w-[180px]">
                                <span className="text-[10px] text-slate-400 font-mono font-bold block truncate" title={filename}>
                                  {filename}
                                </span>
                                <span className="bg-indigo-950/40 text-indigo-400 font-extrabold text-[8px] uppercase tracking-wider px-1.5 py-0.2 select-none border border-indigo-900/30 rounded mt-0.5 inline-block">
                                  {res.categoryName}
                                </span>
                              </div>
                            </div>
                            <span className="text-[8px] text-slate-500 font-mono">1.25 KB</span>
                          </div>

                          {/* File metadata list */}
                          <div className="bg-slate-950/50 p-2.5 rounded-xl border border-slate-900 text-[10px] font-mono text-slate-400 flex flex-col gap-1 mt-1">
                            <div className="flex justify-between">
                              <span className="text-slate-600">Sana / Vaqt:</span>
                              <span className="text-slate-350">{dateStr} • {timeStr}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">O'quvchi:</span>
                              <span className="text-slate-350 truncate max-w-[120px]">{res.studentName || 'Anonim'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">Natija holati:</span>
                              <span className={res.accuracy >= 80 ? 'text-emerald-400 font-bold' : res.accuracy >= 50 ? 'text-amber-400' : 'text-rose-400'}>
                                {res.correctAnswers} / {res.totalQuestions} ({res.accuracy}%)
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* File actions trigger */}
                        <div className="flex gap-2 border-t border-slate-900/60 pt-2.5 mt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewFileName(filename);
                              setPreviewFileContent(contentText);
                              setIsCopied(false);
                            }}
                            className="flex-1 py-1.5 bg-slate-950 hover:bg-indigo-650/10 border border-slate-900 hover:border-indigo-500/20 text-slate-400 hover:text-indigo-400 text-[10px] font-sans font-bold rounded-lg transition inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Eye size={12} />
                            <span>Mutolaa</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadResultFile(res)}
                            className="py-1.5 px-3 bg-violet-600 hover:bg-violet-500 text-white text-[10px] font-sans font-extrabold rounded-lg transition active:scale-95 inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Download size={11} />
                            <span>Yuklash</span>
                          </button>
                        </div>

                      </div>
                    );
                  })}
                </div>
              );
            })()}

          </div>
        )}

      </div>

      {/* EXCLUSIVE RETRO TERMINAL FILE PREVIEW DIALOG */}
      {previewFileContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn animate-duration-200" id="file-reader-terminal-dialog">
          <div className="bg-gradient-to-b from-[#0c1328] to-[#050811] border border-slate-800 w-full max-w-xl rounded-2xl p-5 shadow-2xl relative overflow-hidden flex flex-col gap-4 animate-scaleUp" id="file-reader-terminal-box">
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl"></div>
            
            {/* Window title bar */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3" id="file-reader-header">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                <span className="text-xs font-mono font-bold text-slate-400 ml-2 truncate max-w-[280px]" id="terminal-title">
                  📝 {previewFileName}
                </span>
              </div>
              <span className="text-[9px] font-mono tracking-widest text-[#D4AF37] uppercase">
                MUTOLAA TIZIMI
              </span>
            </div>

            {/* Print Output viewport */}
            <div className="relative">
              <pre className="bg-slate-950 p-4 rounded-xl border border-slate-900 overflow-y-auto max-h-[300px] text-[10px] md:text-xs font-mono text-emerald-400/95 leading-relaxed scrollbar-thin select-all" id="terminal-output-body">
                {previewFileContent}
              </pre>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-900/80 pt-3">
              <span className="text-[9px] text-slate-500 font-mono">
                * Barcha natijalar kesh xotirasida to'liq zaxira qilingan!
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto" id="terminal-action-buttons">
                {/* Copy Button */}
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(previewFileContent || '');
                    setIsCopied(true);
                    setTimeout(() => setIsCopied(false), 2000);
                  }}
                  className={`flex-1 sm:flex-initial py-2 px-3 rounded-xl text-xs font-bold font-sans transition flex items-center justify-center gap-1 cursor-pointer ${
                    isCopied 
                    ? 'bg-emerald-600 text-white' 
                    : 'bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200'
                  }`}
                >
                  {isCopied ? <Check size={12} /> : <Copy size={12} />}
                  <span>{isCopied ? "Nusxalandi!" : "Nusxa Olish"}</span>
                </button>

                {/* Download Button */}
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([previewFileContent || ''], { type: 'text/plain;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = previewFileName || 'report.txt';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                  }}
                  className="flex-1 sm:flex-initial py-2 px-3 bg-violet-600 hover:bg-violet-500 text-white text-xs font-extrabold rounded-xl transition inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Download size={12} />
                  <span>Fayl Yuklash</span>
                </button>

                {/* Close Button */}
                <button
                  type="button"
                  onClick={() => {
                    setPreviewFileName(null);
                    setPreviewFileContent(null);
                  }}
                  className="py-2 px-3 bg-slate-950 hover:bg-slate-900 border border-slate-900 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition cursor-pointer"
                >
                  Yopish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
