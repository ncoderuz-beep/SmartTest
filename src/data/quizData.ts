/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuizCategory } from '../types';

export const quizCategories: QuizCategory[] = [
  {
    id: 'it-dasturlash',
    name: 'IT & Dasturlash',
    description: 'Zamonaviy dasturlash tillari, algoritmlar va axborot xavfsizligi asoslari.',
    icon: 'Terminal',
    color: 'emerald',
    difficulty: 'O\'rtacha',
    questions: [
      {
        id: 101,
        text: 'React karkasidagi "useState" hookining asosiy vazifasi nimadan iborat?',
        options: [
          'Komponent renderlari orasida ma\'lumot holatini (state) saqlash va yangilanganda komponentni qayta render qilish',
          'Sinxron ravishda tashqi API so\'rovlarini yuborish va ularni keshga yozib qo\'yish',
          'Brauzer oynasining o\'lchamini real vaqt rejimida kuzatib borish',
          'Faqat render qilinmaydigan o\'zgaruvchilarni saqlash va loyihani xotiradan tozalash'
        ],
        correctAnswerIndex: 0,
        explanation: 'useState hooki React-da funksional komponent ichida holat yaratishga va uni boshqarishga xizmat qiladi. Holat o\'zgarganda React ushbu komponentni va uning bolalarini avtomatik ravishda qayta chizadi (re-render).',
        points: 15,
        recommendedTimeSeconds: 30
      },
      {
        id: 102,
        text: 'Python dasturlash tilida quyidagilardan qaysi biri "mutable" (o\'zgaruvchan) ma\'lumot turi hisoblanadi?',
        options: [
          'Tuple (Kortej)',
          'String (Satr)',
          'List (Ro\'yxat)',
          'Integer (Butun son)'
        ],
        correctAnswerIndex: 2,
        explanation: 'Pythonda "List" (ro\'yxat) o\'zgaruvchan ma\'lumot turi hisoblanadi, ya\'ni uning elementlarini yaratilgandan so\'ng bevosita indeks bo\'yicha o\'zgartirish mumkin. Tuple, String va Integer turlari esa o\'zgarmas (immutable) hisoblanadi.',
        points: 20,
        recommendedTimeSeconds: 25
      },
      {
        id: 103,
        text: 'Ma\'lumotlar bazasida "Primary Key" (Birlamchi kalit) qanday talabga javob berishi shart?',
        options: [
          'U faqat matnli ma\'lumot bo\'lishi va kamida 10 ta belgidan tashkil topishi lozim',
          'U noyob (unique) bo\'lishi va hech qachon NULL (bo\'sh) qiymat qabul qilmasligi shart',
          'U bir jadvalda kamida 5 marotaba takrorlanishi va raqamli bo\'lishi shart',
          'Birlamchi kalit faqat tashqi jadvallarda bog\'lovchi vazifasini bajarishi mumkin'
        ],
        correctAnswerIndex: 1,
        explanation: 'Primary Key jadvaldagi har bir satrni (yozuvni) o\'ziga xos tarzda aniqlaydi. Shu sababli u takrorlanmas (unique) bo\'lishi hamda hech qanday bo\'sh (NULL) qiymatga ega bo\'lmasligi majburiydir.',
        points: 15,
        recommendedTimeSeconds: 35
      },
      {
        id: 104,
        text: 'Qaysi HTTP so\'rov turi serverdagi mavjud resursni to\'liq yangilash yoki qayta yozish uchun qo\'llaniladi?',
        options: [
          'GET so\'rovi',
          'DELETE so\'rovi',
          'OPTIONS so\'rovi',
          'PUT so\'rovi'
        ],
        correctAnswerIndex: 3,
        explanation: 'PUT so\'rovi belgilangan URL-manzildagi resursni to\'liq tahrirlaydi yoki qayta yozadi. PATCH esa resursning faqat ma\'lum qismlarini yangilashda ishlatiladi.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 105,
        text: 'Algoritmdagi O(n log n) murakkablik darajasi odatda qaysi turdagi amallarda kuzatiladi?',
        options: [
          'Chiziqli izlash algoritmlarida (Linear Search)',
          'Eng samarali saralash algoritmlarida (masalan, Merge Sort yoki Quick Sort)',
          'Oddiy cheksiz sikllardan iborat kichik hisob-kitoblarda',
          'Matritsalarni o\'zaro ko\'paytirish amallarida'
        ],
        correctAnswerIndex: 1,
        explanation: 'Samarali saralash algoritmlari (Merge Sort, Heap Sort) ko\'pincha O(n log n) vaqt murakkabligiga ega bo\'ladi. Bu taqqoslash asosidagi saralash uchun nazariy jihatdan eng maqbul ko\'rsatkichdir.',
        points: 25,
        recommendedTimeSeconds: 45
      },
      {
        id: 106,
        text: 'Obyektga yo\'naltirilgan dasturlashda (OOP) "Polimorfizm" tushunchasi nimani anglatadi?',
        options: [
          'Klass obyekti ma\'lumotlarini begona klasslardan yashirishni',
          'Bir xil nomdagi funksiya yoki metodlarning har xil klasslarda turlicha xatti-harakat ko\'rsatishini',
          'Klassning barcha xususiyatlarini meros qilib olish qobiliyatini',
          'Xatoliklarni boshqarish va dastur ishini xavfsiz to\'xtatish tizimini'
        ],
        correctAnswerIndex: 1,
        explanation: 'Polimorfizm - bir nomga ega bo\'lgan interfeys yoki metodning turlicha obbyektlar yoki klasslarda turlicha (ko\'p shaklli) amalga oshirilishidir.',
        points: 15,
        recommendedTimeSeconds: 30
      },
      {
        id: 107,
        text: 'Loyiha barcha bog\'liqliklarini yuklash uchun Node.js-da qaysi buyruq ishlatiladi?',
        options: [
          'npm install',
          'npm launch',
          'npm rebuild',
          'npm run dev'
        ],
        correctAnswerIndex: 0,
        explanation: 'npm install buyrug\'i package.json faylidagi dependency va devDependency ro\'yxatidagi kutubxonalarni node_modules papkasiga avtomatik yuklaydi.',
        points: 10,
        recommendedTimeSeconds: 15
      },
      {
        id: 108,
        text: 'Git tizimida koddagi barcha joriy o\'zgarishlarni bevosita kommitga tayyorlash (indexga qo\'shish) qanday bajariladi?',
        options: [
          'git commit -m "all"',
          'git add .',
          'git status --all',
          'git push origin main'
        ],
        correctAnswerIndex: 1,
        explanation: '"git add ." buyrug\'i joriy papkadagi barcha yangilangan hamda yangi yaratilgan fayllarni Git monitoring bazasiga (staging area) qo\'shadi.',
        points: 10,
        recommendedTimeSeconds: 15
      },
      {
        id: 109,
        text: '"SQL Injection" havfi qanday kelib chiqadi va u nimaga tahdid soladi?',
        options: [
          'Server xotirasini kuchsiz qilib ko\'p render so\'rovlari yuborish orqali',
          'Foydalanuvchi kiritgan ma\'lumotlarni filtrsiz to\'g\'ridan-to\'g\'ri SQL so\'roviga qo\'shish natijasida ma\'lumotlar bazasining buzilishiga',
          'Kompyuterga zararli viruslar va reklama fayllarini yuklab olish havfi hisoblanadi',
          'Faqat CSS uslublarining interfeysda buzilib ko\'rinishiga olib kelishi mumkin'
        ],
        correctAnswerIndex: 1,
        explanation: 'SQL Injection zararli foydalanuvchilarning filtrlanmagan inputlar yordamida ma\'lumotlar bazasiga maxsus so\'rovlar yuklab, bazani boshqarish yoki buzish xavfidir.',
        points: 25,
        recommendedTimeSeconds: 40
      },
      {
        id: 110,
        text: 'Docker platformasining asosiy vazifasi va foydali jihati nimada?',
        options: [
          'Dasturlarni har xil operatsion tizimlarda bir xil izolyatsiyalangan konteynerlarda kafolatli ishga tushirish',
          'Kompyuter ekranining video drayverlarini tezlashtirish',
          'Barcha dasturlash tillarini bitta umumiy kompilyatorga birlashtirish',
          'Brauzerda sahifalar yuklanish tezligini sun\'iy tarzda oshirish'
        ],
        correctAnswerIndex: 0,
        explanation: 'Docker konteynerlashtirish platformasi bo\'lib, u loyihani barcha kutubxonalar va tizim bog\'liqliklari bilan bitta konteynerga o\'rab, har qanday qurilmada muammosiz ishlashini ta\'minlaydi.',
        points: 20,
        recommendedTimeSeconds: 30
      },
      {
        id: 111,
        text: 'JavaScript dasturlash tilida "null" va "undefined" turlarining qanday farqi bor?',
        options: [
          'Hech qanday farqi yo\'q, ikkalasi ham mutlaq sinonim tushunchalardir',
          '"null" - dasturchi tomonidan aniq belgilanadigan bo\'sh qiymat, "undefined" esa o\'zgaruvchining e\'lon qilingan ammo hali qiymat berilmagan holatidir',
          '"undefined" raqamli tiplarga tegishli, "null" esa faqat matnlarga mo\'ljallangan',
          '"null" xotiradan joy ajratadi, "undefined" esa xotiradan butkul o\'chirib yuboradi'
        ],
        correctAnswerIndex: 1,
        explanation: 'null - dasturchi tomonidan ataylab ob\'ekt yo\'qligini bildirish uchun beriladi. undefined esa o\'zgaruvchi yaratilgan lekin unga hech qanday qiymat biriktirilmaganida avtomatik olinadigan qiymatdir.',
        points: 15,
        recommendedTimeSeconds: 25
      },
      {
        id: 112,
        text: 'Kriptografiyada "Smetrik shifrlash" deganda nima tushuniladi?',
        options: [
          'Shifrlash va deshifrlash uchun bitta umumiy maxfiy kalitdan foydalanish',
          'Ikki xil turli kalitlardan foydalanish xavfsizlik turi',
          'Faqatgina sonlardan tashkil topgan parollarni qo\'llash',
          'Rasmlarni shifrlashda ishlatiladigan maxsus algoritmlar'
        ],
        correctAnswerIndex: 0,
        explanation: 'Simmetrik shifrlashda ma\'lumotni shifrlashda ham, uni qayta ochishda ham (deshifrlash) faqatgina bitta umumiy (maxfiy) kalit ishlatiladi. AES bunga yaqqol misoldir.',
        points: 20,
        recommendedTimeSeconds: 30
      },
      {
        id: 113,
        text: 'Kompyuter tarmoqlarida DNS (Domain Name System) ning asosiy roli nimadan iborat?',
        options: [
          'Fayllarni internet orqali xavfsiz va tez yuklab berish',
          'Insonlar tushunadigan domen nomlarini (masalan, google.com) kompyuterlar taniydigan IP manzillarga aylantirish',
          'Xakerlik hujumlarini avtomatlashtirilgan tarzda qaytarish',
          'Tarmoq kabelidagi kuchlanishni nazorat qilish'
        ],
        correctAnswerIndex: 1,
        explanation: 'DNS internetning telefon daftari kabi ishlaydi. U domen nomlarini (masalan, kun.uz) mos IP-manzillariga bog\'lab beradi.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 114,
        text: 'Nima uchun TypeScript dasturlash tili ko\'pincha yirik loyihalarda JavaScript-ga nisbatan afzal ko\'riladi?',
        options: [
          'TypeScript brauzerda JavaScriptga qaraganda 10 marta tezroq ishlaydi',
          'U qat\'iy tiplash (static typing) va sintaktik xatolarni kod yozish jarayonidayoq aniqlash imkonini beradi',
          'TypeScript hech qanday fayl hajmini talab qilmaydi va to\'g\'ridan-to\'g\'ri ishga tushadi',
          'Faqatgina ma\'lumotlar bazasini boshqarish uchun mos variant hisoblanadi'
        ],
        correctAnswerIndex: 1,
        explanation: 'TypeScript JS tillariga strict tiplashni olib kiradi. Bu yirik loyihalarda tip xatoliklarini dasturni ishga tushirmasdanoq, kompilyatsiya vaqtida topishga yordam beradi.',
        points: 20,
        recommendedTimeSeconds: 30
      },
      {
        id: 115,
        text: 'Dasturlash me\'yorlaridagi CORS xatoligi (Cross-Origin Resource Sharing) odatda qachon yuzaga keladi?',
        options: [
          'Ma\'lumotlar bazasidagi ulanish paroli noto\'g\'ri kiritilganda',
          'Dastur boshqa domen (port yoki protokol) manzilidagi API ga ruxsatsiz yuborilgan so\'rovni brauzer xavfsizlik tizimi bloklagan taqdirda',
          'Loyihada biron bir fayl xotiradan butunlay o\'chib ketganda',
          'Kompyuter internet tarmog\'iga umuman ulanmagan ssenariyda'
        ],
        correctAnswerIndex: 1,
        explanation: 'CORS brauzerlar xavfsizlik modelining qismi bo\'lib, bir origin-dan (masalan localhost:3000) boshqa origin-ga (masalan api.example.com) resurs so\'rab qilingan so\'rovlarni ruxsatnomasiz cheklaydi.',
        points: 25,
        recommendedTimeSeconds: 35
      }
    ]
  },
  {
    id: 'matematika',
    name: 'Matematika & Mantiq',
    description: 'Algebraik hisob-kitoblar, hayotiy mantiqiy jumboqlar va geometrik nazariyalar.',
    icon: 'Layers',
    color: 'blue',
    difficulty: 'Qiyin',
    questions: [
      {
        id: 201,
        text: 'Agar uchburchakning ikki tomoni 5 sm va 12 sm bo\'lsa, uchinchi tomoni butun son bo\'g\'an taqdirda eng katta qiymati qancha bo\'lishi mumkin?',
        options: [
          '17 sm',
          '16 sm',
          '13 sm',
          '18 sm'
        ],
        correctAnswerIndex: 1,
        explanation: 'Uchburchaklar tengsizligi qoidasiga ko\'ra, uchinchi tomon qolgan ikki tomon yig\'indisidan kichik bo\'lishi shart (x < 5 + 12, ya\'ni x < 17). 17 dan kichik eng katta butun son esa 16 sm ga teng.',
        points: 15,
        recommendedTimeSeconds: 30
      },
      {
        id: 202,
        text: 'Ketma-ketlikni davom ettiring: 2, 6, 12, 20, 30, ... keyingi raqam qaysi?',
        options: [
          '40',
          '42',
          '36',
          '45'
        ],
        correctAnswerIndex: 1,
        explanation: 'Qonuniyat quyidagicha: amaldagi songa navbatdagi juft sonlar qo\'shib borilmoqda: 2+4=6, 6+6=12, 12+8=20, 20+10=30, demak keyingisi 30+12=42 bo\'ladi.',
        points: 15,
        recommendedTimeSeconds: 25
      },
      {
        id: 203,
        text: 'Sinfdagi 30 ta o\'quvchidan 18 tasi ingliz tili, 15 tasi esa nemis tili to\'garagiga boradi. Agar 5 ta o\'quvchi hech qaysi to\'garakka bormasa, necha kishi har ikkala to\'garakka ham qatnashadi?',
        options: [
          '8 ta',
          '10 ta',
          '12 ta',
          '5 ta'
        ],
        correctAnswerIndex: 0,
        explanation: 'Jami to\'garakka boruvchilar soni uning tarkibi bo\'yicha: 30 - 5 = 25 nafar. Ingliz va nemis tili jami o\'quvchilari yig\'indisi: 18 + 15 = 33 nafar. Ikkala tilga boradiganlar: 33 - 25 = 8 nafar.',
        points: 20,
        recommendedTimeSeconds: 40
      },
      {
        id: 204,
        text: 'Logarifm log₂128 ifodasining aniq qiymati nechaga teng bo\'ladi?',
        options: [
          '6',
          '8',
          '7',
          '12'
        ],
        correctAnswerIndex: 2,
        explanation: 'Logarifm ta\'rifiga muvofiq, log₂128 ifodasi "2 ning qaysi darajasi 128 ni beradi?" degan savolga javob beradi. 2⁷ = 128 bo\'lgani sababli, qiymat 7 ga teng.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 205,
        text: 'Ikki velosipedchi 60 km masofadagi punktlardan bir-biriga qarab yo\'lga chiqishdi. Birining tezligi 12 km/soat, ikkinchisiniki esa 18 km/soat. Ular necha soatdan keyin o\'zaro uchrashadilar?',
        options: [
          '2 soat keyin',
          '3 soat keyin',
          '1.5 soat keyin',
          '4 soat keyin'
        ],
        correctAnswerIndex: 0,
        explanation: 'Yaqinlashish tezligi: v_y = 12 + 18 = 30 km/soat. Jami masofa 60 km bo\'lgach, uchrashish vaqti: t = S / v_y = 60 / 30 = 2 soatni tashkil qiladi.',
        points: 20,
        recommendedTimeSeconds: 30
      },
      {
        id: 206,
        text: 'Kvadrat tenglamaning diskriminanti (D) noldan kichik bo\'lsa, tenglama nechta haqiqiy ildizga ega bo\'ladi?',
        options: [
          '2 ta ildiz',
          '1 ta ildiz',
          'Haqiqiy ildizga ega emas',
          'Cheksiz ko\'p ildizlar'
        ],
        correctAnswerIndex: 2,
        explanation: 'Diskriminant noldan kichik (D < 0) bo\'lgan taqdirda, kvadrat tenglama haqiqiy sonlar to\'plamida hech qanday ildizga ega emas (ildizlar faqat kompleks sonlar bo\'ladi).',
        points: 10,
        recommendedTimeSeconds: 15
      },
      {
        id: 207,
        text: 'Yig\'indini hisoblang: 1 + 2 + 3 + ... + 100 gacha bo\'lgan barcha natural sonlar yig\'indisi nechaga teng?',
        options: [
          '5000',
          '5050',
          '5100',
          '4950'
        ],
        correctAnswerIndex: 1,
        explanation: 'Arifmetik progressiya yig\'indi formulasi orqali topiladi: S_n = n(a_1 + a_n)/2. Shunga binoan, S_100 = 100 * (1 + 100) / 2 = 50 * 101 = 5050.',
        points: 15,
        recommendedTimeSeconds: 25
      },
      {
        id: 208,
        text: 'Qutida 4 ta ko\'k va 6 ta qizil shar bor. Tasodifiy olingan har qanday ikkita sharning bir xil rangli bo\'lish ehtimoli qancha?',
        options: [
          '7/15',
          '1/2',
          '4/15',
          '1/3'
        ],
        correctAnswerIndex: 0,
        explanation: 'Kombinatorika bo\'yicha topiladi. Jami sharlar soni 10 ta. Ikki shar tanlash imkoni: C(10,2) = 45. Ikki ko\'k shar C(4,2) = 6. Ikki qizil shar C(6,2) = 15. Bir xil rang: (6+15)/45 = 21/45 = 7/15.',
        points: 25,
        recommendedTimeSeconds: 45
      },
      {
        id: 209,
        text: 'Har qanday juft sonning kvadrati qaysi songa qoldiqsiz bo\'linadi?',
        options: [
          '4 ga',
          '6 ga',
          '8 ga',
          '10 ga'
        ],
        correctAnswerIndex: 0,
        explanation: 'Har qanday juft son n = 2k ko\'rinishiga ega. Uning kvadrati n² = (2k)² = 4k² bo\'ladi. Demak, har qanday juft sonning kvadrati doimo 4 ga qoldiqsiz bo\'linadi.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 210,
        text: 'Uchta opa-singilning o\'rtacha yoshi 14 yoshga teng. Agar eng katta opaning yoshi 18 da bo\'lsa, qolgan ikkita egizak singillarning yoshi nechada?',
        options: [
          '11 yoshdan',
          '12 yoshdan',
          '10 yoshdan',
          '13 yoshdan'
        ],
        correctAnswerIndex: 1,
        explanation: 'Jami yoshlar yig\'indisi: 14 * 3 = 42 yosh. Eng kattasi 18 da bo\'lsa, qolgan ikkitasining yig\'indisi: 42 - 18 = 24 yosh. Egizaklar teng yoshda bo\'lishi sababli, 24 / 2 = 12 yosh.',
        points: 20,
        recommendedTimeSeconds: 30
      },
      {
        id: 211,
        text: 'Doiraning radiusi 3 marta orttirilsa, uning yuzi necha marta ko\'payadi?',
        options: [
          '3 marta',
          '6 marta',
          '9 marta',
          '27 marta'
        ],
        correctAnswerIndex: 2,
        explanation: 'Doira yuzining formulasi S = πr² ga teng. Agar radius r dan 3r ga ortsa, yangi yuz S_y = π(3r)² = 9πr² bo\'ladi, ya\'ni yuz 9 marta ortadi.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 212,
        text: 'Klassik matematik simvol "Pi" (π) sonining qiymati haqiqiy sonlar tizimida qanday turdagi son hisoblanadi?',
        options: [
          'Ratsional son',
          'Irratsional va Transsendent son',
          'Butun davriy o\'nli kasr son',
          'Faqatgina natural son'
        ],
        correctAnswerIndex: 1,
        explanation: 'π sonini oddiy kasr ko\'rinishida yozib bo\'lmaydi va u davrsiz cheksiz o\'nli kasr bo\'lgani sababli irratsional hamda hech qanday algebraik tenglama ildizi bo\'la olmasligi sababli transsendent sondir.',
        points: 20,
        recommendedTimeSeconds: 25
      },
      {
        id: 213,
        text: 'Sutkasiga 15 daqiqadan orqada qoladigan soat to\'g\'ri vaqtni ko\'rsatishi uchun necha sutka o\'tishi kerak?',
        options: [
          '48 sutka',
          '24 sutka',
          '36 sutka',
          '12 sutka'
        ],
        correctAnswerIndex: 0,
        explanation: 'Soat yana to\'g\'ri vaqtni ko\'rsatishi uchun u roppa-rosa 12 soatga (ya\'ni 720 daqiqaga) orqada qolishi kerak. Sutkasiga 15 daqiqa ortda qolsa, 720 / 15 = 48 sutka o\'tishi lozim.',
        points: 25,
        recommendedTimeSeconds: 35
      },
      {
        id: 214,
        text: 'Agar 5 ta ishchi 5 kunda 5 ta bino qura olsa, 100 ta ishchi 100 ta binoni necha kunda qura oladi?',
        options: [
          '100 kunda',
          '50 kunda',
          '5 kunda',
          '20 kunda'
        ],
        correctAnswerIndex: 2,
        explanation: 'Mantiqiy savol. Mehnat unumdorligi bo\'yicha 5 ta ishchi bitta binoni aynan 5 kunda quradi. Demak, 100 ta ishchi har 5 ishchidan guruh bo\'lib ishlasa, barchasi baravar 5 kunda 100 ta binoni qura oladi.',
        points: 20,
        recommendedTimeSeconds: 25
      },
      {
        id: 215,
        text: 'Fibonachchi sonlar ketma-ketligining dastlabki 6 ta hadi qaysilar?',
        options: [
          '1, 2, 3, 4, 5, 6',
          '0, 1, 1, 2, 3, 5',
          '1, 3, 5, 7, 9, 11',
          '0, 2, 4, 6, 8, 10'
        ],
        correctAnswerIndex: 1,
        explanation: 'Fibonachchi qonuniyatida dastlabki hadlar 0 va 1 bo\'lib, keyingi har bir had o\'zidan oldingi ikki had yig\'indisiga teng: 0, 1, 1, 2, 3, 5.',
        points: 15,
        recommendedTimeSeconds: 20
      }
    ]
  },
  {
    id: 'ingliz-tili',
    name: 'Ingliz Tili (Advanced)',
    description: 'Grammatika muammolari, zamonlar uyg\'unligi va foydali idioma tahlillari.',
    icon: 'MessageSquare',
    color: 'amber',
    difficulty: 'O\'rtacha',
    questions: [
      {
        id: 301,
        text: 'Choose the correct option: "By the time the manager arrived, the reports __________ by the assistant."',
        options: [
          'had already been completed',
          'are already completed',
          'have already completed',
          'will have completed'
        ],
        correctAnswerIndex: 0,
        explanation: '"By the time + Past Simple" strukturasi bilan kelgusi o\'tmishda sodir bo\'lgan birinchi ish-harakatni ifodalash uchun o\'tmish tugallangan zamon (Past Perfect Passive) qo\'llaniladi: "had already been completed".',
        points: 15,
        recommendedTimeSeconds: 25
      },
      {
        id: 302,
        text: 'What does the idiom "break a leg" mean in a standard conversational English?',
        options: [
          'To wish someone clean surgery and recovery',
          'To wish someone good luck, especially before a performance',
          'To warn someone about dangerous icy steps',
          'To mock someone who is clumsy on stage'
        ],
        correctAnswerIndex: 1,
        explanation: '"Break a leg" idomasi ibora bo\'lib, u teatr va sahna san\'atidan kelib chiqqan bo\'lib, o\'yinchi yoki so\'zlovchiga "Omad yor bo\'lsin!" (Good luck) tilash maqsadida qo\'llaniladi.',
        points: 15,
        recommendedTimeSeconds: 15
      },
      {
        id: 303,
        text: 'Find grammatically correct conditional form: "If she __________ hard last month, she would have passed the SAT test easily."',
        options: [
          'studied',
          'would study',
          'has studied',
          'had studied'
        ],
        correctAnswerIndex: 3,
        explanation: 'Ushbu gap uchinchi turdagi shart gap (Third Conditional - past unreal status) hisoblanadi. Agar qismda "If + Past Perfect" ("had studied"), natija qismida esa "would have + V3" ("would have passed") shakllaridan foydalanamiz.',
        points: 20,
        recommendedTimeSeconds: 30
      },
      {
        id: 304,
        text: 'Which sentence utilizes a correct subjunctive mood expression?',
        options: [
          'I insist that he goes to the meeting immediately.',
          'I insist that he go to the meeting immediately.',
          'I insist that he went to the meeting immediately.',
          'I insist that he should went to the meeting immediately.'
        ],
        correctAnswerIndex: 1,
        explanation: '"Subjunctive Mood" qoidasiga ko\'ra, "insist, recommend, suggest" kabi buyruq fellaridan so\'ng turuvchi boglovchi gapda egadan qat\'i nazar fe\'l ko\'rinishi "bare infinitive" (ya\'ni fe\'lning tub shakli, masalan "go") holida qoladi.',
        points: 25,
        recommendedTimeSeconds: 35
      },
      {
        id: 305,
        text: 'What is the synonym of the advanced literary word "Obsequious"?',
        options: [
          'Extremely stubborn or obstinate',
          'Fawning, submissive, and excessively eager to please',
          'Quick to anger or short-tempered',
          'Generous and selfless with money'
        ],
        correctAnswerIndex: 1,
        explanation: '"Obsequious" means obedient or attentive to an excessive or servile degree, synonym to fawning or sycophantic.',
        points: 20,
        recommendedTimeSeconds: 25
      },
      {
        id: 306,
        text: 'Complete the sentence: "Hardly ___________ entered the classroom when the exam bells began to ring."',
        options: [
          'had I',
          'I had',
          'did I have',
          'I have'
        ],
        correctAnswerIndex: 0,
        explanation: 'This is an inversion structure. When "Hardly / Scarcely" starts a sentence, it triggers inversion: "Hardly + had + subject + past participle". Hence, "had I" is correct.',
        points: 20,
        recommendedTimeSeconds: 30
      },
      {
        id: 307,
        text: 'Identify the correct preposition: "Her parents prevent her ___________ traveling alone during nighttime."',
        options: [
          'against',
          'from',
          'to',
          'with'
        ],
        correctAnswerIndex: 1,
        explanation: 'The verb "prevent" collocates with the preposition "from" ("prevent someone from doing something").',
        points: 10,
        recommendedTimeSeconds: 15
      },
      {
        id: 308,
        text: 'What is the meaning of the idiom "spill the beans"?',
        options: [
          'To double-check budget files',
          'To reveal a secret prematurely or accidentally',
          'To cook a delicious traditional soup',
          'To cause a small and benign mess'
        ],
        correctAnswerIndex: 1,
        explanation: '"Spill the beans" is a popular idiom which means to reveal secret information before it was supposed to be known.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 309,
        text: 'Choose correct modal verb: "You __________ bring coordinates; the master computer computes them automatically."',
        options: [
          'mustn\'t',
          'needn\'t',
          'shouldn\'t',
          'can\'t'
        ],
        correctAnswerIndex: 1,
        explanation: '"Needn\'t" expresses absence of obligation. Since the system calculates coordinates automatically, there is no need for you to bring them.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 310,
        text: 'Which vocabulary word describes "an extremely short, temporary, yet beautiful moment"?',
        options: [
          'Perpetual',
          'Ephemeral',
          'Sovereign',
          'Nostalgic'
        ],
        correctAnswerIndex: 1,
        explanation: '"Ephemeral" means lasting for a very short, transient, or passing amount of time.',
        points: 20,
        recommendedTimeSeconds: 25
      },
      {
        id: 311,
        text: 'Fill in: "The climate of Uzbekistan is warmer than ___________."',
        options: [
          'that of Great Britain',
          'the Great Britain',
          'Great Britain\'s climate does',
          'those of Great Britain'
        ],
        correctAnswerIndex: 0,
        explanation: 'In comparative sentences, to avoid repeating the singular noun "climate", we use the pronoun "that of" ("that of Great Britain").',
        points: 20,
        recommendedTimeSeconds: 30
      },
      {
        id: 312,
        text: 'What is the correct meaning of the phrasal verb "Look up to"?',
        options: [
          'To search for a definition in a scientific dictionary',
          'To admire, respect, and view someone as a role model',
          'To feel superior over other contestants',
          'To inspect the upper ceiling of an old building'
        ],
        correctAnswerIndex: 1,
        explanation: 'To "look up to" someone means to admire, feel deep respect for them, or treat them as an inspiring benchmark.',
        points: 15,
        recommendedTimeSeconds: 15
      },
      {
        id: 313,
        text: 'Pick correct plural spelling form of the noun "Crisis":',
        options: [
          'Crises',
          'Crisises',
          'Crisis',
          'Crisiseses'
        ],
        correctAnswerIndex: 0,
        explanation: 'Nouns ending in "-is" of Greek origin (like crisis, oasis, hypothesis) change to "-es" in their plural forms: "crises".',
        points: 15,
        recommendedTimeSeconds: 15
      },
      {
        id: 314,
        text: 'Complete: "No sooner had I reached the harbor __________ the ship departed."',
        options: [
          'when',
          'than',
          'then',
          'before'
        ],
        correctAnswerIndex: 1,
        explanation: '"No sooner" is globally paired with the conjunction "than" in comparative temporal inversion structures.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 315,
        text: 'What is the antonym of the adjective "Pristine"?',
        options: [
          'Pure and untouched',
          'Contaminated, dirty, or ruined',
          'Extremely expensive or high-end',
          'Quiet and isolated'
        ],
        correctAnswerIndex: 1,
        explanation: '"Pristine" means in its original, pure condition, or clean. The opposite of pristine is contaminated, dirty, or ruined.',
        points: 20,
        recommendedTimeSeconds: 25
      }
    ]
  },
  {
    id: 'tarix',
    name: 'O\'zbekiston Tarixi',
    description: 'Buyuk allomalar sulolasi, sivilizatsiyalar sarchashmasi va qadimiy davr voqealari.',
    icon: 'BookOpen',
    color: 'violet',
    difficulty: 'Oson',
    questions: [
      {
        id: 401,
        text: 'Amir Temur saltanati poytaxti qaysi shahar bo\'lgan va u yerda qanday mashhur obidalar barpo etilgan?',
        options: [
          'Buxoro shahri - Minorai Kalon, Labi Hovuz majmuasi',
          'Samarqand shahri - Registon ansambli dastlabki qismlari, Amir Temur maqbarasi va Bibixonim machiti',
          'Toshkent shahri - Chorsu bozori va Ko\'kaldosh madrasasi',
          'Xiva shahri - Kalta Minor va Ichan Qal\'a devorlari'
        ],
        correctAnswerIndex: 1,
        explanation: 'Amir Temur davlatining poytaxti Samarqand shahri bo\'lgan bo\'lib, u yerda Sharqning yetti iqlimidan keltirilgan usta hunarmandlar tomonidan buyuk Bibixonim jome masjidi, Shohi Zinda kabi betakror madaniy obidalar bunyod qilingan.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 402,
        text: 'Qomusiy olim Abu Ali ibn Sino jahon tibbiyot faniga qanday fundamental asari bilan oltin meros qoldirgan?',
        options: [
          'Zijji Jadidi Ko\'ragoniy yulduzlar jadvali',
          'Tarixi Tabariy voqealar to\'plami',
          'Al-Qonun fit-Tibb (Tib qonunlari)',
          'Al-Jabr val-Muqobala risolasi'
        ],
        correctAnswerIndex: 2,
        explanation: 'Abu Ali ibn Sino (Avitsenna) yaratgan "Al-Qonun fit-Tibb" (Tibbiyot qonunlari) asari ko\'p asrlar davomida Yevropa va Osiyo universitetlarida tibbiyotning bosh farmatsevtik va anatomik darsligi sifatida o\'qitilgan.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 403,
        text: 'Eng qadimgi yozma manbalardan bir bo\'lgan "Avesto" muqaddas kitobi hududimizdagi qaysi tarixiy hududda yaratilgan deb taxmin qilinadi?',
        options: [
          'Xorazm va Farg\'ona hududlarida',
          'Marg\'ilon atrofidagi cho\'l yerlarida',
          'Toshloq tog\'li qishloqlarida',
          'Sirdaryoning quyi oqimi bo\'yida'
        ],
        correctAnswerIndex: 0,
        explanation: 'Ko\'plab xalqaro olimlar va "Avesto" matni tahlillariga ko\'ra, mazkur diniy va falsafiy yodgorlik miloddan avvalgi I mingyillik boshlarida qadimgi Xorazm hududida shakllangan.',
        points: 20,
        recommendedTimeSeconds: 25
      },
      {
        id: 404,
        text: 'Tarixda buyuk astronom olim Mirzo Ulug\'bek tomonidan Samarqandda nechanchi yilda o\'ziga xos rasadxona (observatoriya) barpo qilingan?',
        options: [
          '1424-1429-yillar oralig\'ida',
          '1220-yilda',
          '1501-yilda',
          '1370-yilda'
        ],
        correctAnswerIndex: 0,
        explanation: 'Mirzo Ulug\'bek Samarqand yaqinidagi Obirahmat tepaligida astrorasadxona qurdi (1424-1429-yillarda). U yerdagi ulkan sekstant yordamida "Zijji jadidi Ko\'ragoniy" yulduzlar katalogi tuzilgan.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 405,
        text: 'Buyuk ipak yo\'lining gullab-yashnagan va aynan O\'zbekiston shaharlari uning muhim bo\'g\'ini bo\'lgan tarixiy asrlar qaysilar?',
        options: [
          'Miloddan avvalgi II asrdan milodiy XV asrgacha',
          'Milodiy XVIII asrdan keyingi davr',
          'Faqatgina miloddan avvalgi birinchi asr davomida',
          'Milodiy XX asr birinchi yarmi'
        ],
        correctAnswerIndex: 0,
        explanation: 'Buyuk Ipak yo\'li miloddan avvalgi II asrdan (Xitoy elchisi Chjan Syan sayohatidan) boshlab to milodiy XV asrgacha, dengiz yo\'llari kashf qilinguniga qadar faoliyat ko\'rsatgan.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 406,
        text: 'Dunyodagi eng qadimiy Qur\'on qo\'lyozmalaridan biri bo\'lgan "Usmon Qur\'oni" (Sankt-Peterburgdan qaytarilgach) hozirda qaysi majmuada saqlanadi?',
        options: [
          'Moyie Muborak madrasasi (Hazrati Imom majmuasi, Toshkent)',
          'Minor jome masjidi (Toshkent)',
          'Zangiota ziyoratgohi',
          'Bahouddin Naqshband majmuasi (Buxoro)'
        ],
        correctAnswerIndex: 0,
        explanation: 'Muqaddas Usmon Qur\'oni (VIII asr) hozirda Toshkentdagi Hazrati Imom (Xastimom) maydonida joylashgan Mo\'yi Muborak madrasasi kutubxona muzeyida saqlanmoqda.',
        points: 20,
        recommendedTimeSeconds: 25
      },
      {
        id: 407,
        text: 'Algebra faniga asos solgan va "Al-Jabr val-Muqobala" asari bilan mashhur bo\'lgan o\'rta osiyolik ulug\' alloma kim?',
        options: [
          'Al-Xorazmiy',
          'Al-Beruniy',
          'Mirzo Ulug\'bek',
          'Abu Nasr Forobiy'
        ],
        correctAnswerIndex: 0,
        explanation: 'Muhammad ibn Muso al-Xorazmiy (783-850) algebra fanining yaratuvchisi hisoblanadi. Uning "Al-Kitob al-muxtasar fi hisob al-jabr val-muqobala" asaridan algebra so\'zi kelib chiqqan.',
        points: 15,
        recommendedTimeSeconds: 15
      },
      {
        id: 408,
        text: 'Zahiriddin Muhammad Boburning Hindistonda asos solgan sulolasi va buyuk imperiyasi tarixda qanday nom olgan?',
        options: [
          'Boburiylar davlati (Buyuk Mo\'g\'ullar imperiyasi)',
          'G\'aznaviylar davlati',
          'Saljuqiylar sultonligi',
          'Somoniylar sulolasi'
        ],
        correctAnswerIndex: 0,
        explanation: 'Zahiriddin Muhammad Bobur Kobulni, so\'ngra Panipat jangidagi (1526-y) g\'alabadan so\'ng Dehlini zabt etib, Boburiylar (Yevropa manbalarida Buyuk Mo\'g\'ullar) imperiyasini barpo etdi.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 409,
        text: 'Qadimiy Xorazm hududida faoliyat yuritgan, allomalar yig\'ilgan o\'rta asr ilmiy markazi (akademiyasi) qanday nomlangan?',
        options: [
          'Ma\'mun akademiyasi',
          'Bag\'dod Baytul Hikmasi',
          'Ulug\'bek madrasasi maktabi',
          'Samarqand oliy akademiyasi'
        ],
        correctAnswerIndex: 0,
        explanation: 'Xorazmshoh Ali ibn Ma\'mun va uning ukasi Abu Abbas Ma\'mun davrida Gurganch shahrida Al-Beruniy, Ibn Sino kabi yuzlab olimlarni birlashtirgan Xorazm Ma\'mun akademiyasi faoliyat yuritgan.',
        points: 20,
        recommendedTimeSeconds: 30
      },
      {
        id: 410,
        text: 'Amir Temur nechanchi yilda o\'zini butun Movarounnahrning oliy hukmdori deb e\'lon qildi va mustaqil davlatga asos soldi?',
        options: [
          '1370-yilda',
          '1385-yilda',
          '1405-yilda',
          '1365-yilda'
        ],
        correctAnswerIndex: 0,
        explanation: '1370-yil aprel oyida Balxda bo\'lib o\'tgan qurultoyda Amir Temur Movarounnahrning oliy hukmdori deb e\'lon qilindi va poytaxt etib Samarqand tanlandi.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 411,
        text: '"Hindiston sayohati" va sayyoralar harakatiga doir ko\'plab asarlar yozgan Xorazmlik ensiklopedik olim kim?',
        options: [
          'Abu Rayhon Beruniy',
          'Ibn Sino',
          'Farobiy',
          'Ahmad Farg\'oniy'
        ],
        correctAnswerIndex: 0,
        explanation: 'Abu Rayhon Beruniy (973-1048) Hindistonni, uning madaniyati, tabiati va sivilizatsiyasini har tomonlama ilmiy tadqiq qilib mashhur "Tahqiq ma lil-Hind" ("Hindiston") asarini yozgan.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 412,
        text: 'XIX asr oxirida Turkistonda ma\'rifatparvarlik, maktab islohotlari va milliy nashriyotlarni yo\'lga qo\'ygan ilg\'or harakat qanday nomlangan?',
        options: [
          'Jadidchilik harakati',
          'Sufiylik tariqati',
          'Alast milliy ittifoki',
          'Komsomol harakati'
        ],
        correctAnswerIndex: 0,
        explanation: 'Behbudiy, Munavvarqori, Fitrat, Cho\'lpon va Qodiriy kabi ma\'rifatparvarlar boshchiligidagi jadidlar (yangi usul maktablari tarafdorlari) harakati Turkiston uyg\'onishiga ulkan hissa qo\'shdi.',
        points: 20,
        recommendedTimeSeconds: 25
      },
      {
        id: 413,
        text: 'Qadimiy tarixiy "Afrosiyob" shaharchasi xarobalari O\'zbekistonning qaysi shahri hududida joylashgan?',
        options: [
          'Samarqand shahri',
          'Buxoro shahri',
          'Qarshi shahri',
          'Toshkent shahri'
        ],
        correctAnswerIndex: 0,
        explanation: 'Afrosiyob - qadimgi Samarqand shahrining tarixiy xarobalari bo\'lib, u yerda olib borilgan qazishmalarda mashhur devoriy suratlar va qadimiy sivilizatsiya qatlamlari topilgan.',
        points: 10,
        recommendedTimeSeconds: 15
      },
      {
        id: 414,
        text: 'Ikkinchi jahon urushida 15 nafar yetim bolani asrab olgan va o\'zbek xalqi mehmondo\'stligi timsoliga aylangan toshkentlik oila rahbari kim?',
        options: [
          'Shoahmad Shomahmudov',
          'Hamid Olimjon',
          'G\'afur G\'ulom',
          'Abdulla Qodiriy'
        ],
        correctAnswerIndex: 0,
        explanation: 'Toshkentlik temirchi Shoahmad Shomahmudov va uning turmush o\'rtog\'i Baxri Akramova urush davrida turli millatga mansub 15 nafar yetim bolalarni boqib, tarbiyalaganlar.',
        points: 15,
        recommendedTimeSeconds: 20
      },
      {
        id: 415,
        text: 'Movarounnahr va Xorazm sivilizatsiyalarining ilk tamaddun davri qaysi arxeologik yodgorliklar bilan belgilanadi?',
        options: [
          'Sopolli tepa va Jarqo\'ton yodgorliklari (Sirdaryo va Surxondaryo vodiysi)',
          'Faqat Chust madaniyati xarobalari',
          'Zomin tog\' barlari devorlari',
          'Orol dengizi tubidagi qumliklar'
        ],
        correctAnswerIndex: 0,
        explanation: 'Suriya, Elam, Mesopotamiya kabi eng qadimgi madaniyatlar bilan tengdosh hisoblanuvchi Sopollitepa hamda ilk shahar va davlatchilik nishonasi bo\'lgan Jarqo\'ton (Surxondaryo) o\'zbek zaminining ilk bronza davri tamaddunlaridir.',
        points: 25,
        recommendedTimeSeconds: 30
      }
    ]
  }
];
