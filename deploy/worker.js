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
  if (!providers.length) {
    return json({ error: 'not_configured', provider: null }, 503);
  }

  const messages = [{ role: 'system', content: SYSTEM_PROMPT }, ...history];
  let lastError = 'AI service did not answer';

  for (const provider of providers) {
    const result = await askProvider(provider, messages);
    if (result.reply) return json({ reply: result.reply, provider: provider.name });
    lastError = result.error;
  }

  return json({ error: lastError }, 502);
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
