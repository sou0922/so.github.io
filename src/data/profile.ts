export const profile = {
  name: 'So Tamaki',
  role: {
    en: 'NAIST · First-year master’s student',
    ja: '奈良先端科学技術大学院大学 · 修士1年',
    marmot: '奈良先端のM1だもきゅ',
  },
  bio: {
    en: 'I’m a master’s student at NAIST. I study multi-hop split learning and network resilience, and I develop web applications.',
    ja: '奈良先端科学技術大学院大学の修士課程で、マルチホップ分割学習とネットワークの耐障害性を研究しています。Webアプリの開発にも取り組んでいます。',
  },
  photo: `${import.meta.env.BASE_URL}profile.JPEG`,
  email: 'tamaki.so.ty1@naist.ac.jp',
  github: 'https://github.com/sou0922',
  linkedin: 'https://www.linkedin.com/in/so-tamaki/',
  skills: [
    { category: 'Languages', items: ['Python', 'TypeScript', 'Java', 'HTML / CSS', 'Node.js', 'Google Apps Script'] },
    { category: 'Frameworks', items: ['React', 'Next.js', 'Spring Boot'] },
    { category: 'Cloud', items: ['AWS', 'GCP'] },
    { category: 'Databases', items: ['MySQL', 'PostgreSQL'] },
    { category: 'Tools', items: ['Docker', 'Git', 'Mininet', 'Omniverse'] },
  ],
};

export const education = [
  {
    year: '2026 — 2028',
    title: { en: 'M.S. Computer Science', ja: '先端科学技術研究科 情報科学領域 修士課程' },
    institution: { en: 'Nara Institute of Science and Technology', ja: '奈良先端科学技術大学院大学（NAIST）' },
    lab: {
      name: { en: 'Large-Scale Systems Management Laboratory', ja: '大規模システム管理研究室' },
      url: 'https://www-lsm.naist.jp/',
    },
    detail: {
      en: 'GPA 3.78',
      ja: 'GPA 3.78',
    },
  },
  {
    year: '2022 — 2026',
    title: { en: 'B.S. Computer Science', ja: '情報学部 情報学科 学士課程' },
    institution: { en: 'Kindai University', ja: '近畿大学' },
    lab: {
      name: { en: 'Large Scale Information Processing System Lab', ja: '大規模情報処理システム研究室' },
      url: 'https://www.mizlab.net/',
    },
    detail: {
      en: 'GPA 3.77',
      ja: 'GPA 3.77',
    },
  },
  {
    year: '2024',
    title: { en: 'Global Study Program', ja: 'Global Study Program（交換留学）' },
    institution: { en: 'University of California, Davis', ja: 'カリフォルニア大学デービス校' },
    detail: {
      en: 'GPA 3.43',
      ja: 'GPA 3.43',
    },
  },
];
