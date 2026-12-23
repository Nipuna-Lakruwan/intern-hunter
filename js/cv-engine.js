"use strict";
/* Offline CV vs job-description matcher. No network, no LLM: a skills taxonomy plus text heuristics.
   Exposes window.analyzeCV(cvText, jdText). */
(function () {
  // canonical skill -> aliases (all lowercase). Short/ambiguous tokens like bare "c"/"r" are avoided on purpose.
  const SKILLS = {
    "JavaScript": ["javascript", "js", "es6", "ecmascript"],
    "TypeScript": ["typescript", "ts"],
    "Python": ["python"],
    "Java": ["java"],
    "Spring": ["spring boot", "spring framework", "springboot"],
    "Django / Flask": ["django", "flask", "fastapi"],
    "Firebase": ["firebase", "firestore"],
    "C++": ["c++", "cpp"],
    "C#": ["c#", "csharp", ".net", "dotnet", "asp.net"],
    "PHP": ["php"],
    "Laravel": ["laravel"],
    "CodeIgniter": ["codeigniter"],
    "Go": ["golang", "go lang"],
    "Ruby": ["ruby", "rails", "ruby on rails"],
    "Kotlin": ["kotlin"],
    "Swift": ["swift"],
    "R": ["r programming", "r language", "rstudio"],
    "SQL": ["sql", "mysql", "postgresql", "postgres", "sqlite", "mssql", "sql server", "pl/sql", "oracle db"],
    "NoSQL": ["nosql", "mongodb", "mongo", "dynamodb", "cassandra"],
    "HTML": ["html", "html5"],
    "CSS": ["css", "css3", "sass", "scss", "tailwind", "bootstrap"],
    "React": ["react", "reactjs", "react.js", "next.js", "nextjs"],
    "Angular": ["angular", "angularjs"],
    "Vue": ["vue", "vuejs", "vue.js", "nuxt"],
    "Node.js": ["nodejs", "node.js", "node js", "express.js", "expressjs"],
    "REST APIs": ["rest api", "rest apis", "restful", "api integration", "api development"],
    "GraphQL": ["graphql"],
    "Git": ["git", "github", "gitlab", "bitbucket", "version control"],
    "Docker": ["docker", "containerization"],
    "Kubernetes": ["kubernetes", "k8s"],
    "AWS": ["aws", "amazon web services", "ec2", "s3", "aws lambda"],
    "Azure": ["azure", "microsoft azure"],
    "Google Cloud": ["gcp", "google cloud"],
    "CI/CD": ["ci/cd", "cicd", "continuous integration", "jenkins", "github actions", "gitlab ci"],
    "Linux": ["linux", "unix", "bash", "shell scripting"],
    "DevOps": ["devops", "sre", "site reliability"],
    "Machine Learning": ["machine learning", "ml", "ai/ml", "scikit-learn", "sklearn", "tensorflow", "pytorch", "deep learning"],
    "Data Analysis": ["data analysis", "data analytics", "pandas", "numpy", "data analyst"],
    "Data Visualization": ["data visualization", "power bi", "tableau", "matplotlib", "looker"],
    "Testing / QA": ["testing", "qa", "quality assurance", "selenium", "junit", "jest", "cypress", "test automation", "manual testing"],
    "Agile / Scrum": ["agile", "scrum", "kanban", "sprints", "jira"],
    "Project Management": ["project management", "project manager", "pmp", "stakeholder management"],
    "Business Analysis": ["business analysis", "business analyst", "requirement gathering", "requirements analysis"],
    "UI/UX": ["ui", "ux", "ui/ux", "figma", "wireframe", "prototyping", "user experience"],
    "Mobile": ["android", "ios", "flutter", "react native", "mobile development"],
    "Cybersecurity": ["cybersecurity", "cyber security", "information security", "network security", "application security", "penetration testing", "infosec", "owasp"],
    "Networking": ["networking", "tcp/ip", "cisco", "ccna", "dns", "routing and switching"],
    "Communication": ["communication", "presentation skills"],
    "Teamwork": ["teamwork", "team player", "team work", "collaboration", "cross-functional"],
    "Problem Solving": ["problem solving", "problem-solving", "analytical skills", "analytical thinking", "critical thinking"],
    "Leadership": ["leadership", "team lead", "mentoring"],
    "MS Office": ["ms office", "microsoft office", "excel", "powerpoint", "microsoft word", "ms word", "spreadsheets"],
    "Customer Support": ["customer support", "customer service", "help desk", "helpdesk", "technical support"],
    "WordPress": ["wordpress", "wp"],
    "SEO": ["seo", "search engine optimization"],
    "Data Structures": ["data structures", "algorithms", "dsa"],
    "Digital Marketing": ["digital marketing", "google ads", "meta ads", "facebook ads", "email marketing"],
    "Social Media": ["social media", "content creation", "content calendar"],
    "Content Writing": ["content writing", "copywriting", "blog writing"],
    "Graphic Design": ["graphic design", "photoshop", "illustrator", "canva", "adobe creative suite"],
    "Accounting": ["accounting", "bookkeeping", "quickbooks", "reconciliation", "reconciliations", "accounts payable", "accounts receivable"],
    "Financial Analysis": ["financial analysis", "financial modelling", "financial modeling", "financial reporting"],
    "Human Resources": ["human resources", "recruitment", "talent acquisition", "payroll"],
    "Sales": ["sales", "business development", "lead generation"],
    "Supply Chain": ["supply chain", "procurement", "logistics", "inventory management"]
  };

  const CH = "a-z0-9+#.";
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function normText(t) {
    let s = " " + String(t || "").toLowerCase() + " ";
    s = s.replace(new RegExp("[^" + CH + "\\s]", "g"), " "); // drop punctuation except + # .
    s = s.replace(/\.(?![a-z0-9])/g, " ");                     // a dot not inside a token (e.g. "mysql.") is a separator
    s = s.replace(/\bexcel(s|ling)? (in|at)\b/g, " "); // the verb, not the spreadsheet
    return s.replace(/\s+/g, " ");
  }
  function present(aliasList, text) {
    for (const a of aliasList) {
      const re = new RegExp("(^|[^" + CH + "])" + esc(normText(a).trim()) + "([^" + CH + "]|$)");
      if (re.test(text)) return true;
    }
    return false;
  }
  function skillsIn(text) {
    const t = normText(text);
    const found = [];
    for (const [name, aliases] of Object.entries(SKILLS)) if (present(aliases, t)) found.push(name);
    return found;
  }

  function analyzeCV(cvText, jdText) {
    const cv = skillsIn(cvText), jd = skillsIn(jdText);
    const cvSet = new Set(cv);
    const matched = jd.filter((s) => cvSet.has(s));
    const missing = jd.filter((s) => !cvSet.has(s));
    const extra = cv.filter((s) => !jd.includes(s));
    const score = jd.length ? Math.round((matched.length / jd.length) * 100) : 0;

    const tips = [];
    if (!jd.length) {
      tips.push("No specific skills were detected in the job description. Paste the full requirements section for a better match.");
    }
    if (missing.length) {
      tips.push("If you genuinely have these, add them using the job's own wording: " + missing.slice(0, 8).join(", ") + ".");
      tips.push("Put the one or two most important missing keywords in your summary and your top bullet, not buried at the bottom.");
    }
    const cvWords = (cvText || "").trim().split(/\s+/).filter(Boolean).length;
    if (cvWords && cvWords < 120) tips.push("Your CV text looks short (" + cvWords + " words). Make sure you pasted the whole thing.");
    if (cvText && !/\d[\d,.]*\s*(%|\+|k\b|x\b|users|customers|clients|students|people|projects|hours|records)/i.test(cvText)) tips.push("Add numbers to your achievements (users served, % improved, size of a dataset). Recruiters scan for impact.");
    if (cvText && !/\b(built|led|developed|designed|automated|implemented|created|improved|managed|delivered|launched)\b/i.test(cvText))
      tips.push("Start bullet points with strong action verbs: Built, Led, Automated, Delivered.");
    if (matched.length && jd.length) tips.push("You already match " + matched.length + " of " + jd.length + " detected skills. Make those obvious in the first half of page one.");
    tips.push("Keep one tailored version per job: small wording changes that mirror the posting beat one generic CV.");

    let msg;
    if (!jd.length) msg = "Paste a job description with clear requirements to get a score.";
    else if (score >= 75) msg = "Strong match. Tighten the wording and you are ready to apply.";
    else if (score >= 45) msg = "Decent match. Close the gaps below before you apply.";
    else msg = "Low match as written. Add any missing skills you really have, or look for a closer role.";

    return { score, matched, missing, extra, tips, msg, jdCount: jd.length };
  }

  window.analyzeCV = analyzeCV;
})();
