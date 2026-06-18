/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserProfile, TestResult } from '../types';
import { 
  User, Target, Award, Zap, RefreshCw, BarChart2, 
  Settings, CheckCircle2, ChevronRight, Check, AlertCircle 
} from 'lucide-react';

interface ProfileCabinetProps {
  userProfile: UserProfile;
  testResults: TestResult[];
  onUpdateProfile: (updated: UserProfile) => void;
  onClearHistory: () => void;
}

// Preset pre-approved beautiful custom premium themes for the avatars
const AVATAR_SEEDS = [
  { id: 'indigo-cyber', name: 'Kiber Indigo', color: 'from-indigo-600 to-cyan-500', text: '🌌' },
  { id: 'gold-academic', name: 'Akademik Oltin', color: 'from-[#D4AF37] to-amber-600', text: '🎓' },
  { id: 'emerald-coder', name: 'Yashil Kodchi', color: 'from-emerald-500 to-teal-600', text: '💻' },
  { id: 'rose-samurai', name: 'Pushti Urushqoq', color: 'from-pink-500 to-rose-600', text: '⚡' },
  { id: 'violet-philosopher', name: 'Binafsha Ziyoratchi', color: 'from-violet-500 to-fuchsia-600', text: '🔮' }
];

export default function ProfileCabinet({ userProfile, testResults, onUpdateProfile, onClearHistory }: ProfileCabinetProps) {
  const [name, setName] = useState(userProfile.name);
  const [targetAccuracy, setTargetAccuracy] = useState(userProfile.targetAccuracy);
  const [dailyGoal, setDailyGoal] = useState(userProfile.dailyGoalQuizCount);
  const [activeSeed, setActiveSeed] = useState(userProfile.avatarSeed);
  const [saveStatus, setSaveStatus] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onUpdateProfile({
      ...userProfile,
      name: name.trim(),
      targetAccuracy,
      dailyGoalQuizCount: dailyGoal,
      avatarSeed: activeSeed
    });

    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 2500);
  };

  const selectedAvatarDef = AVATAR_SEEDS.find(s => s.id === activeSeed) || AVATAR_SEEDS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-slate-200" id="profile-cabinet-container">
      
      {/* LEFT COLUMN: Premium Avatar Designer & Level Card */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between" id="avatar-col">
        <div className="text-center" id="avatar-visual-section">
          <span className="text-xs uppercase font-mono tracking-widest text-[#D4AF37] block mb-4">Shaxsiy Timsal (Avatar)</span>
          
          {/* Main Visualized Avatar */}
          <div className="flex justify-center mb-4">
            <div className={`w-28 h-28 rounded-3xl bg-gradient-to-tr ${selectedAvatarDef.color} flex items-center justify-center text-5xl shadow-xl shadow-indigo-600/10 border-2 border-slate-800 relative`} id="avatar-image-sphere">
              {selectedAvatarDef.text}
              <div className="absolute -bottom-3 right-[-8px] bg-slate-900 py-1 px-2.5 rounded-md border border-slate-700 text-xs font-mono font-bold text-[#D4AF37]">
                LVL {userProfile.level}
              </div>
            </div>
          </div>

          <h3 className="text-lg font-bold text-white mt-4">{userProfile.name}</h3>
          {localStorage.getItem('smarttest_saved_student_class') && (
            <div className="mt-1">
              <span className="text-xs text-indigo-400 font-bold inline-flex items-center gap-1 bg-indigo-950/30 border border-indigo-900/30 py-0.5 px-2.5 rounded-full">
                🏫 {localStorage.getItem('smarttest_saved_student_class')}
              </span>
            </div>
          )}
          {localStorage.getItem('smarttest_saved_student_id') && (
            <p className="text-[10px] font-mono text-slate-500 mt-1 uppercase">
              Tizim IDsi: {localStorage.getItem('smarttest_saved_student_id')}
            </p>
          )}
          <p className="text-xs text-slate-400 mt-1.5">Tizimdagi talaba darajasi</p>

          {/* Quick stats list */}
          <div className="mt-6 flex flex-col gap-2.5 border-t border-slate-800/80 pt-5" id="mini-profile-stats">
            <div className="flex justify-between text-xs py-1.5 px-3 rounded-lg bg-slate-950/40 shrink-0">
              <span className="text-slate-400">Jami ball (XP):</span>
              <span className="font-mono font-bold text-indigo-400">{userProfile.xp} XP</span>
            </div>
            <div className="flex justify-between text-xs py-1.5 px-3 rounded-lg bg-slate-950/40 shrink-0">
              <span className="text-slate-400">Muntazamlik zanjiri:</span>
              <span className="font-mono font-bold text-amber-400">🔥 {userProfile.streakDays} kun</span>
            </div>
            <div className="flex justify-between text-xs py-1.5 px-3 rounded-lg bg-slate-950/40 shrink-0">
              <span className="text-slate-400">O'rtacha muvaffaqiyat:</span>
              <span className="font-mono font-bold text-emerald-400">
                {testResults.length > 0 
                  ? `${Math.round(testResults.reduce((sum, r) => sum + r.accuracy, 0) / testResults.length)}%` 
                  : '0%'
                }
              </span>
            </div>
          </div>
        </div>

        {/* Level diagnostics details */}
        <div className="mt-6 p-4 bg-gradient-to-r from-indigo-950/20 to-slate-950/80 rounded-xl border border-indigo-950 text-xs text-slate-300 leading-normal" id="xp-tip-box">
          <span className="font-bold flex items-center gap-1.5 text-indigo-400 mb-1">
            <Zap size={14} /> Akademik sirlar
          </span>
          Uchburchaklar, dasturlash va tarix testlarida qancha ko'rik va tezkor yechish ballari to'plansa, daraja shunchalik tez yuksalib boradi! keyingi levelgacha maxsus nishonlar ochiladi.
        </div>
      </div>

      {/* RIGHT COLUMN 2/3: Goal Settings & Information Form */}
      <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6" id="settings-col">
        <h3 className="font-extrabold text-white text-lg mb-1 flex items-center gap-2">
          <Settings size={20} className="text-indigo-400" />
          <span>Profilni Tahrirlash & Maqsadlar</span>
        </h3>
        <p className="text-xs text-slate-400 mb-6">Muvaffaqiyat ko'rsatkichlari, maqsadli dars soatlarini moslashtiring</p>

        <form onSubmit={handleSave} className="flex flex-col gap-5" id="profile-edit-form">
          {/* USER NAME FIELD */}
          <div className="flex flex-col gap-2" id="form-group-name">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Foydalanuvchi ismi</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 transition font-medium"
              placeholder="Ismingizni kiriting..."
              id="input-name"
            />
          </div>

          {/* AVATAR PACK SELECTOR */}
          <div className="flex flex-col gap-25" id="form-group-avatar">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide block mb-2">Taqriz va Majoziy uslub (Nishon)</label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3" id="avatar-grid-selectors">
              {AVATAR_SEEDS.map((seed) => {
                const isSelected = activeSeed === seed.id;
                return (
                  <button
                    key={seed.id}
                    type="button"
                    onClick={() => setActiveSeed(seed.id)}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center gap-1.5 transition cursor-pointer ${
                      isSelected 
                      ? 'border-indigo-500 bg-indigo-500/10 text-white shadow-md shadow-indigo-600/15'
                      : 'border-slate-800 bg-slate-950/20 text-slate-400 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                    id={`seed-option-${seed.id}`}
                  >
                    <span className="text-xl">{seed.text}</span>
                    <span className="text-[10px] font-medium line-clamp-1">{seed.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* TWO COLUMN GRID FOR STUDY TARGET LIMITS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="target-goals-subgrid">
            
            {/* Target Accuracy Metric slider */}
            <div className="bg-slate-950/30 p-4 border border-slate-800/80 rounded-xl flex flex-col gap-2" id="goal-accuracy">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                  <Target size={13} className="text-rose-400" /> Maqsadli Aniqlik
                </span>
                <span className="font-mono font-bold text-rose-400">{targetAccuracy}%</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-normal">Testlar kamida qanday aniqlikda topshirilishi lozim?</p>
              
              <input 
                type="range" 
                min="60" 
                max="100" 
                step="5"
                value={targetAccuracy} 
                onChange={(e) => setTargetAccuracy(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500 mt-2"
              />
              <div className="flex justify-between text-[9px] text-slate-600 font-mono">
                <span>60% (Oson)</span>
                <span>80% (Me'yor)</span>
                <span>100% (Professional)</span>
              </div>
            </div>

            {/* Daily Sessions Target counter */}
            <div className="bg-slate-950/30 p-4 border border-slate-800/80 rounded-xl flex flex-col justify-between" id="goal-sessions">
              <div>
                <span className="font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1 text-xs">
                  <Award size={13} className="text-amber-400" /> Kunlik amaliy reja
                </span>
                <p className="text-[11px] text-slate-500 leading-normal mt-1">Bir kunda topshiriladigan test quvvati (Soni)</p>
              </div>

              <div className="flex items-center gap-4 mt-2" id="sessions-counter-interface">
                <div className="flex gap-1.5">
                  {[1, 2, 3, 5].map(num => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setDailyGoal(num)}
                      className={`h-8 w-8 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                        dailyGoal === num 
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400 border' 
                        : 'bg-slate-900 border border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                      id={`daily-btn-${num}`}
                    >
                      {num}x
                    </button>
                  ))}
                </div>
                <span className="text-xs text-slate-400">test topshiriqlari</span>
              </div>
            </div>

          </div>

          {/* SAVE BUTTON WITH STATUS FEEDBACK */}
          <div className="flex items-center gap-4 mt-2" id="action-submit-profile">
            <button
              type="submit"
              className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold py-3 px-8 text-sm rounded-xl transition shadow-lg shadow-indigo-600/20 shrink-0 flex items-center gap-2 cursor-pointer"
              id="btn-save-profile"
            >
              {saveStatus ? (
                <>
                  <CheckCircle2 size={16} className="text-emerald-300" />
                  <span>Muvaffaqiyatli saqlandi!</span>
                </>
              ) : (
                <span>Sozlamalarni Yangilash</span>
              )}
            </button>
            
            {saveStatus && (
              <span className="text-emerald-400 text-xs font-medium animate-pulse">
                Ma'lumotlar shaxsiy keshga saqlandi
              </span>
            )}
          </div>

        </form>

        {/* ZONE FOR RESET DATA - VERY USEFUL DANGER AREA UNDER PROBABILITIES */}
        <div className="mt-10 border-t border-slate-850 pt-6" id="danger-area-reset">
          <h4 className="text-sm font-bold text-rose-400 flex items-center gap-1.5 mb-2">
            <span>Tizim xotirasi va xavfsizlik</span>
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Agar siz jami to'plangan natijalar, dars tahlillari va ochilgan nishonlarni to'liq nolga tushirib boshidan boshlamoqchi bo'lsangiz, ushbu tugma yordamida barcha keshni tozalashingiz mumkin.
          </p>

          {showResetConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn animate-duration-200" id="profile-clear-history-overlay">
              <div className="bg-gradient-to-br from-[#0c1427] to-[#080d19] border border-rose-500/30 w-full max-w-md rounded-3xl p-6 shadow-2xl relative overflow-hidden text-center flex flex-col gap-5 animate-scaleUp" id="profile-clear-history-box">
                <div className="absolute -top-16 -right-16 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl"></div>
                
                {/* Animated Warning Icon */}
                <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-600/15 border border-rose-500/30 flex items-center justify-center text-rose-500 animate-bounce">
                  <AlertCircle size={32} className="stroke-[2.5]" />
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-[#FF4D4D] tracking-wide uppercase">
                    Natijalarni O'chirish?
                  </h3>
                  <p className="text-[10px] font-mono tracking-widest text-[#D4AF37] mt-1 uppercase">
                    Kesh tozalash
                  </p>
                </div>

                <div className="text-xs text-slate-200 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-rose-950/45 text-left">
                  <p className="font-bold text-slate-100 mb-1">Diqqat!</p>
                  Siz haqiqatan ham jami to'plangan natijalar va yechilgan test ko'rsatkichlaringizni butunlay tozalab yubormoqchimisiz? Ushbu amaldan so'ng statistika qayta tiklanmaydi!
                </div>

                <div className="flex gap-3 justify-end mt-2">
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(false)}
                    className="w-1/2 py-3 bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-850 hover:text-white transition active:scale-95 cursor-pointer"
                  >
                    Yo'q, Qolsin
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearHistory();
                      setShowResetConfirm(false);
                    }}
                    className="w-1/2 py-3 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs rounded-xl transition shadow-lg shadow-rose-600/20 active:scale-95 cursor-pointer"
                  >
                    Ha, O'chirilsin
                  </button>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="border border-rose-900/50 hover:bg-rose-950/20 text-rose-400/90 hover:text-rose-350 text-xs font-semibold py-2 px-4 rounded-xl flex items-center gap-2 transition cursor-pointer"
            id="btn-clear-history"
          >
            <RefreshCw size={13} />
            <span>Natijalarni To'liq O'chirish</span>
          </button>
        </div>

      </div>

    </div>
  );
}
