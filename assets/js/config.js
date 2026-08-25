/* ==========================================================================
   تِبْيان / Tibyan، SINGLE SOURCE OF TRUTH
   ---------------------------------------------------------------------------
   Programs, prices, contact and payment details all live here. The booking page
   reads every number from this file, so nothing there can drift out of sync.
   NOTE: the printed price table in services.html is plain HTML (so it works
   without JS and is indexable). Change a number here, change it there too.
   ========================================================================== */

window.TIBYAN = {

  /* --- Who ------------------------------------------------------------- */
  /* Every .js-teacher slot on the site fills itself from `name`. Set it back
     to null and the site reverts to "المعلّم / your teacher" everywhere.      */
  instructor: {
    name:  { ar: 'الأستاذ ليث', en: 'Ustadh Laith' },
    first: { ar: 'ليث', en: 'Laith' },
    title: { ar: 'معلّم قرآن كريم أونلاين', en: 'Online Quran teacher' },
    years: 10
  },

  /* --- The 20-second introduction video --------------------------------- */
  /* Drop the file in at the path below and the placeholder disappears on its
     own. MP4 (H.264 + AAC) plays everywhere; keep it under about 10 MB.      */
  intro: {
    src:     'assets/media/intro.mp4',
    poster:  'assets/img/instructor.jpg',
    seconds: 20
  },

  /* --- Contact (from the flyer) ---------------------------------------- */
  contact: {
    whatsapp:        '962789864914',        // digits only, for wa.me links
    whatsappDisplay: '+962 78 986 4914',
    hours:  { ar: 'أوقات مرنة تناسب مختلف الدول', en: 'Flexible hours across time zones' },
    base:   { ar: 'الأردن، بتوقيت ‎GMT+3', en: 'Jordan، GMT+3' }
  },

  /* --- Money ----------------------------------------------------------- */
  currency: { ar: 'د.أ', en: 'JOD' },

  /* --- Payment destination (CliQ) --------------------------------------- */
  /* Replace these with the real values before going live.                   */
  pay: {
    cliqAlias: 'TIBYAN',
    cliqPhone: '+962 78 986 4914',
    holder:    { ar: 'اسم صاحب الحساب', en: 'Account holder name' },
    bank:      { ar: 'اسم البنك', en: 'Bank name' },
    iban:      'JO00 XXXX 0000 0000 0000 0000 0000'
  },

  /* --- The four services on the flyer, plus the free intro -------------- */
  programs: {
    trial: {
      name:    { ar: 'حصة تعارف وتحديد مستوى', en: 'Free placement session' },
      minutes: 20,
      free:    true,
      prices:  { single: 0 }
    },
    nourania: {
      name:    { ar: 'القاعدة النورانية', en: 'Nourania primer' },
      minutes: 30,
      prices:  { single: 6, pack8: 44, pack16: 80, mo8: 42, mo12: 57 }
    },
    tilawa: {
      name:    { ar: 'تصحيح التلاوة', en: 'Recitation correction' },
      minutes: 30,
      prices:  { single: 7, pack8: 52, pack16: 96, mo8: 48, mo12: 66 }
    },
    muraja: {
      name:    { ar: 'مراجعة وتثبيت الحفظ', en: 'Review & consolidation' },
      minutes: 30,
      prices:  { single: 8, pack8: 60, pack16: 112, mo8: 56, mo12: 78 }
    },
    hifz: {
      name:    { ar: 'حفظ جديد', en: 'New memorization' },
      minutes: 45,
      prices:  { single: 9, pack8: 66, pack16: 124, mo8: 62, mo12: 87 }
    }
  },

  /* Display order on the booking page */
  programOrder: ['trial', 'nourania', 'tilawa', 'muraja', 'hifz'],

  /* --- Plans (order = display order) ------------------------------------ */
  plans: [
    { id: 'single', kind: 'session', sessions: 1,
      name: { ar: 'حصة واحدة', en: 'One session' },
      desc: { ar: 'ادفع بالحصة. لا التزام ولا اشتراك.', en: 'Pay per session. No commitment.' } },

    { id: 'pack8', kind: 'session', sessions: 8,
      name: { ar: 'باقة ٨ حصص', en: 'Pack of 8' },
      desc: { ar: 'صالحة ٦ أسابيع. تُستخدم متى شئت.', en: 'Valid 6 weeks. Use them whenever.' } },

    { id: 'pack16', kind: 'session', sessions: 16,
      name: { ar: 'باقة ١٦ حصة', en: 'Pack of 16' },
      desc: { ar: 'صالحة ١٢ أسبوعًا. أفضل سعر بلا اشتراك.', en: 'Valid 12 weeks. Best rate without subscribing.' } },

    { id: 'mo8', kind: 'monthly', sessions: 8,
      name: { ar: 'اشتراك شهري، حصتان أسبوعيًا', en: 'Monthly، 2 per week' },
      desc: { ar: '٨ حصص شهريًا بموعد ثابت محجوز باسمك.', en: '8 sessions a month in a fixed reserved slot.' } },

    { id: 'mo12', kind: 'monthly', sessions: 12,
      name: { ar: 'اشتراك شهري، ٣ أسبوعيًا', en: 'Monthly، 3 per week' },
      desc: { ar: '١٢ حصة شهريًا. الأنسب لمن يريد ختمة بجدول.', en: '12 sessions a month. Best for a scheduled khatmah.' } }
  ],

  /* --- Policy, shown verbatim on the site ------------------------------- */
  policy: { cancelHours: 6, replyHours: 12, refundDays: 7 },

  /* --- Student progress over time ---------------------------------------
     ILLUSTRATIVE FIGURES. While `sample` is true the homepage prints a notice
     saying so, in both languages. Replace the numbers with real records from
     the follow-up sheet and set `sample: false`, and the notice disappears.
     Every series is the same unit (pages memorised and still held) so the
     three lines can honestly share one axis.                               */
  growth: {
    sample: true,
    unit:   { ar: 'صفحة محفوظة ومثبَّتة', en: 'pages memorised and held' },
    months: 9,
    series: [
      { color: '#1F7355', label: { ar: 'طالب، ١١ سنة', en: 'Student, age 11' },
        points: [2, 5, 9, 13, 18, 24, 31, 38, 46] },
      { color: '#C8A44D', label: { ar: 'طالبة، ٢٧ سنة', en: 'Student, age 27' },
        points: [1, 3, 6, 10, 15, 19, 25, 30, 36] },
      { color: '#8FB6D4', label: { ar: 'طالب، ٩ سنوات', en: 'Student, age 9' },
        points: [0, 1, 3, 5, 8, 12, 16, 20, 25] }
    ]
  },

  /* --- Before and after, in the parents' own words -----------------------
     Put the screenshots in assets/img/parents/ using the file names below and
     each frame fills itself in. Any frame whose file is missing keeps showing
     its drop-in placeholder, so the section never looks broken.             */
  parents: {
    sample: true,
    pairs: [
      { id: 'p1', before: 'assets/img/parents/p1-before.jpg', after: 'assets/img/parents/p1-after.jpg' },
      { id: 'p2', before: 'assets/img/parents/p2-before.jpg', after: 'assets/img/parents/p2-after.jpg' },
      { id: 'p3', before: 'assets/img/parents/p3-before.jpg', after: 'assets/img/parents/p3-after.jpg' }
    ]
  }
};
