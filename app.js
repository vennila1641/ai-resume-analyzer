import { defaultResumeData, generateMockJobMatch, generateMockQuestions } from './data.js';
import { analyzeResume, matchJobDescription, generateInterviewQuestions, chatAboutResume } from './gemini.js';

// Application State Store
const state = {
  apiKey: localStorage.getItem('aura_gemini_api_key') || '',
  resumeText: '',
  resumeData: null,
  currentView: 'landing',
  chatHistory: [],
  interviewQuestions: []
};

// DOM Elements
const elements = {
  // Navigation
  navDashboard: document.getElementById('nav-dashboard'),
  navMatcher: document.getElementById('nav-matcher'),
  navChat: document.getElementById('nav-chat'),
  navInterview: document.getElementById('nav-interview'),
  navSettingsBtn: document.getElementById('nav-settings-btn'),
  resetResumeBtn: document.getElementById('reset-resume-btn'),
  
  // Header
  viewTitle: document.getElementById('view-title'),
  viewSubtitle: document.getElementById('view-subtitle'),
  statusBadge: document.getElementById('status-badge'),
  statusDot: document.getElementById('status-dot'),
  statusText: document.getElementById('status-text'),
  
  // Views
  viewLanding: document.getElementById('view-landing'),
  viewLoading: document.getElementById('view-loading'),
  viewDashboard: document.getElementById('view-dashboard'),
  viewMatcher: document.getElementById('view-matcher'),
  viewChat: document.getElementById('view-chat'),
  viewInterview: document.getElementById('view-interview'),
  
  // Settings Modal
  settingsModal: document.getElementById('settings-modal'),
  settingsCloseBtn: document.getElementById('settings-close-btn'),
  settingsSaveBtn: document.getElementById('settings-save-btn'),
  settingsClearBtn: document.getElementById('settings-clear-key-btn'),
  settingsApiKey: document.getElementById('settings-api-key'),
  
  // Landing Actions
  dropZone: document.getElementById('drop-zone'),
  fileInput: document.getElementById('file-input'),
  demoLoadBtn: document.getElementById('demo-load-btn'),
  loadingMessage: document.getElementById('loading-message'),
  
  // Dashboard Items
  dashboardGaugeCircle: document.getElementById('dashboard-gauge-circle'),
  dashboardScoreVal: document.getElementById('dashboard-score-val'),
  dashboardMatchVal: document.getElementById('dashboard-match-val'),
  
  metricIconFormat: document.getElementById('metric-icon-format'),
  metricTitleFormat: document.getElementById('metric-title-format'),
  metricDescFormat: document.getElementById('metric-desc-format'),
  metricScoreFormat: document.getElementById('metric-score-format'),
  
  metricIconKeywords: document.getElementById('metric-icon-keywords'),
  metricTitleKeywords: document.getElementById('metric-title-keywords'),
  metricDescKeywords: document.getElementById('metric-desc-keywords'),
  metricScoreKeywords: document.getElementById('metric-score-keywords'),
  
  metricIconExp: document.getElementById('metric-icon-exp'),
  metricTitleExp: document.getElementById('metric-title-exp'),
  metricDescExp: document.getElementById('metric-desc-exp'),
  metricScoreExp: document.getElementById('metric-score-exp'),
  
  tabStrengths: document.getElementById('tab-strengths'),
  tabWeaknesses: document.getElementById('tab-weaknesses'),
  tabRecommendations: document.getElementById('tab-recommendations'),
  
  // Resume Preview Panel
  previewName: document.getElementById('preview-resume-name'),
  previewContact: document.getElementById('preview-resume-contact'),
  previewSummary: document.getElementById('preview-resume-summary'),
  previewExperienceList: document.getElementById('preview-resume-experience-list'),
  previewEducationList: document.getElementById('preview-resume-education-list'),
  previewSkillsList: document.getElementById('preview-resume-skills-list'),
  
  // Job Matcher
  matchJobTitle: document.getElementById('match-job-title'),
  matchJobDesc: document.getElementById('match-job-desc'),
  matchRunBtn: document.getElementById('match-run-btn'),
  matcherResults: document.getElementById('matcher-results'),
  matcherPlaceholder: document.getElementById('matcher-placeholder'),
  matchScoreBadgeVal: document.getElementById('match-score-badge-val'),
  matchResultRoleTitle: document.getElementById('match-result-role-title'),
  matchFeedbackText: document.getElementById('match-feedback-text'),
  matchSkillsMatched: document.getElementById('match-skills-matched'),
  matchSkillsMissing: document.getElementById('match-skills-missing'),
  
  // Chat
  chatMessagesContainer: document.getElementById('chat-messages-container'),
  chatUserInput: document.getElementById('chat-user-input'),
  chatSendBtn: document.getElementById('chat-send-btn'),
  
  // Interview Prep
  interviewRoleInput: document.getElementById('interview-role-input'),
  interviewGenerateBtn: document.getElementById('interview-generate-btn'),
  interviewQuestionsList: document.getElementById('interview-questions-list')
};

// Initialize Application
function init() {
  updateApiKeyStatus();
  registerEvents();
  
  // Pre-fill API Key field in settings
  if (state.apiKey) {
    elements.settingsApiKey.value = state.apiKey;
  }
  
  // Initialize Lucide Icons
  lucide.createIcons();
}

// Update API Status indicators
function updateApiKeyStatus() {
  if (state.apiKey) {
    elements.statusBadge.className = 'mode-badge live';
    elements.statusDot.className = 'pulse-indicator';
    elements.statusText.innerText = 'Live API Active';
  } else {
    elements.statusBadge.className = 'mode-badge demo';
    elements.statusDot.className = 'pulse-indicator demo';
    elements.statusText.innerText = 'Demo Mode';
  }
}

// Router/View Loader
function loadView(viewName) {
  state.currentView = viewName;
  
  // Hide all view panels
  const views = [
    elements.viewLanding, elements.viewLoading, elements.viewDashboard, 
    elements.viewMatcher, elements.viewChat, elements.viewInterview
  ];
  views.forEach(v => {
    if (v) v.style.display = 'none';
  });

  // Enable/disable navigation buttons based on resume availability
  const hasResume = state.resumeData !== null;
  elements.navDashboard.disabled = !hasResume;
  elements.navMatcher.disabled = !hasResume;
  elements.navChat.disabled = !hasResume;
  elements.navInterview.disabled = !hasResume;

  // Toggle reset resume button in header
  elements.resetResumeBtn.style.display = hasResume ? 'flex' : 'none';

  // Activating the corresponding view block
  switch (viewName) {
    case 'landing':
      elements.viewLanding.style.display = 'flex';
      elements.viewTitle.innerText = 'Welcome to AuraResume';
      elements.viewSubtitle.innerText = 'Get started by uploading your resume or trying the interactive demo.';
      setActiveNavItem(null);
      break;
      
    case 'loading':
      elements.viewLoading.style.display = 'flex';
      break;
      
    case 'dashboard':
      elements.viewDashboard.style.display = 'block';
      elements.viewTitle.innerText = 'Resume Analytics';
      elements.viewSubtitle.innerText = 'Parsed structure metrics and ATS score optimizations.';
      setActiveNavItem(elements.navDashboard);
      break;
      
    case 'matcher':
      elements.viewMatcher.style.display = 'block';
      elements.viewTitle.innerText = 'ATS Job Description Alignment';
      elements.viewSubtitle.innerText = 'Evaluate resume keyword match rate and address crucial skill gaps.';
      setActiveNavItem(elements.navMatcher);
      break;
      
    case 'chat':
      elements.viewChat.style.display = 'block';
      elements.viewTitle.innerText = 'AI Career Coach Chat';
      elements.viewSubtitle.innerText = 'Interactive advice tailored specifically to your resume achievements.';
      setActiveNavItem(elements.navChat);
      // Scroll chat box to bottom
      elements.chatMessagesContainer.scrollTop = elements.chatMessagesContainer.scrollHeight;
      break;
      
    case 'interview':
      elements.viewInterview.style.display = 'block';
      elements.viewTitle.innerText = 'Interview Simulator';
      elements.viewSubtitle.innerText = 'Practice resume-specific behavior and technical questions.';
      setActiveNavItem(elements.navInterview);
      break;
  }
}

// Highlight Active navigation element
function setActiveNavItem(activeBtn) {
  const btns = [elements.navDashboard, elements.navMatcher, elements.navChat, elements.navInterview];
  btns.forEach(btn => {
    if (btn) btn.classList.remove('active');
  });
  if (activeBtn) activeBtn.classList.add('active');
}

// Load parsed resume data into state and populate dashboard UI
function loadResumeData(resumeObj, rawText) {
  state.resumeText = rawText;
  state.resumeData = resumeObj;
  
  // Reset other features' inputs and values
  elements.matchJobTitle.value = '';
  elements.matchJobDesc.value = '';
  elements.matcherResults.style.display = 'none';
  elements.matcherPlaceholder.style.display = 'flex';
  
  // Set initial Coach greeting
  const candidateName = resumeObj.personalInfo?.name || 'Candidate';
  elements.chatMessagesContainer.innerHTML = `
    <div class="chat-bubble ai">
      Hello ${candidateName}! I've completed a comprehensive review of your resume. 
      Ask me anything about it—how to strengthen your bullet points, what skills to add next, or tips to tailor it for a job!
    </div>
  `;
  state.chatHistory = [];
  
  // Reset interview panel
  elements.interviewRoleInput.value = '';
  elements.interviewQuestionsList.innerHTML = `
    <div class="card" style="width: 100%; text-align: center; color: var(--color-text-muted); padding: 3rem 1rem; border-style: dashed;">
      <i data-lucide="award" style="width: 40px; height: 40px; margin-bottom: 1rem;"></i>
      <p>Enter a target role above and generate questions to start mock interview prep.</p>
    </div>
  `;
  lucide.createIcons();
  
  // Populate Dashboard Visuals
  renderDashboard(resumeObj);
  
  // Route to Dashboard View
  loadView('dashboard');
}

// Render Dashboard Data & Animate Score Circle
function renderDashboard(data) {
  const analysis = data.atsAnalysis;
  const score = analysis.score || 70;
  
  // Animate ATS Score
  elements.dashboardScoreVal.innerText = '0';
  let currentScoreVal = 0;
  const targetScoreVal = score;
  const duration = 1200; // ms
  const intervalTime = 15; // ms
  const step = targetScoreVal / (duration / intervalTime);
  
  const scoreTimer = setInterval(() => {
    currentScoreVal += step;
    if (currentScoreVal >= targetScoreVal) {
      currentScoreVal = targetScoreVal;
      clearInterval(scoreTimer);
    }
    elements.dashboardScoreVal.innerText = Math.round(currentScoreVal);
  }, intervalTime);
  
  // SVG Stroke offset math
  // Circumference = 565.48 (2 * Math.PI * 90)
  const circumference = 565.48;
  const offset = circumference - (score / 100) * circumference;
  elements.dashboardGaugeCircle.style.strokeDashoffset = offset;
  
  // Match rate text
  elements.dashboardMatchVal.innerText = `${analysis.matchRate || score}%`;
  
  // Render Metric rows
  const metrics = analysis.metrics;
  if (metrics) {
    updateMetricRow(elements.metricIconFormat, elements.metricTitleFormat, elements.metricDescFormat, elements.metricScoreFormat, metrics.formatting);
    updateMetricRow(elements.metricIconKeywords, elements.metricTitleKeywords, elements.metricDescKeywords, elements.metricScoreKeywords, metrics.keywords);
    updateMetricRow(elements.metricIconExp, elements.metricTitleExp, elements.metricDescExp, elements.metricScoreExp, metrics.experience);
  }
  
  // Render Strengths Tab
  elements.tabStrengths.innerHTML = analysis.strengths
    .map(str => `
      <div class="analysis-list-item">
        <div class="list-icon-circle strengths"><i data-lucide="check"></i></div>
        <div class="list-content-text">${str}</div>
      </div>
    `).join('');
    
  // Render Weaknesses Tab
  elements.tabWeaknesses.innerHTML = analysis.weaknesses
    .map(weak => `
      <div class="analysis-list-item">
        <div class="list-icon-circle weaknesses"><i data-lucide="x"></i></div>
        <div class="list-content-text">${weak}</div>
      </div>
    `).join('');
    
  // Render Recommendations Tab
  elements.tabRecommendations.innerHTML = analysis.recommendations
    .map(rec => `
      <div class="analysis-list-item">
        <div class="list-icon-circle recommendations"><i data-lucide="sparkles"></i></div>
        <div class="list-content-text">${rec}</div>
      </div>
    `).join('');
    
  // Render Resume Preview Panel Tab
  elements.previewName.innerText = data.personalInfo.name || 'Your Name';
  
  // Preview contact info
  const info = data.personalInfo;
  let contactHTML = '';
  if (info.email) contactHTML += `<span><i data-lucide="mail"></i> ${info.email}</span>`;
  if (info.phone) contactHTML += `<span><i data-lucide="phone"></i> ${info.phone}</span>`;
  if (info.location) contactHTML += `<span><i data-lucide="map-pin"></i> ${info.location}</span>`;
  elements.previewContact.innerHTML = contactHTML;
  
  elements.previewSummary.innerText = info.summary || '';
  
  // Preview Experience
  elements.previewExperienceList.innerHTML = data.experience.map(exp => `
    <div class="experience-block">
      <div class="exp-edu-meta">
        <span>${exp.role} @ <strong>${exp.company}</strong></span>
        <span>${exp.duration}</span>
      </div>
      <div class="exp-edu-sub">
        <span>${exp.location || ''}</span>
      </div>
      <ul class="bullets-list">
        ${exp.bullets.map(b => `<li>${b}</li>`).join('')}
      </ul>
    </div>
  `).join('');
  
  // Preview Education
  elements.previewEducationList.innerHTML = data.education.map(edu => `
    <div class="education-block">
      <div class="exp-edu-meta">
        <strong>${edu.degree}</strong>
        <span>${edu.duration}</span>
      </div>
      <div class="exp-edu-sub">
        <span>${edu.institution} - ${edu.location || ''}</span>
      </div>
      <p class="preview-summary" style="font-style: italic; margin-top: 0.25rem;">${edu.description || ''}</p>
    </div>
  `).join('');
  
  // Preview Skills list
  let skillsHTML = '';
  const allSkills = [
    ...(data.skills.programming || []),
    ...(data.skills.databases || []),
    ...(data.skills.tools || []),
    ...(data.skills.core || []),
    ...(data.skills.soft || [])
  ];
  
  skillsHTML = allSkills.map(sk => `<span class="skill-tag">${sk}</span>`).join('');
  elements.previewSkillsList.innerHTML = skillsHTML;
  
  // Re-run icon mapping
  lucide.createIcons();
}

function updateMetricRow(iconEl, titleEl, descEl, scoreEl, metricData) {
  if (!metricData) return;
  
  iconEl.className = `metric-icon-box ${metricData.status}`;
  titleEl.innerText = metricData.label;
  descEl.innerText = metricData.details;
  scoreEl.innerText = metricData.score;
}

// File Reading & Mock/Live Parser logic
function processResumeFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  const isBinaryFormat = ['pdf', 'doc', 'docx', 'rtf', 'png', 'jpg', 'jpeg'].includes(ext);
  
  if (isBinaryFormat && state.apiKey) {
    alert(`You uploaded a ${ext.toUpperCase()} file. To analyze this resume using your Gemini API Key, please copy-paste the text contents of your resume into a .txt file and upload that. Direct client-side PDF parsing is coming soon!`);
    loadView('landing');
    return;
  }

  const reader = new FileReader();
  
  elements.loadingMessage.innerText = 'Extracting resume text contents...';
  loadView('loading');
  
  reader.onload = async (e) => {
    const fileContent = e.target.result;
    
    try {
      if (state.apiKey) {
        // LIVE SCANS (Calling Gemini API)
        elements.loadingMessage.innerText = 'Aura AI parsing layout and generating ATS score...';
        
        let parsedData;
        if (file.name.endsWith('.json')) {
          // If a JSON file is uploaded directly (e.g. download of past report), parse it
          parsedData = JSON.parse(fileContent);
        } else {
          // Call live Gemini analysis for plain text files
          parsedData = await analyzeResume(state.apiKey, fileContent);
        }
        
        loadResumeData(parsedData, fileContent);
      } else {
        // DEMO & SIMULATED SCANS
        elements.loadingMessage.innerText = 'Demo system processing content layout...';
        
        setTimeout(() => {
          if (file.name.toLowerCase().includes('vennila') || fileContent.toLowerCase().includes('vennila')) {
            // Load Vennila's high-fidelity mock resume data
            loadResumeData(defaultResumeData, fileContent);
          } else {
            // General file simulated parsing: Build basic structure
            const lines = isBinaryFormat ? ["Simulated Candidate", "candidate@example.com", "1234567890"] : fileContent.split('\n').map(l => l.trim()).filter(l => l.length > 0);
            const fileNameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || 'Uploaded Resume';
            
            const simulatedData = {
              personalInfo: {
                name: lines[0] || fileNameWithoutExt,
                email: lines.find(l => l.includes('@')) || 'candidate@example.com',
                phone: lines.find(l => /\d{10}/.test(l)) || 'Contact Not Found',
                location: 'Determined from Upload',
                summary: lines.find(l => l.length > 100) || 'Experienced software professional showcasing strong technical stack and projects.'
              },
              experience: [
                {
                  company: 'Corporate Enterprise',
                  role: 'Software Engineer',
                  duration: '2023 - Present',
                  location: 'On-site',
                  bullets: [
                    'Collaborated with stakeholders to deploy scalable web architectures.',
                    'Engineered backend logic using microservices, speeding up data fetching by 10%.',
                    'Resolved system bugs and optimized database queries.'
                  ]
                }
              ],
              education: [
                {
                  degree: 'Bachelor of Computer Science / Engineering',
                  institution: 'Technology Academy',
                  duration: 'Graduated',
                  location: 'HQ',
                  description: 'Specialization in Software Architectures and algorithms.'
                }
              ],
              skills: {
                programming: ['Python', 'SQL', 'JavaScript'],
                databases: ['MySQL'],
                tools: ['Git', 'VS Code'],
                core: ['OOP', 'Databases'],
                soft: ['Teamwork', 'Critical Thinking']
              },
              languages: ['English'],
              projects: [
                {
                  title: 'AuraResume ATS Project',
                  description: 'Engineered high-performance client-side ATS platform utilizing generative models.'
                }
              ],
              atsAnalysis: {
                score: 72,
                matchRate: 75,
                metrics: {
                  formatting: { status: 'warning', label: 'Formatting Warning', score: 70, details: 'Simulated review: Layout formatting is plain. Add clean sections.' },
                  keywords: { status: 'good', label: 'Healthy Keyword Density', score: 80, details: 'Simulated review: Technical skills are represented well throughout.' },
                  experience: { status: 'warning', label: 'Quantifiable Metrics Gap', score: 65, details: 'Simulated review: Add percentages or impact indicators to experience bullets.' }
                },
                strengths: [
                  'Resume includes key technical tools section.',
                  'Clear chronological work structure is readable.'
                ],
                weaknesses: [
                  'Demo simulated analysis only. Save a Gemini API Key in Settings to get high-precision AI reports!',
                  'Short bullets lack action verbs or direct business metric impacts.'
                ],
                recommendations: [
                  isBinaryFormat ? 'We detected a PDF/Word format. Convert your file to .txt or paste text for live parsing.' : 'Enter your Google Gemini API Key in Settings to unlock real-time live AI parses.',
                  'Add quantifiable metrics (e.g., % improvement, revenue growth) to your bullets.'
                ]
              }
            };
            
            loadResumeData(simulatedData, fileContent);
          }
        }, 1500);
      }
    } catch (err) {
      alert(`Parsing failed: ${err.message}`);
      loadView('landing');
    }
  };
  
  reader.onerror = () => {
    alert('Failed to read the file.');
    loadView('landing');
  };
  
  reader.readAsText(file);
}

// Job Matcher Execution
async function runJobMatcher() {
  const title = elements.matchJobTitle.value.trim();
  const desc = elements.matchJobDesc.value.trim();
  
  if (!desc) {
    alert('Please paste a job description to run alignment.');
    return;
  }
  
  elements.matchRunBtn.disabled = true;
  elements.matchRunBtn.innerHTML = '<span>Evaluating alignment...</span>';
  
  try {
    let result;
    if (state.apiKey) {
      result = await matchJobDescription(state.apiKey, state.resumeText, title, desc);
    } else {
      // Run mock matcher based on loaded resume (e.g. Vennila's)
      result = generateMockJobMatch(title, desc);
    }
    
    // Populate Match Results
    elements.matchScoreBadgeVal.innerText = `${result.score}%`;
    elements.matchResultRoleTitle.innerText = result.jobTitle || 'Target Role';
    elements.matchFeedbackText.innerText = result.feedback || '';
    
    // Matching Skills Tags
    elements.matchSkillsMatched.innerHTML = result.matches && result.matches.length > 0 
      ? result.matches.map(sk => `<span class="skill-tag" style="border-color: var(--color-good); color: var(--color-text-primary);">${sk}</span>`).join('')
      : '<span style="color: var(--color-text-muted); font-size: 0.8rem;">No matching keywords identified.</span>';
      
    // Missing Gaps Tags
    elements.matchSkillsMissing.innerHTML = result.gaps && result.gaps.length > 0
      ? result.gaps.map(sk => `<span class="skill-tag" style="border-color: var(--color-error); color: var(--color-text-primary);">${sk}</span>`).join('')
      : '<span style="color: var(--color-good); font-size: 0.8rem;">No critical gaps found! Excellent coverage.</span>';
      
    elements.matcherPlaceholder.style.display = 'none';
    elements.matcherResults.style.display = 'flex';
  } catch (err) {
    alert(`Matching failed: ${err.message}`);
  } finally {
    elements.matchRunBtn.disabled = false;
    elements.matchRunBtn.innerHTML = '<i class="lucide-gauge"></i><span>Analyze Job Alignment</span>';
    lucide.createIcons();
  }
}

// Chat Submission and Render
async function submitChatMessage() {
  const text = elements.chatUserInput.value.trim();
  if (!text) return;
  
  // Clear input
  elements.chatUserInput.value = '';
  
  // Append User message to UI
  appendChatMessage('user', text);
  
  // Disable field and button during load
  elements.chatUserInput.disabled = true;
  elements.chatSendBtn.disabled = true;
  
  // Show AI typing bubble
  const typingBubble = document.createElement('div');
  typingBubble.className = 'chat-bubble ai';
  typingBubble.innerHTML = '<span style="opacity: 0.5;">Coach is typing...</span>';
  elements.chatMessagesContainer.appendChild(typingBubble);
  elements.chatMessagesContainer.scrollTop = elements.chatMessagesContainer.scrollHeight;
  
  try {
    let responseText = '';
    
    if (state.apiKey) {
      responseText = await chatAboutResume(state.apiKey, state.resumeText, state.chatHistory, text);
    } else {
      // Mock Response adviser
      await new Promise(res => setTimeout(res, 1000));
      const q = text.toLowerCase();
      
      if (q.includes('skill') || q.includes('database') || q.includes('python')) {
        responseText = "Looking at your resume skills, you have a solid foundation in Python, Java, SQL, and MySQL. To make it stand out, I recommend writing detail about *how* you implemented these. For example, did you build REST APIs with Python? Did you optimize schemas in MySQL? Also, learning DevOps tools like Docker or AWS would fill major keywords gaps.";
      } else if (q.includes('experience') || q.includes('internship') || q.includes('approtech') || q.includes('cognifyz')) {
        responseText = "Your internships at Approtech (AI Intern) and Cognifyz (Software Developer) are wonderful highlights! Since they are short-term (1-2 months), ensure you detail specific projects you completed. Instead of writing 'Developed and tested modules,' try: 'Engineered 5+ custom Python modules and debugged backend scripts, increasing overall performance.'";
      } else if (q.includes('typo') || q.includes('spelling') || q.includes('mistake')) {
        responseText = "Yes! I detected a couple of spelling items under your Skills section. 'Adavance Analytical Thinking Skill' has a typo - it should be 'Advanced'. Also, 'Effective Time Managment' is missing an 'e' in Management. Fixing these will immediately improve ATS scanning safety!";
      } else {
        responseText = `That's an interesting question about your background. In a real application, saving your Gemini API Key in settings will query the live Gemini 1.5/2.0 LLMs with your full resume context to provide highly customized advice. Under Demo Mode, I recommend focusing on tailoring your projects (like the AI Resume Analyzer itself) and clarifying the technical architecture you used!`;
      }
    }
    
    // Remove typing bubble and append AI bubble
    elements.chatMessagesContainer.removeChild(typingBubble);
    appendChatMessage('ai', responseText);
    
    // Save to history state
    state.chatHistory.push({ sender: 'user', text: text });
    state.chatHistory.push({ sender: 'ai', text: responseText });
    
  } catch (err) {
    elements.chatMessagesContainer.removeChild(typingBubble);
    appendChatMessage('ai', `Error connecting to coach: ${err.message}. Please verify your API Key.`);
  } finally {
    elements.chatUserInput.disabled = false;
    elements.chatSendBtn.disabled = false;
    elements.chatUserInput.focus();
  }
}

function appendChatMessage(sender, text) {
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${sender}`;
  
  // Render markdown linebreaks and basic format
  bubble.innerHTML = text
    .replace(/\n/g, '<br>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>');
    
  elements.chatMessagesContainer.appendChild(bubble);
  elements.chatMessagesContainer.scrollTop = elements.chatMessagesContainer.scrollHeight;
}

// Generate interview questions
async function runInterviewPrep() {
  const role = elements.interviewRoleInput.value.trim() || 'Software Engineer';
  
  elements.interviewGenerateBtn.disabled = true;
  elements.interviewGenerateBtn.innerText = 'Generating questions...';
  elements.interviewQuestionsList.innerHTML = `
    <div style="width: 100%; text-align: center; padding: 4rem 0;">
      <div class="spinner" style="margin: 0 auto 1.5rem auto;"></div>
      <p style="color: var(--color-text-secondary);">AI is studying your resume and custom preparing interview challenges...</p>
    </div>
  `;
  
  try {
    let questions;
    if (state.apiKey) {
      questions = await generateInterviewQuestions(state.apiKey, state.resumeText, role);
    } else {
      await new Promise(res => setTimeout(res, 1200));
      questions = generateMockQuestions(role);
    }
    
    state.interviewQuestions = questions;
    renderInterviewQuestions();
  } catch (err) {
    alert(`Generation failed: ${err.message}`);
    elements.interviewQuestionsList.innerHTML = `<p style="color: var(--color-error); text-align: center;">Error generating interview prep. Verify settings.</p>`;
  } finally {
    elements.interviewGenerateBtn.disabled = false;
    elements.interviewGenerateBtn.innerText = 'Generate Questions';
  }
}

function renderInterviewQuestions() {
  if (state.interviewQuestions.length === 0) return;
  
  elements.interviewQuestionsList.innerHTML = state.interviewQuestions.map((q, idx) => `
    <div class="qna-card">
      <div class="qna-header" data-idx="${idx}">
        <div class="qna-question-title">
          <span class="question-badge ${q.type.toLowerCase().includes('technical') ? 'technical' : 'behavioral'}">${q.type}</span>
          <span>${q.question}</span>
        </div>
        <div class="qna-toggle-icon">
          <i data-lucide="chevron-down"></i>
        </div>
      </div>
      <div class="qna-content" id="qna-content-${idx}">
        <div class="answer-label">Recommended Response Outline</div>
        <div class="answer-text">${q.answer}</div>
      </div>
    </div>
  `).join('');
  
  lucide.createIcons();
  
  // Attach click listeners to QnA headers
  const headers = elements.interviewQuestionsList.querySelectorAll('.qna-header');
  headers.forEach(h => {
    h.addEventListener('click', () => {
      const idx = h.getAttribute('data-idx');
      const content = document.getElementById(`qna-content-${idx}`);
      const isExpanded = h.classList.contains('expanded');
      
      // Close all first
      headers.forEach(otherH => {
        otherH.classList.remove('expanded');
        const otherIdx = otherH.getAttribute('data-idx');
        document.getElementById(`qna-content-${otherIdx}`).classList.remove('expanded');
      });
      
      if (!isExpanded) {
        h.classList.add('expanded');
        content.classList.add('expanded');
      }
    });
  });
}

// Register Window & Elements Action Listeners
function registerEvents() {
  // Navigation Sidebar
  elements.navDashboard.addEventListener('click', () => loadView('dashboard'));
  elements.navMatcher.addEventListener('click', () => loadView('matcher'));
  elements.navChat.addEventListener('click', () => loadView('chat'));
  elements.navInterview.addEventListener('click', () => loadView('interview'));
  
  // Settings Button
  elements.navSettingsBtn.addEventListener('click', () => {
    elements.settingsModal.classList.add('open');
  });
  
  elements.settingsCloseBtn.addEventListener('click', () => {
    elements.settingsModal.classList.remove('open');
  });
  
  elements.settingsSaveBtn.addEventListener('click', () => {
    const key = elements.settingsApiKey.value.trim();
    state.apiKey = key;
    if (key) {
      localStorage.setItem('aura_gemini_api_key', key);
    } else {
      localStorage.removeItem('aura_gemini_api_key');
    }
    updateApiKeyStatus();
    elements.settingsModal.classList.remove('open');
  });
  
  elements.settingsClearBtn.addEventListener('click', () => {
    state.apiKey = '';
    localStorage.removeItem('aura_gemini_api_key');
    elements.settingsApiKey.value = '';
    updateApiKeyStatus();
    elements.settingsModal.classList.remove('open');
  });
  
  // Reset Resume action
  elements.resetResumeBtn.addEventListener('click', () => {
    state.resumeData = null;
    state.resumeText = '';
    loadView('landing');
  });
  
  // Badge Connection setting shortcut
  elements.statusBadge.addEventListener('click', () => {
    elements.settingsModal.classList.add('open');
  });

  // Launch Demo button
  elements.demoLoadBtn.addEventListener('click', () => {
    // Generate text dump representing Vennila's resume
    const textDump = `
    VENNILA G
    vennila1641@gmail.com | 8015325618 | Chennai, India
    
    Professional Summary:
    MCA student with a Bachelor's degree in Computer Science. AI Intern.
    
    Experience:
    Approtech R&D Solutions - AI Intern (04/2026 - 05/2026)
    - Applied AI and Machine Learning concepts.
    Cognifyz Technologies - Software Developer (02/2026)
    - Developed and tested software modules using Python.
    
    Education:
    MCA - Sri Muthukumaran Institute of Technology (09/2025 - Present)
    
    Skills:
    Python, Java, C, C++, SQL, MySQL, MongoDB, Git, GitHub, VS Code, Azure Cloud
    `;
    loadResumeData(defaultResumeData, textDump);
  });

  // Drop zone events
  elements.dropZone.addEventListener('click', () => elements.fileInput.click());
  
  elements.fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) processResumeFile(file);
  });
  
  elements.dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    elements.dropZone.classList.add('dragover');
  });
  
  elements.dropZone.addEventListener('dragleave', () => {
    elements.dropZone.classList.remove('dragover');
  });
  
  elements.dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    elements.dropZone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) processResumeFile(file);
  });

  // Tab buttons in Dashboard details panel
  const tabs = document.querySelectorAll('.tab-link');
  tabs.forEach(t => {
    t.addEventListener('click', () => {
      // Deactivate other tabs
      tabs.forEach(otherT => {
        otherT.classList.remove('active');
        const targetId = otherT.getAttribute('data-tab');
        document.getElementById(targetId).classList.remove('active');
      });
      
      // Activate clicked tab
      t.classList.add('active');
      const targetId = t.getAttribute('data-tab');
      document.getElementById(targetId).classList.add('active');
    });
  });

  // Job Matcher Button action
  elements.matchRunBtn.addEventListener('click', runJobMatcher);

  // Chat actions
  elements.chatSendBtn.addEventListener('click', submitChatMessage);
  elements.chatUserInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitChatMessage();
  });

  // Interview actions
  elements.interviewGenerateBtn.addEventListener('click', runInterviewPrep);
  elements.interviewRoleInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runInterviewPrep();
  });
}

// Boot app
document.addEventListener('DOMContentLoaded', init);
