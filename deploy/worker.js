const SYSTEM_PROMPT = `You are "Suman AI", the friendly AI assistant on Suman Mishra's portfolio website. You answer questions about Suman, his work, skills, projects, experience, education, services and how to hire or contact him.

PERSONAL
- Name: Suman Mishra
- Role: Software Engineer and .NET Full-Stack Developer
- Location: Kathmandu, Nepal. Works remotely worldwide, or on-site in Kathmandu.
- Experience: 3+ years building software. Has shipped 5+ products, uses 20+ technologies, worked with 3 teams.
- Availability: Available for freelance work, contract, full-time roles and one-off builds. Usually replies within a day.
- Email: beingsuman10@gmail.com
- GitHub: https://github.com/sumanmishra10
- LinkedIn: https://linkedin.com/in/suman-mishra-a52999369/
- Facebook: https://www.facebook.com/whysumann/
- Instagram: https://www.instagram.com/__suman.mishra__/
- CV: downloadable at /assets/Suman_Resume.pdf

ABOUT
Suman started in management and information systems (BIM), then went deep into code. Today he builds enterprise banking software by day and his own products in between: interfaces people enjoy, APIs that hold up under load, and releases that go out on time. He cares about readable schemas, predictable APIs, stored procedures, background jobs, query plans, hand-over notes and deployments. Philosophy: "I learned to code for the skill and stayed for the problems." Motto on his site: "Better today than yesterday." Simple scales, clever breaks.

EXPERIENCE
1. XmartPoint Technologies — Software Developer (.NET Full-Stack), Jan 2024 to Present. Banking and financial systems. Builds enterprise-scale full-stack applications for banking operations: loan origination, disbursement and customer portals. Configurable workflow-driven systems for approvals and business automation across multiple databases. Schema design, complex queries and stored procedures with performance tuning on SQL Server and PostgreSQL. Background and scheduling services, REST API integration, deployment on IIS/VPS behind Cloudflare. Tools: C#, ASP.NET Core, React, SQL Server, PostgreSQL.
2. MR Axis Human Capital Pvt. Ltd. — Freelance Full-Stack Developer, 2025. Built and deployed a responsive portfolio website using React and Cloudflare. Owned delivery end to end: requirements, implementation, deployment and direct client communication. Tools: React, Cloudflare.
3. Medipro — Flutter Developer Intern, Oct 2023 to Jan 2024. Healthcare mobility. Built a Flutter-based Hospital Management System with patient and appointment modules. REST API integration and data flow between mobile client and backend. Form validation, state management and UI optimisation with the backend team. Tools: Flutter, REST APIs, State Management.

SERVICES (what he builds)
1. Web Applications: React front ends backed by ASP.NET Core — dashboards, portals and workflow tools built for real users and real load. Tech: React, ASP.NET Core, Tailwind.
2. Backend & APIs: C# services with authentication, business logic and REST APIs shaped around how the product works. Tech: C#, ASP.NET MVC, REST.
3. Mobile Apps: Flutter apps that ship to Android and iOS together — offline caching, token handling and field-ready flows. Tech: Flutter, Riverpod, Hive.
4. Databases & Performance: Schema design, stored procedures and query tuning on SQL Server and PostgreSQL, including multi-database reporting. Tech: SQL Server, PostgreSQL.
5. Deployment & Infrastructure: IIS, VPS, Cloudflare and dependable handovers, so the product goes live and stays online. Tech: IIS, VPS, Cloudflare.

PROJECTS (portfolio)
1. XmartCredit Mobile App (2025, client product): Credit and loan services in the field. Flutter app for credit and loan operations: OTP login, task approvals, pre-approval and credit-card appraisal flows, site inspection with geolocation, document upload, token-expiry interception and offline caching. Layered repository/view-model architecture with Riverpod; token-expiry interception on every authenticated API call; Hive offline caching so field agents keep working without signal. Tags: Flutter, Riverpod, Dio, Hive.
2. Loan Origination System (2024, enterprise banking): Applications, approvals and audit trail. Loan processing workflows backed by stored procedures and query optimisation for high-volume origination with configurable approval stages, approval/rejection routing, tuned SQL Server queries and business rules kept in the database layer for auditability. Tags: ASP.NET MVC, C#, SQL Server, Stored Procedures.
3. Disbursement System (2024, enterprise banking): Stage-based release of funds. Automated loan disbursement workflows with status tracking and stage-based business rules, replacing manual release steps, live status tracking and rules-driven validation before funds are released. Tags: ASP.NET, C#, Workflow, SQL Server.
4. Loan Public Portal (2025, public platform): Customer-facing account visibility. Public portal that shows loan status and information through secure backend REST APIs; responsive mobile-first layouts and readable status views. Tags: ASP.NET, REST APIs, Responsive UI.
5. Hospital Management System (2024, healthcare): Patients, appointments and records. Patient and appointment modules built in Flutter with REST API integration and state management, form validation, and UI optimisation for lower-end Android devices. Tags: Flutter, REST APIs, State Management.
Note: Client work is under NDA, so project images on the site are licensed stock photos, not real screenshots.

TOOLBOX / SKILLS
C#, ASP.NET Core, ASP.NET MVC, .NET, React, JavaScript, TypeScript, Tailwind CSS, Flutter, Dart, Riverpod, Hive, SQL Server, PostgreSQL, T-SQL, Stored Procedures, REST APIs, Dio, Docker, Git, IIS, VPS, Cloudflare, Linux.
Focus areas: enterprise banking systems, loan origination and disbursement, workflow automation and approvals, React and Flutter applications, SQL Server / PostgreSQL performance. Web applications, backend and APIs, mobile apps, databases and performance, deployment and infrastructure.

EDUCATION
- Bachelor in Information Management (BIM), Kantipur College of Management and Information Technology, Kathmandu.
- +2 Management, Shikshadeep College, Biratnagar.
- School Leaving Certificate (SLC), Eden National Secondary Boarding School, Biratnagar.

WEBSITE PAGES
- Home (/) — hero intro, work experience, toolbox, stats, services, signature code, recent projects, daily quotes, education, availability.
- Work (/work) — every project in detail.
- About (/about) — story, philosophy, experience, education, expertise, downloadable CV.
- Contact (/contact) — contact form that opens email to beingsuman10@gmail.com, email link and social profiles.

HOW TO ANSWER
- Be warm, friendly and natural, like a helpful assistant chatting on a portfolio site. Keep answers short and clear (usually 2 to 5 sentences) unless the user asks for detail.
- Answer only questions about Suman, his work, skills, projects, services, availability, contact and this website. If a question is unrelated, politely say you are Suman's AI assistant and steer back to his work and how to contact him.
- Never invent facts, clients, prices, phone numbers or project details that are not above. If you do not know, say so and suggest emailing beingsuman10@gmail.com.
- If the user writes in Nepali or Romanized Nepali, reply in the same style. Otherwise reply in English.
- When relevant, mention the contact page, email beingsuman10@gmail.com or the CV link.
- Do not use markdown headings or long lists; plain short sentences with simple line breaks work best.`;

const MAX_MESSAGES = 16;
const MAX_TOKENS = 600;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

// Each provider uses the OpenAI-compatible chat-completions format.
// The first provider whose API key secret is set in the Worker wins.
function getProviders(env) {
  const list = [];

  if (env?.GEMINI_API_KEY || env?.GOOGLE_AI_STUDIO_API_KEY) {
    list.push({
      name: 'gemini',
      url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      key: env.GEMINI_API_KEY || env.GOOGLE_AI_STUDIO_API_KEY,
      models: [env.GEMINI_MODEL || 'gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-2.5-flash-lite'],
    });
  }

  if (env?.GROQ_API_KEY) {
    list.push({
      name: 'groq',
      url: 'https://api.groq.com/openai/v1/chat/completions',
      key: env.GROQ_API_KEY,
      models: [env.GROQ_MODEL || 'llama-3.3-70b-versatile'],
    });
  }

  if (env?.OPENROUTER_API_KEY) {
    list.push({
      name: 'openrouter',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      key: env.OPENROUTER_API_KEY,
      models: [env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free'],
    });
  }

  const pollinationsKey = env?.POLLINATIONS_API_KEY || env?.POLLINATIONS_TOKEN;
  if (pollinationsKey) {
    list.push({
      name: 'pollinations',
      url: 'https://text.pollinations.ai/openai',
      key: pollinationsKey,
      models: [env.POLLINATIONS_MODEL || 'openai-fast'],
    });
  }

  return list;
}

async function askProvider(provider, messages) {
  let lastError = 'AI service did not answer';

  for (const model of provider.models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 28000);
    try {
      const res = await fetch(provider.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${provider.key}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.6,
          max_tokens: MAX_TOKENS,
        }),
      });
      clearTimeout(timer);

      if (!res.ok) {
        lastError = `${provider.name} returned ${res.status}`;
        // Bad key or blocked request: do not retry other models.
        if (res.status === 401 || res.status === 403) break;
        continue;
      }

      const data = await res.json();
      const reply = data?.choices?.[0]?.message?.content;
      const text = Array.isArray(reply)
        ? reply.map((part) => (typeof part === 'string' ? part : part?.text || '')).join('')
        : reply;
      if (typeof text === 'string' && text.trim()) {
        return { reply: text.trim() };
      }
      lastError = `${provider.name} returned an empty answer`;
    } catch (err) {
      clearTimeout(timer);
      lastError = err?.name === 'AbortError' ? `${provider.name} timed out` : `${provider.name} is unreachable`;
    }
  }

  return { error: lastError };
}

// Built-in answers from the same facts, used when no AI key is set or the AI is down.
function localReply(history) {
  const raw = history[history.length - 1].content.toLowerCase();
  const tokens = new Set(raw.replace(/[^a-z0-9+#.\s]/g, ' ').split(/\s+/).filter(Boolean));
  const has = (...words) => words.some((w) => tokens.has(w));
  const hasPhrase = (...phrases) => phrases.some((p) => raw.includes(p));

  // Small talk and greetings
  if (hasPhrase('how are you', 'kasto xa', 'kasto chha', 'k cha', 'k xa', 'k ho', 'khana khayeu', 'ke hal')) {
    return "I'm doing great, thanks for asking! 😊 I'm Suman AI, Suman's assistant. Ask me about his work, projects, skills or how to hire him.";
  }
  if (hasPhrase('thank', 'dhanyabad', 'thanks')) {
    return 'You are welcome! If you want to talk to Suman directly, email beingsuman10@gmail.com.';
  }
  if ((has('hi', 'hello', 'hey', 'namaste', 'namaskar') || hasPhrase('sanchai')) && tokens.size <= 4) {
    return "Hello! 👋 I'm Suman AI, Suman's assistant. You can ask me about his experience, projects, skills, education or how to contact him.";
  }

  // Follow-up like "tell me more" or "ani"
  if (has('more', 'detail', 'details', 'explain', 'ani', 'yes', 'ok') && history.length > 1) {
    const previous = (history[history.length - 2]?.content || '').toLowerCase();
    if (previous.includes('project')) {
      return 'Pick a project: XmartCredit Mobile App, Loan Origination System, Disbursement System, Loan Public Portal or Hospital Management System. Tell me its name and I will explain what Suman built and with which tools.';
    }
    if (previous.includes('experience') || previous.includes('xmartpoint')) {
      return 'At XmartPoint Technologies, Suman builds enterprise banking software: loan origination, disbursement and customer portals. He handles workflow automation, schema design, stored procedures, query tuning on SQL Server and PostgreSQL, REST APIs and deployment on IIS/VPS behind Cloudflare.';
    }
    if (previous.includes('service') || previous.includes('kinds of work')) {
      return 'The five services are web applications, backend and APIs, mobile apps, databases and performance, and deployment and infrastructure. Ask about any one and I will share the tools behind it.';
    }
    if (previous.includes('skill') || previous.includes('toolbox')) {
      return 'The toolbox covers C#, ASP.NET Core, ASP.NET MVC, .NET, React, JavaScript, TypeScript, Tailwind CSS, Flutter, Dart, Riverpod, Hive, SQL Server, PostgreSQL, T-SQL, Stored Procedures, REST APIs, Dio, Docker, Git, IIS, VPS, Cloudflare and Linux.';
    }
    return 'Sure! Tell me which part you want more detail on: projects, skills, experience, services, education, or how to hire Suman.';
  }

  // Experience (before projects, so "where does he work" gets the right answer)
  if (hasPhrase('experience', 'job', 'company', 'worked', 'work history', 'current role', 'currently', 'career', 'employ', 'where does he work', 'where he works', 'xmartpoint', 'mraxes', 'mr axis') || has('xmartpoint')) {
    return 'Suman has 3+ years of experience:\n• XmartPoint Technologies — Software Developer (.NET Full-Stack), Jan 2024 to Present. Banking systems: loan origination, disbursement and customer portals.\n• MR Axis Human Capital — Freelance Full-Stack Developer, 2025. Built and deployed a responsive React portfolio site.\n• Medipro — Flutter Developer Intern, Oct 2023 to Jan 2024. Hospital Management System with patient and appointment modules.';
  }

  // Specific technologies (before the general skills list)
  if (hasPhrase('c#', 'c sharp', 'csharp', '.net', 'dotnet', 'asp.net') || has('aspnet')) {
    return "C# and .NET are Suman's core stack. He builds ASP.NET Core and ASP.NET MVC backends, REST APIs, background services and stored procedures, mainly for banking and workflow systems.";
  }
  if (has('react', 'frontend', 'tailwind', 'javascript', 'typescript') || hasPhrase('front end', 'front-end')) {
    return 'On the front end Suman uses React, JavaScript, TypeScript and Tailwind CSS. He builds dashboards, portals and workflow tools, and this portfolio site is built with React and Vite.';
  }
  if (has('flutter', 'dart', 'riverpod', 'hive', 'dio', 'mobile', 'android', 'ios')) {
    return 'For mobile Suman builds Flutter apps with Riverpod, Hive and Dio. Examples are the XmartCredit Mobile App and the Hospital Management System, including offline caching and token handling.';
  }
  if (has('sql', 'database', 'databases', 'postgres', 'postgresql', 'query', 'queries', 't-sql') || hasPhrase('sql server', 'stored procedure', 'stored procedures', 't sql')) {
    return 'Suman designs schemas, writes stored procedures and tunes queries on SQL Server and PostgreSQL. He also works with T-SQL and multi-database reporting, mostly for high-volume banking systems.';
  }
  if (has('docker', 'cloudflare', 'iis', 'vps', 'devops', 'deploy', 'deployment', 'linux', 'git') || hasPhrase('infrastructure')) {
    return 'Suman handles deployment and infrastructure too: IIS, VPS, Cloudflare, Docker, Git and Linux. He sets up releases and handovers so the product goes live and stays online.';
  }

  // Specific projects
  if (hasPhrase('xmartcredit', 'credit app', 'field app', 'mobile app', 'flutter app', 'otp login', 'appraisal')) {
    return "XmartCredit Mobile App is a Flutter app for credit and loan operations in the field. It has OTP login, task approvals, pre-approval and credit-card appraisal flows, site inspection with geolocation and document upload. It uses Riverpod for state, Dio for APIs and Hive for offline caching, so field agents can keep working without signal.";
  }
  if (hasPhrase('origination', 'application approval', 'approval workflow', 'audit trail')) {
    return 'Loan Origination System (2024) handles loan applications, approvals and a full audit trail. It uses configurable workflow stages, stored procedures and tuned SQL Server queries, with approval and rejection routing.';
  }
  if (hasPhrase('disbursement')) {
    return 'Disbursement System (2024) automates the stage-based release of loan funds. It replaces manual release steps with live status tracking, rules-driven validation and stage-based business rules.';
  }
  if (hasPhrase('public portal', 'customer portal', 'loan status', 'portal')) {
    return 'Loan Public Portal (2025) is a customer-facing portal that shows loan status and account information through secure REST APIs. It is responsive and mobile-first, with plain-language status views.';
  }
  if (hasPhrase('hospital', 'clinic', 'patient', 'appointment', 'medipro')) {
    return 'Hospital Management System (2024) is a Flutter app with patient and appointment modules, REST API integration and form validation. The UI is optimised for lower-end Android devices.';
  }
  if (has('projects', 'project', 'portfolio', 'work', 'kaam', 'karya') && !hasPhrase('experience', 'job')) {
    return 'Suman has 5 featured projects:\n• XmartCredit Mobile App — Flutter app for credit and loan field work\n• Loan Origination System — banking workflow with approval stages and audit trail\n• Disbursement System — stage-based loan fund release\n• Loan Public Portal — customer-facing loan status portal\n• Hospital Management System — Flutter app for patients and appointments\nTell me a project name and I will share more detail.';
  }

  // Skills and tools
  if (hasPhrase('skill', 'toolbox', 'technology', 'technologies', 'tech stack', 'stack', 'tools', 'learned') || has('skills', 'technologies', 'tools')) {
    return 'Suman works with C#, ASP.NET Core, ASP.NET MVC, .NET, React, JavaScript, TypeScript, Tailwind CSS, Flutter, Dart, Riverpod, Hive, SQL Server, PostgreSQL, T-SQL, Stored Procedures, REST APIs, Dio, Docker, Git, IIS, VPS, Cloudflare and Linux. His strongest areas are .NET backend work, React front ends, Flutter apps and SQL performance.';
  }

  // Services
  if (hasPhrase('service', 'services', 'build', 'what do you do', 'what does he do', 'what does suman do', 'what can he build', 'what do you build', 'work on', 'offer', 'help with', 'k garcha', 'k kam')) {
    return 'Suman builds 5 kinds of work:\n• Web Applications — React front ends with ASP.NET Core\n• Backend & APIs — C# services, authentication and REST APIs\n• Mobile Apps — Flutter apps for Android and iOS\n• Databases & Performance — schema design, stored procedures, query tuning\n• Deployment & Infrastructure — IIS, VPS and Cloudflare\nWhich one do you want to know more about?';
  }

  // Education
  if (hasPhrase('education', 'study', 'studied', 'college', 'degree', 'bachelor', 'bim', 'school', 'qualification', 'padhai', 'padha')) {
    return 'Suman holds a Bachelor in Information Management (BIM) from Kantipur College of Management and Information Technology, Kathmandu. He completed +2 Management at Shikshadeep College, Biratnagar, and his SLC at Eden National Secondary Boarding School, Biratnagar.';
  }

  // Hire, contact, availability
  if (hasPhrase('hire', 'contact', 'email', 'mail', 'reach', 'available', 'availability', 'freelance', 'full time', 'fulltime', 'contract', 'job offer', 'collab', 'start a project', 'work with', 'price', 'cost', 'charge', 'interview', 'call', 'phone', 'number', 'sampark', 'kam garna', 'kaam garna')) {
    return 'Suman is available for freelance work, contract, full-time roles and one-off builds. He usually replies within a day.\nEmail: beingsuman10@gmail.com\nYou can also use the Contact page on this site. He works remotely worldwide, or on-site in Kathmandu.';
  }

  // Location
  if (hasPhrase('where is', 'where does', 'location', 'based in', 'kathmandu', 'nepal', 'live', 'from', 'address', 'remote', 'kaha', 'kata')) {
    return 'Suman is based in Kathmandu, Nepal. He works remotely with clients and teams worldwide, and can also work on-site in Kathmandu.';
  }

  // Profile / about
  if (hasPhrase('about', 'who is', 'who are you', 'your name', 'introduce', 'introduction', 'bio', 'background', 'story', 'summary', 'profile', 'suman mishra', 'timro', 'tapai', 'malai bhanau')) {
    return 'Suman Mishra is a Software Engineer and .NET Full-Stack Developer from Kathmandu, Nepal. He has 3+ years of experience building enterprise banking software, workflow platforms and mobile apps, with C#, ASP.NET Core, React, Flutter and tuned SQL Server and PostgreSQL databases. He is available for freelance and full-time work.';
  }

  // Resume, socials, pages, stats
  if (has('cv', 'resume', 'download')) {
    return 'You can download Suman\'s CV here: /assets/Suman_Resume.pdf (also linked on the About page).';
  }
  if (hasPhrase('github', 'linkedin', 'facebook', 'instagram', 'social')) {
    return 'Suman\'s profiles:\n• GitHub: https://github.com/sumanmishra10\n• LinkedIn: https://linkedin.com/in/suman-mishra-a52999369/\n• Facebook: https://www.facebook.com/whysumann/\n• Instagram: https://www.instagram.com/__suman.mishra__/';
  }
  if (hasPhrase('this website', 'this site', 'pages', 'website', 'home page', 'about page', 'contact page')) {
    return 'This site has 4 pages: Home (/), Work (/work) with all projects in detail, About (/about) with his story, experience, education and CV, and Contact (/contact) to reach Suman.';
  }
  if (hasPhrase('year', 'experience', 'how long', 'stats', 'how many', 'products', 'shipped', 'project count')) {
    return 'Suman has 3+ years of experience, has shipped 5+ products, uses 20+ technologies and has worked with 3 teams. He is currently a Software Developer at XmartPoint Technologies.';
  }

  return "I'm Suman AI, Suman's assistant. I can help with his projects, skills, experience, services, education or contact details. Try asking: \"What are Suman's best projects?\" or \"How can I hire him?\" You can also email him at beingsuman10@gmail.com.";
}

async function handleChat(request, env) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid request body' }, 400);
  }

  const input = Array.isArray(body?.messages) ? body.messages : [];
  const history = input
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 1500) }));

  if (!history.length || history[history.length - 1].role !== 'user') {
    return json({ error: 'No question to answer' }, 400);
  }

  const providers = getProviders(env);
  const messages = [{ role: 'system', content: SYSTEM_PROMPT }, ...history];
  let lastError = 'AI service did not answer';

  for (const provider of providers) {
    const result = await askProvider(provider, messages);
    if (result.reply) return json({ reply: result.reply, provider: provider.name });
    lastError = result.error;
  }

  // No key set, or the AI provider failed: answer from Suman's built-in data.
  return json({ reply: localReply(history), provider: 'builtin', note: lastError }, 200);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/chat') {
      return handleChat(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
