// Mock data representing Vennila G's parsed resume for the interactive portfolio demo mode.
export const defaultResumeData = {
  personalInfo: {
    name: "Vennila G",
    email: "vennila1641@gmail.com",
    phone: "8015325618",
    location: "Chennai, India",
    summary: "Motivated and detail-oriented MCA student with a Bachelor's degree in Computer Science and hands-on experience through an AI-focused internship. Possess a strong foundation in programming, database management, software development, and problem-solving. Gained practical exposure to Artificial Intelligence tools and machine learning model development through industry training and project work. Passionate about leveraging technology to build innovative solutions, continuously learn emerging technologies, and contribute effectively in software development and AI-driven environments."
  },
  experience: [
    {
      company: "Approtech R&D Solutions",
      role: "AI Intern",
      duration: "04/2026 – 05/2026",
      location: "Chennai",
      bullets: [
        "Learned and applied fundamental concepts of Artificial Intelligence and Machine Learning.",
        "Worked with various AI tools and technologies for data analysis and model development.",
        "Participated in the development and training of an AI model as part of a collaborative project.",
        "Assisted in data preprocessing, model testing, and performance evaluation.",
        "Gained practical experience in problem-solving, teamwork, and AI-based solution development."
      ]
    },
    {
      company: "Cognifyz Technologies",
      role: "Software Developer",
      duration: "02/2026",
      location: "Chennai",
      bullets: [
        "Developed and tested software modules using Python.",
        "Assisted in debugging and optimizing application performance.",
        "Collaborated with team members to improve software functionality.",
        "Followed coding standards and software development best practices."
      ]
    }
  ],
  education: [
    {
      degree: "MCA (Master of Computer Applications)",
      institution: "Sri Muthukumaran Institute Of Technology",
      duration: "09/2025 – Present",
      location: "Chennai",
      description: "Currently pursuing MCA, gaining advanced knowledge in software development, database systems, programming, web technologies, and emerging computing solutions, with a strong focus on problem-solving and application development."
    }
  ],
  skills: {
    programming: ["Python", "Java", "C", "C++", "SQL"],
    databases: ["MySQL", "MongoDB"],
    tools: ["Git", "GitHub", "Visual Studio Code", "Excel", "Tableau", "Google Sheets", "Azure Cloud"],
    core: ["Data Structures & Algorithms", "Object-Oriented Programming", "Database Management Systems", "Operating Systems", "Computer Networks"],
    soft: ["Communication Skills", "Team leadership", "Advance Analytical Thinking Skill", "Programming", "Critical thinking and problem solving", "Ability to Multitask", "Effective Time Management"]
  },
  languages: ["Tamil", "Hindi", "English"],
  projects: [
    {
      title: "AI-Powered Resume Analyzer",
      description: "Developed an AI-powered application that analyzes resumes, calculates ATS compatibility scores, and provides personalized improvement recommendations. Implemented resume parsing and skill extraction to identify candidate strengths, qualifications, and skill gaps based on job requirements. Designed an interactive dashboard for resume upload, analysis, and report generation, enhancing user experience and career readiness."
    },
    {
      title: "Smart Interview Preparation Platform",
      description: "Developed an AI-powered interview preparation platform that generates technical and HR interview questions based on selected job roles and skill sets. Implemented mock interview and assessment features with automated feedback, performance tracking, and skill evaluation. Designed an interactive user dashboard to monitor progress, identify improvement areas, and provide personalized interview preparation recommendations."
    },
    {
      title: "Time Series Forecasting and Analytics",
      description: "Analyzed historical data to identify trends and patterns. Built forecasting models for predictive insights. Generated data-driven reports for decision-making."
    }
  ],
  atsAnalysis: {
    score: 84,
    matchRate: 88,
    metrics: {
      formatting: { status: "good", label: "Excellent Structure", score: 95, details: "Clear structure, bullet points used correctly, easy to read for ATS parsers." },
      keywords: { status: "warning", label: "Keywords Gap", score: 75, details: "Missing some modern cloud and DevOps keywords like AWS, Docker, Kubernetes, CI/CD." },
      experience: { status: "good", label: "Strong Internship", score: 85, details: "Solid internship projects, though durations are short. Action verbs could be strengthened." },
      skillsDensity: { status: "good", label: "High Skill Density", score: 90, details: "Excellent distribution of technical skills, programming languages, and databases." }
    },
    strengths: [
      "Well-structured resume with standard section headers that ATS systems easily recognize.",
      "Clear technical stack detailed in Programming, Databases, and Tools.",
      "Dual internships showing active problem solving and collaboration.",
      "Professional summary outlines objectives and MCA foundation clearly."
    ],
    weaknesses: [
      "Short duration of internship experience (1-2 months) may raise questions. Focus on project impacts.",
      "Lack of cloud deployment detail (only lists Azure Cloud without specific tool descriptions).",
      "Spell check: 'Adavance Analytical Thinking Skill' has a typo, and 'Effective Time Managment' has a typo."
    ],
    recommendations: [
      "Fix typos: change 'Adavance' to 'Advanced' and 'Managment' to 'Management' in Skills section.",
      "Quantify achievements: replace bullet points like 'Developed and tested software modules' with specific numbers (e.g. 'Developed 5 Python modules, reducing test execution time by 15%').",
      "Add GitHub repository links to projects to showcase live code artifacts to recruiters."
    ]
  }
};

// Realistic mock response generator for custom Job Descriptions matching Vennila's resume.
export function generateMockJobMatch(jobTitle, jobDescription) {
  const lowercaseDesc = jobDescription.toLowerCase();
  let baseScore = 65;
  let matches = [];
  let gaps = [];
  
  const keywords = {
    "python": "Python programming",
    "sql": "SQL Database queries",
    "react": "React.js frontend library",
    "git": "Git version control",
    "cloud": "Cloud platform experience",
    "docker": "Docker containerization",
    "aws": "Amazon Web Services",
    "mongodb": "MongoDB database",
    "machine learning": "Machine Learning algorithms",
    "ai": "Artificial Intelligence",
    "communication": "Communication Skills"
  };

  Object.entries(keywords).forEach(([key, label]) => {
    if (lowercaseDesc.includes(key)) {
      if (key === "react" || key === "docker" || key === "aws") {
        gaps.push(label);
        baseScore -= 3;
      } else {
        matches.push(label);
        baseScore += 5;
      }
    }
  });

  baseScore = Math.min(Math.max(baseScore, 40), 95);
  
  return {
    score: baseScore,
    jobTitle: jobTitle || "Target Role",
    matches: matches.length > 0 ? matches : ["Foundational Computer Science"],
    gaps: gaps.length > 0 ? gaps : ["Advanced Cloud Architecture", "DevOps Pipelines"],
    feedback: `The resume shows strong alignment for Python and database development with ${baseScore}% match. However, the job description lists requirements for ${gaps.join(', ') || 'modern DevOps technologies'} which are currently missing from the resume.`,
    matchingSkills: matches,
    missingSkills: gaps
  };
}

// Realistic mock interview questions generator based on Vennila's resume.
export function generateMockQuestions(role) {
  return [
    {
      id: 1,
      type: "Technical",
      question: "You worked with Python and SQL in your internship. How would you optimize a slow database query in MySQL?",
      answer: "I would check query execution plans with EXPLAIN, index frequently queried columns, avoid SELECT *, and ensure tables are properly normalized."
    },
    {
      id: 2,
      type: "Technical",
      question: "In your AI internship at Approtech, what preprocessing steps did you perform on dataset training?",
      answer: "I performed data cleaning, handled missing values using mean/median imputation, normalized/scaled features, and encoded categorical variables."
    },
    {
      id: 3,
      type: "HR / Behavior",
      question: "In your projects, you designed an AI-Powered Resume Analyzer. What was the biggest challenge you faced, and how did you resolve it?",
      answer: "The biggest challenge was processing PDFs with varying layouts. I resolved it by implementing fallback keyword parsing when strict schema extraction failed."
    },
    {
      id: 4,
      type: "Technical",
      question: "Since you are pursuing your MCA, can you explain the difference between Object-Oriented Programming (OOP) and Procedural Programming?",
      answer: "OOP focuses on objects containing data and methods (encapsulation, inheritance, polymorphism) whereas procedural programming focuses on writing sequential functions."
    }
  ];
}
