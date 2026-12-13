export const portfolioData = {
  seo: {
    title: 'Ekalabya Meher — Full-Stack Developer | Python & Cloud Technologies',
    description:
      'Portfolio of Ekalabya Meher — Full-Stack Developer, MCA candidate at IGIT Sarang, and Agentic AI Hackathon 2025 Winner. Building responsive web apps, REST APIs, and serverless cloud systems.',
    url: 'https://ekalabya.vercel.app',
    siteName: 'Ekalabya Meher Portfolio',
    locale: 'en_IN',
  },

  personal: {
    name: 'Ekalabya Meher',
    firstName: 'EKALABYA',
    lastName: 'Meher',
    initials: 'EM',
    title: 'Full-Stack Developer | Python & Cloud Technologies | MCA Candidate',
    shortRole: 'Full-Stack Developer & Cloud Engineer',
    heroIntro:
      'Engineering full-stack web platforms, serverless cloud systems, and AI-assisted applications with precision and purpose.',
    location: 'Sinapali, Nuapada, Odisha, India',
    email: 'ekalabyameher3@gmail.com',
    linkedin: 'https://linkedin.com/in/ekalabyameher',
    github: 'https://github.com/EKALABYA45',
    languages: ['English', 'Hindi', 'Odia'],
    photos: {
      hero: '/images/hero.png',
      about: '/images/about.jpg',
    },
  },

  navLinks: [
    { label: 'About', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Projects', href: '#projects' },
    { label: 'Posts', href: '/posts' },
    { label: 'Journey', href: '#timeline' },
    { label: 'Awards', href: '#achievements' },
    { label: 'Hire Me', href: '#hire' },
    { label: 'Contact', href: '#contact' },
  ],

  heroTechOrbit: [
    { id: 'react', label: 'React', color: '#2DD4BF' },
    { id: 'nextjs', label: 'Next.js', color: '#F2F2F5' },
    { id: 'python', label: 'Python', color: '#8B5CF6' },
    { id: 'aws', label: 'AWS', color: '#2DD4BF' },
    { id: 'nodejs', label: 'Node.js', color: '#8B5CF6' },
  ],

  summary:
    'MCA student at IGIT Sarang with practical experience in full-stack web development, cloud computing and application development. BCA from GIET University with 9.22 CGPA. Experienced in responsive web apps, REST APIs, serverless applications and database-driven systems. Winner of the Agentic AI Hackathon 2025.',

  aboutBadges: ['9.22 CGPA', 'Hackathon Winner 2025', 'MCA @ IGIT'],

  aboutInterests: [
    'Full-Stack Web Architecture',
    'Serverless & Cloud Computing (AWS)',
    'Agentic AI & Intelligent Systems',
  ],

  education: [
    {
      degree: 'Master of Computer Applications (MCA)',
      institution: 'Indira Gandhi Institute of Technology (IGIT), Sarang',
      period: 'Currently pursuing',
      score: 'Ongoing',
    },
    {
      degree: 'Bachelor of Computer Applications (BCA)',
      institution: 'GIET University',
      period: '2023 – 2026',
      score: '9.22 CGPA',
    },
    {
      degree: 'Class XII (Higher Secondary)',
      institution: 'CHSE Odisha',
      period: '2023',
      score: '79%',
    },
    {
      degree: 'Class X (Secondary)',
      institution: 'BSE Odisha',
      period: '2021',
      score: '82%',
    },
  ],

  experience: [
    {
      role: 'Industry Exposure Program (Python & AWS)',
      company: 'Hebbale Academy',
      period: 'April – July 2025',
      highlights: [
        'Developed a cloud-based inventory management application with secure authentication and category-wise inventory tracking.',
        'Built responsive frontend interfaces with HTML, CSS and JavaScript.',
        'Implemented serverless backend functionality with Python, AWS Lambda and S3.',
        'Used Git and GitHub for version control.',
      ],
    },
  ],

  skills: [
    {
      category: 'Programming',
      items: ['JavaScript', 'Python', 'Java', 'C'],
    },
    {
      category: 'Frontend',
      items: ['HTML5', 'CSS3', 'React.js', 'Next.js', 'Bootstrap', 'Tailwind CSS'],
    },
    {
      category: 'Backend',
      items: ['Node.js', 'Express.js', 'REST APIs', 'PHP'],
    },
    {
      category: 'Database',
      items: ['MongoDB', 'MySQL', 'PostgreSQL', 'Neon'],
    },
    {
      category: 'Cloud & Tools',
      items: ['AWS Lambda', 'AWS S3', 'Git', 'GitHub', 'VS Code', 'Postman', 'Vercel'],
    },
  ],

  featuredProjects: [
    {
      id: 'medigro',
      slug: 'medigro-virtual-healthcare',
      title: 'MediGro — Virtual Healthcare System',
      description:
        'AI-assisted telemedicine platform with role-based dashboards, appointment scheduling and online consultations.',
      tech: ['Next.js', 'Prisma', 'Neon PostgreSQL', 'Vonage', 'Clerk Auth'],
      githubUrl: '',
      liveUrl: '',
      imageUrl: '',
      featured: true,
      order: 1,
      accent: 'teal',
    },
    {
      id: 'csa-portal',
      slug: 'csa-department-management-system',
      title: 'CSA Department Management System',
      description:
        'Academic department portal with an admin dashboard to manage students, courses, news and events.',
      tech: ['React.js', 'Node.js', 'MongoDB', 'Bootstrap'],
      githubUrl: '',
      liveUrl: '',
      imageUrl: '',
      featured: true,
      order: 2,
      accent: 'purple',
    },
    {
      id: 'resab-stone',
      slug: 'resab-stone-business-website',
      title: 'Resab Stone — Business Website',
      description:
        'Production business web presence designed for clean product presentation, responsiveness, and fast delivery.',
      tech: ['HTML5', 'CSS3', 'JavaScript'],
      githubUrl: '',
      liveUrl: 'https://ekalabya45.github.io/resabstone/',
      imageUrl: '',
      featured: true,
      order: 3,
      accent: 'teal',
    },
  ],

  moreProjects: [
    {
      id: 'gym-website',
      slug: 'gym-website-with-login',
      title: 'Gym Website with Login',
      description: 'Fitness web application featuring responsive layout and member login workflow.',
      tech: ['HTML5', 'CSS3', 'JavaScript'],
      githubUrl: '',
      liveUrl: '',
      imageUrl: '',
      featured: false,
      order: 4,
      accent: 'purple',
    },
    {
      id: 'food-ordering',
      slug: 'food-ordering-website',
      title: 'Food Ordering Website',
      description: 'Interactive menu browsing and online food ordering interface.',
      tech: ['HTML5', 'CSS3', 'JavaScript'],
      githubUrl: '',
      liveUrl: '',
      imageUrl: '',
      featured: false,
      order: 5,
      accent: 'teal',
    },
    {
      id: 'currency-converter',
      slug: 'currency-converter',
      title: 'Currency Converter',
      description: 'Clean real-time currency conversion utility with responsive controls.',
      tech: ['HTML5', 'CSS3', 'JavaScript'],
      githubUrl: '',
      liveUrl: '',
      imageUrl: '',
      featured: false,
      order: 6,
      accent: 'purple',
    },
    {
      id: 'tic-tac-toe',
      slug: 'tic-tac-toe-game',
      title: 'Tic Tac Toe Game',
      description: 'Interactive browser-based Tic Tac Toe game with clean win-state feedback.',
      tech: ['HTML5', 'CSS3', 'JavaScript'],
      githubUrl: '',
      liveUrl: 'https://ekalabya45.github.io/TIC-TAC-TOE-GAME/',
      imageUrl: '',
      featured: false,
      order: 7,
      accent: 'teal',
    },
  ],

  posts: [
    {
      id: 'post-agentic-hackathon',
      slug: 'building-multi-agent-automation-at-agentic-ai-hackathon-2025',
      title: 'Building a Multi-Agent Automation System — Agentic AI Hackathon 2025',
      excerpt:
        'Notes from designing and shipping a multi-agent automation workflow in 48 hours at GIET University.',
      body: [
        'During the Agentic AI Hackathon 2025 (4–6 September 2025, organized by Hebbale Academy and GIET University), our focus was turning fragmented manual steps into a coordinated multi-agent automation pipeline.',
        'Instead of relying on a single monolithic prompt, we split responsibilities into specialized agents for planning, tool execution, and verification so failures could be isolated and retried cleanly.',
        'Winning first place reinforced how much reliability matters in AI engineering: deterministic state handling, clear human-readable outputs, and clean fallback paths make demos hold up under pressure.',
      ],
      media: [
        {
          type: 'photo',
          url: '/images/posts/agentic-ai.svg',
          caption: 'Multi-agent orchestration architecture snapshot',
        },
      ],
      tags: ['Agentic AI', 'Hackathon', 'Automation'],
      published: true,
      createdAt: '2025-09-08',
    },
    {
      id: 'post-aws-serverless-inventory',
      slug: 'serverless-inventory-tracking-with-python-aws-lambda-and-s3',
      title: 'Serverless Inventory Tracking with Python, AWS Lambda & S3',
      excerpt:
        'Lessons from building a cloud-based inventory management backend during my Industry Exposure Program.',
      body: [
        'Between April and July 2025 at Hebbale Academy, I built a cloud-based inventory management application combining responsive HTML/CSS/JavaScript interfaces with a Python serverless backend.',
        'Using AWS Lambda for stateless request handlers and S3 for structured asset/storage workflows taught me how to keep API contracts lean, validate inputs upfront, and design category-wise tracking with clean authentication.',
        'Version control discipline with Git and GitHub ensured every incremental backend change stayed testable alongside the frontend UI.',
      ],
      media: [
        {
          type: 'photo',
          url: '/images/posts/aws-serverless.svg',
          caption: 'Serverless request flow with AWS Lambda and S3',
        },
      ],
      tags: ['AWS', 'Python', 'Cloud'],
      published: true,
      createdAt: '2025-07-20',
    },
    {
      id: 'post-medigro-walkthrough',
      slug: 'architecture-behind-medigro-virtual-healthcare',
      title: 'MediGro Walkthrough: Role-Based Telemedicine with Next.js & Neon',
      excerpt:
        'How role-based dashboards, Clerk authentication, Prisma, and Vonage video consultations fit together.',
      body: [
        'MediGro was built to streamline virtual healthcare interactions—connecting patients and clinicians through role-based dashboards, appointment scheduling, and live online consultations.',
        'Combining Next.js App Router with Prisma and Neon PostgreSQL kept data modeling type-safe and responsive, while Clerk handled multi-role authentication boundaries and Vonage powered real-time video sessions.',
        'This sample video post slot is ready for real walkthrough clips once media uploads are enabled in the Admin dashboard.',
      ],
      media: [
        {
          type: 'video',
          url: '',
          poster: '/images/posts/medigro-walkthrough.svg',
          caption: 'MediGro platform walkthrough preview (sample video post)',
        },
      ],
      tags: ['Next.js', 'Full-Stack', 'Video'],
      published: true,
      createdAt: '2025-11-12',
    },
    {
      id: 'post-csa-portal',
      slug: 'designing-the-csa-department-management-portal',
      title: 'Designing the CSA Department Portal with React, Node.js & MongoDB',
      excerpt:
        'Structuring an academic admin dashboard for students, courses, news, and campus events.',
      body: [
        'Academic departments juggle announcements, student records, course catalogs, and event schedules across scattered spreadsheets.',
        'With React.js, Node.js, MongoDB, and Bootstrap, the CSA Department Management System unified these workflows behind a clean admin dashboard with fast CRUD operations and clear navigation.',
      ],
      media: [
        {
          type: 'photo',
          url: '/images/posts/csa-portal.svg',
          caption: 'Academic admin portal module layout',
        },
      ],
      tags: ['React', 'MongoDB', 'Full-Stack'],
      published: true,
      createdAt: '2025-05-14',
    },
  ],

  hireMe: {
    services: [
      {
        id: 'business-website',
        title: 'Business Website',
        description:
          'Fast, responsive websites tailored to showcase your brand, products, and services with clean SEO structure and mobile-first polish.',
        deliverables: ['Responsive UI', 'SEO & Open Graph Setup', 'Contact & Lead Capture'],
        accent: 'teal',
      },
      {
        id: 'portfolio',
        title: 'Custom Portfolio',
        description:
          'Distinctive, recruiter-friendly personal sites and interactive showcases built with smooth motion and crisp editorial typography.',
        deliverables: ['Custom Visual Identity', 'Smooth Motion & Accessibility', 'Easy Data Updates'],
        accent: 'purple',
      },
      {
        id: 'web-app',
        title: 'Full-Stack Web App',
        description:
          'End-to-end web applications with authentication, REST APIs, database modeling, and cloud deployment on Vercel or AWS.',
        deliverables: ['Role-Based Dashboards', 'Database & API Layer', 'Cloud Deployment'],
        accent: 'teal',
      },
    ],
    process: [
      {
        step: '01',
        title: 'Discovery & Scope',
        detail: 'Clarify goals, target users, required features, and timeline before writing code.',
      },
      {
        step: '02',
        title: 'Architecture & UI',
        detail: 'Design clean layouts, data models, and responsive component structure.',
      },
      {
        step: '03',
        title: 'Build & Integrate',
        detail: 'Implement frontend, backend APIs, database workflows, and subtle motion.',
      },
      {
        step: '04',
        title: 'Verify & Launch',
        detail: 'Test across viewports, optimize performance, and deploy cleanly to production.',
      },
    ],
    websiteTypes: ['Business Website', 'Portfolio', 'Web App', 'Other'],
    budgetRanges: [
      'Under ₹15,000 ($200)',
      '₹15,000 – ₹35,000 ($200 – $450)',
      '₹35,000 – ₹75,000 ($450 – $900)',
      '₹75,000+ ($900+)',
      'Let’s Discuss Scope',
    ],
  },

  achievements: [
    {
      title: 'Winner — Agentic AI Hackathon 2025',
      organization: 'Organized by Hebbale Academy & GIET University',
      date: '4–6 September 2025',
      location: 'GIET University',
      highlights: [
        'Built a multi-agent automation system.',
        'Organized by Hebbale Academy and GIET University.',
      ],
      certificateUrl:
        'https://drive.google.com/file/d/11g8RmWbXaHMf8CWugo2PRGim7_Kxzn7J/view',
    },
  ],

  certifications: [
    {
      title: 'Data Analytics with Python',
      issuer: 'NPTEL',
    },
    {
      title: 'Operating System Fundamentals',
      issuer: 'NPTEL',
    },
    {
      title: 'Responsive Web Design',
      issuer: 'CodeCamp',
    },
  ],
};
