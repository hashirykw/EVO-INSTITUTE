/* ============================================================================
   EVO INSTITUTE · website settings
   The one file to edit. Every page reads it.
   Rule: a blank value hides that thing. Nothing invented is ever shown.
   Built by Nexlyr Solutions.
   ============================================================================ */
window.EVO = {
  site: 'https://evo-institute.nexlyr.solutions',
  name: 'EVO Institute',
  tagline: 'Evolving together.',
  line: 'An institute for O & A Levels',
  area: 'Bahadurabad, Karachi',
  mapQuery: 'EVO Institute, Bahadurabad, Karachi',

  /* Contact. WhatsApp numbers in international format, digits only. */
  whatsapp: '923232288077',            // campus (physical classes)
  phone: '0323 2288077',
  phone2: '0326 2005533',
  onlineWhatsapp: '923002282797',      // NexGen-Ed (online classes)
  onlinePhone: '0300 2282797',
  email: '',
  googleForm: 'https://forms.gle/uowwWc5dNfnheurKA',   // from @evo.institute's bio
  instagram: 'https://www.instagram.com/evo.institute/',
  facebook: '',
  nexgen: 'https://www.instagram.com/nexgen_ed/',
  studentsPage: 'https://www.instagram.com/students.evo/',

  levels: ['O Level', 'IGCSE', 'A Level', 'Junior (Grade 1–9)'],

  /* The faculty. Only what each teacher or EVO has published. */
  faculty: [
    { id: 'zaid', name: 'Mohammad Zaid Ayaz', short: 'Sir Zaid Ayaz', role: 'Co-founder · Mathematics', founder: true,
      subject: 'Mathematics', levels: ['O Level', 'IGCSE', 'A Level'], codes: ['4024', '0580', '9709'],
      photo: '/assets/img/faculty/zaid.webp', photo2: '/assets/img/faculty/zaid-alt.webp',
      bio: 'Founder of EVO Institute and NexGen-Ed, and EVO’s O Level, IGCSE and A Level Mathematics teacher.',
      facts: [['Teaches', 'Mathematics · O Level, IGCSE, A Level'], ['Founder', 'EVO Institute and NexGen-Ed'], ['Batches', 'O Level Batch A and Batch B, with Batch C announced in his registration reel'], ['Instagram', '@zaid_ayaz']],
      links: [['Instagram', 'https://www.instagram.com/zaid_ayaz/']] },
    { id: 'arsalan', name: 'Arsalan Musani', short: 'Sir Arsalan Musani', role: 'Co-founder · Pakistan Studies', founder: true,
      subject: 'Pakistan Studies', levels: ['O Level', 'IGCSE'], codes: ['2059', '0448'],
      photo: '/assets/img/faculty/arsalan.webp',
      bio: 'Founder of EVO Institute and NexGen-Ed. IBA graduate (2025) with a History major. Students know his class as “Pak Studies with AM”.',
      facts: [['Teaches', 'Pakistan Studies 2059 / 0448'], ['Studied', 'IBA, 2025 · History major'], ['Class pack', 'Live classes, recordings, topical past papers, monthly tests and worksheets, query sessions and notes'], ['Modes', 'Physical at EVO and online'], ['Instagram', '@arsalanmusani']],
      links: [['Instagram', 'https://www.instagram.com/arsalanmusani/']] },
    { id: 'osama', name: 'Osama Musani', short: 'Sir Osama Musani', role: 'Co-founder · Business', founder: true,
      subject: 'Business', levels: ['O Level', 'IGCSE', 'A Level'], codes: ['7115 / 7081', '0450 / 0264', '9609'],
      photo: '/assets/img/faculty/osama.webp', photo2: '/assets/img/faculty/osama-portrait.webp',
      bio: 'Founder of EVO Institute and NexGen-Ed. IBA graduate (BBA, Finance and Marketing). Teaches Business as EconoBuz, built around case files and real brands.',
      facts: [['Teaches', 'O Level Business 7115 / 7081 · IGCSE 0450 / 0264 · AS & A Level 9609'], ['Studied', 'IBA · BBA in Finance and Marketing'], ['Results', 'Three 9609/12 marks reports at 40 / 40 (June 2026), shared on his page'], ['Instagram', '@econobuz']],
      links: [['EconoBuz on Instagram', 'https://www.instagram.com/econobuz/']] },
    { id: 'daniyal', name: 'Daniyal Aslam', short: 'Sir Daniyal Aslam', role: 'Economics',
      subject: 'Economics', levels: ['O Level', 'IGCSE', 'A Level'], codes: ['2281', '0455', '9708'],
      photo: '/assets/img/faculty/daniyal.webp',
      bio: 'O Level, IGCSE and A Level Economics teacher for more than a decade. His online batches run with NexGen-Ed and EVO.',
      facts: [['Teaches', 'O Level 2281 · IGCSE 0455 · AS & A2 9708'], ['Online · Batch B', 'M/J 2027 session. O Level / IGCSE: Mon, Wed, Fri 7:15–8:00 pm. AS: Tue & Thu 7:30–8:15 pm, Sat 8:00–8:45 pm. A2: Tue & Thu 8:15–9:00 pm, Sat 8:45–9:30 pm (PST)'], ['Includes', 'Recorded lessons, PDFs of topical past papers and notes, past-paper practice, query support'], ['Website', 'daniyalaslam.com']],
      links: [['daniyalaslam.com', 'https://daniyalaslam.com/'], ['YouTube', 'https://www.youtube.com/@economicswithdaniyalaslam']] },
    { id: 'xahid', name: 'Xahid Anwar', short: 'Sir Xahid Anwar', role: 'English Language',
      subject: 'English', levels: ['O Level', 'IGCSE'], codes: ['1123', '0500'], initials: 'XA', photo: '/assets/img/faculty/xahid.webp',
      bio: 'O Level and IGCSE English teacher, now teaching at EVO Institute.',
      facts: [['Teaches', 'O Level & IGCSE English'], ['At EVO', 'Friday 6:00 pm · Saturday 2:00 pm'], ['Instagram', '@xahidanwer']],
      links: [['Instagram', 'https://www.instagram.com/xahidanwer/'], ['Website', 'https://xahid-anwar.nexlyr.solutions/']] },
    { id: 'kholia', name: 'Ghulam Nabi Kholia', short: 'Sir Ghulam Nabi Kholia', role: 'Accounting',
      subject: 'Accounting', levels: ['O Level', 'A Level'], codes: [],
      photo: '/assets/img/faculty/kholia.webp',
      bio: 'Accounting at EVO. Named by students as their favourite teacher “because he explains accounting really easily”.',
      facts: [['Teaches', 'Accounting'], ['Students say', '“The concepts are really easy the way he explains them.”']],
      links: [] },
    { id: 'awais', name: 'Awais Syed', short: 'Dr Awais Syed', role: 'Biology & Chemistry',
      subject: 'Biology', levels: ['O Level', 'IGCSE', 'A Level'], codes: ['5090', '5070', '0610', '0620'],
      photo: '/assets/img/faculty/awais.webp',
      bio: 'Biology and Chemistry at EVO, listed on the Session 2026 & 2027 admissions poster.',
      facts: [['Teaches', 'Biology & Chemistry'], ['Session', 'Oct/Nov 2026 & May/June 2027 batches · O Level, IGCSE, A Level']],
      links: [] },
    { id: 'altamash', name: 'Altamash', short: 'Sir Altamash', role: 'Physics',
      subject: 'Physics', levels: ['O Level', 'IGCSE', 'A Level'], codes: ['5054', '0625', '9702'],
      photo: '/assets/img/faculty/altamash.webp',
      bio: 'Physics at EVO, listed on the Session 2026 & 2027 admissions poster.',
      facts: [['Teaches', 'Physics'], ['Session', 'Oct/Nov 2026 & May/June 2027 batches · O Level, IGCSE, A Level']],
      links: [] },
    { id: 'affam', name: 'Affam Saya', short: 'Sir Affam Saya', role: 'Computer Science',
      subject: 'Computer Science', levels: ['O Level', 'IGCSE', 'A Level'], codes: ['2210', '0478', '9618'],
      photo: '/assets/img/faculty/affam.webp',
      bio: 'Computer Science at EVO, listed on the Session 2026 & 2027 admissions poster.',
      facts: [['Teaches', 'Computer Science'], ['Session', 'Oct/Nov 2026 & May/June 2027 batches · O Level, IGCSE, A Level']],
      links: [] }
  ],

  /* Subjects seen on EVO's timetable and reels. teacher = faculty id ('' = ask the front desk). */
  subjects: [
    { s: 'Mathematics', o: '4024', ig: '0580', a: '9709', t: 'zaid' },
    { s: 'Business', o: '7115 / 7081', ig: '0450 / 0264', a: '9609', t: 'osama' },
    { s: 'Economics', o: '2281', ig: '0455', a: '9708', t: 'daniyal' },
    { s: 'Pakistan Studies', o: '2059', ig: '0448', a: '', t: 'arsalan' },
    { s: 'English Language', o: '1123', ig: '0500', a: '', t: 'xahid' },
    { s: 'Accounting', o: '7707', ig: '0452', a: '9706', t: 'kholia' },
    { s: 'Physics', o: '5054', ig: '0625', a: '9702', t: 'altamash' },
    { s: 'Chemistry', o: '5070', ig: '0620', a: '9701', t: 'awais' },
    { s: 'Biology', o: '5090', ig: '0610', a: '9700', t: 'awais' },
    { s: 'Computer Science', o: '2210', ig: '0478', a: '9618', t: 'affam' },
    { s: 'Urdu (A Level, new syllabus)', o: '', ig: '', a: '✓', t: '' }
  ],

  /* Fees: blank = shared on WhatsApp / at the front desk. */
  fees: { note: '' },

  /* Crash courses / new batches. Past dates drop off by themselves. */
  batches: []
};
