// All the text on the site lives in this file.
// Edit it, then run `npm run build` (or push to main and GitHub rebuilds the site).
// Empty lists hide their section, so nothing half-finished shows up.

export default {
  site: {
    url: 'https://muhammad-bilal-arshad.github.io',
    title: 'Muhammad Bilal Arshad | Computer Vision Researcher',
    description:
      "I'm a master's student at the University of Toyama, Japan, researching computer vision. Before that I studied software engineering and built web and mobile apps.",
  },

  person: {
    name: 'Muhammad Bilal Arshad',
    headline: 'Computer Vision Researcher and Full-Stack Developer',
    role: "Master's student, University of Toyama",
    university: 'University of Toyama',
    location: 'Toyama, Japan',
    from: 'Islamabad, Pakistan',
    email: 'muhammadbilalarshad490@gmail.com',
    outfit: 'waistcoat', // clothes on the drawn portrait: 'waistcoat' or 'jacket'
    interests: 'Gaming, football, movies and TV series',
    links: [
      { label: 'GitHub', url: 'https://github.com/Muhammad-Bilal-Arshad' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/muhammad-bilal-arshad-26ab67220/' },
      { label: 'Instagram', url: 'https://www.instagram.com/b1lite47/' },
    ],
    // Photo and CV: put the files in the `public` folder as photo.jpg and cv.pdf.
    // They appear on the site by themselves. See public/README.txt.
  },

  // The signs along the opening drive, in order. Each one points at an entry further
  // down this file (by its `place` or `title`), so the facts are only written once.
  drive: {
    km: 5700, // straight-line distance from Islamabad to Toyama, rounded
    stops: [
      { school: 'COMSATS University Islamabad, Pakistan' },
      { job: 'Candid Purelife' },
      { job: 'Fiverr and Upwork' },
      { project: 'Electronic Police Patrolling and Dispatching Assistant' },
      { job: 'Mobio Transfers' },
      { ferry: 'Ferry to Japan' },
      { job: 'University of Toyama, Japan' },
      { school: 'University of Toyama, Japan' },
      { ahead: ['PhD in Japan'] },
    ],
  },

  // The first paragraph is shown larger than the rest.
  bio: [
    "I'm a master's student in Mathematics and Informatics at the University of Toyama, focused on computer vision. My research work is training and evaluating image models in PyTorch.",
    'I came to research from software engineering. I studied it at COMSATS University Islamabad, then worked as a full-stack developer and freelancer, building web and mobile apps with React, React Native and Node.js. My final-year project brought the two sides together: a police dispatch system with face matching built in.',
    "After my master's, I plan to do a PhD in Japan. In the long run, I want to apply computer vision to medical imaging, helping to detect disease early, and take that work back to Pakistan.",
  ],

  research: {
    art: 'pictures',
    artLabel: 'nine small pictures of animals and vehicles, the kind of image a classifier sorts',
    current: 'Training and evaluating image classification models on CIFAR-10 and CIFAR-100',
    details: [
      { label: 'Field', text: 'Computer vision' },
      { label: 'Currently learning', text: 'Anomaly detection and 3D vision' },
      { label: 'Long-term interest', text: 'Medical imaging' },
    ],
  },

  // Hidden while empty. To add one, copy this example into the list:
  // {
  //   title: 'Paper title',
  //   authors: 'M. B. Arshad, ...',
  //   venue: 'Conference or journal',
  //   year: '2027',
  //   links: [{ label: 'Paper', url: 'https://...' }, { label: 'Code', url: 'https://...' }],
  // },
  publications: [],

  // The first project with `featured: true` gets the large spot.
  // `art` picks a drawing from src/js/art.js: dispatch, books, chat, video or yearbook
  // (also used by research, education and experience: pictures, toyama, comsats, lab, van, laptop, phone).
  projects: [
    {
      featured: true,
      title: 'Electronic Police Patrolling and Dispatching Assistant',
      art: 'dispatch',
      artLabel: 'a city map with a patrol route, a crime heatmap and a face-matching window',
      meta: 'Final-year project, January 2023 to January 2024',
      summary:
        'A crime reporting and dispatch system with two mobile apps (civilian and police) and three websites (admin, police station and dispatcher).',
      points: [
        { label: 'Computer vision', text: "Face matching with InsightFace lets an officer compare a suspect's photo against a database." },
        { label: 'Other features', text: 'Location-based crime reports, real-time updates, crime heatmaps and statistics.' },
      ],
      builtWith: ['React', 'React Native', 'Node.js', 'Express.js', 'MongoDB', 'Firebase', 'Google Maps', 'InsightFace'],
      links: [],
      note: 'The code is not public.',
    },
    {
      title: 'MiddleEarth BookShop',
      art: 'books',
      artLabel: 'shelves of books',
      summary: 'A mobile app that tracks stock, customers, orders and sales for a bookshop.',
      builtWith: ['React Native', 'Firebase'],
      links: [{ label: 'Code', url: 'https://github.com/Muhammad-Bilal-Arshad/Middle-Earth-Book-Shop' }],
    },
    {
      title: 'BilChat',
      art: 'chat',
      artLabel: 'chat bubbles',
      summary: 'A real-time chat room.',
      builtWith: ['React', 'Firebase'],
      links: [{ label: 'Code', url: 'https://github.com/Muhammad-Bilal-Arshad/BilChat' }],
    },
    {
      title: 'YouTube Clone',
      art: 'video',
      artLabel: 'a phone playing a video',
      summary: 'A mobile version of the YouTube interface that loads videos from an API.',
      builtWith: ['React Native', 'RapidAPI', 'Tailwind CSS'],
      links: [{ label: 'Code', url: 'https://github.com/Muhammad-Bilal-Arshad/Youtube-Clone-ReactNative' }],
    },
    {
      title: 'Alumni Website',
      art: 'yearbook',
      artLabel: 'a yearbook page of portraits',
      summary: 'A yearbook website for university alumni.',
      builtWith: ['MongoDB', 'Express.js', 'React', 'Node.js'],
      links: [
        { label: 'Frontend code', url: 'https://github.com/Muhammad-Bilal-Arshad/SP20Alumni' },
        { label: 'Backend code', url: 'https://github.com/Muhammad-Bilal-Arshad/alumni-backend' },
      ],
    },
  ],

  experience: [
    {
      title: 'Computer Vision Researcher',
      detail: "Research student, then master's student",
      place: 'University of Toyama, Japan',
      dates: 'January 2026 to present',
      art: 'lab',
      points: [
        'Run image classification experiments on CIFAR-10 and CIFAR-100.',
        'Found and fixed bugs in training and evaluation code, then reran the comparisons under identical conditions.',
        'Report progress to my supervisor every week.',
      ],
    },
    {
      title: 'Junior Full Stack Developer',
      place: 'Mobio Transfers',
      dates: 'March 2024 to September 2024',
      art: 'van',
      points: [
        'Optimized the company website and mobile app.',
        'Worked with the market research team to improve performance.',
      ],
    },
    {
      title: 'Freelance Mobile and Web Developer',
      place: 'Fiverr and Upwork',
      dates: 'August 2023 to present',
      art: 'laptop',
      points: ['Build web and mobile apps for clients.'],
    },
    {
      title: 'Mobile Application Development Intern',
      place: 'Candid Purelife',
      dates: 'July 2023 to August 2023',
      art: 'phone',
      points: ["Built a React Native and Firebase app to digitize the company's manual processes."],
    },
  ],

  // Same format as experience. Hidden while empty.
  volunteering: [],

  education: [
    {
      title: "Master's in Mathematics and Informatics",
      detail: 'Focus: computer vision',
      place: 'University of Toyama, Japan',
      dates: 'April 2026 to March 2028 (expected)',
      art: 'toyama',
      artLabel: 'the Gofuku campus in Toyama, with the Tateyama mountains behind',
    },
    {
      title: 'Bachelor of Science in Software Engineering',
      place: 'COMSATS University Islamabad, Pakistan',
      dates: 'February 2020 to February 2024',
      art: 'comsats',
      artLabel: 'the COMSATS campus in Islamabad, with hills behind',
    },
  ],

  courses: [
    { title: 'AI for Everyone', by: 'DeepLearning.AI' },
    { title: 'Python Data Structures', by: 'University of Michigan' },
    { title: 'Programming for Everybody', by: 'University of Michigan' },
    { title: 'Crash Course on Python', by: 'Google' },
  ],

  skills: [
    { label: 'Research', items: ['Python', 'PyTorch', 'Image classification', 'Experiment evaluation'] },
    { label: 'Languages', items: ['JavaScript', 'Python', 'Java', 'SQL', 'HTML', 'CSS'] },
    { label: 'Web and mobile', items: ['React', 'React Native', 'Node.js', 'Express.js', 'Bootstrap', 'Tailwind CSS'] },
    { label: 'Databases', items: ['MongoDB', 'MySQL', 'PostgreSQL', 'Redis', 'Firebase'] },
    { label: 'DevOps and tools', items: ['Git', 'GitHub', 'Docker', 'Kubernetes', 'Jenkins', 'AWS', 'Linux', 'Postman'] },
  ],
};
