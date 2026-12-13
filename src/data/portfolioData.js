const portfolioData = {
  about: {
    title: 'About Me',
    icon: '🏠',
    description: 'My learning journey combines coursework with hands-on projects, where I turn new ideas into practical experiments and steadily expand my technical skills.',
    content: {
      name: 'Kashif Ahmad',
      role: 'Computer Engineering Student | Developer | AI Enthusiast',
      description:
        'I am a Computer Engineering student with a growing interest in software engineering, artificial intelligence, machine learning, data science, and emerging technologies. I enjoy learning how technology works and applying that knowledge through projects across AI, web development, and embedded systems. Each project gives me a chance to explore a new idea, practice problem-solving, and keep growing as a developer.',
      highlights: [
        'Passionate about AI and Machine Learning',
        'Full-stack web development enthusiast',
        'IoT and embedded systems explorer',
        'AWS Cloud Computing advocate',
      ],
    },
  },

  skills: {
    title: 'Technical Skills',
    icon: '⛏️',
    description: 'Technologies and tools I have explored through my studies and project work. This list describes areas of experience without assigning proficiency levels.',
    categories: [
      { name: 'Programming', items: ['Python', 'C', 'Java'] },
      { name: 'Frontend', items: ['HTML', 'CSS', 'JavaScript', 'React'] },
      { name: 'Database', items: ['MySQL', 'PostgreSQL', 'MongoDB'] },
      { name: 'Data Science', items: ['Pandas', 'NumPy'] },
      { name: 'Cloud', items: ['AWS'] },
      { name: 'Tools', items: ['Git', 'GitHub', 'VS Code'] },
    ],
  },

  projects: {
    title: 'Projects',
    icon: '🏗️',
    description: 'Selected project work and all currently public repositories from my GitHub profile.',
    items: [
      {
        name: 'AI Algorithm Visualizer',
        overview: 'An interactive tool that presents AI and search algorithms through step-by-step visual demonstrations.',
        problem: 'Algorithm behavior can be difficult to follow when it is presented only as code or text.',
        features: ['Visual, step-by-step demonstrations of algorithm behavior'],
        tech: ['Python', 'AI'],
        previewType: 'algorithm',
      },
      {
        name: 'Connect Four AI',
        overview: 'A Connect Four game with an AI opponent that uses Minimax and Alpha-Beta Pruning to choose moves.',
        problem: 'The project explores how a game-playing algorithm evaluates possible moves in a two-player game.',
        features: ['AI opponent based on Minimax', 'Alpha-Beta Pruning to reduce the search space'],
        tech: ['Python', 'AI', 'Game Dev'],
        previewType: 'connect4',
      },
      {
        name: 'Smart Home Automation',
        overview: 'An IoT home automation project built around an ESP32 microcontroller.',
        problem: 'The project explores remote monitoring and control of home appliances.',
        features: ['ESP32-based appliance control', 'Remote monitoring'],
        tech: ['ESP32', 'IoT', 'C'],
        previewType: 'smarthome',
      },
      {
        name: 'Student Attendance Tracking Portal',
        overview: 'A web-based portal for tracking and managing student attendance records.',
        problem: 'Attendance records need a clear way to be maintained and reviewed.',
        features: ['Attendance record management', 'Real-time reporting'],
        tech: ['Web Dev', 'SQL'],
        previewType: 'attendance',
      },
      {
        name: 'Smart Irrigation System',
        overview: 'An automated irrigation project informed by soil moisture sensors and environmental conditions.',
        problem: 'Irrigation can use water inefficiently when it does not account for soil and environmental conditions.',
        features: ['Soil moisture-based irrigation decisions', 'Environmental conditions inform water use'],
        tech: ['IoT', 'Embedded'],
        previewType: 'irrigation',
      },
      {
        name: 'SmritiCare',
        overview: 'An offline-first mobile cognitive-care and memory-support platform for patients, families, and caregivers.',
        problem: 'Support and daily care tools need to remain useful even when internet access is limited.',
        features: ['Cognitive stimulation games', 'Memory diary and care reminders', 'Offline-first data synchronization'],
        tech: ['React Native', 'TypeScript', 'Node.js', 'PostgreSQL'],
        repoUrl: 'https://github.com/kashifJAhmad/SmritiCare',
      },
      {
        name: 'KashifCraft',
        overview: 'This Minecraft-inspired 3D portfolio turns project and career information into an explorable voxel world.',
        problem: 'A conventional portfolio can make browsing a developer journey feel static.',
        features: ['Interactive 3D world', 'Explorable portfolio sections', 'Creative building inventory'],
        tech: ['React', 'Three.js', 'React Three Fiber', 'Vite'],
        repoUrl: 'https://github.com/kashifJAhmad/KashifCraft',
      },
      {
        name: 'Student Tracker',
        overview: 'A student management system with a responsive interface, authentication, and a MySQL-backed API.',
        problem: 'Student records and account management need a single, structured web application.',
        features: ['Admin registration and login', 'Student management dashboard', 'REST API with MySQL'],
        tech: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'MySQL'],
        repoUrl: 'https://github.com/kashifJAhmad/Html-learning',
      },
      {
        name: 'RedFlag Fraud Detection',
        overview: 'A SQL analysis project that identifies suspicious banking transaction patterns.',
        problem: 'Large transaction datasets can hide suspicious behavior across time, amount, and location.',
        features: ['12 fraud detection patterns', 'CTEs and window functions', 'Cross-pattern analysis'],
        tech: ['MySQL', 'SQL', 'Analytics'],
        repoUrl: 'https://github.com/kashifJAhmad/redflag-fraud-detection-sql',
      },
      {
        name: 'SpendDNA Personal Financial Analyzer',
        overview: 'A Python project that analyzes six months of transactions and produces spending insights.',
        problem: 'Transaction histories are difficult to interpret without cleaning, categorization, and trend analysis.',
        features: ['Vendor and category detection', 'Monthly and time-of-day trends', 'Anomaly detection'],
        tech: ['Python', 'Pandas', 'NumPy'],
        repoUrl: 'https://github.com/kashifJAhmad/spenddna-personal-financial-analyzer',
      },
      {
        name: 'WhatsApp Group Chat Analyzer',
        overview: 'A Python notebook that extracts activity and communication insights from exported group chats.',
        problem: 'Chat exports contain useful activity patterns that are hard to summarize by reading messages manually.',
        features: ['Participant and activity analysis', 'Response and silence patterns', 'NumPy activity heatmap'],
        tech: ['Python', 'NumPy', 'Jupyter Notebook'],
        repoUrl: 'https://github.com/kashifJAhmad/whatsapp-group-chat-analyzer',
      },
    ],
  },

  achievements: {
    title: 'Achievements',
    icon: '💎',
    description: 'Campus technology engagement, technical training, and participation in seminars.',
    items: [
      {
        name: 'AWS Builder Campus Leader',
        description:
          'Activity as an AWS Builder Campus Leader, supporting awareness of cloud computing and AWS services among fellow students.',
        badge: '☁️',
      },
      {
        name: 'Data Science Training — Unlox Academy',
        description:
          'Data Science training with Unlox Academy.',
        badge: '📊',
      },
      {
        name: 'PostgreSQL Training',
        description:
          'Completed specialized training in PostgreSQL database management, optimization, and advanced querying.',
        badge: '🗄️',
      },
      {
        name: 'Technical Seminar Participation',
        description:
          'Actively participated in technical seminars to broaden knowledge base and build professional network.',
        badge: '🎤',
      },
    ],
  },

  education: {
    title: 'Education',
    icon: '📚',
    description: 'Computer Engineering studies at Shalaka Foundation’s Keystone School of Engineering in Pune.',
    content: {
      degree: 'Bachelor of Engineering in Computer Engineering',
      status: 'Currently Pursuing',
      institution: 'Shalaka Foundation’s Keystone School of Engineering, Pune',
      department: 'Department of Computer Engineering',
      description:
        'Bachelor of Engineering studies in the Department of Computer Engineering.',
    },
  },

  contact: {
    title: 'Contact',
    icon: '🏘️',
    name: 'Kashif Ahmad',
    email: 'KashifJAhmad@gmail.com',
    phone: '+91 9529238710',
    location: 'Pune, Maharashtra, India',
    links: {
      github: { url: 'https://github.com/kashifJAhmad', label: 'GitHub' },
      linkedin: { url: 'https://www.linkedin.com/in/kashif-ahmad-a29064381/', label: 'LinkedIn' },
      email: { url: 'mailto:KashifJAhmad@gmail.com', label: 'Email' },
      phone: { url: 'tel:+919529238710', label: 'Phone' },
    },
    note: "Feel free to reach out for collaborations, projects, or just to say hello! I'm always open to connecting with fellow developers and tech enthusiasts.",
  },

  goals: {
    title: 'Career Goals',
    icon: '🎯',
    description: 'I am interested in growing across artificial intelligence, software engineering, data science, and cloud technologies while continuing to build and learn.',
    items: [
      'Build innovative AI-powered applications that solve real problems',
      'Contribute meaningfully to open-source projects',
      'Develop deep expertise in cloud computing and AWS services',
      'Create technology solutions that make a positive impact on society',
      'Continuously learn, grow, and share knowledge with the developer community',
    ],
  },
}

export default portfolioData
