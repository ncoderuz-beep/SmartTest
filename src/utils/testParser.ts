/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Question } from '../types';

/**
 * Intelligent parser to convert pasted text into structured test questions.
 * Handles diverse formats like:
 * 1. Savol?
 * A) Variant 1
 * B) Variant 2
 * Javob: A
 */
export function parsePastedTest(text: string): Question[] {
  if (!text || !text.trim()) return [];

  const questions: Question[] = [];
  
  // Normalize line endings and split by lines
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(line => line.length > 0);
  
  let currentQuestionText = '';
  let currentOptions: string[] = [];
  let currentCorrectIndex = 0;
  let questionIdCounter = 1000;

  const saveCurrentQuestion = () => {
    if (currentQuestionText && currentOptions.length > 0) {
      // Ensure we have at least 2 options
      while (currentOptions.length < 4) {
        currentOptions.push(`Qo'shimcha variant ${currentOptions.length + 1}`);
      }

      questions.push({
        id: ++questionIdCounter,
        text: currentQuestionText,
        options: [...currentOptions],
        correctAnswerIndex: currentCorrectIndex,
        explanation: `Ushbu savol muvaffaqiyatli yuklangan. To'g'ri javob sifatida ${String.fromCharCode(65 + currentCorrectIndex)} belgilanadi.`,
        points: 10,
        recommendedTimeSeconds: 30
      });
    }
    // Reset states
    currentQuestionText = '';
    currentOptions = [];
    currentCorrectIndex = 0;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Detect question starter (e.g. 1. Savol, 1) Savol, or similar)
    const questionMatch = line.match(/^\d+[.)]\s*(.*)/i);
    // Detect options (e.g. A) Variant, A. Variant, etc.)
    const optionMatch = line.match(/^([A-Da-d])[.)-]\s*(.*)/i);
    // Detect Answer indicator (e.g. Javob: A, To'g'ri javob: B, Answer: C, Key: D, +A, *A)
    const answerMatch = line.match(/^(?:javob|answer|to'g'ri javob|kalit|key|correct)(?:\s*[:=-]\s*|\s+)([A-D])/i);

    if (questionMatch) {
      // If we already compiled a previous question, save it first
      saveCurrentQuestion();
      currentQuestionText = questionMatch[1].trim();
    } else if (optionMatch) {
      const optionLetter = optionMatch[1].toUpperCase();
      const optionText = optionMatch[2].trim();
      currentOptions.push(optionText);

      // If option text has asterisk or plus sign, it might be the correct answer
      if (line.includes('*') || line.includes('+')) {
        currentCorrectIndex = currentOptions.length - 1;
      }
    } else if (answerMatch) {
      const answerLetter = answerMatch[1].toUpperCase();
      const code = answerLetter.charCodeAt(0) - 65; // A=0, B=1, ...
      if (code >= 0 && code < 4) {
        currentCorrectIndex = code;
      }
    } else {
      // If we don't have a question text yet, this line might be the start or part of option/question
      if (!currentQuestionText) {
        // Start a new question
        currentQuestionText = line;
      } else if (currentOptions.length === 0) {
        // Append to question text
        currentQuestionText += ' ' + line;
      } else {
        // It could be a simple option or part of previous option
        currentOptions[currentOptions.length - 1] += ' ' + line;
      }
    }
  }

  // Save the last trailing question
  saveCurrentQuestion();

  return questions;
}

/**
 * Returns a high-quality 15-question geography & scientific mock database 
 * to instantly pad or expand custom quizzes to exactly 15 questions if needed.
 */
export function getPaddingQuestions(subject: string): Question[] {
  const generalQuestions: Question[] = [
    {
      id: 501,
      text: "Quyosh tizimidagi eng ulkan va massasi eng og'ir bo'lgan sayyora qaysi?",
      options: ["Saturun", "Yupiter", "Neptun", "Mars"],
      correctAnswerIndex: 1,
      explanation: "Yupiter Quyosh tizimidagi eng katta planeta bo'lib, uning massasi barcha boshqa sayyoralar yig'indisidan ham ikki barobar ko'proqdir.",
      points: 10,
      recommendedTimeSeconds: 25
    },
    {
      id: 502,
      text: "Yer sharida eng chuqur va eng uzun bo'g'oz (botiq) qayerda joylashgan?",
      options: ["Tinch okeanidagi Mariana botig'i", "Baykal ko'li", "O'lik dengiz tubi", "Kaspiy dengiz botiqlari"],
      correctAnswerIndex: 0,
      explanation: "Mariana botig'i jahon okeanidagi eng chuqur botiq bo'lib, uning chuqurligi taxminan 11,034 metrni tashkil qiladi.",
      points: 10,
      recommendedTimeSeconds: 30
    },
    {
      id: 503,
      text: "Dunyodagi eng katta qumli cho'l qaysi va u qaysi qit'ada joylashgan?",
      options: ["Qizilqum cho'li (Osiyo)", "Saxroi Kabir cho'li (Afrika)", "Gobi cho'li (Osiyo)", "Atakama cho'li (Janubiy Amerika)"],
      correctAnswerIndex: 1,
      explanation: "Saxroi Kabir dunyodagi eng ulkan issiq cho'l bo'lib, uning maydoni qariyb 9 million kvadrat kilometrdir va u Shimoliy Afrikada joylashgan.",
      points: 10,
      recommendedTimeSeconds: 25
    },
    {
      id: 504,
      text: "Suv molekulasi (H₂O) qanday kimyoviy elementlardan tashkil topgan?",
      options: ["Faqat uglerod va kislorod", "Ikki molekula vodorod va bir molekula kislorod", "Vodorod va azot aralashmasi", "Faqat kislorod va geliy"],
      correctAnswerIndex: 1,
      explanation: "H₂O suv kimyoviy formulasi bo'lib, har bir suv molekulasida ikkita vodorod atomi bitta kislorod atomi bilan kovalent bog'langan bo'ladi.",
      points: 10,
      recommendedTimeSeconds: 20
    },
    {
      id: 505,
      text: "Fotosintez jarayonida o'simliklar havoga qanday gaz turi chiqaradi?",
      options: ["Is gazi (CO)", "Uglevodorod gazi", "Uglerod angidriri (CO₂)", "Kislorod gazi (O₂)"],
      correctAnswerIndex: 3,
      explanation: "Fotosintez jarayonida barglar quyosh nuri, suv va karbonat angidriddan glukoza olish bilan birga havoga kislorod (O₂) gazini chiqarib yuboradi.",
      points: 10,
      recommendedTimeSeconds: 25
    },
    {
      id: 506,
      text: "Yer sayyorasining tabiiy yo'ldoshi qaysi?",
      options: ["Fobos", "Oy", "Deimos", "Triton"],
      correctAnswerIndex: 1,
      explanation: "Oy - Yer sayyorasining yagona va eng yaqin tabiiy kosmik yo'ldoshidir.",
      points: 10,
      recommendedTimeSeconds: 15
    },
    {
      id: 507,
      text: "Dunyo bo'yicha eng baland cho'qqi qaysi va uning balandligi necha metr?",
      options: ["K2 cho'qqisi (8611 m)", "Evrest / Jomolungma (8848 m)", "Kanchenjunga (8586 m)", "Monblan (4810 m)"],
      correctAnswerIndex: 1,
      explanation: "Himolay tog'larida joylashgan Everest cho'qqisi dengiz sathidan 8848 metr baland bo'lib, dunyodagi eng baland cho'g'ri hisoblanadi.",
      points: 10,
      recommendedTimeSeconds: 25
    },
    {
      id: 508,
      text: "Eng katta okean qaysi?",
      options: ["Hind okeani", "Atlantika okeani", "Tinch okeani", "Shimoliy Muz okeani"],
      correctAnswerIndex: 2,
      explanation: "Tinch okeani yer yuzidagi eng chuqur va eng katta okean bo'lib, u butun yer maydoning qariyb uchdan bir qismini egallaydi.",
      points: 10,
      recommendedTimeSeconds: 15
    },
    {
      id: 509,
      text: "Yorug'lik tezligi vakuumda saniyada qancha masofani bosib o'tadi?",
      options: ["300,000 km/soniya", "150,000 km/soniya", "500,000 km/soniya", "1,000,000 km/soniya"],
      correctAnswerIndex: 0,
      explanation: "Yorug'likning vakuumdagi tezligi sekundiga taxminan 299,792 kilometrni tashkil qiladi, bu odatda 300 ming km/s deb yaxlitlanadi.",
      points: 10,
      recommendedTimeSeconds: 30
    },
    {
      id: 510,
      text: "Insonda qon aylanish tizimida yurak necha kamerali hisoblanadi?",
      options: ["2 kamerali", "3 kamerali", "4 kamerali", "5 kamerali"],
      correctAnswerIndex: 2,
      explanation: "Inson va barcha sutemizuvchilarning yuragi 4 ta kameradan (ikkita bo'lmacha va ikkita qorincha) iborat.",
      points: 10,
      recommendedTimeSeconds: 20
    },
    {
      id: 511,
      text: "Qaysi qit'a butunlay muzliklar bilan qoplangan va u yerda doimiy aholi yashamaydi?",
      options: ["Avstraliya", "Antarktida", "Yevrosiyo", "Shimoliy Amerika"],
      correctAnswerIndex: 1,
      explanation: "Antarktida Janubiy qutb atrofidagi qit'a bo'lib, u yerda doimiy aholi yashamaydi (faqat ilmiy tadqiqotchilar vaqtinchalik mavjud).",
      points: 10,
      recommendedTimeSeconds: 15
    },
    {
      id: 512,
      text: "Inson tanasidagi eng katta ichki organ qaysi?",
      options: ["Yurak", "Buyrak", "Jigar", "O'pka"],
      correctAnswerIndex: 2,
      explanation: "Jigar inson tanasidagi eng og'ir va eng katta ichki bez organ bo'lib, u zaharli moddalarni filtrlash kabi yuzlab muhim funksiyalarni bajaradi.",
      points: 10,
      recommendedTimeSeconds: 20
    },
    {
      id: 513,
      text: "Dunyodagi eng uzun daryo qaysi?",
      options: ["Amazonka daryosi", "Nil daryosi", "Missisipi daryosi", "Sirdaryo"],
      correctAnswerIndex: 1,
      explanation: "Nil daryosi dunyodagi eng uzun daryo shoxobchasi bo'lib, uning uzunligi 6,650 kilometrdan oshadi. Amazonka esa suv sig'imi bo'yicha birinchi o'rinda turadi.",
      points: 10,
      recommendedTimeSeconds: 20
    },
    {
      id: 514,
      text: "Qog'oz sanoatining vatani hisoblanib, qog'ozni ilk bor kashf etgan davlat qaysi?",
      options: ["Xitoy", "Misr", "Rim", "Gretsiya"],
      correctAnswerIndex: 0,
      explanation: "Qadimgi Xitoyda milodiy II asrda Tsay Lun tomonidan daraxt po'stlog'i va latta parchalaridan birinchi marta yumshoq yozuv qog'ozi kashf qilingan.",
      points: 10,
      recommendedTimeSeconds: 20
    },
    {
      id: 515,
      text: "Eiffel minorasi qaysi mamlakatning bosh poytaxtida joylashgan?",
      options: ["Angliya", "Fransiya", "Italiya", "Germaniya"],
      correctAnswerIndex: 1,
      explanation: "Eiffel minorasi Fransiyaning poytaxti Parij shahrida joylashgan bo'lib, u 1889-yilda muhandis Gustav Eiffel tomonidan qurilgan.",
      points: 10,
      recommendedTimeSeconds: 15
    }
  ];

  return generalQuestions;
}

/**
 * Ensures exactly 15 questions are generated for the custom category.
 * If the user's parsed questions are fewer than 15, we pad with relevant
 * educational placeholder content. If longer, we slice to exactly 15.
 */
export function ensureExactly15(parsed: Question[], subject: string): Question[] {
  let questions = [...parsed];

  if (questions.length === 0) {
    // If empty parsing occurred, load the entire default set
    questions = getPaddingQuestions(subject);
  } else if (questions.length < 15) {
    // Pad to exactly 15
    const paddingPool = getPaddingQuestions(subject);
    let paddingIndex = 0;
    while (questions.length < 15) {
      const qTemplate = paddingPool[paddingIndex % paddingPool.length];
      questions.push({
        ...qTemplate,
        id: Date.now() + questions.length + 2000, // ensure unique IDs
      });
      paddingIndex++;
    }
  } else if (questions.length > 15) {
    // Slice to exactly 15 elements
    questions = questions.slice(0, 15);
  }

  // Adjust IDs and indices to be sequential to guarantee perfect rendering match
  return questions.map((q, index) => ({
    ...q,
    id: 10000 + index, // clean serial IDs
    points: 15, // standard points
    recommendedTimeSeconds: 30 // standard comfortable duration
  }));
}

/**
 * Returns a perfectly formatted 15-question string to load as an easy copy-paste sample
 */
export function getSampleFormattedQuizText(): string {
  return `1. Kimyoviy elementlarning davriy jadvalini kim yaratgan?
A) Albert Eynshteyn
B) Dmitriy Mendeleyev
C) Isaak Nyuton
D) Nikolay Tesla
Javob: B

2. Suv 1 atmosfera bosimida necha darajada qaynaydi?
A) 50 daraja
B) 80 daraja
C) 100 daraja
D) 120 daraja
Javob: C

3. O'zbekistonning poytaxti qaysi shahar?
A) Samarqand
B) Buxoro
C) Toshkent
D) Xiva
Javob: C

4. Inson tanasida necha dona qovurg'a bor?
A) 12 ta
B) 24 ta
C) 36 ta
D) 48 ta
Javob: B

5. Eng tez chopadigan quruqlik jonivori qaysi?
A) Arslon
B) Gepard (Yo'lbars)
C) Kenguru
D) Antilopa
Javob: B

6. Dunyodagi eng katta ko'l qaysi?
A) Baykal ko'li
B) Viktoriya ko'li
C) Kaspiy dengizi
D) Orol dengizi
Javob: C

7. Biz nafas oladigan havo tarkibida qaysi gaz eng ko'p ulushga ega?
A) Kislorod
B) Azot
C) Karbonat angidrid
D) Geliy
Javob: B

8. Telefonni ilk bor kim ixtiro qilgan?
A) Aleksandr Bell
B) Tomas Edison
C) Genrix Gers
D) Maykl Faradey
Javob: A

9. Bir asrda necha yil bor?
A) 10 yil
B) 50 yil
C) 100 yil
D) 1000 yil
Javob: C

10. Quyosh qanday yulduz hisoblanadi?
A) Sariq mitti yulduz
B) Qizil gigant yulduz
C) Oq mitti yulduz
D) Neytron yulduz
Javob: A

11. Yer Quyosh atrofida necha kunda to'liq aylanib chiqadi?
A) 100 kun
B) 243 kun
C) 365 kun
D) 420 kun
Javob: C

12. Quyidagilardan qaysi biri buyuk ipak yo'li o'tgan tarixiy shahardir?
A) Berlin
B) London
C) Samarqand
D) Parij
Javob: C

13. Qaysi metall xona haroratida suyuq holatda bo'ladi?
A) Simob
B) Temir
C) Mis
D) Alyuminiy
Javob: A

14. Kompyuterning miyasi sifatida qaraladigan asosiy qurilma nima?
A) Monitor
B) Klaviatura
C) Protsessor (CPU)
D) Monitor
Javob: C

15. O'zbekiston Respublikasining milliy valyutasi nima?
A) Tenge
B) So'm
C) Rubl
D) Dollar
Javob: B`;
}
