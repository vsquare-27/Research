/* Shared roadmap engine. Each subject page sets window.ROADMAP = {...} and then loads this file. */
(function () {
  const SUBJECTS = [
    { id: "python", file: "python.html", label: "Python", emoji: "🐍", stages: 9, months: "~4", desc: "Core language, OOP, pro tooling, NumPy/Pandas, visualization, Streamlit, APIs and the libraries every AI engineer uses." },
    { id: "ml", file: "machine-learning.html", label: "Machine Learning", emoji: "📊", stages: 14, months: "~7", desc: "Math, all key supervised / unsupervised / reinforcement models, classic NLP, evaluation, forecasting, recommenders and MLOps." },
    { id: "dl", file: "deep-learning.html", label: "Deep Learning", emoji: "🧠", stages: 15, months: "~7", desc: "ANNs, PyTorch layers, CNN, RNN/LSTM/GRU, transformers, autoencoders, GANs, diffusion, GNNs, deep RL and deployment." },
    { id: "genai", file: "generative-ai.html", label: "Generative AI", emoji: "✨", stages: 12, months: "~6", desc: "LLMs, prompting, LangChain (LCEL, memory, tools), classic GenAI apps, fine-tuning, media generation, evals and LLMOps." },
    { id: "rag", file: "rag.html", label: "RAG", emoji: "🔎", stages: 12, months: "~5", desc: "Ingestion, chunking, embeddings, vector DBs, advanced retrieval, GraphRAG and production RAG." },
    { id: "agents", file: "agentic-ai-roadmap.html", label: "AI Agents", emoji: "🤖", stages: 14, months: "~12", storageKey: "agentschool-done", desc: "Agent patterns, LangGraph, multi-agent, MCP/A2A, memory, evals, security and production." },
    { id: "infra", file: "ai-infra-cloud.html", label: "AI Infra & Cloud", emoji: "⚙️", stages: 10, months: "~6", desc: "GPUs, distributed training, inference serving, ML platforms on Kubernetes, cost, and AI services on AWS, GCP and Azure." },
  ];
  window.RM_SUBJECTS = SUBJECTS;

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tags = (a) => (a || []).map((x) => `<span class="tag">${esc(x)}</span>`).join("");
  const keyFor = (s) => s.storageKey || `roadmap-done-${s.id}`;
  const readDone = (s) => { try { return new Set(JSON.parse(localStorage.getItem(keyFor(s)) || "[]")); } catch { return new Set(); } };

  function shell(activeId, hub) {
    return `
    <header class="top">
      <a class="logo" href="index.html"><span class="mark">AI</span><span>AI School<small>Learning Roadmaps</small></span></a>
      ${hub ? "" : `<div class="search"><span>⌕</span><input id="q" placeholder="Search topics, libraries..."></div>`}
      <div class="spacer"></div>
      ${hub ? "" : `<div class="prog"><span id="progTxt"></span><div class="bar"><div id="progBar"></div></div></div>
      <a class="btn btn-green" href="#stage-1">Start learning</a>`}
    </header>
    <nav class="topics">
      <a href="index.html" class="${activeId === "index" ? "active" : ""}">Home</a>
      ${SUBJECTS.map((s) => `<a href="${s.file}" class="${activeId === s.id ? "active" : ""}">${s.label}</a>`).join("")}
      <a href="portfolio.html" class="${activeId === "portfolio" ? "active" : ""}">★ Portfolio Projects</a>
      <a href="course-map.html" class="${activeId === "coursemap" ? "active" : ""}">Course Map</a>
    </nav>
    <div class="layout ${hub ? "hub" : ""}">
      ${hub ? "" : `<aside class="side" id="side"></aside>`}
      <main id="main"></main>
      ${hub ? "" : `<aside class="right" id="right"></aside>`}
    </div>`;
  }
  window.RM_shell = shell; window.RM_esc = esc; window.RM_tags = tags;

  /* ================= HUB (index.html) ================= */
  window.RM_renderHub = function () {
    document.body.innerHTML = shell("index", true);
    const cards = SUBJECTS.map((s, i) => {
      const d = readDone(s).size, pct = Math.round((d / s.stages) * 100);
      return `<a class="card" href="${s.file}"><div class="emoji">${s.emoji}</div>
        <div class="n">STEP ${i + 1} · ${s.stages} STAGES · ${s.months} MONTHS</div>
        <h3>${s.label}</h3><p>${esc(s.desc)}</p>
        <div class="mini"><div style="width:${pct}%"></div></div>
        <p style="font-size:12px;margin-top:4px">${d} of ${s.stages} stages done</p></a>`;
    }).join("");
    const totalStages = SUBJECTS.reduce((a, s) => a + s.stages, 0);
    const pathLink = (id) => { const s = SUBJECTS.find((x) => x.id === id); return `<a href="${s.file}">${s.emoji} ${s.label}</a>`; };
    $("#main").innerHTML = `
      <h1>AI Learning Roadmaps</h1>
      <div class="hero">
        <div class="l"><h3>🎓 Learn AI step by step</h3>
          <p>${SUBJECTS.length} roadmaps, one format. Each stage shows <b>what to learn</b>, <b>which libraries to use</b>, <b>what to skip</b> and <b>projects to build</b>.</p>
          <a class="btn btn-green" href="python.html">Start with Python ❯</a></div>
        <div class="r"><div class="eyebrow">How to use</div><h3>Pick your path</h3>
          <div class="stat"><div><b>${SUBJECTS.length}</b>subjects</div><div><b>${totalStages}</b>stages</div><div><b>210+</b>projects</div><div><b>87</b>portfolio builds</div></div></div>
      </div>
      <h2>Recommended Paths</h2>
      <div class="example"><h3>⚡ Fast track to AI Agents (≈ 15 months)</h3><div class="inner"><div class="path">
        ${["python", "agents"].map(pathLink).join("<span>→</span>")}</div>
        <p style="margin:6px 0 0;color:#555;font-size:14px">Python stages 1–4 and 7, then the full AI Agents roadmap (it already includes compact ML/DL, GenAI and RAG stages).</p></div></div>
      <div class="example"><h3>✨ GenAI app builder (≈ 15 months)</h3><div class="inner"><div class="path">
        ${["python", "genai", "rag"].map(pathLink).join("<span>→</span>")}</div></div></div>
      <div class="example"><h3>📊 Data scientist / ML engineer (≈ 18 months)</h3><div class="inner"><div class="path">
        ${["python", "ml", "dl"].map(pathLink).join("<span>→</span>")}</div></div></div>
      <div class="example"><h3>⚙️ ML infrastructure / inference engineer (≈ 17 months)</h3><div class="inner"><div class="path">
        ${["python", "dl", "infra"].map(pathLink).join("<span>→</span>")}</div></div></div>
      <div class="example"><h3>🧭 Complete AI engineer (≈ 3 years part-time)</h3><div class="inner"><div class="path">
        ${["python", "ml", "dl", "genai", "rag", "agents", "infra"].map(pathLink).join("<span>→</span>")}</div>
        <p style="margin:6px 0 0;color:#555;font-size:14px">Skip stages you've already covered in an earlier roadmap (for example, Agents stages 1–3 after GenAI + RAG) to save ~6 months.</p></div></div>
      <h2>All Roadmaps</h2><div class="cards">${cards}</div>
      <div class="note green" style="margin-top:24px"><b>★ Portfolio Projects</b>The projects that make a profile stand out to top tech companies, by category, plus one build per model (CNN, LSTM, GAN, XGBoost...). <a href="portfolio.html" style="font-weight:700;text-decoration:underline">Open the portfolio guide ❯</a></div>
      <div class="note green"><b>📚 Course Map</b>Following a video course? See where each of its 43 modules is covered in these roadmaps, and which parts are outdated. <a href="course-map.html" style="font-weight:700;text-decoration:underline">Open the course map ❯</a></div>
      <div class="note yellow"><b>Important</b>Never use Walmart data, code or API keys in personal projects. At work, use approved tools, models and the approved LLM gateway (Element AI) only.</div>`;
  };

  /* ================= SUBJECT PAGES ================= */
  function renderSubject(R) {
    document.title = `${R.title} Roadmap`;
    document.body.innerHTML = shell(R.id, false);
    const ST = R.stages;
    const done = readDone(R);
    const save = () => localStorage.setItem(keyFor(R), JSON.stringify([...done]));
    const G = Object.assign({ core: { label: "Core Stages", sub: "" }, adv: { label: "Advanced Stages", sub: "" } }, R.groups || {});
    const weekStart = []; { let w = 1; ST.forEach((s) => { weekStart.push(w); w += s.w; }); }
    const totalWeeks = ST.reduce((a, s) => a + s.w, 0) + (R.capstone?.weeks || 4);
    const subjIdx = SUBJECTS.findIndex((s) => s.id === R.id);
    const nextSubj = SUBJECTS[subjIdx + 1], prevSubj = SUBJECTS[subjIdx - 1];

    const PAGES = [
      { id: "home", title: `${R.title} Home`, sec: "start" },
      { id: "rules", title: "How to Learn", sec: "start" },
      { id: "stack", title: "Tech Stack", sec: "start" },
      ...(R.refs || []).map((r) => ({ id: `ref-${r.id}`, title: r.title, short: r.short, sec: "ref", ref: r })),
      ...ST.map((s, i) => ({ id: `stage-${i + 1}`, title: s.t, short: s.short, sec: s.group, idx: i })),
      { id: "capstone", title: "Capstone Project", sec: "finish" },
      { id: "projects", title: "All Projects", sec: "finish" },
      { id: "resources", title: "Resources", sec: "finish" },
    ];
    const SECTIONS = [["start", "Getting Started"], ["ref", "Reference"], ["core", G.core.label], ["adv", G.adv.label], ["finish", "Finish"]];

    function renderSide(cur) {
      $("#side").innerHTML = SECTIONS.map(([k, label]) => {
        const items = PAGES.filter((p) => p.sec === k);
        if (!items.length) return "";
        return `<h4>${esc(label)}</h4>` + items.map((p) => {
          const s = p.idx !== undefined ? ST[p.idx] : null;
          const search = (p.title + " " + (s ? [...s.learn, ...s.use, ...(s.opt || [])].join(" ") : "") + " " + (p.ref ? p.ref.sections.map((x) => x.rows.flat().join(" ")).join(" ") : "")).toLowerCase();
          return `<a href="#${p.id}" class="${cur === p.id ? "active" : ""}" data-s="${esc(search)}">${esc(s ? `${p.idx + 1}. ${p.short}` : p.ref ? "📘 " + p.short : p.title)}${s && done.has(p.idx) ? '<span class="tick">✓</span>' : ""}</a>`;
        }).join("");
      }).join("");
      $("#progTxt").textContent = `${done.size} of ${ST.length} stages`;
      $("#progBar").style.width = `${(done.size / ST.length) * 100}%`;
      filterSide();
    }
    function filterSide() {
      const q = ($("#q").value || "").trim().toLowerCase();
      document.querySelectorAll(".side a").forEach((a) => a.classList.toggle("hide", !!q && !a.dataset.s.includes(q)));
    }
    $("#q").addEventListener("input", filterSide);

    function navBtns(id) {
      const i = PAGES.findIndex((p) => p.id === id);
      const prev = PAGES[i - 1], next = PAGES[i + 1];
      const prevBtn = prev ? `<a class="btn btn-outline" href="#${prev.id}">❮ Previous</a>`
        : prevSubj ? `<a class="btn btn-outline" href="${prevSubj.file}">❮ ${prevSubj.label}</a>` : `<a class="btn btn-outline" href="index.html">❮ Home</a>`;
      const nextBtn = next ? `<a class="btn btn-green" href="#${next.id}">Next ❯</a>`
        : nextSubj ? `<a class="btn btn-green" href="${nextSubj.file}">${nextSubj.label} ❯</a>` : `<a class="btn btn-green" href="index.html">All roadmaps ❯</a>`;
      return `<div class="navbtns">${prevBtn}${nextBtn}</div>`;
    }

    function rightPanel(stage) {
      const pct = Math.round((done.size / ST.length) * 100);
      let html = `<div class="box"><h4>Your Progress</h4><div class="big">${pct}%</div><div class="rbar"><div style="width:${pct}%"></div></div>
        <div style="font-size:14px;color:#555">${done.size} of ${ST.length} stages complete</div>`;
      if (stage !== undefined) {
        const s = ST[stage];
        html += `<hr style="margin:16px 0"><h4 style="font-size:17px">This stage</h4><ul>
          <li>${s.w} week${s.w > 1 ? "s" : ""} (week ${weekStart[stage]}–${weekStart[stage] + s.w - 1})</li>
          <li>${s.learn.length} topics</li><li>${s.projects.filter((p) => p[0]).length} must-build projects</li></ul>`;
      } else {
        html += `<hr style="margin:16px 0"><h4 style="font-size:17px">Weekly routine</h4><ul><li>60% build projects</li><li>20% study</li><li>10% reading</li><li>10% write-ups</li></ul>`;
      }
      if (nextSubj) html += `<hr style="margin:16px 0"><h4 style="font-size:17px">Up next</h4><a href="${nextSubj.file}" style="color:var(--green);font-weight:600">${nextSubj.emoji} ${nextSubj.label} ❯</a>`;
      return html + `</div>`;
    }

    const card = (s, i) => `<a class="card ${done.has(i) ? "done" : ""}" href="#stage-${i + 1}"><div class="n">STAGE ${i + 1} · ${s.w} WK${s.w > 1 ? "S" : ""} ${done.has(i) ? "· ✓ DONE" : ""}</div><h3>${esc(s.short)}</h3><p>${esc(s.goal)}</p></a>`;

    const pages = {
      home() {
        const nProj = ST.reduce((a, s) => a + s.projects.length, 0) + 1;
        const grp = (k) => ST.map((s, i) => (s.group === k ? card(s, i) : "")).join("");
        return `<h1>${esc(R.title)} Roadmap</h1>${navBtns("home")}
        <div class="hero">
          <div class="l"><h3>${R.emoji} Learn ${esc(R.title)}</h3>${R.intro}
            <a class="btn btn-green" href="#stage-1" style="margin-top:8px">Start Stage 1 ❯</a></div>
          <div class="r"><div class="eyebrow">At a glance</div><h3>Your Learning Plan</h3>
            <div class="stat"><div><b>${ST.length + 1}</b>stages</div><div><b>~${Math.round(totalWeeks / 4.3)}</b>months</div><div><b>${nProj}</b>projects</div><div><b>10–12</b>hrs / week</div></div>
            ${R.prereq ? `<p style="font-size:14px;margin:14px 0 0"><b>Prerequisites:</b> ${R.prereq}</p>` : ""}</div>
        </div>
        <h2>${esc(G.core.label)}</h2>${G.core.sub ? `<p style="color:#555;margin:0">${esc(G.core.sub)}</p>` : ""}<div class="cards">${grp("core")}</div>
        <h2>${esc(G.adv.label)}</h2>${G.adv.sub ? `<p style="color:#555;margin:0">${esc(G.adv.sub)}</p>` : ""}
        <div class="cards">${grp("adv")}<a class="card" href="#capstone"><div class="n">FINAL</div><h3>🏆 Capstone</h3><p>One flagship end-to-end project.</p></a></div>
        ${(R.refs || []).length ? `<h2>Reference</h2><p style="color:#555;margin:0">Cheat sheets to keep open while you learn.</p><div class="cards">${R.refs.map((r) => `<a class="card" href="#ref-${r.id}"><div class="n">REFERENCE</div><h3>📘 ${esc(r.title)}</h3><p>${esc(r.card || "")}</p></a>`).join("")}</div>` : ""}
        ${navBtns("home")}`;
      },
      rules() {
        return `<h1>How to Learn</h1>${navBtns("rules")}
        <div class="note green"><b>The golden rule</b>Watching tutorials is not progress. Every stage ends with projects, measured results and a short write-up.</div>
        <table class="w3"><tr><th style="width:40px">#</th><th>Rule</th><th>Why</th></tr>
        ${(R.rules || [
          ["Build from scratch first", "Write each concept by hand once, then use the library. You'll understand and debug it."],
          ["Measure everything", "Every project needs a baseline, metrics and a results table."],
          ["Master one stack", "Go deep on the \"Learn deeply\" column of the Tech Stack page before sampling others."],
          ["Projects over courses", "Spend about 60% of your time building and only 20% watching or reading."],
          ["Ship it", "README, tests, Docker and lessons learned for every must-build project."],
        ]).map((r, i) => `<tr><td>${i + 1}</td><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`).join("")}</table>
        <h2>Weekly Routine</h2>
        <div class="example"><h3>10–12 hours per week</h3><div class="inner"><b>60%</b> building projects &nbsp;·&nbsp; <b>20%</b> course / docs &nbsp;·&nbsp; <b>10%</b> reading (papers, blogs) &nbsp;·&nbsp; <b>10%</b> writing notes / blog</div></div>
        <div class="note green"><b>📚 Following a video course?</b>Use the <a href="course-map.html" style="font-weight:700;text-decoration:underline">Course Map</a> to see which stage matches each course module.</div>
        <div class="note yellow"><b>Important</b>Never use Walmart data, code or API keys in personal projects. At work, use approved tools and models only. Set spend limits on any paid API or cloud account.</div>
        ${navBtns("rules")}`;
      },
      stack() {
        return `<h1>Tech Stack</h1>${navBtns("stack")}
        <p>Libraries and frameworks by category. <b>Learn deeply</b> = master it. <b>Optional</b> = know it. <b>Skip</b> = don't spend time on it.</p>
        <table class="w3"><tr><th>Category</th><th>✅ Learn deeply</th><th>👀 Optional</th><th>⛔ Skip</th></tr>
        ${R.stack.map((r) => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td style="color:#a00">${esc(r[3])}</td></tr>`).join("")}</table>
        ${navBtns("stack")}`;
      },
      stage(i) {
        const s = ST[i], id = `stage-${i + 1}`, must = s.projects.filter((p) => p[0]).length;
        return `<h1>${esc(s.t)}</h1>${navBtns(id)}
        <div class="hero">
          <div class="l"><h3>Stage ${i + 1}</h3><p>${esc(s.goal)}</p>
            <button class="btn btn-green" onclick="document.getElementById('proj').scrollIntoView({behavior:'smooth'})">See projects ❯</button></div>
          <div class="r"><div class="eyebrow">Stage overview</div><h3>${esc(s.short)}</h3>
            <div class="stat"><div><b>${s.w}</b>week${s.w > 1 ? "s" : ""}</div><div><b>${s.learn.length}</b>topics</div><div><b>${must}</b>must-build</div></div></div>
        </div>
        <h2>What to Learn</h2>
        <div class="example"><h3>Topics (in order)</h3><div class="inner"><ol class="learn">${s.learn.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div></div>
        <h2>Libraries &amp; Frameworks</h2>
        <table class="w3"><tr><th style="width:160px">Type</th><th>Libraries</th></tr>
          <tr><td><b>✅ Learn deeply</b></td><td>${tags(s.use)}</td></tr>
          ${s.opt && s.opt.length ? `<tr><td><b>👀 Optional</b></td><td>${tags(s.opt)}</td></tr>` : ""}</table>
        <div class="note red"><b>⛔ Don't learn (skip)</b>${tags(s.skip)}</div>
        ${s.tip ? `<div class="note green"><b>💡 Tip</b>${esc(s.tip)}</div>` : ""}
        <h2 id="proj">Projects to Build</h2>
        ${s.projects.map(([m, t, d]) => `<div class="project ${m ? "must" : ""}"><h3>${esc(t)}<span class="badge">${m ? "★ Must build" : "Optional"}</span></h3><p>${esc(d)}</p></div>`).join("")}
        <div class="note yellow"><b>Done when</b>Every must-build project has a README, a results table (metrics, plus cost/latency where relevant), tests and is pushed to GitHub.</div>
        <div class="complete"><div><b>Finished this stage?</b><div style="font-size:14px;color:#555">Mark it complete to track your progress.</div></div>
          <button class="btn ${done.has(i) ? "btn-dark" : "btn-green"}" id="doneBtn">${done.has(i) ? "✓ Completed (undo)" : "Mark as complete"}</button></div>
        <hr>${navBtns(id)}`;
      },
      ref(r) {
        const cell = (v, j, sec) => {
          const t = String(v);
          if (/^(Must|Good|Aware)$/.test(t)) return `<span class="pri ${t.toLowerCase()}">${t === "Must" ? "★ Must" : t === "Good" ? "Good to know" : "Awareness"}</span>`;
          return j === 0 ? (sec.mono ? `<code class="api">${esc(t)}</code>` : `<b>${esc(t)}</b>`) : esc(t);
        };
        const hasPri = r.sections.some((x) => x.cols.includes("Priority"));
        return `<h1>${esc(r.title)}</h1>${navBtns("ref-" + r.id)}
        ${r.intro ? `<div class="note green"><b>How to use</b>${esc(r.intro)}</div>` : ""}
        ${hasPri ? `<p style="font-size:14px">Priority: <span class="pri must">★ Must</span> learn deeply &nbsp; <span class="pri good">Good to know</span> understand and use &nbsp; <span class="pri aware">Awareness</span> know what it is</p>` : ""}
        ${r.sections.map((sec) => `<h2>${esc(sec.h)}</h2>${sec.desc ? `<p style="color:#555;margin:0 0 6px">${esc(sec.desc)}</p>` : ""}
          <table class="w3"><tr>${sec.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>
          ${sec.rows.map((row) => `<tr>${row.map((v, j) => `<td>${cell(v, j, sec)}</td>`).join("")}</tr>`).join("")}</table>`).join("")}
        ${navBtns("ref-" + r.id)}`;
      },
      capstone() {
        const C = R.capstone;
        return `<h1>Capstone Project</h1>${navBtns("capstone")}
        <div class="note green"><b>Goal</b>${esc(C.goal || "One flagship, end-to-end project that proves mastery. It's your portfolio centerpiece.")}</div>
        <h2>Must Include</h2><div class="example"><div class="inner">${tags(C.req)}</div></div>
        <h2>Pick One Idea</h2>
        ${C.ideas.map(([t, d]) => `<div class="project must"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}
        <h2>Then Specialize</h2>
        <table class="w3"><tr><th>Track</th><th>Go deep on</th></tr>${C.tracks.map(([t, d]) => `<tr><td><b>${esc(t)}</b></td><td>${esc(d)}</td></tr>`).join("")}</table>
        ${navBtns("capstone")}`;
      },
      projects() {
        let rows = "";
        ST.forEach((s, i) => s.projects.forEach(([m, t, d]) => {
          rows += `<tr><td><a href="#stage-${i + 1}" style="color:var(--green);font-weight:600">${i + 1}. ${esc(s.short)}</a></td><td><b>${esc(t)}</b><br><span style="color:#555;font-size:14px">${esc(d)}</span></td><td>${m ? '<span style="color:var(--green);font-weight:700">★ Must</span>' : "Optional"}</td></tr>`;
        }));
        return `<h1>All Projects</h1>${navBtns("projects")}
        <p>Every project in one list. Build all <b>★ Must</b> projects; optional ones add depth.</p>
        <table class="w3"><tr><th style="width:170px">Stage</th><th>Project</th><th style="width:100px">Type</th></tr>${rows}
        <tr><td><a href="#capstone" style="color:var(--green);font-weight:600">🏆 Capstone</a></td><td><b>Flagship end-to-end project</b></td><td><span style="color:var(--green);font-weight:700">★ Must</span></td></tr></table>
        <div class="note green"><b>★ Want profile-level projects?</b>See <a href="portfolio.html" style="font-weight:700;text-decoration:underline">Portfolio Projects</a> for big-tech-grade builds with objectives, use cases and benefits.</div>
        ${navBtns("projects")}`;
      },
      resources() {
        return `<h1>Resources</h1>${navBtns("resources")}
        <table class="w3"><tr><th style="width:90px">Type</th><th>Resource</th><th>Use in</th></tr>
        ${R.resources.map((r) => `<tr><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td></tr>`).join("")}</table>
        <div class="note yellow"><b>Tip</b>Prefer official docs. Check tutorial dates, because libraries change fast.</div>
        ${nextSubj ? `<div class="note green"><b>Finished ${esc(R.title)}?</b>Continue with <a href="${nextSubj.file}" style="font-weight:700;text-decoration:underline">${nextSubj.emoji} ${nextSubj.label}</a>.</div>` : ""}
        ${navBtns("resources")}`;
      },
    };

    function route() {
      const id = location.hash.slice(1) || "home";
      let html, stage;
      if (id.startsWith("stage-")) { stage = +id.split("-")[1] - 1; html = ST[stage] ? pages.stage(stage) : pages.home(); if (!ST[stage]) stage = undefined; }
      else if (id.startsWith("ref-")) { const r = (R.refs || []).find((x) => "ref-" + x.id === id); html = r ? pages.ref(r) : pages.home(); }
      else html = (pages[id] && !["stage", "ref"].includes(id) ? pages[id] : pages.home)();
      $("#main").innerHTML = html;
      $("#right").innerHTML = rightPanel(stage);
      renderSide(PAGES.some((p) => p.id === id) ? id : "home");
      const b = $("#doneBtn");
      if (b) b.onclick = () => { done.has(stage) ? done.delete(stage) : done.add(stage); save(); route(); };
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", route);
    route();
  }

  if (window.ROADMAP) renderSubject(window.ROADMAP);
})();
