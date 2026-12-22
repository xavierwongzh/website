(() => {
"use strict";
// ---------- content (resume, transcript, GitHub and the current site) ----------
// projects with a koi palette swim in the pond; every project has its own detail page
const PROJECTS = [
  { id: "trading", title: "AI Paper Trading Bot", sub: "GPT vs Grok, long-term vs options", when: "Jun 2026 – Present", role: "Personal project",
    text: "A fully automated paper trading experiment that runs four Alpaca accounts side by side: a long-term strategy and an options swing strategy, each driven by GPT and by Grok.",
    detail: "The rule is simple: code decides, the model proposes. Every run builds one shared signal layer (technicals for about 60 names, VIX and regime, market internals, 13 sector ETFs and a three-lane options-flow scan), and both models see byte-identical prompts so the only variable is the model. Their proposals then pass through a hard risk gate before anything is placed. A Cloudflare Worker triggers the runs on GitHub Actions twice a trading day, with safeguards for missed runs and Telegram alerts when something goes wrong.",
    features: ["2×2 experiment: GPT and Grok × long-term and options swing, on separate paper accounts", "Long-term: buys near key moving averages with bullish flow, a DCA ladder on dips and profit harvesting", "Options: single-leg calls and puts, 30–90 days out, with a loss floor and time-based exits", "Risk gate: drawdown breakers, daily loss limit and a VIX-based risk-off regime", "Invariants enforced by tests, from identical prompts to no resting stop orders", "Supabase flow history and a read-only Next.js dashboard with Recharts"],
    outcomes: ["Runs hands-free on schedule, with every proposal, veto and order logged"],
    tags: ["Python", "LLMs", "Alpaca", "GitHub Actions", "Cloudflare Workers", "Supabase", "Next.js"],
    koi: ["#f2c230","#f5cd45","#f5cd45","#f7d65a","#f7d65a","#f5cd45","#f2c230","#f2c230"] },
  { id: "commonground", title: "CommonGround", sub: "Find places everyone can reach", when: "May 2026", role: "Personal project",
    text: "A travel-time explorer that helps groups find meetup spots, offices and amenities reachable from everyone's starting point.",
    detail: "Add any address, postcode or landmark, pick a travel mode and a time band, and CommonGround draws each person's reachable area as an isochrone, then finds where they all overlap. Places inside the shared zone can be filtered by category or searched freely, from coworking spaces to kway chap.",
    features: ["Public transport, walking, cycling and driving", "Time bands from 10 to 180 minutes", "Multi-location overlap with Turf.js polygon intersection", "Place discovery and free-text search inside the shared zone"],
    outcomes: ["Live and usable anywhere in the world, starting from Singapore"],
    tags: ["Next.js", "TypeScript", "Google Maps", "TravelTime API", "Turf.js"],
    links: [["Live demo", "https://commonground-inky.vercel.app/"], ["GitHub", "https://github.com/xavierwongzh/CommonGround"]],
    koi: ["#f3efe8","#1f1d22","#f3efe8","#1f1d22","#1f1d22","#f3efe8","#1f1d22","#f3efe8"] },
  { id: "odiocheck", title: "OdioCheck", sub: "Deepfake voice detection", when: "Jan – Apr 2026", role: "Artificial Intelligence (50.021)",
    text: "An AI system that flags deepfake voices, aimed at the rising number of audio deepfake scams.",
    detail: "We trained four detectors on the multilingual MLAAD-tiny dataset: a Wav2Vec 2.0 baseline, an AASIST graph baseline on mel-spectrograms, a CQCC CNN baseline, and a custom model that fuses Wav2Vec 2.0 and CQCC features through bidirectional cross-attention and a graph transformer. A FastAPI web app compares all four side by side on any uploaded clip.",
    features: ["Three baselines plus a custom cross-attention fusion model", "ROC-AUC comparison across all models", "Upload WAV, MP3, OGG or M4A for side-by-side predictions"],
    tags: ["PyTorch", "Wav2Vec 2.0", "AASIST", "FastAPI"],
    links: [["GitHub", "https://github.com/xavierwongzh/OdioCheck"]] },
  { id: "revine", title: "ReVine", sub: "AI meme-to-video generation", when: "Oct 2025", role: "Cursor Hackathon Singapore",
    text: "Upload a photo of your face and ReVine stars you in a classic Vine meme, using reference-to-video generation.",
    detail: "Built during the hackathon, ReVine orchestrates several AI tools for research, prompting and rapid prototyping. Video generation models run on fal, with Supabase handling authentication and media storage, and the front end prototyped with Vercel v0.",
    features: ["Face reference upload and meme template selection", "Reference-to-video workflow with prompt iteration", "Supabase authentication and media storage"],
    outcomes: ["2nd place, Cursor Hackathon Singapore (fal track)"],
    tags: ["Generative AI", "fal", "Supabase", "Vercel v0"],
    links: [["Open ReVine", "https://revine-sigma.vercel.app/"], ["GitHub", "https://github.com/hunchongtan/revine"], ["Video", "https://youtu.be/lHktWx5rvhc"]],
    koi: ["#f4efe6","#d8361e","#d8361e","#f4efe6","#f4efe6","#d8361e","#f4efe6","#f4efe6"] },
  { id: "duby", title: "DUBY (Duty Buddy)", sub: "Optimization-driven nurse rostering", when: "Sep 2025 – Apr 2026", role: "Capstone · St Andrew's Community Hospital",
    text: "Nurse rostering at the ward took nurse managers more than three hours every cycle. DUBY generates compliant, fair 14-day rosters for Registered Nurses, Enrolled Nurses and Healthcare Assistants in minutes.",
    detail: "The core engine is a mixed-integer linear program in Python (Pyomo) that allocates shifts while respecting coverage, rest rules, leave requests and fairness for weekend and night shifts. CP-SAT acts as a fallback solver, so the system always produces a usable roster even when the main model cannot.",
    features: ["Coverage, labour-rule and rest-rule constraints for multi-role wards, with MOH guidelines written as model constraints", "Fairness controls for weekends and night shifts", "Leave requests built into the model", "CP-SAT fallback that guarantees a usable roster",
      "Colour-coded roster view where managers can reassign shifts in a few clicks", "Staffing overview that flags understaffed and overstaffed shifts", "Request portal where staff submit leave and shift preferences and see approvals right away"],
    outcomes: ["Piloted at Ward 6, St Andrew's Community Hospital", "Rostering time cut from over 3 hours to under 15 minutes per cycle (91.7% less)", "Every generated roster complies with the ward's staffing rules", "Commended by both nurse managers", "Presented at INSPIRE CON 2026 by a team of seven"],
    tags: ["Python", "Pyomo", "MILP", "CP-SAT", "Workforce Scheduling"],
    video: "Nj80QaTULgM", poster: "duby",
    links: [["Video", "https://youtu.be/Nj80QaTULgM"], ["Poster (PDF)", "/koi-valley/posters/duby-poster.pdf"]],
    koi: ["#f08a24","#f39a2e","#f39a2e","#f6a83a","#f6a83a","#f39a2e","#f08a24","#f08a24"] },
  { id: "runway", title: "San Diego Airport Simulation", sub: "Runway and surface operations at KSAN", when: "Sep – Dec 2025", role: "Airport Systems Modelling and Simulation",
    text: "A discrete-event study of one of the world's busiest single-runway airports, testing which operational changes actually move throughput.",
    detail: "I processed real flight movement data from Flightradar24, cleaned and structured it in R, and turned it into demand scenarios for discrete-event simulation in CAST. Strategies such as taxiway restrictions, departure queue management, runway exit configurations and reduced wake-turbulence separations were compared side by side.",
    features: ["Demand scenarios built from real Flightradar24 movements", "CAST models of runway and surface operations", "Policy comparison through throughput and delay propagation"],
    outcomes: ["Found that ground layout constraints, not separations, were the main bottleneck", "Challenged the assumption that reduced wake-turbulence separations would meaningfully raise throughput"],
    tags: ["CAST", "R", "Discrete-Event Simulation", "Aviation"],
    koi: ["#1d1b1f","#d33a22","#f2ece2","#1d1b1f","#d33a22","#1d1b1f","#f2ece2","#1d1b1f"],
    links: [["Slides", "https://www.canva.com/design/DAG4QocqLQY/aZCQcYlf71RBD42a7JaHoQ/view"]] },
  { id: "pillsnap", title: "PillSnap", sub: "AI-powered pill identification", when: "Aug – Sep 2025", role: "SGHackItRX 2025",
    text: "Snap one photo of several pills and PillSnap detects, crops and identifies each of them for clinicians and pharmacists.",
    detail: "Manual pill identification during medication reconciliation is slow and error-prone. PillSnap's computer vision pipeline finds every pill in an image, crops it and matches it, so healthcare professionals spend less time looking things up.",
    features: ["Multi-pill capture with automatic detection and cropping", "Computer vision identification pipeline", "Workflow shaped around medication reconciliation"],
    outcomes: ["1st Runner-Up, SGHackItRX 2025"],
    tags: ["Computer Vision", "Healthcare AI"],
    links: [["Open PillSnap", "https://pill-snap.vercel.app/"], ["Devpost", "https://devpost.com/software/pillsnap-instant-ai-pill-identifier-for-hcps"], ["GitHub", "https://github.com/hunchongtan/PillSnap"], ["Video", "https://youtu.be/SS0_JtjGJcg"]],
    koi: ["#d42a1f","#f6f2ea","#f6f2ea","#f6f2ea","#f6f2ea","#f6f2ea","#f6f2ea","#f6f2ea"] },
  { id: "pump", title: "Pump Protocol", sub: "Agent-based petrol station simulation", when: "Jan – Apr 2025", role: "Simulation Modelling and Analysis (40.015)",
    text: "An interactive agent-based simulation of a petrol station that shows how arrivals, pumps, staffing and price affect waits and profit.",
    detail: "Cars arrive, queue, fuel, pay and leave in an animated station. Sliders change arrival and departure probability, fuel price and animation speed, while dropdowns set 2 to 24 pumps and 1 to 3 attendants. Live metrics and charts track rejections, time in system and cumulative profit.",
    features: ["Interactive what-if controls", "Live KPIs: rejection rate, pump duration, time in system, fuel per car", "Rejection-rate and profit charts built with D3"],
    tags: ["JavaScript", "D3", "Agent-Based Modelling"],
    links: [["Live demo", "https://pump-protocol-rho.vercel.app/"], ["Video", "https://youtu.be/eP6PW0RAqck"], ["GitHub", "https://github.com/xavierwongzh/pump-protocol"]] },
  { id: "derma", title: "DermaCare", sub: "AI dermatology assistant for GPs", when: "Jan – Mar 2025", role: "InterSystems challenge",
    text: "Helps general practitioners make faster, more confident preliminary skin assessments, while the GP stays in charge of the diagnosis.",
    detail: "A GP uploads a photo and the patient's history. DermaCare runs an image vector search over about 20,000 DermNet images in InterSystems IRIS and returns likely conditions with explainable evidence. Low-risk, high-confidence cases can be treated on the spot, and high-risk or uncertain ones get a fast specialist referral.",
    features: ["Hybrid analysis of image and patient history", "IRIS vector search over about 20,000 reference images", "Referral path for high-risk or low-confidence cases"],
    tags: ["Healthcare AI", "Vector Search", "InterSystems IRIS", "Next.js"],
    links: [["Open DermaCare", "https://dermacare-gilt.vercel.app/"], ["Video", "https://youtu.be/aN6GkPjVOqg"], ["GitHub", "https://github.com/rappleit/dermacare"]] },
  { id: "queue", title: "Queue Optima", sub: "Queueing policy for airport immigration", when: "May – Aug 2024", role: "Engineering Systems Architecture · Manufacturing and Service Operations",
    text: "A prescriptive analytics tool that compares immigration queue policies at Los Angeles International Airport.",
    detail: "Built on an M/M/k model, Queue Optima compares a unified queue, a double queue and a priority queue, and how counters are split between U.S. citizens and other passengers. The aim was to cut waits for citizens while staying fair to everyone else. Weighing queue psychology, we recommended the double queue.",
    features: ["Three queue policies under one M/M/k framework", "Counter allocation experiments", "R Shiny web app with interactive charts"],
    tags: ["R", "Shiny", "Queueing Theory", "Aviation"],
    links: [["Poster", "https://www.canva.com/design/DAGKddFkkX8/XL780SzpzexyzLDrUPcGFg/view"], ["Slides", "https://www.canva.com/design/DAGL70KG5sw/Xip9rGFI0BsoF5dIO5NMkw/view"], ["GitHub", "https://github.com/xavierwongzh/The_Cabin_Crew"]] },
  { id: "inventory", title: "Inventory Planning Management", sub: "Forecasting and BOM planning dashboards", when: "Jan – Apr 2024", role: "With Tai Sin Electric",
    text: "Demand forecasting and Power BI dashboards to give an electrical manufacturer better inventory visibility.",
    detail: "I analysed transactional and product data to find demand patterns and seasonality, then built dashboards that track inventory health, demand trends and operational KPIs for faster procurement and production decisions.",
    features: ["Inventory health and demand-trend dashboards", "KPIs defined with stakeholders"],
    tags: ["Power BI", "DAX", "Forecasting"],
    links: [["Poster", "https://www.canva.com/design/DAHDovNwAfk/MG_XvoYx8bV8uU8TmfqQXg/view"]] },
  { id: "hive", title: "Hive", sub: "iOS app for interest communities", when: "Sep 2023", role: "SUTD-SP SwiftUI Nano Academy",
    text: "An iOS app that helps people in Singapore find like-minded people, join interest groups and start outings together.",
    detail: "Users join a Hive (a community), take part in Buzzes (events), and can initiate their own of either. Built in SwiftUI as a five-person team.",
    tags: ["SwiftUI", "iOS"],
    links: [["GitHub", "https://github.com/hunchongtan/hive"]] },
  { id: "zenpresso", title: "Zenpresso Excelsa", sub: "A 3D and AI take on the Nespresso Pixie", when: "Sep – Dec 2023", role: "Product design",
    text: "A conceptual redesign of the Nespresso Pixie that blends Rhino 3D modelling with generative AI exploration.",
    detail: "We remodelled the Pixie in Rhinoceros 7 and used Stable Diffusion with ControlNet to explore bold forms, iterating quickly from sketches to detailed 3D renders.",
    tags: ["Rhino 3D", "Stable Diffusion", "ControlNet"],
    links: [["Slides", "https://drive.google.com/file/d/1FN9sMkdg6MKLbiz1Ly81GE2ThJcx5KRs/view"], ["Video", "https://youtu.be/wSFtRAlQ3Yg"]] },
  { id: "catture", title: "Catture il Momento", sub: "A light installation for the walk home", when: "Jan – Apr 2023", role: "Design thinking",
    text: "Projected lights that turn the 200 m walk from Changi City Point to the MRT into a small moment worth remembering.",
    detail: "We surveyed the route, built 1:1 physical prototypes and virtual site transformations, and tested the experience with real commuters.",
    tags: ["Design Thinking", "Prototyping"] },
];
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const entry = (t, c, d, body) => `<div class="entry"><h3>${t}</h3><div class="meta">${c} · ${d}</div>${body || ""}</div>`;
const list = items => items && items.length ? `<ul class="ticks">${items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : "";
const PLACES = {
  about: { eyebrow: "The cabin", title: "About", html: () => `
    <p>I'm Xavier, an Engineering Systems and Design graduate from the Singapore University of Technology and Design (SUTD), with tracks in aviation and in business analytics and operations research, and a minor in AI.</p>
    <p>I like problems where real operations meet hard constraints: how airports, hospitals and businesses keep running when time, people and capacity are tight. I build optimization models, simulations, dashboards and automated pipelines that help people make those calls with confidence. One of them, a Power BI alternative to an SAP enhancement, saved Razer $2M.</p>
    <p>I'm also a vibe coder at heart. This island, a travel-time explorer and an LLM-assisted trading system are some of the things I've built because I was curious.</p>
    <div class="entry"><h3>Toolkit</h3>
      <p class="muted"><b>Programming and data:</b> Python, SQL, R, DAX, Power Query</p>
      <p class="muted"><b>Analysis and ML:</b> statistical analysis, machine learning, forecasting</p>
      <p class="muted"><b>Optimization:</b> Pyomo, Gurobi, LP and MILP modelling, simulation (CAST)</p>
      <p class="muted"><b>BI and automation:</b> Power BI, Power Automate, UiPath, Google Apps Script</p></div>
    <p><button class="chip" data-open="projects">See my projects</button> <a class="chip" href="/koi-valley/Xavier-Wong-Resume.pdf" target="_blank" rel="noopener">My resume (PDF)</a> <button class="chip" data-open="contact">Get in touch</button></p>` },
  experience: { eyebrow: "The pavilion", title: "Experience", html: () => [
      entry("Data Analyst Intern", "Razer (Asia-Pacific)", "Aug 2024 – Jan 2025", list([
        "Proposed a Power BI alternative to a SAP feature enhancement, saving the company $2M",
        "Built automated data pipelines with Power Automate for SFTP uploads, SharePoint distribution and scheduled email reports, improving data transfer efficiency by 25%",
        "Built and maintained 12+ Power BI dashboards across revenue, marketing and product views, including a staggered refresh workaround for near real-time Black Friday monitoring",
        "Kickstarted ML adoption in the e-commerce team with RFM segmentation of high- and low-value customers",
        "Migrated materialised views to dbt tables and documented workflows for the wider team"])),
      entry("Undergraduate Teaching Assistant", "SUTD · 10.013 Modelling and Analysis", "Sep – Dec 2023", list([
        "Guided students through mathematical modelling and problem solving in university calculus",
        "Supported lesson planning, assessments and one-on-one consultations"])),
      entry("Robotic Process Automation Specialist", "Republic of Singapore Navy", "Jan 2021 – Sep 2022 · May – Jul 2023", list([
        "Built UiPath automation bots that removed repetitive admin such as batch data entry and form filling",
        "Developed a Telegram bot that streamlined communication between units and the personnel hub, removing walk-ins and phone calls for routine queries",
        "Drafted business cases for process transformation and coached servicemen in RPA"])),
      entry("Program Director", "SUTD Makerspace", "Sep 2022 – Mar 2023", list([
        "Ran Cardboard Automata and Acrylic Lamp workshops and an air hockey table build",
        "Organised the Fifth Row showcase booth at SUTD Open House 2023"])),
      entry("Research Intern", "Transforma Robotics", "Oct 2019 – Mar 2020", list([
        "Researched LiDAR and SLAM, and integrated SLAM data into a mobile application"])),
    ].join("") },
  education: { eyebrow: "The shrine on the hill", title: "Education", html: () => [
      entry("Bachelor of Engineering (Engineering Systems and Design)", "Singapore University of Technology and Design", "Sep 2022 – May 2026", `
        <p><b>Honours with Distinction</b></p>
        <p class="muted"><b>Specialisation tracks:</b> Aviation; Business Analytics and Operations Research</p>
        <p class="muted"><b>Minors:</b> Artificial Intelligence; Design, Technology and Society</p>
        <p class="muted"><b>Selected modules:</b> Optimization, Advanced Topics in Optimization, Simulation Modelling and Analysis, Airport Systems Modelling and Simulation, Airport Systems Planning and Design, Statistical and Machine Learning, Stochastic Modelling, Game Theory, Algorithms, Artificial Intelligence</p>
        <p class="muted"><b>Capstone:</b> DUBY, nurse rostering with St Andrew's Community Hospital</p>
        <p class="muted"><b>Beyond class:</b> Makerspace Program Director, SUTD Organisation of Autonomous Robotics, Korean Language Enrichment Club, cross-cultural trip to Universitas Gadjah Mada (2024)</p>`),
      entry("Diploma in Mechatronics Engineering with Merit", "Temasek Polytechnic", "Apr 2017 – Apr 2020", `
        <p class="muted"><b>Diploma Plus:</b> Psychology, a minor-style certificate taken alongside the diploma</p>
        <p class="muted"><b>Awards:</b> Bronze Course Medal; Director's List in every academic year</p>`),
      entry("Polytechnic Foundation Programme", "Temasek Polytechnic", "Apr 2016 – Mar 2017", `<p class="muted">Mechatronics and Aerospace Engineering</p>`),
    ].join("") },
  contact: { eyebrow: "The lantern post", title: "Say hello", html: () => `
    <p>Open to roles in aviation, optimization and analytics. I'm always happy to chat about airports, scheduling problems or something fun you're building.</p>
    <div class="copyrow"><code>xavierwongzh@gmail.com</code><button class="chip" id="copyMail">Copy</button></div>
    <p><a href="mailto:xavierwongzh@gmail.com">Email</a> · <a href="https://www.linkedin.com/in/xavierwongzh" target="_blank" rel="noopener">LinkedIn</a> · <a href="https://github.com/xavierwongzh" target="_blank" rel="noopener">GitHub</a> · <a href="/koi-valley/Xavier-Wong-Resume.pdf" target="_blank" rel="noopener">Resume (PDF)</a></p>` },
  projects: { eyebrow: "The koi pond", title: "Projects", html: () => `
    <p class="muted">The koi in the pond are my featured projects. Tap one in the water, or pick any project below to read more.</p>
    <div class="projgrid">${PROJECTS.map(p => `<button class="proj" data-proj="${p.id}"><strong>${esc(p.title)}</strong><span class="psub">${esc(p.sub)}</span><span class="pwhen">${p.when}${p.koi ? " · in the pond" : ""}</span></button>`).join("")}</div>` },
};

// ---------- drawer ----------
const drawer = document.getElementById("drawer");
const dTitle = document.getElementById("dTitle"), dEyebrow = document.getElementById("dEyebrow"), dBody = document.getElementById("dBody");
let lastFocus = null;
function openDrawer(eyebrow, title, html) {
  dEyebrow.textContent = eyebrow; dTitle.textContent = title; dBody.innerHTML = html;
  dBody.scrollTop = 0; drawer.dataset.view = "";
  lastFocus = document.activeElement;
  document.body.classList.add("drawer-open");
  drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false");
  document.getElementById("dClose").focus({ preventScroll: true });
}
function closeDrawer() {
  camFocus.on = false; document.body.classList.remove("focused");
  document.body.classList.remove("drawer-open");
  drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true");
  dBody.querySelector("iframe.video")?.remove(); // closing the card stops a playing video
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
function focusOn(key) {
  const m = MARKS.find(q => q.key === key);
  const t = m ? [m.i + 0.5, m.j + 0.5, m.h + 0.8] : key === "projects" ? [LAKE.cx, LAKE.cy, WATER_H] : null;
  if (!t) return;
  [camFocus.tx, camFocus.ty, camFocus.th] = t;
  // coming from the overview, start right on the new place; between places, glide across
  if (camFocus.amt < 0.05) [camFocus.x, camFocus.y, camFocus.h] = t;
  camFocus.on = true; document.body.classList.add("focused");
}
function openPlace(key) { const p = PLACES[key]; focusOn(key); openDrawer(p.eyebrow, p.title, p.html()); }
const BANNERS = new Set(["hive", "commonground", "odiocheck", "duby", "runway", "revine", "pillsnap", "pump", "derma", "queue", "inventory", "zenpresso"]);
function openProject(id) {
  const p = PROJECTS.find(x => x.id === id); if (!p) return;
  const k = koi.find(f => f.p === p); if (k) { k.excite = 2.5; }
  focusOn("projects");
  openDrawer(`${p.when} · ${p.role}`, p.title, `
    <p><button class="chip" data-open="projects">← All projects</button></p>
    ${BANNERS.has(p.id) ? `<img class="banner" src="/koi-valley/banners/${p.id}.jpg" alt="${esc(p.title)} banner" width="900" height="270" loading="lazy">` : ""}
    <p class="lede">${esc(p.sub)}</p>
    <p>${esc(p.text)}</p>
    ${p.detail ? `<p class="muted">${esc(p.detail)}</p>` : ""}
    ${p.video ? `<div class="vbox"><button class="video" data-video="${p.video}" aria-label="Play the ${esc(p.title)} video"
      style="background-image:url('https://i.ytimg.com/vi/${p.video}/hqdefault.jpg')"><span class="play"></span></button></div>` : ""}
    ${p.poster ? `<a class="poster" href="/koi-valley/posters/${p.poster}-poster.pdf" target="_blank" rel="noopener">
      <img src="/koi-valley/posters/${p.poster}.jpg" alt="${esc(p.title)} poster" width="600" height="850" loading="lazy">
      <span><strong>Project poster</strong><span>The whole project on one page: the problem, how DUBY works and the results.</span><em>Open the PDF ↗</em></span></a>` : ""}
    ${p.features ? `<div class="entry"><h3>What it does</h3>${list(p.features)}</div>` : ""}
    ${p.outcomes ? `<div class="entry"><h3>Outcomes</h3>${list(p.outcomes)}</div>` : ""}
    <div class="pills">${p.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>
    ${p.links ? `<p class="links">${p.links.map(([l, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(l)} ↗</a>`).join("")}</p>` : ""}`);
  drawer.dataset.view = "project";
}
// touch gestures: on phones the drawer is a bottom sheet that a downward swipe closes
// (from the header, or from the body once it is scrolled to the top); on a project page
// a swipe to the right goes back to the projects list
const sheetMQ = matchMedia("(max-width: 640px)");
let sw = null;
function swipeReset(el, animate) {
  el.style.transition = animate ? "" : "none";
  el.style.transform = ""; el.style.opacity = "";
  if (!animate) { void el.offsetWidth; el.style.transition = ""; }
}
drawer.addEventListener("touchstart", e => {
  if (e.touches.length !== 1 || !drawer.classList.contains("open")) { sw = null; return; }
  const t = e.touches[0];
  sw = { x: t.clientX, y: t.clientY, t: performance.now(), axis: null, dx: 0, dy: 0,
    fromTop: !!e.target.closest(".drawer header") || dBody.scrollTop <= 0 };
}, { passive: true });
drawer.addEventListener("touchmove", e => {
  if (!sw) return;
  const t = e.touches[0]; sw.dx = t.clientX - sw.x; sw.dy = t.clientY - sw.y;
  if (!sw.axis) {
    if (Math.hypot(sw.dx, sw.dy) < 4) return;
    if (Math.abs(sw.dy) > Math.abs(sw.dx) * 1.2 && sw.dy > 0 && sw.fromTop && sheetMQ.matches) sw.axis = "y";
    else if (Math.abs(sw.dx) > Math.abs(sw.dy) * 1.2 && sw.dx > 0 && drawer.dataset.view === "project") sw.axis = "x";
    else { sw = null; return; }
  }
  e.preventDefault();
  if (sw.axis === "y") { drawer.style.transition = "none"; drawer.style.transform = `translateY(${Math.max(0, sw.dy)}px)`; }
  else { const d = Math.max(0, sw.dx); dBody.style.transition = "none"; dBody.style.transform = `translateX(${d}px)`; dBody.style.opacity = String(1 - Math.min(0.6, d / 400)); }
}, { passive: false });
function swipeEnd() {
  if (!sw || !sw.axis) { sw = null; return; }
  const dt = Math.max(1, performance.now() - sw.t), g = sw; sw = null;
  if (g.axis === "y") {
    if (g.dy > Math.min(120, drawer.offsetHeight * 0.25) || g.dy / dt > 0.5) { swipeReset(drawer, true); closeDrawer(); }
    else swipeReset(drawer, true);
  } else if (g.dx > 90 || g.dx / dt > 0.5) {
    openPlace("projects");
    // the list slides in from the left, as if the project page was pushed off to the right
    dBody.style.transition = "none"; dBody.style.transform = "translateX(-28px)"; dBody.style.opacity = "0";
    void dBody.offsetWidth;
    dBody.style.transition = "transform .28s cubic-bezier(.2,.8,.2,1), opacity .28s ease"; dBody.style.transform = ""; dBody.style.opacity = "";
  } else {
    dBody.style.transition = "transform .25s ease, opacity .25s ease"; dBody.style.transform = ""; dBody.style.opacity = "";
  }
}
drawer.addEventListener("touchend", swipeEnd);
drawer.addEventListener("touchcancel", swipeEnd);
document.getElementById("dClose").addEventListener("click", closeDrawer);
document.addEventListener("keydown", e => { if (e.key === "Escape" && drawer.classList.contains("open")) closeDrawer(); });
dBody.addEventListener("click", e => {
  const pr = e.target.closest("[data-proj]"); if (pr) return openProject(pr.dataset.proj);
  const op = e.target.closest("[data-open]"); if (op) return openPlace(op.dataset.open);
  // the YouTube player only loads (from the no-cookie domain) once the visitor presses play
  const vb = e.target.closest("[data-video]");
  if (vb) {
    const f = document.createElement("iframe");
    f.className = "video";
    f.src = `https://www.youtube-nocookie.com/embed/${vb.dataset.video}?autoplay=1&rel=0&playsinline=1`;
    f.title = vb.getAttribute("aria-label").replace("Play the ", "");
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    return vb.replaceWith(f);
  }
  if (e.target.id === "copyMail") {
    const btn = e.target, mail = "xavierwongzh@gmail.com";
    const done = () => { btn.textContent = "Copied"; setTimeout(() => btn.textContent = "Copy", 1600); };
    try { navigator.clipboard.writeText(mail).then(done, () => selectMail()); } catch (_) { selectMail(); }
  }
});
function selectMail() { const c = dBody.querySelector("code"); const r = document.createRange(); r.selectNodeContents(c); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }

// ---------- time of day ----------
// light on the island: [hour, light, tint r,g,b]
const KEYS = [
  [0,    0.40, [0.6, 0.68, 1.0]],
  [5.0,  0.42, [0.64, 0.66, 1.0]],
  [6.0,  0.55, [0.95, 0.78, 0.82]],
  [7.0,  0.82, [1.08, 0.9, 0.78]],
  [9.5,  0.98, [1.0, 0.98, 0.94]],
  [13,   1.08, [1.0, 1.0, 1.0]],
  [16.5, 1.0,  [1.06, 0.96, 0.84]],
  [18.2, 0.80, [1.12, 0.8, 0.66]],
  [19.2, 0.52, [0.8, 0.68, 0.9]],
  [20.3, 0.44, [0.62, 0.68, 1.0]],
  [24,   0.40, [0.6, 0.68, 1.0]],
];
// the sky: [hour, four colours from the top of the sky down to the horizon]
// Twilight follows the "sky hours" cards (astronomical dawn, blue hour, first light, dusk violet, midnight),
// placed on the island's own clock (sun up at 06:00, down at 19:00). Daytime keeps the island's blues.
// Golden hour and sunset keep a blue-violet top over a warm horizon so the sky stays calm behind the trees.
const SKY = [
  [0,     "#04060f", "#0a1024", "#14213f", "#22355e"], // midnight
  [3.9,   "#04060f", "#0a1024", "#14213f", "#22355e"],
  [4.9,   "#0b1026", "#1b2350", "#3a3f7a", "#6e5a93"], // astronomical dawn
  [5.5,   "#1e2a5a", "#3e5a9a", "#8fa6cf", "#d7c3d3"], // blue hour
  [6.1,   "#4b5e9c", "#a58cb8", "#f2a7a0", "#ffd3a5"], // first light
  [7.3,   "#5c8cc8", "#93b4dc", "#dcd5d6", "#f6dcb8"], // morning, haze lifting
  [9.5,   "#5fa8e6", "#88c0ec", "#b6d8f0", "#ddeef6"],
  [13,    "#3d92e2", "#64aaea", "#a7cff2", "#e9f5fc"], // high noon
  [16.2,  "#6aa1d6", "#a6c0da", "#e4d5b4", "#f4cc94"], // afternoon gold
  [17.7,  "#5576b2", "#9b9cc4", "#ebb387", "#f5a35c"], // golden hour
  [18.55, "#4a5394", "#8a6a9c", "#df7a6a", "#f7aa60"], // sunset
  [19.25, "#141b3d", "#3d2c6b", "#8c4f8e", "#e58a86"], // dusk violet
  [20.1,  "#0c1232", "#1b2252", "#33386e", "#57497c"],
  [21.4,  "#04060f", "#0a1024", "#14213f", "#22355e"], // midnight
  [24,    "#04060f", "#0a1024", "#14213f", "#22355e"],
];
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const SKYC = SKY.map(k => [k[0], k.slice(1).map(hex)]);
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function keyAt(T, h) {
  let i = 0; while (i < T.length - 2 && h >= T[i + 1][0]) i++;
  const a = T[i], b = T[i + 1], t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
  return [a, b, t * t * (3 - 2 * t)];
}
function sky(h) {
  const [a, b, s] = keyAt(KEYS, h), [p, q, u] = keyAt(SKYC, h);
  const stops = p[1].map((c, k) => lerp3(c, q[1][k], u));
  return { stops, top: stops[0], bot: stops[3], light: lerp(a[1], b[1], s), tint: lerp3(a[2], b[2], s) };
}
function phaseName(h) {
  if (h < 5) return "Deep night"; if (h < 6.3) return "Before dawn"; if (h < 8) return "Sunrise";
  if (h < 11.5) return "Morning"; if (h < 14.5) return "Midday"; if (h < 17.3) return "Afternoon";
  if (h < 18.9) return "Golden hour"; if (h < 20.2) return "Dusk"; return "Night";
}
// while the WebGL ink recorder is listening, colours stay plain numbers instead of CSS strings
let INKON = false;
const rgb = c => INKON ? c : `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const rgba = (c, a) => INKON ? [c[0], c[1], c[2], a] : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

let live = true, hourNow = 12, S = sky(12);
const slider = document.getElementById("hour"), liveBtn = document.getElementById("live");
function localHour() { const d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; }
function fmt(h) { h = ((h % 24) + 24) % 24; const H = Math.floor(h), M = Math.floor((h - H) * 60); return `${String(H).padStart(2, "0")}:${String(M).padStart(2, "0")}`; }
// alpenglow: the peak blushes pink just after sunrise and just after sunset, while the valley is already in shade
let ALPEN = 0;
const alpenglow = h => Math.max(Math.exp(-(((h - 6.5) / 0.55) ** 2)), Math.exp(-(((h - 18.9) / 0.6) ** 2)));
function setHour(h, fromSlider) {
  hourNow = ((h % 24) + 24) % 24; S = sky(hourNow); ALPEN = alpenglow(hourNow);
  if (!fromSlider) slider.value = hourNow.toFixed(2);
  document.getElementById("clockTime").textContent = fmt(hourNow);
  document.getElementById("clockPhase").textContent = phaseName(hourNow);
  const night = S.light < 0.62;
  document.documentElement.dataset.phase = night ? "night" : "day";
  document.documentElement.style.setProperty("--sky-ink", night ? "#f3ead9" : "#1f2a3a");
  document.documentElement.style.setProperty("--sky-ink-soft", night ? "rgba(243,234,217,.75)" : "rgba(31,42,58,.72)");
  document.body.style.background = rgb(S.top);
  dirty = true;
}
let lastScrub = 0;
function scrubTo(h) { live = false; tween = null; lastScrub = performance.now(); liveBtn?.setAttribute("aria-pressed", "false"); setHour(h); markChips(); }
slider.addEventListener("input", () => scrubTo(+slider.value));
// endless scrub: dragging past either end wraps around and keeps going
let scrub = null;
slider.addEventListener("pointerdown", e => {
  e.preventDefault(); slider.focus(); slider.setPointerCapture(e.pointerId);
  const r = slider.getBoundingClientRect();
  scrub = { id: e.pointerId, x: e.clientX, w: r.width, h: clamp((e.clientX - r.left) / r.width, 0, 1) * 24 };
  scrubTo(scrub.h);
});
slider.addEventListener("pointermove", e => { if (scrub && e.pointerId === scrub.id) scrubTo(scrub.h + (e.clientX - scrub.x) / scrub.w * 24); });
const endScrub = e => { if (scrub && e.pointerId === scrub.id) scrub = null; };
slider.addEventListener("pointerup", endScrub); slider.addEventListener("pointercancel", endScrub);
slider.addEventListener("keydown", e => {
  const step = e.shiftKey ? 1 : 0.25;
  if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); scrubTo(hourNow + step); }
  else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); scrubTo(hourNow - step); }
});
liveBtn?.addEventListener("click", () => { live = true; liveBtn?.setAttribute("aria-pressed", "true"); setHour(localHour()); markChips(); });
document.querySelectorAll(".chip[data-h]").forEach(b => b.addEventListener("click", () => {
  live = false; liveBtn?.setAttribute("aria-pressed", "false"); tweenTo(+b.dataset.h); markChips(b);
}));
function markChips(active) { document.querySelectorAll(".chip[data-h]").forEach(b => b.setAttribute("aria-pressed", b === active ? "true" : "false")); }
let tween = null;
function tweenTo(target) {
  let d = target - hourNow; if (d > 12) d -= 24; if (d < -12) d += 24;
  tween = { from: hourNow, d, t0: performance.now(), dur: reduceMotion ? 1 : 1400 };
}
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- terrain: a smooth heightfield sampled on a jittered polar mesh ----------
const N = 18;
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647, (seed - 1) / 2147483646);
const hash = (i, j) => { const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
const mixC = (a, b, t) => lerp3(a, b, clamp(t, 0, 1));
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const LAKE = { cx: 12.0, cy: 12.2, rx: 2.8, ry: 2.4 };
const lakeD = (x, y) => ((x - LAKE.cx) / LAKE.rx) ** 2 + ((y - LAKE.cy) / LAKE.ry) ** 2;
const WATER_H = 1.25;
const ICX = 8.7, ICY = 8.7;
const rimR = a => 8.7 + 0.7 * Math.sin(3 * a + 1) + 0.35 * Math.sin(5 * a + 2);
const PEAKS = [[8.7, 8.5, 9.0, 2.3], [6.5, 7.2, 2.4, 1.3], [10.3, 6.6, 2.0, 1.2], [7.0, 10.6, 1.2, 1.1]];
const RIVER_PATH = [[7.7, 9.5], [7.9, 10.4], [8.4, 11.2], [9.1, 11.8], [10.0, 12.1], [10.6, 12.2]];
const RSEG = RIVER_PATH.slice(1).map((p, k) => { const a = RIVER_PATH[k]; return [a, p, Math.hypot(p[0] - a[0], p[1] - a[1])]; });
const RLEN = RSEG.reduce((s, q) => s + q[2], 0);
function riverInfo(x, y) {
  let best = 1e9, s = 0, acc = 0;
  for (const [a, b, l] of RSEG) {
    const t = clamp(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (l * l), 0, 1);
    const d = Math.hypot(x - a[0] - t * (b[0] - a[0]), y - a[1] - t * (b[1] - a[1]));
    if (d < best) { best = d; s = (acc + t * l) / RLEN; }
    acc += l;
  }
  return [best, s];
}
function baseH(x, y) {
  let h = 2 + 0.22 * Math.sin(x * 0.9) * Math.cos(y * 0.7) + 0.15 * Math.sin(x * 1.7 + y * 1.3 + 1);
  // the mountain eases down toward the pond instead of dropping off a cliff
  const ease = lerp(0.22, 1, smooth(1.05, 2.7, Math.sqrt(lakeD(x, y))));
  for (const [px, py, amp, sg] of PEAKS) h += amp * ease * Math.exp(-((x - px) ** 2 + (y - py) ** 2) / (2 * sg * sg));
  const a = Math.atan2(y - ICY, x - ICX), r = Math.hypot(x - ICX, y - ICY) / rimR(a);
  return h - 0.45 * smooth(0.72, 1, r);
}
const RIVER_TOP = baseH(...RIVER_PATH[0]) - 0.35;
// The mountain's own shape: ridges run down from a pointed summit with gullies between them, and shoulders break the
// outline. It fades out toward the meadow, so everything that stands at the foot keeps its ground.
const RIDGES = [[0.62, 1.0, 0.2], [1.75, 0.7, 0.24], [3.02, 0.95, 0.22], [4.02, 0.75, 0.26], [4.85, 1.05, 0.2], [5.72, 0.85, 0.22]]; // direction, height, width
let CRAGS = true; // off while trees and flowers pick their spots, which were chosen on the smooth slope
function crag(x, y, h) {
  if (!CRAGS) return 0;
  const w = smooth(3.5, 6.2, h); if (w <= 0) return 0;
  const dx = x - 8.7, dy = y - 8.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + 0.22 * Math.sin(r * 1.9 + 0.6);
  let rg = 0; for (const [ra, amp, wd] of RIDGES) { const q = Math.abs(((a - ra) % 6.2832 + 9.4248) % 6.2832 - 3.1416); rg = Math.max(rg, amp * Math.exp(-q / (wd * 1.7))); }
  const mid = smooth(0.4, 1.8, r) * smooth(4.2, 2.6, r);
  const rough = Math.sin(x * 3.1 + y * 1.7) * Math.cos(y * 2.9 - x * 1.3) * 0.16 + Math.sin(x * 6.3 - y * 4.1) * 0.07;
  // a bell is round on top; this swaps it for a slope that keeps rising to a point
  const point = 11.4 * Math.exp(-Math.pow(r / 2.6, 1.2)) - 9 * Math.exp(-r * r / 10.58) - 1.1 * Math.exp(-((x - 6.5) ** 2 + (y - 7.2) ** 2) / 3.4) - 0.7 * Math.exp(-((x - 10.3) ** 2 + (y - 6.6) ** 2) / 2.9);
  return w * ((rg - 0.5) * 1.7 * mid + rough * smooth(0.2, 0.9, r) + point + 1.2 * Math.exp(-r / 0.9));
}
function hRaw(x, y) {
  let h = baseH(x, y);
  const [d, s] = riverInfo(x, y);
  h += crag(x, y, h) * smooth(0.45, 1.25, d);
  if (d < 1) {
    const target = lerp(RIVER_TOP, WATER_H - 0.05, Math.pow(s, 0.85));
    h = lerp(h, Math.min(h, target), smooth(0.95, 0.3, d)) - 0.07 * smooth(0.32, 0, d);
  }
  const ld = Math.sqrt(lakeD(x, y));
  return lerp(h, 0.45, smooth(1.45, 0.82, ld));
}
// landmarks sit on flattened pads
const MARKS = [
  { key: "about", label: "About", i: 15, j: 11, kind: "cabin" },
  { key: "experience", label: "Experience", i: 12, j: 9, kind: "pavilion" },
  { key: "education", label: "Education", i: 11, j: 6, kind: "torii" },
  { key: "contact", label: "Contact", i: 7, j: 14, kind: "lantern" },
];
for (const m of MARKS) m.h = m.flat = Math.max(WATER_H + 0.3, hRaw(m.i + 0.5, m.j + 0.5));
// airstrip on the left of the island: runway 03/21
// map north is "up the screen" in the default view, i.e. world (-1,-1); east is world (1,-1)
const RWY_HDG = 30;
const RUNWAY = (() => {
  const c = [3.9, 11.0], hd = RWY_HDG * Math.PI / 180, N = [-Math.SQRT1_2, -Math.SQRT1_2], E = [Math.SQRT1_2, -Math.SQRT1_2];
  const tan = [Math.sin(hd) * E[0] + Math.cos(hd) * N[0], Math.sin(hd) * E[1] + Math.cos(hd) * N[1]];
  const out = [c[0] - ICX, c[1] - ICY], rad = (tan[1] * out[0] - tan[0] * out[1]) >= 0 ? [tan[1], -tan[0]] : [-tan[1], tan[0]], L = 1.7;
  return { c, rad, tan, a: [c[0] - tan[0] * L, c[1] - tan[1] * L], b: [c[0] + tan[0] * L, c[1] + tan[1] * L] };
})();
RUNWAY.h = Math.max(WATER_H + 0.3, hRaw(...RUNWAY.c));
function runwayD(x, y) {
  const { a, b } = RUNWAY, dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
}
// Xavier coding at a little desk on the back of the island
const CAVE = (() => {
  const a = 230 * Math.PI / 180, x = 8.7 + Math.cos(a) * 5.3, y = 8.5 + Math.sin(a) * 5.3;
  return { x, y, out: [Math.cos(a), Math.sin(a)], tan: [-Math.sin(a), Math.cos(a)] };
})();
CAVE.h = hRaw(CAVE.x, CAVE.y);
// zen garden on the right of the island
const ZEN = { x0: 14.3, x1: 16.2, y0: 5.4, y1: 6.9 };
ZEN.cx = (ZEN.x0 + ZEN.x1) / 2; ZEN.cy = (ZEN.y0 + ZEN.y1) / 2; ZEN.h = hRaw(ZEN.cx, ZEN.cy);
const zenD = (x, y) => Math.hypot(Math.max(ZEN.x0 - x, 0, x - ZEN.x1), Math.max(ZEN.y0 - y, 0, y - ZEN.y1));
// paths: wooden steps up to the torii, stepping stones from the cabin to the pavilion
const bez = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
const STAIR_A = [12.05, 6.8], STAIR_C = [13.0, 7.05], STAIR_B = [14.1, 7.95];
const STONE_A = [15.0, 11.0], STONE_C = [15.0, 9.4], STONE_B = [13.05, 9.75];
const sampleBez = (a, c, b, n) => Array.from({ length: n + 1 }, (_, k) => bez(a, c, b, k / n));
const STAIR_LINE = sampleBez(STAIR_A, STAIR_C, STAIR_B, 40), STONE_LINE = sampleBez(STONE_A, STONE_C, STONE_B, 40);
const lineD = (L, x, y) => { let d = 1e9; for (const q of L) d = Math.min(d, Math.hypot(q[0] - x, q[1] - y)); return d; };
function hf(x, y) {
  let h = hRaw(x, y);
  { const d = Math.hypot(x - CAVE.x, y - CAVE.y); if (d < 2.0) h = lerp(h, CAVE.h, smooth(2.0, 1.45, d)); }
  { const d = zenD(x, y); if (d < 1.1) { h = lerp(h, ZEN.h, smooth(1.1, 0.5, d)); } }
  const rw = runwayD(x, y); if (rw < 1.5) h = lerp(h, RUNWAY.h, smooth(1.5, 0.8, rw));
  for (const m of MARKS) { const d = Math.hypot(x - m.i - 0.5, y - m.j - 0.5); if (d < 1.05) h = lerp(h, m.flat, smooth(1.05, 0.6, d)); }
  return h;
}
function insideIsland(x, y, s = 1) { const a = Math.atan2(y - ICY, x - ICX); return Math.hypot(x - ICX, y - ICY) < rimR(a) * s; }
const groundAt = (x, y) => insideIsland(x, y) ? hf(x, y) : null;

// mesh
// The mesh fans out from the pond centre, so the converging triangles sit under the water.
const NR = 22, NS = 80, MCX = LAKE.cx, MCY = LAKE.cy;
function rimDist(a) { let lo = 0, hi = 20; for (let q = 0; q < 24; q++) { const m = (lo + hi) / 2; insideIsland(MCX + Math.cos(a) * m, MCY + Math.sin(a) * m) ? lo = m : hi = m; } return lo; }
const verts = [], tris = [], under = [];
const vid = (k, s) => k === 0 ? 0 : 1 + (k - 1) * NS + ((s % NS) + NS) % NS;
verts.push({ x: MCX, y: MCY, h: hf(MCX, MCY) });
for (let k = 1; k <= NR; k++) for (let s = 0; s < NS; s++) {
  const a = (s + (k % 2) * 0.5) / NS * Math.PI * 2, R = rimDist(a), r = k / NR;
  const jit = k < NR ? 0.18 : 0;
  const x = MCX + Math.cos(a) * R * r + (hash(k, s) - 0.5) * jit, y = MCY + Math.sin(a) * R * r + (hash(s + 9, k + 3) - 0.5) * jit;
  verts.push({ x, y, h: hf(x, y) });
}
function addTri(list, a, b, c) { list.push({ v: [a, b, c] }); }
for (let s = 0; s < NS; s++) addTri(tris, 0, vid(1, s), vid(1, s + 1));
for (let k = 2; k <= NR; k++) for (let s = 0; s < NS; s++) {
  // rings alternate a half-step offset, so each band zig-zags into triangles
  const A0 = vid(k, s), A1 = vid(k, s + 1), B0 = vid(k - 1, s), B1 = vid(k - 1, s + 1);
  if (k % 2) { addTri(tris, B0, A0, B1); addTri(tris, B1, A0, A1); }
  else { addTri(tris, A0, A1, B0); addTri(tris, B0, A1, B1); }
}
// The rings stretch into long needles where they cross the mountain, so its long edges are halved (twice). Both
// triangles that share an edge make the same choice, which leaves no gaps.
for (const max of [0.62, 0.4]) {
  const mids = new Map(), out = [];
  const mid = (a, b) => {
    const key = a < b ? a * 1e5 + b : b * 1e5 + a; if (mids.has(key)) return mids.get(key);
    const A = verts[a], B = verts[b]; let id = -1;
    if (((A.h + B.h) / 2 > 3.6 || Math.abs(A.h - B.h) > 0.9) && Math.hypot(A.x - B.x, A.y - B.y, (A.h - B.h) * 0.45) > max) {
      const j = Math.hypot(A.x - B.x, A.y - B.y) * 0.22, x = (A.x + B.x) / 2 + (hash(A.x * 7 + B.x * 7, A.y + B.y) - 0.5) * j, y = (A.y + B.y) / 2 + (hash(A.y * 7 + B.y * 7, A.x + B.x) - 0.5) * j;
      verts.push({ x, y, h: hf(x, y) }); id = verts.length - 1;
    }
    mids.set(key, id); return id;
  };
  for (const { v: [a, b, c] } of tris) {
    const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a), n = (ab >= 0) + (bc >= 0) + (ca >= 0);
    if (!n) addTri(out, a, b, c);
    else if (n === 3) { addTri(out, a, ab, ca); addTri(out, ab, b, bc); addTri(out, ca, bc, c); addTri(out, ab, bc, ca); }
    else {
      // turn the triangle so that a one-edge split is on a-b, and a two-edge split leaves c-a whole
      const [A, B, C, m, m2] = n === 1 ? (ab >= 0 ? [a, b, c, ab] : bc >= 0 ? [b, c, a, bc] : [c, a, b, ca]) : (ca < 0 ? [a, b, c, ab, bc] : ab < 0 ? [b, c, a, bc, ca] : [c, a, b, ca, ab]);
      if (n === 1) { addTri(out, A, m, C); addTri(out, m, B, C); }
      else { addTri(out, m, B, m2); addTri(out, A, m, m2); addTri(out, A, m2, C); }
    }
  }
  tris.length = 0; tris.push(...out);
}
// underside: rim → dirt band → rock rings → tip
const rimIds = Array.from({ length: NS }, (_, s) => vid(NR, s));
const UR = [[0.995, -0.65, 0], [0.93, null, 0.6], [0.8, null, 2.4], [0.63, null, 4.8], [0.45, null, 7.6], [0.28, null, 10.4], [0.14, null, 12.8]];
let ringPrev = rimIds;
for (const [sc, dh, depth] of UR) {
  const ids = rimIds.map((id, s) => {
    const j = dh !== null ? 1 : 1 + (hash(s * 1.7, depth * 3) - 0.5) * 0.14, v = verts[id], x = ICX + (v.x - ICX) * sc * j, y = ICY + (v.y - ICY) * sc * j;
    const h = dh !== null ? v.h + dh : -0.5 - depth - hash(s, depth * 7) * (1.1 + depth * 0.1);
    verts.push({ x, y, h, under: true }); return verts.length - 1;
  });
  for (let s = 0; s < NS; s++) { const s1 = (s + 1) % NS; addTri(under, ids[s], ids[s1], ringPrev[s1]); addTri(under, ids[s], ringPrev[s1], ringPrev[s]); }
  ringPrev = ids;
}
verts.push({ x: ICX + 0.3, y: ICY - 0.2, h: -15.5, under: true }); const tipId = verts.length - 1;
for (let s = 0; s < NS; s++) addTri(under, tipId, ringPrev[(s + 1) % NS], ringPrev[s]);

// static per-triangle data: normal, centroid, base colour, role
// seasons follow the viewer's date (southern-hemisphere time zones are flipped); ?season= overrides
function seasonFromDate(d = new Date()) {
  let m = d.getMonth();
  try { if (/^(Australia|Pacific\/Auckland|America\/(Argentina|Santiago|Sao_Paulo|Montevideo)|Africa\/Johannesburg)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) m = (m + 6) % 12; } catch (_) {}
  return ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"][m];
}
let SEASON = (() => { try { const q = new URLSearchParams(location.search).get("season"); if (["spring", "summer", "autumn", "winter"].includes(q)) return q; } catch (_) {} return seasonFromDate(); })();
const GROUND = {
  spring: { meadow: [[150, 184, 92], [128, 170, 84], [196, 200, 112], [140, 168, 98]], high: [[128, 150, 90], [140, 132, 116]], shore: [178, 166, 112], snow: 0.4 },
  summer: { meadow: [[110, 158, 72], [94, 144, 66], [138, 170, 82], [118, 150, 76]], high: [[106, 136, 78], [134, 128, 112]], shore: [182, 166, 110], snow: 0.9 },
  autumn: { meadow: [[198, 164, 76], [176, 150, 70], [186, 120, 62], [160, 146, 84]], high: [[150, 128, 80], [140, 128, 112]], shore: [168, 152, 98], snow: 0 },
  winter: { meadow: [[236, 240, 244], [224, 230, 238], [214, 222, 230], [230, 234, 240]], high: [[230, 234, 240], [212, 218, 228]], shore: [206, 214, 220], snow: -3.5 },
};
function triPrep(t, isUnder) {
  t.tri = true;
  const [a, b, c] = t.v.map(i => verts[i]);
  const e1 = [b.x - a.x, b.y - a.y, (b.h - a.h) * 0.588], e2 = [c.x - a.x, c.y - a.y, (c.h - a.h) * 0.588];
  const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], nl = Math.hypot(...n) || 1;
  t.n = n.map(q => q / nl);
  t.cx = (a.x + b.x + c.x) / 3; t.cy = (a.y + b.y + c.y) / 3; t.ch = (a.h + b.h + c.h) / 3;
  const lo = Math.min(a.h, b.h, c.h), hi = Math.max(a.h, b.h, c.h);
  const jitter = 1 + (hash(t.cx * 3.1, t.cy * 2.7) - 0.5) * 0.08;
  if (isUnder) {
    t.role = "under";
    { const f = clamp((-t.ch - 0.6) / 13, 0, 1); t.col = (t.ch > -0.9 ? [126, 88, 56] : mixC(mixC([118, 84, 58], [98, 74, 62], Math.min(1, f * 2)), [74, 62, 66], Math.max(0, f * 2 - 1))).map(v => v * jitter); }
    return;
  }
  const ld = lakeD(t.cx, t.cy), [rd] = riverInfo(t.cx, t.cy);
  if (ld < 2.2 && hi <= WATER_H + 0.01) { t.role = "bed"; t.col = mixC([96, 112, 92], [60, 84, 92], smooth(1.0, 0.2, Math.sqrt(ld))); return; }
  t.role = ld < 2.2 && lo < WATER_H ? "shore" : "land";
  const nz = t.n[2];
  if (rd < 0.4 && ld > 0.8) { t.col = (SEASON === "winter" ? mixC([196, 204, 214], [222, 228, 236], hash(t.cx * 5, t.cy * 5)) : mixC([112, 100, 86], [148, 138, 120], hash(t.cx * 5, t.cy * 5))).map(v => v * jitter); return; }
  let col;
  const G = GROUND[SEASON], MEADOW = G.meadow;
  const meadow = Math.sin(t.cx * 0.55 + 1.3) * Math.cos(t.cy * 0.62 - 0.4) + 0.35 * Math.sin(t.cx * 1.7 + t.cy * 1.2);
  // snowline sits lower on the front face (toward the pond) so the peak reads white from the default view
  const front = clamp(((t.cx - 8.7) + (t.cy - 8.5)) / 3, 0, 1);
  const foot = smooth(2.3, 3.1, Math.hypot(t.cx - 8.7, t.cy - 8.5)) * 3, drift = foot + Math.sin(t.cx * 2.3 + t.cy * 1.1) * 0.35 + Math.sin(t.cx * 4.7 - t.cy * 3.9) * 0.25; // snow reaches lower in some gullies than others
  const rock = mixC(mixC([150, 132, 112], [128, 122, 120], smooth(4, 7, t.ch)), [112, 112, 122], 0.45 * hash(t.cx * 2.2, t.cy * 1.9));
  if (t.ch > 6.1 + G.snow - front * 1.3 + drift + hash(t.cx, t.cy) * 0.5 && nz > (SEASON === "winter" ? (t.ch > 3.5 ? 0.22 : 0.5) : 0.36 - 0.2 * smooth(6.8, 8.6, t.ch) - front * 0.12) && rd > 0.45) col = mixC([240, 242, 246], [226, 232, 240], hash(t.cx * 3, t.cy * 2));
  // winter cliffs are snow-dusted grey, so the steep faces don't read as dark shards poking through the snow
  else if (nz < 0.6 || t.ch > 6.2) col = SEASON === "winter" ? mixC([206, 210, 220], [188, 194, 208], smooth(4, 7, t.ch)) : rock;
  else if (ld < 1.45) col = G.shore;
  else if (t.ch > 4.2) col = mixC(G.high[0], G.high[1], smooth(4.2, 6.2, t.ch));
  else col = meadow > 0.55 ? MEADOW[2] : meadow > -0.2 ? mixC(MEADOW[0], MEADOW[1], (meadow + 0.2) / 0.75) : MEADOW[3];
  // grass thins out into rock as the ground gets steeper, instead of stopping at a hard edge
  if (SEASON !== "winter" && col !== rock && col[2] < 200 && ld >= 1.45) col = mixC(col, rock, smooth(0.8, 0.62, nz));
  t.col = col.map(v => v * jitter);
  // how much of the dawn and dusk alpenglow this face catches: the upper peak, snow most of all
  t.peak = smooth(5.8, 9.2, t.ch) * (col[0] > 220 ? 1 : 0.5);
}
for (const t of tris) triPrep(t, false);
for (const t of under) triPrep(t, true);
// shoreline: where the ground climbs out of the water, sampled on rays from the pond centre
const SHORE = Array.from({ length: 120 }, (_, k) => {
  const a = k / 120 * Math.PI * 2, dx = Math.cos(a) * LAKE.rx, dy = Math.sin(a) * LAKE.ry;
  let lo = 0.2, hi = 1.8;
  for (let q = 0; q < 22; q++) { const m = (lo + hi) / 2; hf(LAKE.cx + dx * m, LAKE.cy + dy * m) < WATER_H ? lo = m : hi = m; }
  return [LAKE.cx + dx * lo, LAKE.cy + dy * lo];
});

// trees: clustered forests of mixed species on gentle ground
const TREE_COL = {
  maple: [[214, 84, 32], [232, 140, 44], [186, 54, 30], [240, 182, 58], [204, 112, 40], [168, 44, 36]],
  ginkgo: [[236, 190, 64], [246, 208, 96], [224, 170, 50]],
  birch: [[214, 192, 82], [232, 208, 106], [196, 176, 70], [222, 150, 60]],
  bush: [[166, 58, 40], [196, 92, 46], [142, 98, 54], [184, 72, 52]],
  pine: [[50, 88, 64], [42, 76, 58], [64, 100, 72]],
  larch: [[206, 150, 52], [194, 130, 46]],
};
const pickC = list => list[(rnd() * list.length) | 0].map(v => v * (0.94 + rnd() * 0.12));
function pickKind(h) {
  if (h >= 4.6) return "larch";
  let r = rnd();
  for (const [k, w] of [["maple", 0.46], ["ginkgo", 0.18], ["birch", 0.16], ["bush", 0.2]]) if ((r -= w) < 0) return k;
  return "maple";
}
function makeBlobs(t) {
  const B = [];
  if (t.kind === "maple") { const n = 3 + ((rnd() * 4) | 0), base = (rnd() * 6) | 0; for (let q = 0; q < n; q++) B.push([(rnd() - 0.5) * 0.4, 0.42 + rnd() * 0.36, 0.14 + rnd() * 0.11, TREE_COL.maple[(base + (rnd() < 0.3 ? 1 : 0)) % 6].map(v => v * (0.94 + rnd() * 0.12))]); }
  else if (t.kind === "ginkgo") { B.push([0, 0.5, 0.17, pickC(TREE_COL.ginkgo), 1.5], [0.02, 0.8, 0.13, pickC(TREE_COL.ginkgo), 1.6], [0, 1.02, 0.08, pickC(TREE_COL.ginkgo), 1.5]); }
  else if (t.kind === "birch") { for (let q = 0; q < 5; q++) B.push([(rnd() - 0.5) * 0.32, 0.62 + rnd() * 0.36, 0.08 + rnd() * 0.05, pickC(TREE_COL.birch)]); }
  else if (t.kind === "bush") { const n = 2 + ((rnd() * 2) | 0); for (let q = 0; q < n; q++) B.push([(rnd() - 0.5) * 0.34, 0.1 + rnd() * 0.1, 0.13 + rnd() * 0.06, pickC(TREE_COL.bush), 0.85]); }
  else if (t.kind === "bare") { for (let q = 0; q < 4; q++) B.push([(rnd() - 0.5) * 0.36, 0.5 + rnd() * 0.2, 0.03, pickC(TREE_COL.maple)]); }
  return B;
}
function makeTree(x, y, h) {
  const kind = pickKind(h);
  const t = { i: x, j: y, h, kind, s: (kind === "bush" ? 0.8 : 0.72) + rnd() * 0.55, lean: (rnd() - 0.5) * 0.1, layers: 3 + (rnd() < 0.4 ? 1 : 0) };
  t.pcol = pickC(kind === "larch" ? TREE_COL.larch : TREE_COL.pine);
  t.blobs = makeBlobs(t);
  t.pcol0 = t.pcol; for (const b of t.blobs) b[5] = b[3];
  t.crown = (t.blobs.length ? t.blobs.reduce((a, b) => a + b[1], 0) / t.blobs.length : 0.5) * t.s * 2.78;
  return t;
}
const trees = [];
CRAGS = false;
for (let n = 0; n < 3000 && trees.length < 84; n++) {
  const x = rnd() * N, y = rnd() * N;
  if (!insideIsland(x, y, 0.93)) continue;
  const h = hf(x, y);
  if (lakeD(x, y) < 1.7 || riverInfo(x, y)[0] < 0.75 || runwayD(x, y) < 1.25 || h > 7.6) continue;
  if (MARKS.some(m => Math.hypot(m.i + 0.5 - x, m.j + 0.5 - y) < 1.35) || Math.hypot(x - CAVE.x, y - CAVE.y) < 2.3 || zenD(x, y) < 0.7 || lineD(STONE_LINE, x, y) < 0.55) continue;
  const gx = hf(x + 0.1, y) - h, gy = hf(x, y + 0.1) - h;
  if (Math.hypot(gx, gy) * 10 > 1.9) continue;
  const forest = Math.sin(x * 0.7 + 1.3) * Math.cos(y * 0.6 - 0.4) + 0.4 * Math.sin(x * 1.9 + y * 1.1);
  if (forest < 0 && rnd() < 0.9) continue;
  if (trees.some(t => Math.hypot(t.i - x, t.j - y) < 0.62)) continue;
  trees.push(makeTree(x, y, h));
}
CRAGS = true; for (const t of trees) t.h = hf(t.i, t.j);
// A thick grove in the wood on the right, where The Forest begins: extra trees packed in among the ones already there.
// Added after the rest of the wood is made, so every other tree keeps its place.
const GROVE = { x: 12.25, y: 4.05 };
GROVE.h = hf(GROVE.x, GROVE.y);
for (let n = 0, added = 0; n < 600 && added < 14; n++) {
  const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 1.35, x = GROVE.x + Math.cos(a) * r, y = GROVE.y + Math.sin(a) * r;
  if (!insideIsland(x, y, 0.93) || riverInfo(x, y)[0] < 0.75 || MARKS.some(m => Math.hypot(m.i + 0.5 - x, m.j + 0.5 - y) < 1.35)) continue;
  const h = hf(x, y), gx = hf(x + 0.1, y) - h, gy = hf(x, y + 0.1) - h;
  if (Math.hypot(gx, gy) * 10 > 1.9 || trees.some(t => Math.hypot(t.i - x, t.j - y) < 0.42)) continue;
  const t = makeTree(x, y, h);
  // no bushes here, so the grove reads as tall woods
  if (t.kind === "bush") continue;
  trees.push(t); added++;
}

// per-season foliage; autumn keeps the colours each tree was born with
const SEASON_TREES = {
  spring: { maple: [[248, 196, 210], [242, 174, 196], [252, 220, 230], [236, 160, 184], [158, 200, 104]], ginkgo: [[176, 210, 100], [196, 222, 120]], birch: [[160, 206, 108], [186, 220, 126]], bush: [[226, 104, 146], [240, 150, 180], [134, 182, 92]], larch: [150, 192, 98], pine: null },
  summer: { maple: [[72, 142, 72], [92, 162, 78], [60, 124, 66], [104, 170, 84]], ginkgo: [[112, 172, 72], [128, 182, 80]], birch: [[124, 184, 84], [104, 168, 76]], bush: [[72, 132, 66], [88, 148, 72], [120, 150, 220]], larch: [74, 132, 74], pine: null },
  winter: { maple: [[238, 242, 246], [226, 232, 240], [244, 246, 250]], ginkgo: [[236, 240, 246], [226, 232, 240]], birch: [[236, 240, 246], [222, 228, 236]], bush: [[236, 240, 246], [222, 230, 238]], larch: [74, 100, 88], pine: [62, 92, 78] },
};
function applyTreeSeason() {
  const P2 = SEASON_TREES[SEASON];
  for (const t of trees) {
    t.pcol = P2 && P2[t.kind] && !Array.isArray(P2[t.kind][0]) ? P2[t.kind].map(v => v * (0.94 + hash(t.i, t.j) * 0.12)) : t.pcol0;
    t.blobs.forEach((b, q) => {
      const list = P2 && P2[t.kind];
      if (!list || !Array.isArray(list[0])) { b[3] = b[5]; return; }
      const base = (hash(t.i * 3.1, t.j * 1.7) * list.length) | 0, sd = hash(t.i * 7.3 + q, t.j * 3.1 - q);
      b[3] = list[(base + (sd < 0.3 ? 1 : 0)) % list.length].map(v => v * (0.94 + sd * 0.12));
    });
  }
}
applyTreeSeason();

// A rope swing on the big maple at the front of the pond, hanging from a low branch that reaches toward the water.
// Its tree is picked by place, not made new, so the rest of the wood keeps its shape.
const SWING = (() => {
  const t = trees.reduce((a, b) => (Math.hypot(b.i - 11.34, b.j - 15.38) < Math.hypot(a.i - 11.34, a.j - 15.38) ? b : a));
  const k = t.s * 2.78, d0 = [LAKE.cx - t.i, LAKE.cy - t.j], dl = Math.hypot(...d0), dir = [d0[0] / dl, d0[1] / dl];
  const L = 0.62, zb = t.h + 0.27 * k, ax = t.i + dir[0] * L, ay = t.j + dir[1] * L, az = zb + 0.05;
  const seatZ = Math.max(hf(ax, ay), WATER_H) + 0.24;
  const sw = { t, dir, n: [-dir[1], dir[0]], L, zb, x: ax, y: ay, z: az, rope: az - seatZ, ang: 0, push: 0 };
  t.swing = sw;
  // the birch that stood where the swing hangs steps aside, so nothing stands in front of it
  for (const o of trees) if (o !== t && Math.hypot(o.i - ax, o.j - ay) < 0.9) o.gone = true;
  return sw;
})();
// the stream as a smooth ribbon laid into the carved channel
const RIBBON = (() => {
  const out = [];
  for (const [a, b, l] of RSEG) { const n = Math.max(2, Math.ceil(l / 0.12)); for (let q = 0; q < n; q++) { const t = q / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
  out.push(RIVER_PATH[RIVER_PATH.length - 1]);
  for (let it = 0; it < 4; it++) for (let k = 1; k < out.length - 1; k++) out[k] = [(out[k - 1][0] + out[k][0] * 2 + out[k + 1][0]) / 4, (out[k - 1][1] + out[k][1] * 2 + out[k + 1][1]) / 4];
  const pts = [];
  for (let k = 0; k < out.length; k++) {
    const [x, y] = out[k], p = out[Math.max(0, k - 1)], q = out[Math.min(out.length - 1, k + 1)], tx = q[0] - p[0], ty = q[1] - p[1], tl = Math.hypot(tx, ty) || 1;
    const h = hf(x, y), last = h < WATER_H + 0.02;
    pts.push({ x, y, h: last ? WATER_H + 0.02 : h + 0.05, nx: -ty / tl, ny: tx / tl, w: 0.05 + 0.15 * Math.pow(k / out.length, 0.8) });
    if (last) break;
  }
  return pts;
})();

// ---------- camera ----------
// World: x = i, y = j, height h. The camera orbits the island centre; isometric is yaw 45°, pitch 30°, no perspective.
const cv = document.getElementById("world"), mainCtx = cv.getContext("2d");
let ctx = mainCtx; // swapped to an offscreen canvas while a tree is cached
const ZU = 0.588, CX = 8.7, CY = 8.7, CZ = 2, DP = 30;
const VIEWS = {
  iso: { pitch: Math.PI / 6, persp: 0, zoom: 1 },
  persp: { pitch: 0.38, persp: 1, zoom: 1.08 },
  top: { pitch: Math.PI / 2 - 0.0005, persp: 0, zoom: 0.92 },
};
let view = "iso";
const cam = { yaw: Math.PI / 4, pitch: Math.PI / 6, persp: 0, zoom: 1, yawV: 0 };
let GLOW_A = 1, GLOW_K = 1;
let W = 0, H = 0, DPR = 1, TW = 40, BASE_S = 28, SC = 28, OX = 0, OY = 0, BASE_OX = 0, BASE_OY = 0;
// opening a place eases the camera in on it, framed beside the drawer; closing eases back out
const camFocus = { on: false, amt: 0, x: 0, y: 0, h: 0, tx: 0, ty: 0, th: 0 };
let cosY = 1, sinY = 0, cosP = 1, sinP = 0, V = [0, 0, 1], CAMPOS = [0, 0, 0];
// Sharpness while the island moves: a device that can't keep up at full sharpness draws moving frames with fewer
// pixels (2x -> 1.5x -> 1.25x), and snaps back to full sharpness as soon as the island holds still.
// Fast devices never drop. ?sharp=1 turns this off.
// With WebGL the step is kept instead of switching at every stop, and it is taken back if it didn't help.
const RES = { base: 1, level: 0, key: "", same: 0, n: 0, sum: 0, last: 0, off: false, was: 0, fixed: false, from: 0 };
try { RES.off = new URLSearchParams(location.search).get("sharp") === "1"; } catch (_) {}
function setDPR(d) {
  DPR = d;
  // with WebGL the old canvas only takes taps, so it needs no pixels of its own
  cv.width = GL.on ? 1 : Math.round(W * DPR); cv.height = GL.on ? 1 : Math.round(H * DPR);
}
function adaptGL(now) {
  const gap = now - RES.last; RES.last = now;
  if (!RES.from) RES.from = now + 1500; // the first moments load and compile, so they don't count
  if (RES.off || RES.fixed || now < RES.from || gap > 120) { RES.sum = RES.n = 0; }
  else if ((RES.sum += gap, ++RES.n) >= 12 && RES.sum > 1000) {
    const avg = RES.sum / RES.n; RES.sum = RES.n = 0; RES.from = now + 300;
    if (RES.was && avg > RES.was * 0.8) { RES.level--; RES.fixed = true; } // pixels weren't what held it back (a 30 fps power saver, say)
    else if (avg > (RES.base > 1 ? 21 : 28) && RES.level < 3) { RES.was = avg; RES.level++; }
    else RES.was = 0;
  }
  GL.lite = RES.level > 1;
  const want = RES.level ? Math.max(0.75, RES.base * [1, 0.8, 0.65, 0.5][RES.level]) : RES.base; if (want !== DPR) setDPR(want);
}
function adaptRes(now) {
  if (GL.on) return adaptGL(now);
  const key = [cam.yaw, cam.pitch, cam.zoom, cam.persp].map(v => Math.round(v * 400)).join() + "," + Math.round(OX * 8) + "," + Math.round(OY * 8);
  RES.same = key === RES.key ? RES.same + 1 : 0; RES.key = key;
  const moving = RES.same < 3, gap = now - RES.last; RES.last = now;
  if (moving && !RES.off && RES.base > 1) {
    // average frame gap over about half a second of movement; skip hitches such as a hidden tab
    if (gap < 120) { RES.sum += gap; RES.n++; }
    if (RES.sum > 500 && RES.n >= 8) {
      if (RES.sum / RES.n > 22 && RES.level < 2) RES.level++;
      RES.sum = 0; RES.n = 0;
    }
  } else { RES.sum = 0; RES.n = 0; }
  const want = moving && !RES.off ? Math.max(1, RES.base * [1, 0.75, 0.625][RES.level]) : RES.base;
  if (want !== DPR) { setDPR(want); RES.sum = 0; RES.n = 0; }
}
function resize() {
  RES.base = Math.min(2, window.devicePixelRatio || 1); if (!GL.on) RES.level = 0;
  W = innerWidth; H = innerHeight;
  setDPR(RES.base); cv.style.width = W + "px"; cv.style.height = H + "px";
  const narrow = W < 640;
  TW = Math.min(W / (N * (narrow ? 0.76 : 1.0)), (H * (narrow ? 0.66 : 1.06)) / (N * 0.5 + 8.5));
  TW = Math.max(16, Math.min(TW, 84));
  BASE_S = TW / Math.SQRT2;
  // fixed-size night lights read far bigger on a small island, so phones get smaller, softer ones
  GLOW_K = clamp(TW / 54, 0.45, 1); GLOW_A = narrow ? 0.55 : 1;
  OX = BASE_OX = W / 2 + TW * 0.2;
  OY = BASE_OY = narrow ? H * 0.4 + TW * 0.38 : H * 0.53;
}
function camUpdate() {
  cosY = Math.cos(cam.yaw); sinY = Math.sin(cam.yaw); cosP = Math.cos(cam.pitch); sinP = Math.sin(cam.pitch);
  SC = BASE_S * cam.zoom;
  V = [sinY * cosP, cosY * cosP, sinP];
  CAMPOS = [CX + V[0] * DP, CY + V[1] * DP, CZ * ZU + V[2] * DP];
}
function P(x, y, h) {
  const dx = x - CX, dy = y - CY, z = (h - CZ) * ZU;
  const rx = dx * cosY - dy * sinY, ry = dx * sinY + dy * cosY;
  const d = ry * cosP + z * sinP, v = z * cosP - ry * sinP;
  const f = 1 + cam.persp * (DP / Math.max(4, DP - d) - 1);
  return [OX + rx * SC * f, OY - v * SC * f, f];
}
const depth = (x, y) => (x - CX) * sinY + (y - CY) * cosY;
function unproject(X, Y, h) {
  const z = (h - CZ) * ZU, a = -(Y - OY) / SC;
  let f = 1, ry = 0;
  for (let k = 0; k < 10; k++) {
    const v = a / f; ry = sinP > 1e-3 ? (z * cosP - v) / sinP : 0;
    const d = ry * cosP + z * sinP; f = 1 + cam.persp * (DP / Math.max(4, DP - d) - 1);
  }
  const rx = (X - OX) / (SC * f);
  return [rx * cosY + ry * sinY + CX, -rx * sinY + ry * cosY + CY];
}

// ---------- lighting ----------
let SUN = [0.5, 0.5, 0.7];
function sunUpdate() {
  const prog = clamp((hourNow - 6) / 13, 0, 1), az = Math.PI * prog;
  const day = hourNow > 5.5 && hourNow < 19.5;
  let v = day ? [Math.cos(az) * 0.9, 0.6, 0.3 + 0.7 * Math.sin(prog * Math.PI)] : [-0.5, 0.7, 0.6];
  const L = Math.hypot(...v); SUN = v.map(q => q / L);
}
function lit(c, f = 1) {
  const L = S.light * f;
  return [clamp(c[0] * L * S.tint[0] + S.bot[0] * 0.05, 0, 255), clamp(c[1] * L * S.tint[1] + S.bot[1] * 0.05, 0, 255), clamp(c[2] * L * S.tint[2] + S.bot[2] * 0.06, 0, 255)];
}
const mix = (a, b, t) => lerp3(a, b, clamp(t, 0, 1));
const C = {
  grass: [196, 162, 74], grass2: [168, 146, 70], slope: [140, 120, 76], rock: [140, 132, 128], snow: [240, 242, 246],
  dirt: [128, 88, 54], cliff: [124, 108, 100], dirtDark: [100, 68, 44], stone: [86, 76, 86],
  water: [54, 118, 146], foam: [226, 240, 246],
  bark: [78, 52, 38], pine: [50, 88, 64], larch: [206, 150, 52],
  maples: [[214, 84, 32], [232, 140, 44], [186, 54, 30], [240, 182, 58], [204, 112, 40]],
  wood: [120, 74, 46], roof: [70, 56, 62], roofRed: [176, 50, 36], plaster: [236, 226, 206], torii: [204, 54, 36],
};
function topColor(c) {
  if (c.type !== "land") return mix(C.water, S.bot, 0.28);
  const h = c.h, v = (c.v - 0.5) * 0.12;
  let base;
  if (h >= 9) base = C.snow; else if (h >= 7) base = mix(C.rock, C.snow, (h - 7) / 2 * 0.6);
  else if (h >= 4.5) base = mix(C.slope, C.rock, (h - 4.5) / 2.5);
  else if (h >= 3) base = mix(C.grass2, C.slope, (h - 3) / 1.5);
  else base = mix(C.grass, C.grass2, c.v);
  return base.map(x => x * (1 + v));
}
function poly(pts, fill) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
// A planar face given counter-clockwise from outside; culled when facing away, shaded by the sun.
let CAP = null; // while set (see "mesh building"), shapes are collected as 3D meshes instead of painted
function face(pts, col, boost = 1) {
  if (CAP) return CAP.face(pts, col, boost);
  const a = pts[0], b = pts[1], c = pts[2];
  const e1 = [b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * ZU], e2 = [c[0] - a[0], c[1] - a[1], (c[2] - a[2]) * ZU];
  const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
  const nl = Math.hypot(n[0], n[1], n[2]) || 1;
  let t = V;
  if (cam.persp > 0.02) { const q = [CAMPOS[0] - a[0], CAMPOS[1] - a[1], CAMPOS[2] - a[2] * ZU]; const ql = Math.hypot(...q); t = lerp3(V, q.map(x => x / ql), cam.persp); }
  if ((n[0] * t[0] + n[1] * t[1] + n[2] * t[2]) / nl <= 0.002) return;
  const sh = 0.6 + 0.46 * Math.max(0, (n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2]) / nl);
  poly(pts.map(p => P(p[0], p[1], p[2])), rgb(lit(col, sh * boost)));
}
function box(x0, y0, x1, y1, z0, z1, col, boost) {
  face([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], col, boost);
  face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], col, boost);
  face([[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], col, boost);
  face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], col, boost);
  face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], col, boost);
}
// ---------- mesh drawing ----------
function projectVerts() { for (const v of verts) { const p = P(v.x, v.y, v.h); v.sx = p[0]; v.sy = p[1]; } }
const depthKey = (x, y, h) => ((x - CX) * sinY + (y - CY) * cosY) * cosP + (h - CZ) * ZU * sinP;
// a triangle's colour only changes with the light or the season, so it is worked out once per change, not every frame
let LIGHT_V = 0;
function triFill(t) {
  let sh = 0.58 + 0.5 * Math.max(0, t.n[0] * SUN[0] + t.n[1] * SUN[1] + t.n[2] * SUN[2]);
  let col = t.water ? mix(t.col, S.bot, 0.12) : t.col;
  if (ALPEN > 0.01 && t.peak) {
    if (SEASON === "winter") {
      // on an all-white island the blush reads best as warm sunlit faces against cool blue shade
      const lit1 = Math.max(0, t.n[0] * SUN[0] + t.n[1] * SUN[1] + t.n[2] * SUN[2]), g = ALPEN * t.peak;
      const w = 0.45 + 0.55 * lit1;
      col = mix(mix(col, [176, 186, 228], g * 0.22 * (1 - lit1)), [255, 160, 152], g * 0.55 * w); sh *= 1 + g * 0.38 * w;
    } else { const g = ALPEN * t.peak; col = mix(col, [255, 170, 156], g * 0.42); sh *= 1 + g * 0.3; }
  }
  t.c3 = lit(col, t.water ? Math.max(sh, 0.92) : sh); t.fill = rgb(t.c3); t.fillV = LIGHT_V;
  return t.fill;
}
// Each triangle is filled once, grown outward by 0.4 px on every edge so neighbours overlap and no hairline
// seams show: the same cover, corners included, that a 0.8 px outline in the fill colour gave, at half the drawing work.
const SEAM = 0.4;
function drawTri(t) {
  const a = verts[t.v[0]], b = verts[t.v[1]], c = verts[t.v[2]];
  const ax = a.sx, ay = a.sy, bx = b.sx, by = b.sy, cx = c.sx, cy = c.sy;
  const area2 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  if (area2 <= 0) return;
  ctx.fillStyle = t.fillV === LIGHT_V ? t.fill : triFill(t);
  // outward unit normals of the three edges (screen y points down, triangle winds clockwise on screen)
  const l0 = Math.hypot(bx - ax, by - ay) || 1, l1 = Math.hypot(cx - bx, cy - by) || 1, l2 = Math.hypot(ax - cx, ay - cy) || 1;
  const n0x = (by - ay) / l0, n0y = (ax - bx) / l0, n1x = (cy - by) / l1, n1y = (bx - cx) / l1, n2x = (ay - cy) / l2, n2y = (cx - ax) / l2;
  const da = 1 + n2x * n0x + n2y * n0y, db = 1 + n0x * n1x + n0y * n1y, dc = 1 + n1x * n2x + n1y * n2y;
  // each corner moves along the sum of its two edge normals, far enough that both edges shift by SEAM; past the
  // outline's mitre limit (corners under about 11 degrees) the corner is bevelled instead, just as the outline did
  const corner = (x, y, px, py, qx, qy, d, first) => {
    if (d >= 0.02) { const k = SEAM / d, X = x + (px + qx) * k, Y = y + (py + qy) * k; first ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); }
    else { first ? ctx.moveTo(x + px * SEAM, y + py * SEAM) : ctx.lineTo(x + px * SEAM, y + py * SEAM); ctx.lineTo(x + qx * SEAM, y + qy * SEAM); }
  };
  ctx.beginPath();
  corner(ax, ay, n2x, n2y, n0x, n0y, da, true); corner(bx, by, n0x, n0y, n1x, n1y, db); corner(cx, cy, n1x, n1y, n2x, n2y, dc);
  ctx.closePath(); ctx.fill();
}
function drawLakeSurface() {
  const pts = SHORE.map(([x, y]) => P(x, y, WATER_H));
  const c = P(LAKE.cx, LAKE.cy, WATER_H);
  const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], Math.max(TW * 3, 40) * cam.zoom);
  const ice = SEASON === "winter";
  const deep = lit(mix(ice ? [170, 202, 220] : [40, 98, 126], S.top, 0.2)), shallow = lit(mix(ice ? [206, 226, 236] : [78, 140, 156], S.bot, 0.25));
  g.addColorStop(0, rgba(deep, ice ? 0.8 : 0.86)); g.addColorStop(1, rgba(shallow, ice ? 0.9 : 0.78));
  ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = rgba(lit([236, 244, 246]), 0.35); ctx.lineWidth = 1.2; ctx.stroke();
}
function groundShadow(x, y, h, r) {
  if (CAP) return; // the shadow map does this
  ctx.beginPath();
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, p = P(x + Math.cos(a) * r, y + Math.sin(a) * r, h); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
  ctx.closePath(); ctx.fillStyle = rgba([0, 0, 0], 0.15 * S.light); ctx.fill();
}
// a closed low-poly solid from triangles; each one is turned to face outward from c, then culled and sun-shaded by face()
function solid(tris, c, col, boost) {
  for (const tri of tris) {
    const [a, b, d] = tri, e1 = [b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * ZU], e2 = [d[0] - a[0], d[1] - a[1], (d[2] - a[2]) * ZU];
    const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const m = [(a[0] + b[0] + d[0]) / 3 - c[0], (a[1] + b[1] + d[1]) / 3 - c[1], ((a[2] + b[2] + d[2]) / 3 - c[2]) * ZU];
    face(n[0] * m[0] + n[1] * m[1] + n[2] * m[2] >= 0 ? tri : [a, d, b], col, boost);
  }
}
// leaves for each crown blob, made once per tree: mostly near the surface of the blob's cloud, a few inside;
// fewer and a little bigger on phones to keep drawing cheap
function makeLeaves(t) {
  const out = [], few = W < 640;
  t.blobs.forEach(([, , br], q) => {
    const n = Math.round(clamp((br / 0.17) ** 2 * (few ? 20 : 34), 8, few ? 36 : 60));
    for (let m = 0; m < n; m++) {
      const h1 = hash(t.i * 7.7 + q * 3.1 + m, t.j * 1.3 - m), h2 = hash(t.j * 4.9 + m * 1.7, t.i - q + m * 0.3), h3 = hash(m * 2.1 + q, t.i * 0.7 + t.j);
      const zz = h1 * 2 - 1, a = h2 * 6.28, rr = Math.sqrt(1 - zz * zz), d = 0.5 + 0.5 * Math.sqrt(h3);
      out.push({ q, dx: Math.cos(a) * rr * d, dy: Math.sin(a) * rr * d, dz: zz * d, out: d, rot: hash(m, q + t.i) * 6.28, s: (few ? 0.36 : 0.3) * (0.75 + 0.5 * hash(q + m, t.j)), j: (hash(m * 3.3, q * 7.1 + t.j) - 0.5) * 0.14 });
    }
  });
  return out;
}
// Leafy crowns are many small shapes, so while the view holds still each tree is drawn once into its own
// small canvas and stamped from there; while the island turns, zooms or the light changes they draw live.
// The view must hold for a few frames first: a drag that pauses for a single frame would otherwise redraw
// every tree into its picture and throw them all away on the next frame.
let TREE_KEY = "", treeStable = false, treeSame = 0;
function treeCacheKey() {
  const key = [cam.yaw, cam.pitch, cam.zoom, cam.persp].map(v => Math.round(v * 400)).join() + "," + Math.round(hourNow * 30) + SEASON + W + "x" + H + DPR;
  treeSame = key === TREE_KEY ? treeSame + 1 : 0; treeStable = treeSame >= 4; TREE_KEY = key;
}
function drawTreeCached(t) {
  if (!treeStable) { t.spr && (t.spr.key = ""); return drawTree(t); }
  const [bx, by, f] = P(t.i, t.j, t.h), sz = Math.max(4, t.s * TW * cam.zoom * f), w = Math.ceil(sz * 2.4), h = Math.ceil(sz * 3.6), ox = w / 2, oy = h * 0.86;
  let sp = t.spr;
  if (!sp || sp.key !== TREE_KEY) {
    sp = t.spr || (t.spr = { c: document.createElement("canvas") });
    sp.c.width = Math.ceil(w * DPR); sp.c.height = Math.ceil(h * DPR); sp.w = w; sp.h = h; sp.ox = ox; sp.oy = oy; sp.key = TREE_KEY;
    const g = sp.c.getContext("2d"); g.setTransform(DPR, 0, 0, DPR, (ox - bx) * DPR, (oy - by) * DPR);
    const prev = ctx; ctx = g; try { drawTree(t); } finally { ctx = prev; }
  }
  ctx.drawImage(sp.c, bx - sp.ox, by - sp.oy, sp.w, sp.h);
}
function drawTree(t) {
  const k = t.s * 2.78, R0 = t.s * Math.SQRT2, base = [t.i, t.j, t.h];
  groundShadow(t.i + 0.05, t.j + 0.05, t.h, (t.kind === "ginkgo" ? 0.17 : t.kind === "bush" ? 0.2 : 0.24) * t.s);
  const lx = t.lean * t.s * 1.4, ly = t.lean * t.s * 0.6;
  // trunk: a tapered four-sided post, so it has a lit side and a shaded side from any angle
  const trunk = (z, col, w) => {
    const r0 = w * R0 * 0.36, r1 = r0 * 0.55, zt = t.h + z * k, tx = t.i + lx, ty = t.j + ly, tris = [];
    const B = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [t.i + a * r0, t.j + b * r0, t.h - 0.02]);
    const T = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [tx + a * r1, ty + b * r1, zt]);
    for (let q = 0; q < 4; q++) { const q1 = (q + 1) % 4; tris.push([B[q], B[q1], T[q1]], [B[q], T[q1], T[q]]); }
    solid(tris, [(t.i + tx) / 2, (t.j + ty) / 2, (t.h + zt) / 2], col, 1);
    return [tx, ty, zt];
  };
  // the crown: a cloud of small leaves around each blob, with branches from the top of the trunk to each cloud.
  // Leaves behind the trunk draw first, then the wood, then the leaves in front, so the branches peek through.
  const blobs = (wood) => {
    const bs = SEASON === "winter" ? 0.82 : 1, sc = SC, kD = cosP;
    if (!t.leaves) t.leaves = makeLeaves(t);
    const cl = t.blobs.map(([bx, bz, br, col, ry], q) => {
      const a = hash(t.i * 5.1 + q, t.j * 2.3 - q) * 6.28, off = Math.abs(bx) * R0, R = br * R0 * bs * 1.05;
      return { x: t.i + Math.cos(a) * off + lx * bz * 2, y: t.j + Math.sin(a) * off + ly * bz * 2, z: t.h + bz * k, R, Hh: R * (ry || 1) / ZU * 0.8, col, shades: [] };
    });
    const pts = [];
    for (const L of t.leaves) {
      const c = cl[L.q], x = c.x + L.dx * c.R, y = c.y + L.dy * c.R, z = c.z + L.dz * c.Hh;
      pts.push([depthKey(x, y, z), x, y, z, L, c]);
    }
    pts.sort((A, B) => A[0] - B[0]);
    const mid = depthKey(t.i, t.j, t.h + k * 0.5);
    const leaf = ([, x, y, z, L, c]) => {
      const [px, py, f] = P(x, y, z), r = L.s * c.R * sc * f;
      // lit by the sun on the outside of the cloud, darker toward its core and underside
      const sh = clamp(0.62 + 0.42 * Math.max(0, L.dx * SUN[0] + L.dy * SUN[1] + L.dz * SUN[2]) * L.out + 0.16 * L.dz + L.j, 0.45, 1.2);
      const lv = Math.round(sh * 12);
      const fill = c.shades[lv] || (c.shades[lv] = rgb(lit(c.col, lv / 12)));
      const ca = Math.cos(L.rot) * r, sa = Math.sin(L.rot) * r * kD;
      ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(px - ca, py - sa);
      ctx.quadraticCurveTo(px - sa * 1.1, py + ca * 1.1, px + ca, py + sa); ctx.quadraticCurveTo(px + sa * 1.1, py - ca * 1.1, px - ca, py - sa); ctx.fill();
    };
    let q = 0;
    for (; q < pts.length && pts[q][0] < mid; q++) leaf(pts[q]);
    const top = wood && wood();
    if (top) {
      ctx.strokeStyle = rgb(lit(C.bark, 0.8)); ctx.lineCap = "round";
      const T = P(...top);
      for (const c of cl) {
        const E = P(c.x, c.y, c.z - c.Hh * 0.25), w = Math.max(1, t.s * TW * cam.zoom * 0.028);
        ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(T[0], T[1]); ctx.lineTo(E[0], E[1]); ctx.stroke();
      }
    }
    for (; q < pts.length; q++) leaf(pts[q]);
  };
  const crown = (z, col, w) => blobs(() => trunk(z, col, w));
  if (t.kind === "maple") blobs(() => { const top = trunk(0.36, C.bark, 0.07); if (t.swing) drawSwingBranch(t.swing); return top; });
  else if (t.kind === "ginkgo") crown(0.42, C.bark, 0.055);
  else if (t.kind === "birch") {
    blobs(() => {
      const [tx, ty, zt] = trunk(0.72, [230, 226, 216], 0.05);
      // dark bark marks on the front of the trunk
      const fx = Math.sin(cam.yaw), fy = Math.cos(cam.yaw), r = 0.05 * R0 * 0.5;
      ctx.strokeStyle = rgb(lit([60, 52, 50])); ctx.lineWidth = Math.max(1, t.s * TW * cam.zoom * 0.02);
      for (const q of [0.25, 0.45, 0.65]) {
        const px = t.i + (tx - t.i) * q + fx * r, py = t.j + (ty - t.j) * q + fy * r, pz = t.h + (zt - t.h) * q;
        const A = P(px - fy * r * 0.8, py + fx * r * 0.8, pz), B = P(px + fy * r * 0.6, py - fx * r * 0.6, pz);
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
      }
      return [tx, ty, zt];
    });
  } else if (t.kind === "bush") blobs(null);
  else if (t.kind === "bare") crown(0.55, [92, 66, 50], 0.05);
  else {
    // pine and larch: stacked low-poly cones, each tier a little narrower, snow-capped in winter
    const col = t.pcol, L = t.layers, n = 7, a0 = hash(t.i, t.j) * 6.28;
    trunk(0.2, C.bark, 0.05);
    for (let q = 0; q < L; q++) {
      const z0 = t.h + (0.12 + q * 0.6 / L) * k, z1 = z0 + (0.36 * 3 / L + 0.04) * k, w = (0.27 - q * (0.18 / L)) * R0;
      const lc = SEASON === "winter" ? mix(col, [236, 240, 246], q === L - 1 ? 0.8 : 0.32) : col;
      const apex = [t.i + lx * q / L, t.j + ly * q / L, z1], rim = Array.from({ length: n }, (_, m) => { const a = a0 + q * 0.4 + m / n * Math.PI * 2, j = 0.88 + 0.24 * hash(t.i * 3 + m, t.j + q); return [t.i + Math.cos(a) * w * j, t.j + Math.sin(a) * w * j, z0 - 0.04 * k]; });
      const c = [t.i, t.j, z0 + 0.0001], tris = [];
      for (let m = 0; m < n; m++) tris.push([apex, rim[m], rim[(m + 1) % n]], [c, rim[(m + 1) % n], rim[m]]);
      solid(tris, [t.i, t.j, (z0 + z1) / 2], lc, 1.02);
    }
  }
}
// ---------- stream, airstrip, plane, foxes ----------
function drawRibbonSeg(k, t) {
  const a = RIBBON[k], b = RIBBON[k + 1];
  const pts = [P(a.x + a.nx * a.w, a.y + a.ny * a.w, a.h), P(b.x + b.nx * b.w, b.y + b.ny * b.w, b.h), P(b.x - b.nx * b.w, b.y - b.ny * b.w, b.h), P(a.x - a.nx * a.w, a.y - a.ny * a.w, a.h)];
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 0.01, steep = clamp((a.h - b.h) / len / 2.4, 0, 1);
  const flow = 0.5 + 0.5 * Math.sin(k * 0.55 - t * 0.0016 * (1 + steep * 0.6));
  const col = SEASON === "winter" ? mix([196, 222, 236], [236, 244, 250], steep * 0.6) : mix(mix([78, 146, 182], [196, 226, 238], steep * 0.55), [236, 246, 250], flow * (0.05 + steep * 0.12));
  const fill = rgb(lit(mix(col, S.bot, 0.08), 1));
  ctx.beginPath(); pts.forEach((p, q) => q ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = fill; ctx.lineWidth = 1; ctx.stroke();
}
const RW = 0.17;
function drawRunwaySeg(q, n) {
  const { a, b, tan, rad } = RUNWAY, h = RUNWAY.h + 0.07, t0 = q / n, t1 = (q + 1) / n;
  const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const quad = (u0, u1, w0, w1, col) => {
    const p0 = at(u0), p1 = at(u1);
    if (CAP) return flat3([[p0, w0], [p1, w0], [p1, w1], [p0, w1]].map(([p, w]) => [p[0] + rad[0] * w, p[1] + rad[1] * w, h + (col[0] > 100 ? 0.012 : 0)]), col);
    poly([P(p0[0] + rad[0] * w0, p0[1] + rad[1] * w0, h), P(p1[0] + rad[0] * w0, p1[1] + rad[1] * w0, h), P(p1[0] + rad[0] * w1, p1[1] + rad[1] * w1, h), P(p0[0] + rad[0] * w1, p0[1] + rad[1] * w1, h)], rgb(lit(col)));
  };
  quad(t0, t1 + 0.002, -RW, RW, [74, 74, 82]);
  if (q % 2 && q > 0 && q < n - 1) quad(t0 + 0.02, t1 - 0.02, -0.015, 0.015, [236, 234, 226]);
  if (q === 0 || q === n - 1) { const m = q === 0 ? t0 + 0.02 : t1 - 0.06; for (let s2 = -3; s2 <= 3; s2++) if (s2) quad(m, m + 0.04, s2 * 0.045 - 0.012, s2 * 0.045 + 0.012, [236, 234, 226]); }
}
const TOWER = (() => { const { c, rad, tan } = RUNWAY; return [c[0] + rad[0] * 0.75 + tan[0] * 0.9, c[1] + rad[1] * 0.75 + tan[1] * 0.9]; })();
function drawTower() {
  const [x, y] = TOWER, h = hf(x, y);
  const conc = [222, 214, 200], concD = [176, 170, 160], trim = [60, 58, 66], glass = [110, 168, 192];
  // straight shaft with a band halfway up, drawn bottom to top so nothing paints over what sits above it
  box(x - 0.12, y - 0.12, x + 0.12, y + 0.12, h, h + 0.46, conc);
  box(x - 0.135, y - 0.135, x + 0.135, y + 0.135, h + 0.46, h + 0.5, concD);
  box(x - 0.12, y - 0.12, x + 0.12, y + 0.12, h + 0.5, h + 0.95, conc);
  box(x - 0.2, y - 0.2, x + 0.2, y + 0.2, h + 0.95, h + 1.0, concD); // deck under the cab
  // glass cab with corner frames: the far frames go behind the glass, the near ones in front
  const post = (sx, sy) => { const m = 0.18; box(x + sx * m - 0.014, y + sy * m - 0.014, x + sx * m + 0.014, y + sy * m + 0.014, h + 1.0, h + 1.24, trim); };
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]], near = ([sx, sy]) => depth(x + sx, y + sy) > depth(x, y);
  corners.filter(c => !near(c)).forEach(c => post(...c));
  box(x - 0.18, y - 0.18, x + 0.18, y + 0.18, h + 1.0, h + 1.24, glass, 1.15);
  corners.filter(near).forEach(c => post(...c));
  box(x - 0.23, y - 0.23, x + 0.23, y + 0.23, h + 1.24, h + 1.3, trim); // roof with overhang
  box(x - 0.1, y - 0.1, x + 0.1, y + 0.1, h + 1.3, h + 1.37, concD);
  if (CAP) { bar3([x, y, h + 1.37], [x, y, h + 1.6], 0.018, [90, 88, 92]); ball3(x, y, h + 1.61, 0.028, 0.028, 0.028, [214, 60, 50], false, 6, 4); return; }
  const m0 = P(x, y, h + 1.37), m1 = P(x, y, h + 1.6);
  ctx.strokeStyle = rgb(lit([90, 88, 92])); ctx.lineWidth = Math.max(1, TW * cam.zoom * 0.012); ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.stroke();
  ctx.fillStyle = rgb(lit([200, 60, 50], 1.2)); ctx.beginPath(); ctx.arc(m1[0], m1[1], Math.max(1.2, TW * cam.zoom * 0.018), 0, Math.PI * 2); ctx.fill();
  drawWindsock();
}
function drawWindsock() {
  const wx = RUNWAY.b[0] + RUNWAY.rad[0] * 0.45, wy = RUNWAY.b[1] + RUNWAY.rad[1] * 0.45, wh = hf(wx, wy);
  const p0 = P(wx, wy, wh), p1 = P(wx, wy, wh + 0.8), sway = Math.sin(performance.now() * 0.002) * 0.08;
  if (CAP) {
    // a striped sock on its pole, filling and dropping a little with the breeze
    const T = RUNWAY.tan, at = u => [wx + T[0] * u + sway * u * 0.6, wy + T[1] * u + sway * u, wh + 0.75 - u * u * (0.5 + sway * 1.5)];
    bar3([wx, wy, wh - 0.05], [wx, wy, wh + 0.82], 0.022, [90, 88, 92]);
    for (let q = 0; q < 4; q++) bar3(at(q * 0.085), at(q * 0.085 + 0.085), 0.1 - q * 0.014, q % 2 ? [240, 236, 226] : [236, 112, 40], false, 0.086 - q * 0.014);
    return;
  }
  ctx.strokeStyle = rgb(lit([90, 88, 92])); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
  const s1 = P(wx + RUNWAY.tan[0] * 0.35, wy + RUNWAY.tan[1] * 0.35 + sway, wh + 0.72);
  ctx.fillStyle = rgb(lit([236, 120, 40])); ctx.beginPath(); ctx.moveTo(p1[0], p1[1] - 3); ctx.lineTo(s1[0], s1[1]); ctx.lineTo(p1[0], p1[1] + 3); ctx.closePath(); ctx.fill();
}
// plane: parked at the threshold, or flying a Catmull-Rom circuit around the island
const plane = { mode: "parked", t: 0 };
const FLIGHT = (() => {
  const { a, b } = RUNWAY, h0 = RUNWAY.h + 0.1, ul = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / ul, (b[1] - a[1]) / ul];
  const W = [[a[0], a[1], h0], [a[0] + u[0] * 1.2, a[1] + u[1] * 1.2, h0], [b[0], b[1], h0 + 0.2], [b[0] + u[0] * 2.6, b[1] + u[1] * 2.6, h0 + 2.4]];
  const A = [a[0] - u[0] * 4.6, a[1] - u[1] * 4.6, h0 + 3.0], A2 = [a[0] - u[0] * 1.8, a[1] - u[1] * 1.8, h0 + 0.8];
  const p3 = W[3], a0 = Math.atan2(p3[1] - ICY, p3[0] - ICX), aA = Math.atan2(A[1] - ICY, A[0] - ICX);
  const sg = (u[0] * -Math.sin(a0) + u[1] * Math.cos(a0)) >= 0 ? 1 : -1;
  let sweep = (((aA - a0) * sg) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); if (sweep < 3) sweep += Math.PI * 2;
  const steps = Math.ceil(sweep / 0.45);
  for (let q = 1; q < steps; q++) { const an = a0 + sg * sweep * q / steps, R = lerp(10.5, 9, q / steps); W.push([ICX + Math.cos(an) * R, ICY + Math.sin(an) * R, lerp(10, 7, (q / steps) ** 2)]); }
  W.push(A, A2, [a[0], a[1], h0], [a[0] + u[0] * 1.3, a[1] + u[1] * 1.3, h0]);
  const segT = [];
  for (let q = 0; q < W.length - 1; q++) {
    const l = Math.hypot(W[q + 1][0] - W[q][0], W[q + 1][1] - W[q][1], (W[q + 1][2] - W[q][2]) * 0.6);
    const alt = (W[q][2] + W[q + 1][2]) / 2 - h0, v = q === 0 ? 0.5 : q === W.length - 2 ? 0.55 : Math.min(4.2, 0.9 + alt * 0.42);
    segT.push(l / v);
  }
  return { W, segT, total: segT.reduce((x, y) => x + y, 0), u };
})();
function cr(p0, p1, p2, p3, t) { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }
function flightAt(time) {
  const { W, segT } = FLIGHT; let q = 0, tt = time;
  while (q < segT.length - 1 && tt > segT[q]) { tt -= segT[q]; q++; }
  const t = clamp(tt / segT[q], 0, 1), P0 = W[Math.max(0, q - 1)], P1 = W[q], P2 = W[q + 1], P3 = W[Math.min(W.length - 1, q + 2)];
  return [0, 1, 2].map(c => cr(P0[c], P1[c], P2[c], P3[c], t));
}
function stepPlane(dt) {
  if (plane.mode !== "flying") return;
  plane.t += dt;
  if (plane.t >= FLIGHT.total) { plane.mode = "parked"; plane.t = 0; }
}
function planePose() {
  if (plane.mode !== "flying") { const { a } = RUNWAY; return { x: a[0] + FLIGHT.u[0] * 0.15, y: a[1] + FLIGHT.u[1] * 0.15, h: RUNWAY.h + 0.1, hx: FLIGHT.u[0], hy: FLIGHT.u[1], pitch: 0 }; }
  const p = flightAt(plane.t), q = flightAt(Math.min(FLIGHT.total, plane.t + 0.05));
  let hx = q[0] - p[0], hy = q[1] - p[1]; const hl = Math.hypot(hx, hy) || 1; hx /= hl; hy /= hl;
  return { x: p[0], y: p[1], h: p[2], hx, hy, pitch: Math.atan2(q[2] - p[2], hl) * 0.8 };
}
const PLANE_PARTS = [
  { col: [236, 236, 232], pts: [[0.12, 0, 0.07], [-0.05, 0.5, 0.07], [-0.17, 0.5, 0.07], [-0.12, 0, 0.07], [-0.17, -0.5, 0.07], [-0.05, -0.5, 0.07]] },
  { col: [236, 236, 232], pts: [[-0.33, 0, 0.12], [-0.43, 0.19, 0.12], [-0.47, 0.19, 0.12], [-0.45, 0, 0.12], [-0.47, -0.19, 0.12], [-0.43, -0.19, 0.12]] },
  { col: [220, 222, 226], pts: [[0.46, 0, 0.03], [0.46, 0, 0.12], [-0.44, 0, 0.15], [-0.44, 0, 0.06]] },
  { col: [246, 246, 242], pts: [[0.46, 0, 0.08], [0.24, 0.07, 0.12], [-0.42, 0.035, 0.13], [-0.42, -0.035, 0.13], [0.24, -0.07, 0.12]] },
  { col: [70, 120, 170], pts: [[0.3, 0.05, 0.125], [0.36, 0, 0.12], [0.3, -0.05, 0.125]] },
  { col: [204, 54, 40], pts: [[-0.3, 0, 0.12], [-0.45, 0, 0.36], [-0.49, 0, 0.36], [-0.45, 0, 0.12]] },
];
function drawPlane() {
  const o = planePose(), sp = Math.sin(o.pitch), PS = 0.95;
  const W = ([fx, fy, fz]) => [o.x + (fx * o.hx - fy * o.hy) * PS, o.y + (fx * o.hy + fy * o.hx) * PS, o.h + (fz + fx * sp) * PS];
  const g = groundAt(o.x, o.y);
  if (!CAP && g !== null && o.h - g < 6) {
    ctx.fillStyle = rgba([0, 0, 0], 0.18 * S.light * (1 - (o.h - g) / 6));
    const sh = PLANE_PARTS[0].pts.map(q => { const w = W(q); return P(w[0], w[1], g + 0.02); });
    poly(sh, ctx.fillStyle);
  }
  for (const part of PLANE_PARTS) if (CAP) both3(part.pts.map(W), part.col); else poly(part.pts.map(q => P(...W(q))), rgb(lit(part.col)));
  const c = P(o.x, o.y, o.h); plane.sx = c[0]; plane.sy = c[1];
}
function launchPlane() {
  if (plane.mode === "flying") return;
  plane.mode = "flying"; plane.t = 0;
  showToast(`<span><b>Koi Valley Tower:</b> Runway 03, wind calm, cleared for takeoff.</span><button class="chip" data-proj="runway" type="button">My runway study</button>`);
}
// me: a desk on the grass behind the mountain
const CK = 0.95, CW = ([u, v, z]) => [CAVE.x + (CAVE.out[0] * u + CAVE.tan[0] * v) * CK, CAVE.y + (CAVE.out[1] * u + CAVE.tan[1] * v) * CK, CAVE.h + 0.05 + z * CK];
let OB_DU = 0, OB_DV = 0;
const CI = ([u, v, z]) => CW([u + OB_DU, v + OB_DV, z]);
function obox(u0, u1, v0, v1, z0, z1, col, boost) {
  const F = pts => face(pts.map(CI), col, boost);
  F([[u1, v0, z0], [u1, v1, z0], [u1, v1, z1], [u1, v0, z1]]);
  F([[u0, v0, z0], [u0, v0, z1], [u0, v1, z1], [u0, v1, z0]]);
  F([[u0, v1, z0], [u0, v1, z1], [u1, v1, z1], [u1, v1, z0]]);
  F([[u0, v0, z0], [u1, v0, z0], [u1, v0, z1], [u0, v0, z1]]);
  F([[u0, v0, z1], [u1, v0, z1], [u1, v1, z1], [u0, v1, z1]]);
}
// a generic oriented box: origin, unit axis, height base
function rbox(ox, oy, ax, ay, oh, u0, u1, v0, v1, z0, z1, col, boost) {
  const W = ([u, v, z]) => [ox + ax * u - ay * v, oy + ay * u + ax * v, oh + z];
  const F = pts => face(pts.map(W), col, boost);
  F([[u1, v0, z0], [u1, v1, z0], [u1, v1, z1], [u1, v0, z1]]);
  F([[u0, v0, z0], [u0, v0, z1], [u0, v1, z1], [u0, v1, z0]]);
  F([[u0, v1, z0], [u0, v1, z1], [u1, v1, z1], [u1, v1, z0]]);
  F([[u0, v0, z0], [u1, v0, z0], [u1, v0, z1], [u0, v0, z1]]);
  F([[u0, v0, z1], [u1, v0, z1], [u1, v1, z1], [u0, v1, z1]]);
}
const CODE_COLS = [[255, 170, 90], [140, 210, 255], [190, 240, 160], [240, 140, 200]];
const HOODIE = [128, 86, 56], PANTS = [38, 38, 44], SKIN = [238, 198, 162], HAIR = [32, 26, 28];
function caveFacing() { return CAVE.out[0] * V[0] + CAVE.out[1] * V[1] > 0.02; }
function drawMe(t) {
  const tp = Math.sin(t * 0.016) > 0 ? 0.012 : 0, tq = Math.sin(t * 0.016 + 1.9) > 0 ? 0.012 : 0;
  const rug = () => !CAP && poly([[-0.55, -0.5, 0.01], [0.75, -0.5, 0.01], [0.75, 0.5, 0.01], [-0.55, 0.5, 0.01]].map(q => P(...CW(q))), rgb(lit([176, 70, 52])));
  const chair = () => { obox(-0.36, -0.12, -0.13, 0.13, 0.17, 0.21, [120, 82, 52]); obox(-0.38, -0.34, -0.13, 0.13, 0.21, 0.5, [120, 82, 52]); for (const [u, v] of [[-0.34, -0.11], [-0.34, 0.09], [-0.16, -0.11], [-0.16, 0.09]]) obox(u, u + 0.03, v, v + 0.03, 0, 0.17, [100, 68, 44]); };
  const me = () => {
    // legs under the desk, body, arms on the laptop, head with glasses
    obox(-0.22, 0.08, -0.11, -0.02, 0.17, 0.24, PANTS); obox(-0.22, 0.08, 0.02, 0.11, 0.17, 0.24, PANTS);
    obox(0.04, 0.1, -0.11, -0.02, 0, 0.22, PANTS); obox(0.04, 0.1, 0.02, 0.11, 0, 0.22, PANTS);
    obox(-0.3, -0.1, -0.14, 0.14, 0.19, 0.48, HOODIE);
    obox(-0.33, -0.27, -0.12, 0.12, 0.42, 0.52, HOODIE);
    obox(-0.2, 0.2, -0.16, -0.1, 0.33 + tp, 0.39 + tp, HOODIE); obox(-0.2, 0.2, 0.1, 0.16, 0.33 + tq, 0.39 + tq, HOODIE);
    obox(0.2, 0.25, -0.16, -0.1, 0.34 + tp, 0.38 + tp, SKIN); obox(0.2, 0.25, 0.1, 0.16, 0.34 + tq, 0.38 + tq, SKIN);
    obox(-0.3, -0.06, -0.12, 0.12, 0.48, 0.74, SKIN);
    obox(-0.32, -0.08, -0.13, 0.13, 0.7, 0.8, HAIR); obox(-0.33, -0.25, -0.13, 0.13, 0.52, 0.72, HAIR);
    obox(-0.12, -0.05, -0.13, -0.11, 0.66, 0.74, HAIR); obox(-0.12, -0.05, 0.11, 0.13, 0.66, 0.74, HAIR);
    // glasses on the face (u = -0.06 plane) and along the temples
    if (CAP) {
      const G = (v, z, u = -0.05) => CW([u, v, z]), fr = [34, 32, 36];
      for (const e of [-1, 1]) {
        const a = e * 0.015, b = e * 0.1; for (const [p, q] of [[G(a, 0.6), G(b, 0.6)], [G(b, 0.6), G(b, 0.66)], [G(b, 0.66), G(a, 0.66)], [G(a, 0.66), G(a, 0.6)]]) bar3(p, q, 0.014, fr);
        bar3(G(b, 0.65), G(e * 0.125, 0.65, -0.12), 0.012, fr); obox(-0.059, -0.054, e * 0.058 - 0.011, e * 0.058 + 0.011, 0.612, 0.642, [44, 34, 34]);
      }
      bar3(G(-0.015, 0.645), G(0.015, 0.645), 0.012, fr);
    } else if (caveFacing()) {
      const G = (u, v, z) => P(...CW([u, v, z]));
      ctx.strokeStyle = rgb(lit([30, 28, 30])); ctx.lineWidth = Math.max(1, TW * cam.zoom * 0.012); ctx.lineJoin = "round";
      for (const [v0, v1] of [[-0.1, -0.015], [0.015, 0.1]]) { const q = [G(-0.055, v0, 0.6), G(-0.055, v1, 0.6), G(-0.055, v1, 0.655), G(-0.055, v0, 0.655)]; ctx.fillStyle = rgba([210, 230, 255], 0.35); ctx.beginPath(); q.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      const b0 = G(-0.055, -0.015, 0.64), b1 = G(-0.055, 0.015, 0.64); ctx.beginPath(); ctx.moveTo(b0[0], b0[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke();
      ctx.fillStyle = rgb(lit([40, 30, 30])); for (const v of [-0.058, 0.058]) { const e = G(-0.056, v, 0.625); ctx.beginPath(); ctx.arc(e[0], e[1], Math.max(0.8, TW * cam.zoom * 0.008), 0, Math.PI * 2); ctx.fill(); }
    }
  };
  const desk = () => {
    obox(0.12, 0.62, -0.42, 0.42, 0.28, 0.32, [168, 118, 74]);
    for (const [u, v] of [[0.14, -0.4], [0.14, 0.37], [0.57, -0.4], [0.57, 0.37]]) obox(u, u + 0.03, v, v + 0.03, 0, 0.28, [120, 82, 52]);
    // laptop: base, then the lid leaning back toward me
    obox(0.2, 0.42, -0.17, 0.17, 0.32, 0.335, [176, 178, 186]);
    const lid = [[0.42, -0.17, 0.335], [0.42, 0.17, 0.335], [0.47, 0.17, 0.58], [0.47, -0.17, 0.58]];
    if (CAP) {
      const typed = (t * 0.0009) % 8, on = S.light < 0.7;
      CAP.face(lid.map(CW), [196, 198, 206]); CAP.face(lid.map(([u, v, z]) => CW([u - 0.006, v, z])).reverse(), on ? [44, 62, 100] : [30, 40, 62], on ? 2 : 1);
      obox(0.45, 0.456, -0.02, 0.02, 0.45, 0.49, [244, 246, 250]);
      for (let r = 0; r < 6; r++) { const len = (0.08 + hash(r, 5) * 0.16) * clamp(typed - r, 0, 1); if (len <= 0) continue; const z = 0.55 - r * 0.035, u = 0.408 + (z - 0.335) * 0.2, v = -0.13 + [0, 0.03, 0.06, 0.06, 0.03, 0][r]; bar3(CW([u, v, z]), CW([u, v + len, z]), 0.011, CODE_COLS[r % 4], true); }
      obox(0.48, 0.55, 0.26, 0.33, 0.32, 0.4, [226, 92, 50]); obox(0.5, 0.56, -0.36, -0.3, 0.32, 0.38, [190, 120, 80]); obox(0.49, 0.57, -0.37, -0.29, 0.38, 0.46, [96, 150, 84]);
      return;
    }
    const L = lid.map(q => P(...CW(q))), back = caveFacing();
    poly(L, rgb(lit(back ? [196, 198, 206] : [30, 40, 62])));
    if (back) { const c = P(...CW([0.448, 0, 0.47])); ctx.fillStyle = rgba([255, 255, 255], 0.75 * S.light + 0.2); ctx.beginPath(); ctx.arc(c[0], c[1], Math.max(1.2, TW * cam.zoom * 0.02), 0, Math.PI * 2); ctx.fill(); }
    else {
      const typed = (t * 0.0009) % 8; ctx.lineWidth = Math.max(1, TW * cam.zoom * 0.012); ctx.lineCap = "round";
      for (let r = 0; r < 6; r++) { const len = (0.08 + hash(r, 5) * 0.16) * clamp(typed - r, 0, 1); if (len <= 0) continue; const z = 0.55 - r * 0.035, u = 0.42 + (z - 0.335) * 0.2; const a = P(...CW([u - 0.003, -0.13 + [0, 0.03, 0.06, 0.06, 0.03, 0][r], z])), b = P(...CW([u - 0.003, -0.13 + [0, 0.03, 0.06, 0.06, 0.03, 0][r] + len, z])); ctx.strokeStyle = rgb(CODE_COLS[r % 4]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    }
    obox(0.48, 0.55, 0.26, 0.33, 0.32, 0.4, [226, 92, 50]);
    obox(0.5, 0.56, -0.36, -0.3, 0.32, 0.38, [190, 120, 80]); obox(0.49, 0.57, -0.37, -0.29, 0.38, 0.46, [96, 150, 84]);
  };
  groundShadow(CAVE.x, CAVE.y, CAVE.h, 0.32);
  rug();
  // draw in order of distance from the camera
  const order = caveFacing() ? [chair, me, desk] : [desk, me, chair];
  for (const f of order) f();
  if (!CAP) drawDeskCode(t);
  const c = P(...CW([0, 0, 0.5])); CAVE.sx = c[0]; CAVE.sy = c[1];
}
// a little "</>" drifting up now and then
function drawDeskCode(t) {
  const ph = (t * 0.0004) % 1;
  if (ph < 0.6) { const c = P(...CW([0.1, 0, 0.95 + ph * 0.6])); ctx.font = `600 ${Math.max(8, TW * cam.zoom * 0.11) | 0}px ui-monospace, monospace`; ctx.textAlign = "center"; ctx.fillStyle = rgba(lit([255, 250, 240]), (1 - ph / 0.6) * 0.85); ctx.fillText("</>", c[0], c[1]); }
}
const drawDeskSpot = () => flat3([[-0.55, -0.5, 0.01], [0.75, -0.5, 0.01], [0.75, 0.5, 0.01], [-0.55, 0.5, 0.01]].map(CW), [176, 70, 52]); // the rug
// a little pond in front of my desk, the way into The Pond page
const MINI = (() => { const [x, y] = CW([1.0, 0.62, 0]); return { x, y, h: CAVE.h + 0.04, r: 0.4 }; })();
const miniRing = (r, k0) => Array.from({ length: 20 }, (_, k) => { const a = k / 20 * Math.PI * 2, w = r * (1 + 0.1 * Math.sin(a * 3 + k0) + 0.05 * Math.cos(a * 5)); return [MINI.x + Math.cos(a) * w, MINI.y + Math.sin(a) * w * 0.85]; });
const MINI_RIM = miniRing(MINI.r, 0.7), MINI_WATER = miniRing(MINI.r * 0.8, 0.7);
// rounded stones around the edge, drawn back to front so the near ones sit over the water
const MINI_STONES = miniRing(MINI.r * 0.9, 0.7).filter((_, k) => k % 2 === 0).map(([x, y], k) => ({ x, y, s: 0.045 + hash(k, 41) * 0.025, z: 0.035 + hash(k, 42) * 0.03, a: hash(k, 43) * 3 }));
function drawMiniPond(t) {
  const ice = SEASON === "winter";
  if (CAP) {
    flat3(MINI_RIM.map(([x, y]) => [x, y, MINI.h]), ice ? [206, 212, 220] : [150, 146, 136]); flat3(MINI_WATER.map(([x, y]) => [x, y, MINI.h + 0.015]), ice ? [168, 204, 224] : [64, 128, 150]);
    if (!ice) flat3(Array.from({ length: 10 }, (_, k) => { const a = 0.4 + k / 10 * 5.6; return [MINI.x - 0.12 + Math.cos(a) * 0.08, MINI.y + 0.05 + Math.sin(a) * 0.07, MINI.h + 0.03]; }), SEASON === "autumn" ? [150, 132, 60] : [86, 140, 70]);
    return miniStones(ice);
  }
  poly(MINI_RIM.map(([x, y]) => P(x, y, MINI.h)), rgb(lit(ice ? [176, 182, 190] : [150, 146, 136])));
  // frozen over in winter, like the koi pond
  poly(MINI_WATER.map(([x, y]) => P(x, y, MINI.h + 0.01)), rgb(lit(ice ? [160, 196, 218] : [64, 128, 150])));
  if (!ice) {
    const pad = Array.from({ length: 10 }, (_, k) => { const a = 0.4 + k / 10 * 5.6; return P(MINI.x - 0.12 + Math.cos(a) * 0.08, MINI.y + 0.05 + Math.sin(a) * 0.07, MINI.h + 0.02); });
    poly(pad, rgb(lit(SEASON === "autumn" ? [150, 132, 60] : [86, 140, 70])));
  }
  drawMiniFish(t); miniStones(ice);
}
function drawMiniFish(t) {
  const ice = SEASON === "winter";
  // one small fish circling slowly, a faint shape under the ice in winter
  const a = t * (ice ? 0.0002 : 0.0005), fx = MINI.x + Math.cos(a) * 0.17, fy = MINI.y + Math.sin(a) * 0.13;
  const f0 = P(fx, fy, MINI.h + 0.015), f1 = P(fx - Math.sin(a) * -0.07, fy + Math.cos(a) * 0.055, MINI.h + 0.015);
  ctx.globalAlpha = ice ? 0.35 : 1;
  ctx.strokeStyle = rgb(lit([236, 120, 52])); ctx.lineWidth = Math.max(1.5, TW * cam.zoom * 0.035); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(f0[0], f0[1]); ctx.lineTo(f1[0], f1[1]); ctx.stroke();
  ctx.globalAlpha = 1;
  if (ice) { // a couple of hairline cracks in the ice
    ctx.strokeStyle = rgba(lit([250, 252, 255]), 0.8); ctx.lineWidth = Math.max(0.8, TW * cam.zoom * 0.008);
    for (const [u0, v0, u1, v1] of [[-0.2, -0.05, 0.05, 0.1], [0.05, 0.1, 0.18, 0.02], [0.05, 0.1, 0.0, 0.22]]) { const A = P(MINI.x + u0, MINI.y + v0, MINI.h + 0.012), B = P(MINI.x + u1, MINI.y + v1, MINI.h + 0.012); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); }
  }
}
function miniStones(ice) {
  for (const st of [...MINI_STONES].sort((p, q) => depthKey(p.x, p.y, MINI.h) - depthKey(q.x, q.y, MINI.h))) {
    rbox(st.x, st.y, Math.cos(st.a), Math.sin(st.a), MINI.h, -st.s, st.s, -st.s * 0.8, st.s * 0.8, 0, st.z, [148, 144, 134]);
    if (ice) rbox(st.x, st.y, Math.cos(st.a), Math.sin(st.a), MINI.h, -st.s * 0.8, st.s * 0.8, -st.s * 0.65, st.s * 0.65, st.z, st.z + 0.012, [240, 243, 248]);
  }
}
// The Pond works out the same season and the live hour on its own, so the URL only carries a hand-picked season or a scrubbed hour.
// The swing's branch: two tapered four-sided pieces out of the trunk, rising a little toward the tip.
function drawSwingBranch(sw) {
  const { t, dir, L, zb } = sw, pts = [[t.i, t.j, zb - 0.06], [t.i + dir[0] * L * 0.55, t.j + dir[1] * L * 0.55, zb + 0.03], [t.i + dir[0] * (L + 0.1), t.j + dir[1] * (L + 0.1), zb + 0.06]];
  const rad = [0.055, 0.04, 0.028];
  for (let q = 0; q < 2; q++) {
    const A = pts[q], B = pts[q + 1], ra = rad[q], rb = rad[q + 1];
    const ring = (c, r) => [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([a, b]) => [c[0] + sw.n[0] * a * r, c[1] + sw.n[1] * a * r, c[2] + b * r / ZU]);
    const RA = ring(A, ra), RB = ring(B, rb), tris = [];
    for (let m = 0; m < 4; m++) { const m1 = (m + 1) % 4; tris.push([RA[m], RA[m1], RB[m1]], [RA[m], RB[m1], RB[m]]); }
    tris.push([RB[0], RB[1], RB[2]], [RB[0], RB[2], RB[3]]);
    solid(tris, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], C.bark, 1);
  }
  // in winter a line of snow rests along the top of the branch
  if (SEASON === "winter" && CAP) { const up = (p, r) => [p[0], p[1], p[2] + r / ZU]; bar3(up(pts[0], 0.055), up(pts[1], 0.04), 0.05, [240, 243, 248], false, 0.045); bar3(up(pts[1], 0.04), up(pts[2], 0.028), 0.045, [240, 243, 248], false, 0.03); }
  else if (SEASON === "winter") {
    ctx.strokeStyle = rgb(lit([240, 243, 248])); ctx.lineCap = "round"; ctx.lineWidth = Math.max(1, TW * cam.zoom * 0.03);
    const a = P(pts[0][0], pts[0][1], pts[0][2] + 0.06 / ZU), b = P(pts[1][0], pts[1][1], pts[1][2] + 0.045 / ZU), c = P(pts[2][0], pts[2][1], pts[2][2] + 0.03 / ZU);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
  }
}
// It sways a little on its own, as if the breeze moves it; a tap gives it a push before the page opens.
function stepSwing(t, dt) {
  const sw = SWING;
  sw.push = Math.max(0, sw.push - dt * 0.12);
  const amp = reduceMotion ? 0 : 0.07 + 0.025 * Math.sin(t * 0.00013) + sw.push;
  sw.ang = amp * Math.sin(t * 0.0019);
}
function drawSwing() {
  const sw = SWING, { dir, n, rope, x, y, z } = sw, s = Math.sin(sw.ang), c = Math.cos(sw.ang);
  const sx = x + n[0] * s * rope * ZU, sy = y + n[1] * s * rope * ZU, sz = z - c * rope;
  // two ropes from the branch to the ends of the seat
  ctx.strokeStyle = rgb(lit([206, 182, 132], 0.9)); ctx.lineCap = "round"; ctx.lineWidth = Math.max(1, TW * cam.zoom * 0.016);
  for (const u of [-0.15, 0.15]) {
    if (CAP) { bar3([x + dir[0] * u, y + dir[1] * u, z - 0.02], [sx + dir[0] * u, sy + dir[1] * u, sz + 0.03], 0.02, [206, 182, 132]); continue; }
    const A = P(x + dir[0] * u, y + dir[1] * u, z - 0.02), B = P(sx + dir[0] * u, sy + dir[1] * u, sz + 0.03);
    ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
  }
  // the seat: a small plank
  rbox(sx, sy, dir[0], dir[1], sz, -0.19, 0.19, -0.075, 0.075, -0.012, 0.03, [150, 104, 64]);
  if (SEASON === "winter") rbox(sx, sy, dir[0], dir[1], sz, -0.17, 0.17, -0.06, 0.06, 0.03, 0.045, [240, 243, 248]);
  const p = P(sx, sy, sz); sw.sx = p[0]; sw.sy = p[1];
}
function swingAt(x, y) { return SWING.sx !== undefined && Math.hypot(SWING.sx - x, SWING.sy - y) < TW * cam.zoom * 0.45 && !occluded(SWING.x, SWING.y, SWING.z - SWING.rope); }
// The Swing is its own page too, with the same season and hour.
function goSwing() {
  const q = [];
  if (SEASON !== seasonFromDate()) q.push("season=" + SEASON);
  if (!live) q.push("hour=" + hourNow.toFixed(2));
  location.href = "/swing" + (q.length ? "?" + q.join("&") : "");
}
function goPond() {
  const q = [];
  if (SEASON !== seasonFromDate()) q.push("season=" + SEASON);
  if (!live) q.push("hour=" + hourNow.toFixed(2));
  location.href = "/pond" + (q.length ? "?" + q.join("&") : "");
}
// The Forest works out the same season and the live hour on its own, like The Pond.
function goForest() {
  const q = [];
  if (SEASON !== seasonFromDate()) q.push("season=" + SEASON);
  if (!live) q.push("hour=" + hourNow.toFixed(2));
  location.href = "/forest" + (q.length ? "?" + q.join("&") : "");
}
function groveAt(x, y) { const c = P(GROVE.x, GROVE.y, GROVE.h + 0.8); return Math.hypot(c[0] - x, c[1] - y) < TW * cam.zoom * 0.9 && !occluded(GROVE.x, GROVE.y, GROVE.h + 1); }
function miniAt(x, y) { const c = P(MINI.x, MINI.y, MINI.h); return Math.hypot(c[0] - x, c[1] - y) < TW * cam.zoom * 0.45 && !occluded(MINI.x, MINI.y, MINI.h + 0.2); }
function caveAt(x, y) { return CAVE.sx && Math.hypot(CAVE.sx - x, CAVE.sy - y) < TW * 0.5 && !occluded(...CW([0, 0, 0.6])); }
function visitCave() {
  showToast(`<span><b>You found me.</b> Probably fixing a bug I wrote yesterday.</span><button class="chip" data-place="about" type="button">About me</button>`);
}
// stairs: wooden treads that follow the slope, with posts and a rope
const STAIRS = (() => {
  const out = [];
  let acc = 0;
  for (let k = 1; k < STAIR_LINE.length; k++) {
    const a = STAIR_LINE[k - 1], b = STAIR_LINE[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    acc += l;
    if (acc >= 0.17) { acc = 0; const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; out.push({ x: b[0], y: b[1], d, h: hf(b[0], b[1]) }); }
  }
  return out;
})();
function drawTread(k) {
  const s2 = STAIRS[k], col = [146, 104, 66].map(c => c * (0.9 + hash(k, 2) * 0.18));
  rbox(s2.x, s2.y, s2.d[0], s2.d[1], s2.h, -0.06, 0.06, -0.24, 0.24, -0.04, 0.05, col);
  if (k % 3 === 0) for (const sd of [-1, 1]) rbox(s2.x, s2.y, s2.d[0], s2.d[1], s2.h, -0.03, 0.03, sd * 0.29 - 0.03, sd * 0.29 + 0.03, 0, 0.32, [110, 76, 50]);
}
function drawRopes() {
  ctx.strokeStyle = rgb(lit([196, 170, 120])); ctx.lineWidth = Math.max(1, TW * cam.zoom * 0.012);
  for (const sd of [-1, 1]) {
    ctx.beginPath(); let first = true;
    for (let k = 0; k < STAIRS.length; k += 3) { const s2 = STAIRS[k], px = s2.x - s2.d[1] * sd * 0.29, py = s2.y + s2.d[0] * sd * 0.29, [X, Y] = P(px, py, s2.h + 0.3); first ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); first = false; }
    ctx.stroke();
  }
}
// stepping stones
const STONES = (() => {
  const out = []; let acc = 0.2;
  for (let k = 1; k < STONE_LINE.length; k++) {
    const a = STONE_LINE[k - 1], b = STONE_LINE[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]); acc += l;
    if (acc >= 0.36) { acc = 0; const j = (hash(k, 9) - 0.5) * 0.12, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; out.push({ x: b[0] + nx * j, y: b[1] + ny * j, r: 0.16 + hash(k, 4) * 0.05, rot: hash(k, 1) * 3, col: [168, 164, 156].map(c => c * (0.9 + hash(k, 6) * 0.16)) }); }
  }
  for (const s2 of out) s2.h = hf(s2.x, s2.y);
  return out.filter(s2 => lakeD(s2.x, s2.y) > 1.35 && insideIsland(s2.x, s2.y, 0.9) && Math.abs(hf(s2.x + 0.2, s2.y) - hf(s2.x - 0.2, s2.y)) + Math.abs(hf(s2.x, s2.y + 0.2) - hf(s2.x, s2.y - 0.2)) < 0.5 && !MARKS.some(m => Math.hypot(m.i + 0.5 - s2.x, m.j + 0.5 - s2.y) < 0.75));
})();
function drawStone(s2) {
  const pts = Array.from({ length: 9 }, (_, q) => { const a = s2.rot + q / 9 * Math.PI * 2, r = s2.r * (0.85 + hash(q, s2.rot * 10) * 0.25); return [s2.x + Math.cos(a) * r, s2.y + Math.sin(a) * r * 0.85]; });
  if (CAP) {
    const top = pts.map(([x, y]) => [s2.x + (x - s2.x) * 0.9, s2.y + (y - s2.y) * 0.9, meshH(x, y) + 0.085]);
    flat3(top, SEASON === "winter" ? [226, 231, 238] : s2.col);
    pts.forEach(([x, y], q) => { const n = (q + 1) % pts.length; CAP.face([[x, y, meshH(x, y) - 0.04], [...pts[n], meshH(...pts[n]) - 0.04], top[n], top[q]], s2.col.map(c => c * 0.86)); });
    return;
  }
  poly(pts.map(([x, y]) => P(x, y, hf(x, y) + 0.02)), rgb(lit(s2.col.map(c => c * 0.75))));
  poly(pts.map(([x, y]) => P(x, y, hf(x, y) + 0.07)), rgb(lit(s2.col, 1.04)));
}
// dock: off the shore between the cabin and the front of the pond, reaching toward the middle
const DOCK = (() => {
  const ang = 0.62, k = Math.round(((ang + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * SHORE.length) % SHORE.length;
  const [sx, sy] = SHORE[k], d = [LAKE.cx - sx, LAKE.cy - sy], dl = Math.hypot(...d);
  return { x: sx, y: sy, ax: d[0] / dl, ay: d[1] / dl };
})();
function drawDockParts() {
  const { x, y, ax, ay } = DOCK, h = WATER_H + 0.12;
  for (const u of [0.55, 1.15]) for (const v of [-0.2, 0.17]) rbox(x, y, ax, ay, WATER_H - 0.1, u, u + 0.06, v, v + 0.06, 0, 0.3, [96, 66, 44]);
  for (let q = 0; q < 8; q++) { const u = -0.35 + q * 0.19; rbox(x, y, ax, ay, h, u, u + 0.16, -0.23, 0.23, -0.04, 0.02, [150, 108, 70].map(c => c * (0.9 + hash(q, 8) * 0.16))); }
}
// zen garden: raked gravel, a few rocks with rings, a wooden border
const ZEN_ROCKS = [[14.9, 6.0, 0.22, 0.28], [15.75, 5.8, 0.15, 0.2], [15.55, 6.5, 0.12, 0.14]];
function drawZen(t) {
  const h = ZEN.h + 0.12, G = (x, y) => P(x, y, h);
  if (CAP) {
    const sand = SEASON === "winter" ? [236, 238, 242] : [228, 222, 206], rake = SEASON === "winter" ? [206, 212, 222] : [194, 186, 168], w2 = 0.011;
    flat3([[ZEN.x0, ZEN.y0, h], [ZEN.x1, ZEN.y0, h], [ZEN.x1, ZEN.y1, h], [ZEN.x0, ZEN.y1, h]], sand);
    // raked lines that bend around the rocks, each a thin ribbon a hair above the sand
    const near = (x, y) => Math.min(...ZEN_ROCKS.map(([rx, ry, rr]) => Math.hypot(x - rx, y - ry) - rr - 0.33));
    for (let y = ZEN.y0 + 0.1; y < ZEN.y1 - 0.05; y += 0.1) for (let x = ZEN.x0 + 0.05; x < ZEN.x1 - 0.06; x += 0.05) { if (near(x, y) < 0 || near(x + 0.05, y) < 0) continue; const f = u => y + Math.sin(u * 3 + y) * 0.015; flat3([[x, f(x) - w2, h + 0.004], [x + 0.05, f(x + 0.05) - w2, h + 0.004], [x + 0.05, f(x + 0.05) + w2, h + 0.004], [x, f(x) + w2, h + 0.004]], rake); }
    for (const [rx, ry, rr] of ZEN_ROCKS) for (const R of [rr + 0.1, rr + 0.2, rr + 0.3]) for (let q = 0; q < 28; q++) { const p = [q, q + 1].map(v => v / 28 * Math.PI * 2), at = (a, r) => [clamp(rx + Math.cos(a) * r, ZEN.x0, ZEN.x1), clamp(ry + Math.sin(a) * r, ZEN.y0, ZEN.y1), h + 0.004]; flat3([at(p[0], R - w2), at(p[1], R - w2), at(p[1], R + w2), at(p[0], R + w2)], rake); }
  }
  if (!CAP) {
  poly([G(ZEN.x0, ZEN.y0), G(ZEN.x1, ZEN.y0), G(ZEN.x1, ZEN.y1), G(ZEN.x0, ZEN.y1)], rgb(lit([228, 222, 206])));
  ctx.lineWidth = 1; ctx.strokeStyle = rgba(lit([186, 178, 160]), 0.9);
  for (let y = ZEN.y0 + 0.1; y < ZEN.y1 - 0.05; y += 0.1) { ctx.beginPath(); for (let x = ZEN.x0 + 0.05; x <= ZEN.x1 - 0.04; x += 0.1) { const w = y + Math.sin(x * 3 + y) * 0.015; const [X, Y] = G(x, w); x === ZEN.x0 + 0.05 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); } ctx.stroke(); }
  for (const [rx, ry, rr] of ZEN_ROCKS) {
    const ring = R => { ctx.beginPath(); for (let q = 0; q <= 28; q++) { const a = q / 28 * Math.PI * 2, [X, Y] = G(rx + Math.cos(a) * R, ry + Math.sin(a) * R); q ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } };
    ring(rr + 0.32); ctx.fillStyle = rgb(lit([228, 222, 206])); ctx.fill();
    for (const R of [rr + 0.1, rr + 0.2, rr + 0.3]) { ring(R); ctx.stroke(); }
  }
  }
  const W = [124, 92, 62];
  box(ZEN.x0 - 0.06, ZEN.y0 - 0.06, ZEN.x1 + 0.06, ZEN.y0, ZEN.h - 0.1, h + 0.06, W);
  box(ZEN.x0 - 0.06, ZEN.y0, ZEN.x0, ZEN.y1, ZEN.h - 0.1, h + 0.06, W);
}
function drawZenFront() {
  const h = ZEN.h + 0.12, W = [124, 92, 62];
  box(ZEN.x0 - 0.06, ZEN.y1, ZEN.x1 + 0.06, ZEN.y1 + 0.06, ZEN.h - 0.1, h + 0.06, W);
  box(ZEN.x1, ZEN.y0, ZEN.x1 + 0.06, ZEN.y1, ZEN.h - 0.1, h + 0.06, W);
}
function drawZenRock(k) {
  const [x, y, r, hh] = ZEN_ROCKS[k], h = ZEN.h + 0.12, n = 7, col = [128, 122, 118];
  const base = Array.from({ length: n }, (_, q) => { const a = q / n * Math.PI * 2 + k; return [x + Math.cos(a) * r * (0.85 + hash(q, k) * 0.3), y + Math.sin(a) * r * (0.85 + hash(k, q) * 0.3)]; });
  const top = base.map(([bx, by]) => [x + (bx - x) * 0.45, y + (by - y) * 0.45]), th = h + hh;
  for (let q = 0; q < n; q++) { const q1 = (q + 1) % n; face([[...base[q], h], [...base[q1], h], [...top[q1], th], [...top[q], th]], col); }
  face(top.map(([a, b]) => [a, b, th]), col.map(c => c * 1.08));
}
// after dark the animals settle down and sleep where they stop; each has its own bedtime so they don't all drop at once
const bedtime = a => S.light < (a.nap ??= 0.43 + Math.random() * 0.07);
function drawSleeper(a, u, o) {
  const h = hf(a.x, a.y), [x, y] = P(a.x, a.y, h);
  const ah = P(a.x + Math.cos(a.dir) * 0.3, a.y + Math.sin(a.dir) * 0.3, h), face = ah[0] >= x ? 1 : -1;
  const t = performance.now() / 1000, br = 1 + 0.05 * Math.sin(t * 1.7 + (a.phase || 0) * 3); // slow breathing
  const E = (cx, cy, rx, ry, rot, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx * u, cy * u, rx * u, ry * u, rot, 0, Math.PI * 2); ctx.fill(); };
  const dark = rgb(lit([40, 30, 26]));
  ctx.fillStyle = rgba([0, 0, 0], 0.16 * S.light); ctx.beginPath(); ctx.ellipse(x, y, u * 0.95, u * 0.28, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.scale(face, 1); ctx.lineCap = "round";
  if (o.ears === "long") { E(-0.05, -0.62 * br, 0.08, 0.3, 1.25, o.furD); E(0.05, -0.58 * br, 0.08, 0.3, 1.35, o.fur); }
  E(-0.08, -0.3 * br, 0.68, 0.32 * br, 0, o.fur);
  if (o.belly) E(0.0, -0.18, 0.5, 0.12, 0, o.belly);
  if (o.tail) { E(0.12, -0.13, 0.62, 0.15, -0.04, o.fur); E(0.7, -0.15, 0.15, 0.1, -0.1, o.tail); } // brush wrapped round the front
  // head tucked down at the front, resting on the ground
  const hx = 0.55, hy = -0.27 - (br - 1) * 0.6;
  if (o.ears === "fox") for (const [ex, col] of [[-0.12, o.furD], [0.04, o.fur]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo((hx + ex - 0.08) * u, (hy - 0.12) * u); ctx.lineTo((hx + ex - 0.2) * u, (hy - 0.34) * u); ctx.lineTo((hx + ex + 0.06) * u, (hy - 0.16) * u); ctx.closePath(); ctx.fill(); }
  if (o.ears === "round") { E(hx - 0.14, hy - 0.2, 0.09, 0.09, 0, o.furD); E(hx + 0.08, hy - 0.22, 0.09, 0.09, 0, o.fur); }
  if (o.ears === "deer") { E(hx - 0.12, hy - 0.2, 0.05, 0.12, -0.9, o.furD); E(hx + 0.02, hy - 0.22, 0.05, 0.12, -0.5, o.fur); }
  if (o.antlers) { ctx.strokeStyle = o.antlers; ctx.lineWidth = Math.max(1, u * 0.06); ctx.beginPath(); ctx.moveTo((hx - 0.05) * u, (hy - 0.15) * u); ctx.quadraticCurveTo((hx - 0.35) * u, (hy - 0.45) * u, (hx - 0.3) * u, (hy - 0.7) * u); ctx.moveTo((hx - 0.2) * u, (hy - 0.38) * u); ctx.lineTo((hx - 0.02) * u, (hy - 0.55) * u); ctx.stroke(); }
  E(hx, hy, 0.24 * (o.head || 1), 0.18 * (o.head || 1), 0.15, o.fur);
  if (o.muzzle) E(hx + 0.2, hy + 0.05, 0.12, 0.08, 0.1, o.muzzle);
  ctx.strokeStyle = dark; ctx.lineWidth = Math.max(0.8, u * 0.035); ctx.beginPath(); ctx.arc((hx + 0.06) * u, (hy - 0.04) * u, u * 0.05, 0.2, Math.PI - 0.2); ctx.stroke(); // closed eye
  ctx.restore();
  // a couple of z's drifting up
  ctx.save(); ctx.font = `600 ${Math.max(8, u * 0.42)}px system-ui, sans-serif`; ctx.textAlign = "center";
  for (let k = 0; k < 2; k++) {
    const q = (t * 0.35 + (a.phase || 0) * 0.37 + k * 0.5) % 1;
    ctx.fillStyle = `rgba(232,238,255,${(0.75 * Math.sin(q * Math.PI)).toFixed(3)})`;
    ctx.fillText("z", x + face * u * (0.45 + q * 0.35), y - u * (0.75 + q * 1.1));
  }
  ctx.restore();
  a.sx = x; a.sy = y - u * 0.3;
}
// foxes
function foxOk(x, y) { const h = hf(x, y); return insideIsland(x, y, 0.9) && lakeD(x, y) > 1.3 && h > WATER_H + 0.35 && h < 4.3 && riverInfo(x, y)[0] > 0.3 && runwayD(x, y) > 0.3 && !MARKS.some(m => Math.hypot(m.i + 0.5 - x, m.j + 0.5 - y) < 1.05) && Math.hypot(x - CAVE.x, y - CAVE.y) > 1.1 && zenD(x, y) > 0.35 && Math.hypot(x - (SWING.t.i + SWING.x) / 2, y - (SWING.t.j + SWING.y) / 2) > 1.15; }
function foxPath(x0, y0, x1, y1) { for (let q = 1; q <= 10; q++) if (!foxOk(lerp(x0, x1, q / 10), lerp(y0, y1, q / 10))) return false; return true; }
function foxTarget(f, far, away) {
  for (let n = 0; n < 40; n++) {
    const a = away !== undefined ? away + (Math.random() - 0.5) * 1.2 : Math.random() * 6.28, d = 1.5 + Math.random() * (far ? 5 : 3);
    const x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d;
    if (foxPath(f.x, f.y, x, y)) { f.tx = x; f.ty = y; f.state = "run"; return true; }
  }
  return false;
}
function foxHome(x, y) { for (let r = 0; r < 6; r += 0.25) for (let a = 0; a < 6.28; a += 0.4) { const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (foxOk(px, py)) return [px, py]; } return [x, y]; }
const foxes = [[14.4, 15.0], [4.4, 11.4], [14.6, 6.8]].map(p => foxHome(...p)).map(([x, y], k) => ({ x, y, tx: x, ty: y, dir: k * 2, speed: 0, state: "sit", timer: 1 + k * 1.7, phase: 0, hop: 0, scared: 0 }));
function stepFoxes(dt) {
  for (const f of foxes) {
    f.hop = Math.max(0, f.hop - dt * 1.8); f.scared = Math.max(0, f.scared - dt);
    if (f.state === "sit") {
      f.sleep = f.scared > 0 || !bedtime(f) ? Math.max(0, (f.sleep || 0) - dt * 3) : Math.min(1, (f.sleep || 0) + dt * 0.8);
      if (f.sleep > 0 || bedtime(f) && f.scared <= 0) continue; // asleep, or settling down for the night
      f.timer -= dt; if (f.timer < 0) foxTarget(f, Math.random() < 0.4); continue;
    }
    const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy);
    if (d < 0.15) { f.state = "sit"; f.timer = 1.5 + Math.random() * 4; f.speed = 0; continue; }
    const da = ((Math.atan2(dy, dx) - f.dir + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    f.dir += clamp(da, -6 * dt, 6 * dt);
    f.speed = lerp(f.speed, f.scared > 0 ? 2.6 : 1.15, dt * 3);
    const nx = f.x + Math.cos(f.dir) * f.speed * dt, ny = f.y + Math.sin(f.dir) * f.speed * dt;
    if (foxOk(nx, ny)) { f.x = nx; f.y = ny; } else if (!foxTarget(f, false)) { const [hx, hy] = foxHome(f.x, f.y); f.x = hx; f.y = hy; f.state = "sit"; f.timer = 0.6; }
    f.phase += dt * (5 + f.speed * 7);
  }
}
// autumn: fat bears ambling around, fattened up for winter
const bears = [[13.4, 15.4], [5.2, 9.6]].map(p => foxHome(...p)).map(([x, y], k) => ({ x, y, tx: x, ty: y, dir: 1 + k * 2, state: "sit", timer: 2 + k * 3, phase: k, sitting: 0 }));
function stepBears(dt, list = bears, speed = 0.32) {
  for (const b of list) {
    if (b.state === "sit") {
      b.sleep = bedtime(b) ? Math.min(1, (b.sleep || 0) + dt * 0.8) : Math.max(0, (b.sleep || 0) - dt * 3);
      if (b.sleep > 0) { b.sitting = 1; continue; }
    }
    if (b.state === "sit") { b.sitting = Math.min(1, b.sitting + dt * 1.5); b.timer -= dt; if (b.timer < 0) { if (foxTarget(b, false)) b.state = "walk"; else b.timer = 1; } continue; }
    b.sitting = Math.max(0, b.sitting - dt * 2);
    const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy);
    if (d < 0.08) { b.state = "sit"; b.timer = 3 + Math.random() * 5; continue; }
    const want = Math.atan2(dy, dx); let da = ((want - b.dir + Math.PI * 3) % (Math.PI * 2)) - Math.PI; b.dir += clamp(da, -dt * 2, dt * 2);
    const sp = speed * dt, nx = b.x + dx / d * sp, ny = b.y + dy / d * sp; b.phase += dt * 5;
    if (foxOk(nx, ny)) { b.x = nx; b.y = ny; } else { b.state = "sit"; b.timer = 1; }
  }
}
// winter: reindeer wandering through the snow, stopping now and then to nose for lichen
const reindeer = [[12.8, 14.8], [6.2, 10.4]].map(p => foxHome(...p)).map(([x, y], k) => ({ x, y, tx: x, ty: y, dir: 2 + k * 2, state: "sit", timer: 1.5 + k * 2.5, phase: k * 2, sitting: 0 }));
function drawReindeer(r, o = {}) {
  const h = hf(r.x, r.y), [x, y, sf] = P(r.x, r.y, h), u = TW * sf * cam.zoom * 0.22 * (o.scale || 1);
  if ((r.sleep || 0) > 0.5) return drawSleeper(r, u * 1.05, { fur: rgb(lit(o.fur || [128, 92, 64])), furD: rgb(lit(o.furD || [96, 68, 48])), belly: rgb(lit([226, 214, 196])), ears: "deer", antlers: o.antlers === false ? null : rgb(lit([206, 184, 150])) });
  const ah = P(r.x + Math.cos(r.dir) * 0.3, r.y + Math.sin(r.dir) * 0.3, h), face = ah[0] >= x ? 1 : -1;
  const fur = rgb(lit(o.fur || [128, 92, 64])), furD = rgb(lit(o.furD || [96, 68, 48])), pale = rgb(lit([226, 214, 196])), antler = rgb(lit([206, 184, 150])), dark = rgb(lit([40, 30, 26]));
  const walk = r.state === "walk" ? r.phase * 1.4 : 0, graze = r.sitting; // standing still: head dips to graze
  ctx.fillStyle = rgba([0, 0, 0], 0.14 * S.light); ctx.beginPath(); ctx.ellipse(x, y, u * 1.0, u * 0.26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.scale(face, 1); ctx.lineCap = "round";
  // legs: thin, stepping in pairs
  ctx.lineWidth = Math.max(1.2, u * 0.13);
  for (const [lx, ph, col] of [[-0.55, Math.PI, furD], [0.45, 0, furD], [-0.42, 0, fur], [0.58, Math.PI, fur]]) {
    const sw = Math.sin(walk + ph) * 0.14; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(lx * u, -0.75 * u); ctx.lineTo((lx + sw) * u, 0); ctx.stroke();
  }
  const E = (cx, cy, rx, ry, rot, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx * u, cy * u, rx * u, ry * u, rot, 0, Math.PI * 2); ctx.fill(); };
  E(0, -0.95, 0.78, 0.36, 0, fur); E(0.05, -0.78, 0.55, 0.16, 0, pale); E(-0.78, -1.08, 0.12, 0.1, 0, pale);
  // neck and head (lowered while grazing)
  const hx = 0.82 + graze * 0.3, hy = -1.55 + graze * 0.95 + Math.sin(walk * 0.5) * 0.03;
  ctx.strokeStyle = fur; ctx.lineWidth = u * 0.3; ctx.beginPath(); ctx.moveTo(0.55 * u, -1.05 * u); ctx.lineTo(hx * u, hy * u); ctx.stroke();
  ctx.strokeStyle = pale; ctx.lineWidth = u * 0.14; ctx.beginPath(); ctx.moveTo(0.62 * u, -0.95 * u); ctx.lineTo((hx + 0.04) * u, (hy + 0.12) * u); ctx.stroke();
  E(hx + 0.12, hy, 0.24, 0.15, 0.35 * (1 - graze) + 0.9 * graze, fur); E(hx + 0.3, hy + 0.06 + graze * 0.05, 0.08, 0.06, 0, dark);
  E(hx + 0.08, hy - 0.06, 0.035, 0.035, 0, dark); E(hx - 0.06, hy - 0.12, 0.09, 0.04, -0.6, furD);
  if (o.spots) { ctx.fillStyle = pale; for (const [sx2, sy2] of [[-0.4, -1.12], [-0.15, -1.18], [0.12, -1.12], [-0.28, -0.98], [0.02, -1.0], [0.3, -1.05]]) { ctx.beginPath(); ctx.arc(sx2 * u, sy2 * u, u * 0.05, 0, Math.PI * 2); ctx.fill(); } }
  if (o.ears) { E(hx - 0.04, hy - 0.2, 0.06, 0.13, -0.5, fur); E(hx + 0.1, hy - 0.2, 0.06, 0.13, 0.3, furD); }
  // antlers: two branching sweeps
  if (o.antlers !== false) {
  ctx.strokeStyle = antler; ctx.lineWidth = Math.max(1, u * 0.07);
  for (const off of [-0.05, 0.06]) {
    const bx = (hx + off) * u, by = (hy - 0.14) * u;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx - 0.25 * u, by - 0.35 * u, bx - 0.1 * u, by - 0.65 * u);
    ctx.moveTo(bx - 0.15 * u, by - 0.28 * u); ctx.lineTo(bx + 0.08 * u, by - 0.42 * u);
    ctx.moveTo(bx - 0.17 * u, by - 0.48 * u); ctx.lineTo(bx - 0.36 * u, by - 0.62 * u);
    ctx.moveTo(bx - 0.12 * u, by - 0.58 * u); ctx.lineTo(bx + 0.05 * u, by - 0.74 * u); ctx.stroke();
  }
  }
  ctx.restore();
}
// summer: a doe and her fawn; the fawn trots after its mother
const doe = (() => { const [x, y] = foxHome(13.6, 14.2); return { x, y, tx: x, ty: y, dir: 2.4, state: "sit", timer: 2, phase: 0, sitting: 0 }; })();
const fawn = { x: doe.x - 0.4, y: doe.y + 0.2, tx: doe.x, ty: doe.y, dir: 2.4, state: "sit", timer: 0, phase: 1, sitting: 0 };
function stepDeer(dt) {
  stepBears(dt, [doe], 0.4);
  const bx = doe.x - Math.cos(doe.dir) * 0.45, by = doe.y - Math.sin(doe.dir) * 0.45, d = Math.hypot(bx - fawn.x, by - fawn.y);
  if (d > 0.12 && foxOk(bx, by)) { fawn.tx = bx; fawn.ty = by; fawn.state = "walk"; }
  if (fawn.state === "walk") stepBears(dt, [fawn], 0.5); else fawn.sitting = doe.sitting;
  if (fawn.state === "sit") { fawn.timer = 0.2; fawn.sleep = doe.sleep || 0; }
}
// spring: rabbits hopping about the meadow, pausing to nibble
const rabbits = [[6.4, 12.6], [13.2, 13.2], [9.2, 15.4]].map(p => foxHome(...p)).map(([x, y], k) => ({ x, y, tx: x, ty: y, dir: k * 2.1, state: "sit", timer: 0.8 + k, phase: k, sitting: 0 }));
function drawRabbit(r) {
  const h = hf(r.x, r.y), [x, y0, sf] = P(r.x, r.y, h), u = TW * sf * cam.zoom * 0.16;
  if ((r.sleep || 0) > 0.5) return drawSleeper(r, u * 1.1, { fur: rgb(lit([170, 140, 112])), furD: rgb(lit([136, 108, 84])), ears: "long", head: 1.1 });
  const ah = P(r.x + Math.cos(r.dir) * 0.3, r.y + Math.sin(r.dir) * 0.3, h), face = ah[0] >= x ? 1 : -1;
  const hop = r.state === "walk" ? Math.abs(Math.sin(r.phase * 1.6)) : 0, y = y0 - hop * u * 0.9;
  const fur = rgb(lit([170, 140, 112])), furD = rgb(lit([136, 108, 84])), pale = rgb(lit([244, 238, 228])), pink = rgb(lit([236, 170, 170]));
  ctx.fillStyle = rgba([0, 0, 0], 0.14 * S.light); ctx.beginPath(); ctx.ellipse(x, y0, u * (0.9 - hop * 0.3), u * 0.25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.scale(face, 1);
  const E = (cx, cy, rx, ry, rot, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx * u, cy * u, rx * u, ry * u, rot, 0, Math.PI * 2); ctx.fill(); };
  E(-0.25, -0.2, 0.32, 0.18, 0, furD);
  E(0, -0.55 - hop * 0.05, 0.62, 0.45 - hop * 0.08, -hop * 0.3, fur);
  E(-0.62, -0.62, 0.17, 0.17, 0, pale);
  E(0.5, -0.95, 0.3, 0.27, 0, fur);
  E(0.36, -1.5, 0.09, 0.32, -0.25, furD); E(0.52, -1.48, 0.09, 0.32, 0.15, fur); E(0.52, -1.46, 0.04, 0.22, 0.15, pink);
  E(0.62, -1.0, 0.045, 0.05, 0, "#2a2020"); E(0.8, -0.9, 0.05, 0.04, 0, pink);
  ctx.restore();
}
function drawBear(b) {
  const h = hf(b.x, b.y), [x, y, sf] = P(b.x, b.y, h), u = TW * sf * cam.zoom * 0.26;
  if ((b.sleep || 0) > 0.5) return drawSleeper(b, u * 1.15, { fur: rgb(lit([122, 82, 52])), furD: rgb(lit([92, 60, 38])), belly: rgb(lit([142, 98, 64])), muzzle: rgb(lit([196, 156, 112])), ears: "round", head: 1.25 });
  const ah = P(b.x + Math.cos(b.dir) * 0.3, b.y + Math.sin(b.dir) * 0.3, h), face = ah[0] >= x ? 1 : -1;
  const fur = rgb(lit([122, 82, 52])), furD = rgb(lit([92, 60, 38])), muz = rgb(lit([196, 156, 112])), dark = rgb(lit([40, 30, 24]));
  const walk = b.state === "walk" ? b.phase : 0, sit = b.sitting;
  ctx.fillStyle = rgba([0, 0, 0], 0.16 * S.light); ctx.beginPath(); ctx.ellipse(x, y, u * 1.1, u * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(x, y - Math.abs(Math.sin(walk)) * u * 0.06); ctx.scale(face, 1);
  const E = (cx, cy, rx, ry, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx * u, cy * u, rx * u, ry * u, 0, 0, Math.PI * 2); ctx.fill(); };
  // legs (back pair darker), waddling
  for (const [lx, ph, col] of [[-0.5, Math.PI, furD], [0.42, 0, furD], [-0.38, 0, fur], [0.55, Math.PI, fur]]) { const sw = Math.sin(walk + ph) * 0.1 * (1 - sit); E(lx + sw, -0.12, 0.17, 0.2, col); }
  // big round belly body, squashing down when sitting
  E(0, -0.62 + sit * 0.12, 0.92, 0.6 - sit * 0.06, fur);
  E(0.1, -0.45 + sit * 0.12, 0.62, 0.36, rgb(lit([142, 98, 64])));
  E(-0.86, -0.72 + sit * 0.12, 0.12, 0.1, furD);
  // head
  const hx = 0.88, hy = -0.95 + sit * 0.2 + Math.sin(walk * 0.5) * 0.03;
  E(hx - 0.2, hy - 0.3, 0.12, 0.12, fur); E(hx + 0.18, hy - 0.3, 0.12, 0.12, fur); E(hx - 0.2, hy - 0.3, 0.06, 0.06, muz);
  E(hx, hy, 0.36, 0.32, fur); E(hx + 0.24, hy + 0.08, 0.17, 0.13, muz);
  E(hx + 0.36, hy + 0.03, 0.06, 0.045, dark); E(hx + 0.1, hy - 0.08, 0.04, 0.045, dark);
  ctx.restore();
}
function drawFox(f) {
  const h = hf(f.x, f.y), [x, y, sf] = P(f.x, f.y, h), u = TW * sf * cam.zoom * 0.2;
  if ((f.sleep || 0) > 0.5 && f.hop <= 0) { const wf = SEASON === "winter"; return drawSleeper(f, u * 0.95, { fur: rgb(lit(wf ? [242, 244, 248] : [216, 104, 40])), furD: rgb(lit(wf ? [206, 212, 222] : [170, 74, 30])), tail: rgb(lit([250, 246, 240])), ears: "fox" }); }
  const ah = P(f.x + Math.cos(f.dir) * 0.3, f.y + Math.sin(f.dir) * 0.3, h), face = ah[0] >= x ? 1 : -1;
  const lift = Math.sin(Math.min(1, f.hop) * Math.PI) * u * 1.6 + (f.state === "run" ? Math.abs(Math.sin(f.phase)) * u * 0.2 : 0);
  ctx.fillStyle = rgba([0, 0, 0], 0.16 * S.light); ctx.beginPath(); ctx.ellipse(x, y, u * 0.85, u * 0.26, 0, 0, Math.PI * 2); ctx.fill();
  const wf = SEASON === "winter";
  const fur = rgb(lit(wf ? [242, 244, 248] : [216, 104, 40])), furD = rgb(lit(wf ? [206, 212, 222] : [170, 74, 30])), white = rgb(lit(wf ? [255, 255, 255] : [246, 238, 228])), dark = rgb(lit([50, 34, 30]));
  const E = (cx, cy, rx, ry, rot, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx * u, cy * u, rx * u, ry * u, rot, 0, Math.PI * 2); ctx.fill(); };
  const T = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([px, py], q) => q ? ctx.lineTo(px * u, py * u) : ctx.moveTo(px * u, py * u)); ctx.closePath(); ctx.fill(); };
  const head = (hx, hy) => {
    T([[hx - 0.13, hy - 0.1], [hx - 0.07, hy - 0.44], [hx + 0.04, hy - 0.14]], furD);
    T([[hx + 0.02, hy - 0.15], [hx + 0.12, hy - 0.46], [hx + 0.2, hy - 0.11]], fur);
    T([[hx + 0.09, hy - 0.38], [hx + 0.12, hy - 0.46], [hx + 0.15, hy - 0.36]], dark);
    E(hx, hy, 0.22, 0.2, 0, fur);
    T([[hx + 0.08, hy - 0.1], [hx + 0.44, hy + 0.04], [hx + 0.08, hy + 0.14]], fur);
    E(hx + 0.13, hy + 0.08, 0.15, 0.08, 0.1, white);
    E(hx + 0.43, hy + 0.04, 0.045, 0.04, 0, dark);
    E(hx + 0.08, hy - 0.04, 0.035, 0.035, 0, dark);
  };
  ctx.save(); ctx.translate(x, y - lift); ctx.scale(face, 1);
  ctx.lineCap = "round"; ctx.strokeStyle = dark; ctx.lineWidth = Math.max(1, u * 0.09);
  if (f.state === "sit") {
    E(-0.32, -0.12, 0.58, 0.17, 0.08, fur); E(0.2, -0.1, 0.14, 0.1, 0, white);
    E(-0.02, -0.55, 0.3, 0.44, -0.22, fur); E(0.12, -0.6, 0.13, 0.28, -0.2, white);
    ctx.beginPath(); ctx.moveTo(0.1 * u, -0.3 * u); ctx.lineTo(0.13 * u, 0); ctx.moveTo(0.2 * u, -0.3 * u); ctx.lineTo(0.23 * u, 0); ctx.stroke();
    head(0.12, -1.05);
  } else {
    const sw = Math.sin(f.phase) * 0.75;
    for (const [px, s2] of [[0.36, 1], [0.26, -1], [-0.36, -1], [-0.46, 1]]) { const an = sw * s2; ctx.beginPath(); ctx.moveTo(px * u, -0.48 * u); ctx.lineTo((px + Math.sin(an) * 0.4) * u, (-0.48 + Math.cos(an) * 0.47) * u); ctx.stroke(); }
    E(-0.95, -0.72 + Math.sin(f.phase) * 0.05, 0.44, 0.16, -0.22, fur); E(-1.33, -0.82 + Math.sin(f.phase) * 0.05, 0.14, 0.11, -0.2, white);
    E(0, -0.6, 0.6, 0.24, 0, fur); E(0.12, -0.5, 0.32, 0.1, 0, white);
    head(0.66, -0.84);
  }
  ctx.restore();
  f.sx = x; f.sy = y - u * 0.6 - lift;
}
function sortedDraw(list) { list.map(o => [depth(o.c[0], o.c[1]), o]).sort((a, b) => a[0] - b[0]).forEach(([, o]) => o.d()); }
function drawMark(m) {
  const { i, j, h } = m;
  const night = S.light < 0.7, winCol = night ? [255, 196, 110] : [70, 80, 96], winBoost = night ? 1.6 / Math.max(0.3, S.light) : 1;
  if (m.kind === "cabin") {
    // stone footing, timber corner posts and a top beam, framed windows with sills, a door with a step,
    // and a thick overhanging gable roof with barge boards, a ridge cap and a stone chimney
    const x0 = i + 0.12, x1 = i + 0.92, y0 = j + 0.15, y1 = j + 0.85, wb = h + 0.1, wt = h + 1.1;
    const stoneC = [150, 142, 134], timber = [92, 58, 38], frame = [84, 54, 36], fascia = [52, 40, 46];
    // windows and the door sit on the outside of a wall: those on walls facing away are drawn before the walls
    // so the walls hide them, otherwise their frames show through the front of the house
    const facing = (dx, dy) => depth(i + 0.5 + dx, j + 0.5 + dy) > depth(i + 0.5, j + 0.5);
    const fittings = [
      // windows: dark frame, glass set in the frame, a sill below
      [0, 1, () => { box(i + 0.37, y1, i + 0.65, y1 + 0.03, h + 0.36, h + 0.79, frame); box(i + 0.4, y1 + 0.03, i + 0.62, y1 + 0.035, h + 0.4, h + 0.75, winCol, winBoost); box(i + 0.35, y1, i + 0.67, y1 + 0.07, h + 0.32, h + 0.36, timber); }],
      [0, -1, () => { box(i + 0.37, y0 - 0.03, i + 0.65, y0, h + 0.36, h + 0.79, frame); box(i + 0.4, y0 - 0.035, i + 0.62, y0 - 0.03, h + 0.4, h + 0.75, winCol, winBoost); }],
      [1, 0, () => { box(x1, j + 0.35, x1 + 0.03, j + 0.65, h + 0.36, h + 0.79, frame); box(x1 + 0.03, j + 0.38, x1 + 0.035, j + 0.62, h + 0.4, h + 0.75, winCol, winBoost); box(x1, j + 0.33, x1 + 0.07, j + 0.67, h + 0.32, h + 0.36, timber); }],
      // door on the west wall with a frame and a stone step
      [-1, 0, () => { box(x0 - 0.12, j + 0.34, x0 - 0.04, j + 0.66, h - 0.06, h + 0.04, stoneC); box(x0 - 0.03, j + 0.35, x0, j + 0.65, wb, h + 0.86, frame); box(x0 - 0.035, j + 0.38, x0 - 0.03, j + 0.62, wb, h + 0.82, C.wood); }],
    ];
    for (const [dx, dy, d] of fittings) if (!facing(dx, dy)) d();
    box(x0 - 0.04, y0 - 0.04, x1 + 0.04, y1 + 0.04, h - 0.06, wb, stoneC);
    box(x0, y0, x1, y1, wb, wt, C.plaster);
    for (const [cx, cy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) box(cx - 0.03, cy - 0.03, cx + 0.03, cy + 0.03, wb, wt, timber);
    box(x0 - 0.02, y0 - 0.02, x1 + 0.02, y1 + 0.02, wt - 0.09, wt, timber);
    for (const [dx, dy, d] of fittings) if (facing(dx, dy)) d();
    // roof: slopes lifted by the roof thickness, eave and barge strips along the edges
    const zr = wt, zt = h + 1.85, ym = j + 0.5, X0 = i - 0.02, X1 = i + 1.06, Y0 = j - 0.02, Y1 = j + 1.02, t = 0.07;
    face([[X1, Y0, zr], [X1, Y1, zr], [X1, ym, zt]], C.wood);
    face([[X0, Y0, zr], [X0, ym, zt], [X0, Y1, zr]], C.wood);
    face([[X0, Y0, zr - t], [X1, Y0, zr - t], [X1, Y0, zr], [X0, Y0, zr]], fascia);
    face([[X0, Y1, zr - t], [X0, Y1, zr], [X1, Y1, zr], [X1, Y1, zr - t]], fascia);
    face([[X1, Y0, zr - t], [X1, ym, zt - t], [X1, ym, zt], [X1, Y0, zr]], fascia); face([[X1, ym, zt - t], [X1, Y1, zr - t], [X1, Y1, zr], [X1, ym, zt]], fascia);
    face([[X0, Y0, zr - t], [X0, Y0, zr], [X0, ym, zt], [X0, ym, zt - t]], fascia); face([[X0, ym, zt - t], [X0, ym, zt], [X0, Y1, zr], [X0, Y1, zr - t]], fascia);
    sortedDraw([
      { c: [i + 0.5, j + 0.2], d: () => face([[X0, Y0, zr], [X1, Y0, zr], [X1, ym, zt], [X0, ym, zt]], C.roof) },
      { c: [i + 0.73, j + 0.3], d: () => { box(i + 0.66, j + 0.24, i + 0.8, j + 0.38, zr + 0.2, zt + 0.4, [132, 98, 84]); box(i + 0.64, j + 0.22, i + 0.82, j + 0.4, zt + 0.4, zt + 0.46, [96, 74, 66]); } },
      { c: [i + 0.5, j + 0.8], d: () => face([[X0, ym, zt], [X1, ym, zt], [X1, Y1, zr], [X0, Y1, zr]], C.roof) },
    ]);
    box(X0, ym - 0.035, X1, ym + 0.035, zt - 0.02, zt + 0.04, fascia);
    m.glowW = [[i + 0.51, y1 + 0.05, h + 0.58], [i + 0.51, y0 - 0.05, h + 0.58], [x1 + 0.05, j + 0.5, h + 0.58]];
    m.topW = [i + 0.5, j + 0.5, h + 2.15];
  } else if (m.kind === "pavilion") {
    // a stone plinth with a front step, a timber floor shaded under the eaves, railed posts with
    // a beam ring, and a two-tier hipped roof with thick eaves and a finial
    const stoneC = [168, 158, 148], beam = [130, 38, 28], rail = [104, 62, 38], fascia = [52, 40, 46];
    // soft shadow the wide eaves throw on the ground around the plinth
    if (!CAP) poly([[i - 0.12, j - 0.12], [i + 1.18, j - 0.12], [i + 1.18, j + 1.2], [i - 0.12, j + 1.2]].map(([x, y]) => P(x, y, h - 0.07)), rgba([20, 14, 10], 0.2 * S.light));
    box(i + 0.02, j + 0.02, i + 0.98, j + 0.98, h - 0.08, h + 0.1, stoneC);
    box(i + 0.36, j + 0.98, i + 0.64, j + 1.14, h - 0.08, h + 0.02, stoneC);
    box(i + 0.1, j + 0.1, i + 0.9, j + 0.9, h + 0.1, h + 0.17, C.wood);
    face([[i + 0.2, j + 0.2, h + 0.171], [i + 0.8, j + 0.2, h + 0.171], [i + 0.8, j + 0.8, h + 0.171], [i + 0.2, j + 0.8, h + 0.171]], C.wood, 0.62);
    const fz = h + 0.17, top = h + 1.0, P0 = 0.18, P1 = 0.82, pw = 0.055;
    const railX = (x, y0, y1) => () => { box(x - 0.02, y0, x + 0.02, y1, fz + 0.36, fz + 0.41, rail); box(x - 0.015, y0, x + 0.015, y1, fz + 0.14, fz + 0.18, rail); };
    const railY = (y, x0, x1) => () => { box(x0, y - 0.02, x1, y + 0.02, fz + 0.36, fz + 0.41, rail); box(x0, y - 0.015, x1, y + 0.015, fz + 0.14, fz + 0.18, rail); };
    sortedDraw([
      ...[[P0, P0], [P1, P0], [P0, P1], [P1, P1]].map(([px, py]) => ({ c: [i + px, j + py], d: () => box(i + px - pw, j + py - pw, i + px + pw, j + py + pw, fz, top, C.roofRed) })),
      { c: [i + 0.5, j + P0], d: railY(j + P0, i + P0 + pw, i + P1 - pw) },
      { c: [i + P0, j + 0.5], d: railX(i + P0, j + P0 + pw, j + P1 - pw) },
      { c: [i + P1, j + 0.5], d: railX(i + P1, j + P0 + pw, j + P1 - pw) },
      { c: [i + 0.5, j + P0 - 0.01], d: () => box(i + P0 - pw, j + P0 - pw, i + P1 + pw, j + P0 + pw, top - 0.12, top, beam) },
      { c: [i + P0 - 0.01, j + 0.5], d: () => box(i + P0 - pw, j + P0 - pw, i + P0 + pw, j + P1 + pw, top - 0.12, top, beam) },
      { c: [i + P1 + 0.01, j + 0.5], d: () => box(i + P1 - pw, j + P0 - pw, i + P1 + pw, j + P1 + pw, top - 0.12, top, beam) },
      { c: [i + 0.5, j + P1 + 0.01], d: () => box(i + P0 - pw, j + P1 - pw, i + P1 + pw, j + P1 + pw, top - 0.12, top, beam) },
    ]);
    // lower roof: a thick eave slab, then hipped slopes up to a ring
    const a0 = i - 0.16, a1 = i + 1.16, b0 = j - 0.16, b1 = j + 1.16, e0 = top, e1 = top + 0.08, z2 = top + 0.48;
    const c0 = i + 0.3, c1 = i + 0.7, d0 = j + 0.3, d1 = j + 0.7;
    box(a0, b0, a1, b1, e0, e1, fascia);
    face([[a0, b0, e1], [a1, b0, e1], [c1, d0, z2], [c0, d0, z2]], C.roof); face([[a1, b0, e1], [a1, b1, e1], [c1, d1, z2], [c1, d0, z2]], C.roof);
    face([[a1, b1, e1], [a0, b1, e1], [c0, d1, z2], [c1, d1, z2]], C.roof); face([[a0, b1, e1], [a0, b0, e1], [c0, d0, z2], [c0, d1, z2]], C.roof);
    // upper tier: a short red drum and a small pyramid roof with its own eave and a gold finial
    const ridge = (pts) => { if (CAP) { for (const [p, q] of pts) bar3(p, q, 0.028, [112, 94, 100]); return; } ctx.strokeStyle = rgba(lit([150, 128, 132]), 0.75); ctx.lineWidth = Math.max(1, TW * cam.zoom * 0.018); ctx.lineCap = "round"; ctx.beginPath();
      // hip ridges: skip the one at the far corner, which the roof itself hides (all four show from above)
      if (cam.pitch < 1.3) pts = pts.map(r => [depth(r[0][0], r[0][1]), r]).sort((x, y) => x[0] - y[0]).slice(1).map(x => x[1]);
      for (const [p, q] of pts) { const A = P(...p), B = P(...q); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); } ctx.stroke(); };
    ridge([[[a0, b0, e1], [c0, d0, z2]], [[a1, b0, e1], [c1, d0, z2]], [[a1, b1, e1], [c1, d1, z2]], [[a0, b1, e1], [c0, d1, z2]]]);
    box(i + 0.34, j + 0.34, i + 0.66, j + 0.66, z2, z2 + 0.24, beam);
    const u0 = i + 0.22, u1 = i + 0.78, v0 = j + 0.22, v1 = j + 0.78, ue = z2 + 0.24, ut = z2 + 0.64, UT = [i + 0.5, j + 0.5, ut];
    box(u0, v0, u1, v1, ue, ue + 0.05, fascia);
    face([[u0, v0, ue + 0.05], [u1, v0, ue + 0.05], UT], C.roof); face([[u1, v0, ue + 0.05], [u1, v1, ue + 0.05], UT], C.roof);
    face([[u1, v1, ue + 0.05], [u0, v1, ue + 0.05], UT], C.roof); face([[u0, v1, ue + 0.05], [u0, v0, ue + 0.05], UT], C.roof);
    ridge([[[u0, v0, ue + 0.05], UT], [[u1, v0, ue + 0.05], UT], [[u1, v1, ue + 0.05], UT], [[u0, v1, ue + 0.05], UT]]);
    box(i + 0.47, j + 0.47, i + 0.53, j + 0.53, ut - 0.04, ut + 0.16, [214, 168, 72]);
    m.glowW = [[i + 0.5, j + 0.5, h + 0.75]]; // a lamp hung under the eaves
    m.topW = [i + 0.5, j + 0.5, h + 2.3];
  } else if (m.kind === "torii") {
    sortedDraw([
      { c: [i + 0.25, j + 0.5], d: () => box(i + 0.2, j + 0.45, i + 0.3, j + 0.55, h, h + 1.25, C.torii) },
      { c: [i + 0.75, j + 0.5], d: () => box(i + 0.7, j + 0.45, i + 0.8, j + 0.55, h, h + 1.25, C.torii) },
      { c: [i + 0.5, j + 0.2], d: () => {
        // a small stone lantern behind the gate: stepped base, pillar, lit firebox in a dark frame, peaked cap
        const cx = i + 0.5, cy = j + 0.2, st = [150, 146, 140], stD = [112, 108, 106], ink = [52, 48, 52], paper = [236, 220, 190];
        const L = (r, z0, z1, col, b) => box(cx - r, cy - r, cx + r, cy + r, h + z0, h + z1, col, b);
        L(0.11, 0, 0.05, stD); L(0.04, 0.05, 0.3, st); L(0.09, 0.3, 0.35, st);
        L(0.065, 0.35, 0.5, ink); L(0.05, 0.36, 0.49, paper, night ? 1.4 / Math.max(0.3, S.light) : 1);
        L(0.11, 0.5, 0.53, ink);
        const r = 0.11, z = h + 0.53, T = [cx, cy, h + 0.66];
        face([[cx - r, cy - r, z], [cx + r, cy - r, z], T], st); face([[cx + r, cy - r, z], [cx + r, cy + r, z], T], st);
        face([[cx + r, cy + r, z], [cx - r, cy + r, z], T], st); face([[cx - r, cy + r, z], [cx - r, cy - r, z], T], st);
        L(0.018, 0.63, 0.7, stD);
      } },
    ]);
    box(i + 0.12, j + 0.46, i + 0.88, j + 0.54, h + 0.95, h + 1.03, C.torii);
    box(i - 0.02, j + 0.42, i + 1.02, j + 0.58, h + 1.25, h + 1.38, [44, 34, 38]);
    m.glowW = [[i + 0.5, j + 0.2, h + 0.43]];
    m.topW = [i + 0.5, j + 0.5, h + 1.7];
  } else if (m.kind === "lantern") {
    // a stone tōrō: stepped base, pillar, platform, a glowing paper box in a dark frame and an eaved cap,
    // with the red post box beside it on its own little post
    const st = [150, 146, 142], stD = [112, 108, 106], ink = [52, 48, 52], paper = [236, 220, 190], glowB = night ? 1.4 / Math.max(0.3, S.light) : 1;
    const L = (a0, a1, z0, z1, col, b) => box(i + a0, j + a0, i + a1, j + a1, h + z0, h + z1, col, b);
    sortedDraw([
      { c: [i + 0.5, j + 0.5], d: () => {
        L(0.28, 0.72, 0, 0.08, stD); L(0.34, 0.66, 0.08, 0.16, st); L(0.43, 0.57, 0.16, 0.78, st); L(0.32, 0.68, 0.78, 0.88, st);
        const fz0 = h + 0.88, fz1 = h + 1.22, q0 = 0.35, q1 = 0.65, fw = 0.035;
        sortedDraw([
          ...[[q0, q0], [q1, q0], [q0, q1], [q1, q1]].map(([px, py]) => ({ c: [i + px, j + py], d: () => box(i + px - fw, j + py - fw, i + px + fw, j + py + fw, fz0, fz1, ink) })),
          { c: [i + 0.5, j + 0.5], d: () => L(0.37, 0.63, 0.88, 1.22, paper, glowB) },
        ]);
        L(0.26, 0.74, 1.22, 1.28, ink);
        const r0 = i + 0.24, r1 = i + 0.76, s0 = j + 0.24, s1 = j + 0.76, rz = h + 1.28, RT = [i + 0.5, j + 0.5, h + 1.52];
        face([[r0, s0, rz], [r1, s0, rz], RT], st); face([[r1, s0, rz], [r1, s1, rz], RT], st);
        face([[r1, s1, rz], [r0, s1, rz], RT], st); face([[r0, s1, rz], [r0, s0, rz], RT], st);
        L(0.47, 0.53, 1.48, 1.6, stD);
      } },
      { c: [i + 0.86, j + 0.3], d: () => {
        // a classic round red pillar postbox: dark plinth, ten-sided body, a lipped cap rising to a dome,
        // a letter slot with a little hood and a white collection plate
        const cx = i + 0.86, cy = j + 0.3, n = 10, red = [196, 44, 34], redD = [150, 32, 26];
        const ring = (r, z0, z1, col) => { for (let k = 0; k < n; k++) { const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2;
          face([[cx + r * Math.cos(a0), cy + r * Math.sin(a0), z0], [cx + r * Math.cos(a1), cy + r * Math.sin(a1), z0], [cx + r * Math.cos(a1), cy + r * Math.sin(a1), z1], [cx + r * Math.cos(a0), cy + r * Math.sin(a0), z1]], col); } };
        const cone = (r, z0, z1, col) => { for (let k = 0; k < n; k++) { const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2;
          face([[cx + r * Math.cos(a0), cy + r * Math.sin(a0), z0], [cx + r * Math.cos(a1), cy + r * Math.sin(a1), z0], [cx, cy, z1]], col); } };
        ring(0.15, h - 0.02, h + 0.06, ink);
        ring(0.12, h + 0.06, h + 0.6, red);
        ring(0.135, h + 0.6, h + 0.65, redD);
        cone(0.135, h + 0.65, h + 0.8, red);
        box(cx - 0.02, cy - 0.02, cx + 0.02, cy + 0.02, h + 0.79, h + 0.84, redD);
        // the slot faces east and the plate south; each is drawn only while its side faces the camera
        if (CAP || depth(cx + 1, cy) > depth(cx, cy) || cam.pitch > 1.3) { box(cx + 0.118, cy - 0.06, cx + 0.128, cy + 0.06, h + 0.45, h + 0.475, ink); box(cx + 0.118, cy - 0.07, cx + 0.15, cy + 0.07, h + 0.48, h + 0.5, redD); }
        if (CAP || depth(cx, cy + 1) > depth(cx, cy) || cam.pitch > 1.3) box(cx - 0.05, cy + 0.118, cx + 0.05, cy + 0.123, h + 0.24, h + 0.36, [242, 238, 228]);
      } },
    ]);
    m.glowW = [[i + 0.5, j + 0.5, h + 1.05]];
    m.topW = [i + 0.5, j + 0.5, h + 1.85];
  }
}
function drawDock() {
  const m = MARKS[1];
  for (let k = 0; k < 4; k++) box(m.i + 0.32, m.j + 0.7 + k * 0.42, m.i + 0.68, m.j + 1.06 + k * 0.42, WATER_H + 0.05, WATER_H + 0.18, C.wood);
}

// ---------- sky ----------
const stars = Array.from({ length: 170 }, () => [Math.random(), Math.random() * 0.7, Math.random() * 1.4 + 0.4, Math.random() * 6]);
const clouds = Array.from({ length: 5 }, () => ({ x: Math.random(), y: 0.08 + Math.random() * 0.25, s: 0.6 + Math.random() * 0.8, v: 0.004 + Math.random() * 0.006 }));
const nightAmt = () => clamp((0.72 - S.light) / 0.36, 0, 1);
function drawStars(t, night) {
  if (night > 0) for (const [sx, sy, sr, ph] of stars) {
    ctx.fillStyle = `rgba(255,248,230,${(night * (0.45 + 0.4 * Math.sin(t * 0.0015 + ph))).toFixed(2)})`;
    ctx.fillRect(sx * W, sy * H, sr, sr);
  }
}
function drawSky(t) {
  const gr = ctx.createLinearGradient(0, 0, 0, H);
  S.stops.forEach((c, k) => gr.addColorStop(k / 3, rgb(c)));
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  const night = nightAmt();
  drawStars(t, night); drawSkyExtras(t, night); drawSunMoon(night);
  for (const c of clouds) {
    c.x += c.v / 60; if (c.x > 1.2) c.x = -0.2;
    const x = c.x * W, y = c.y * H, s = c.s * TW * 1.6;
    const col = mix([255, 255, 255], S.bot, 0.35);
    ctx.fillStyle = rgba(lit(col, 1.05), 0.55 + 0.25 * S.light);
    ctx.beginPath(); ctx.ellipse(x, y, s * 1.4, s * 0.38, 0, 0, Math.PI * 2); ctx.ellipse(x - s * 0.5, y - s * 0.2, s * 0.6, s * 0.36, 0, 0, Math.PI * 2); ctx.ellipse(x + s * 0.45, y - s * 0.28, s * 0.7, s * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  }
}
function drawSunMoon(night) {
  const arc = (p) => [W * (0.08 + 0.84 * p), H * 0.62 - Math.sin(p * Math.PI) * H * 0.5];
  const sp = (hourNow - 6) / (19 - 6);
  if (sp > -0.05 && sp < 1.05) {
    const [x, y] = arc(sp), r = Math.max(18, TW * 0.7);
    const warm = 1 - Math.sin(clamp(sp, 0, 1) * Math.PI);
    const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 4);
    halo.addColorStop(0, `rgba(255,${(230 - warm * 80) | 0},${(170 - warm * 90) | 0},0.55)`); halo.addColorStop(1, "rgba(255,220,160,0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgb(255,${(244 - warm * 70) | 0},${(214 - warm * 110) | 0})`; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  const mp = ((hourNow - 19 + 24) % 24) / 11;
  if (mp >= 0 && mp <= 1) {
    const harvest = SEASON === "autumn", [x, y] = arc(mp), r = Math.max(14, TW * 0.5) * (harvest ? 1.7 : 1);
    if (harvest) {
      const hl = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 3); hl.addColorStop(0, `rgba(255,190,110,${0.3 * night})`); hl.addColorStop(1, "rgba(255,190,110,0)");
      ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(250,196,120,${0.92 * night + 0.08})`; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(214,150,90,${0.35 * night})`; for (const [dx, dy, rr] of [[-0.3, -0.2, 0.2], [0.25, 0.15, 0.25], [0.05, -0.4, 0.12]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, Math.PI * 2); ctx.fill(); }
    } else {
      // crescent: the moon's outer edge one way round, the edge of the shadow disc back the other way
      const D = Math.hypot(0.42, 0.18), ph = Math.atan2(-0.18, 0.42), al = Math.acos((1 + D * D - 0.81) / (2 * D)), ix = 0.42 * r, iy = -0.18 * r;
      const at = a => [Math.cos(a) * r, Math.sin(a) * r], a1 = at(ph + al), a2 = at(ph - al), b2 = Math.atan2(a2[1] - iy, a2[0] - ix), b1 = Math.atan2(a1[1] - iy, a1[0] - ix);
      let sweep = b1 - b2; while (sweep > 0) sweep -= Math.PI * 2;
      ctx.fillStyle = `rgba(240,236,220,${(0.9 * night + 0.1).toFixed(2)})`; ctx.beginPath();
      for (let q = 0; q <= 40; q++) { const p = at(ph + al + (Math.PI * 2 - al * 2) * q / 40); q ? ctx.lineTo(x + p[0], y + p[1]) : ctx.moveTo(x + p[0], y + p[1]); }
      for (let q = 1; q < 28; q++) { const b = b2 + sweep * q / 28; ctx.lineTo(x + ix + Math.cos(b) * r * 0.9, y + iy + Math.sin(b) * r * 0.9); }
      ctx.closePath(); ctx.fill();
    }
  }
}

// ---------- koi, food, ripples ----------
const KOI_PROJECTS = PROJECTS.filter(p => p.koi);
const koi = KOI_PROJECTS.map((p, k) => {
  const a = (k / KOI_PROJECTS.length) * Math.PI * 2;
  return { p, x: LAKE.cx + Math.cos(a) * 1.6, y: LAKE.cy + Math.sin(a) * 1.3, dir: a + Math.PI / 2, speed: 0.35, phase: Math.random() * 6, tx: LAKE.cx, ty: LAKE.cy, excite: 0, retarget: 0, hover: false };
});
const food = [], ripples = [];
function inPond(x, y, s = 0.8) { return lakeD(x, y) < s * s; }
function newTarget(f) { for (let n = 0; n < 20; n++) { const x = LAKE.cx + (Math.random() * 2 - 1) * LAKE.rx, y = LAKE.cy + (Math.random() * 2 - 1) * LAKE.ry; if (inPond(x, y, 0.72)) { f.tx = x; f.ty = y; return; } } }
koi.forEach(newTarget);
function stepKoi(dt) {
  if (SEASON === "winter") return;
  for (const f of koi) {
    let tx = f.tx, ty = f.ty, want = f.hover ? 0.08 : 0.32 + f.excite * 0.25;
    let best = null, bd = 1e9;
    for (const fd of food) { const d = Math.hypot(fd.x - f.x, fd.y - f.y); if (d < bd) { bd = d; best = fd; } }
    if (best && bd < 3.5) { tx = best.x; ty = best.y; want = 0.85; if (bd < 0.18) { best.eaten = true; f.excite = 1.6; ripples.push({ x: best.x, y: best.y, r: 0, a: 0.5 }); } }
    else if (Math.hypot(tx - f.x, ty - f.y) < 0.3 || (f.retarget -= dt) < 0) { newTarget(f); f.retarget = 4 + Math.random() * 5; }
    const ang = Math.atan2(ty - f.y, tx - f.x);
    let da = ((ang - f.dir + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    for (const o of koi) if (o !== f) { const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < 0.45) da += (Math.atan2(f.y - o.y, f.x - o.x) - f.dir) * 0.02; }
    f.dir += clamp(da, -2.4 * dt, 2.4 * dt);
    f.speed = lerp(f.speed, want, dt * 1.5);
    const nx = f.x + Math.cos(f.dir) * f.speed * dt, ny = f.y + Math.sin(f.dir) * f.speed * dt;
    if (inPond(nx, ny, 0.8)) { f.x = nx; f.y = ny; } else { f.dir += Math.PI * 0.6 * dt * 4; newTarget(f); }
    f.phase += dt * (4 + f.speed * 10);
    f.excite = Math.max(0, f.excite - dt * 0.5);
  }
  for (let k = food.length - 1; k >= 0; k--) { food[k].t += dt; if (food[k].eaten || food[k].t > 12) food.splice(k, 1); }
  for (let k = ripples.length - 1; k >= 0; k--) { const r = ripples[k]; r.r += dt * 0.9; r.a -= dt * 0.35; if (r.a <= 0) ripples.splice(k, 1); }
}
function koiLook(f) {
  if (f.look) return f.look;
  // base = the most common colour; the rest become patches where they appear along the body
  const cols = f.p.koi, count = {}; for (const c of cols) count[c] = (count[c] || 0) + 1;
  const base = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
  const patches = cols.map((c, k) => c === base ? null : { k, c, dx: (hash(k, cols.length) - 0.5) * 0.5, s: 0.8 + hash(k, 3) * 0.5 }).filter(Boolean);
  return (f.look = { base: hex(base), patches, solid: patches.every(q => Math.abs(hex(q.c)[0] - hex(base)[0]) < 40) });
}
const KOI_W = [0.05, 0.085, 0.1, 0.098, 0.086, 0.068, 0.05, 0.034, 0.024];
function drawKoi(f) {
  const look = koiLook(f), cs = Math.cos(f.dir), sn = Math.sin(f.dir), seg = 0.068, N = KOI_W.length;
  // spine from nose to tail root, swinging more toward the tail
  const sp = [];
  for (let k = 0; k < N; k++) { const back = k * seg - 0.03, lat = Math.sin(f.phase - k * 0.55) * 0.01 * k * k * 0.18; sp.push([f.x - cs * back - sn * lat, f.y - sn * back + cs * lat]); }
  const nrm = sp.map((q, k) => { const a = sp[Math.max(0, k - 1)], b = sp[Math.min(N - 1, k + 1)], dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  const W = (k, side, m = 1) => P(sp[k][0] + nrm[k][0] * KOI_W[k] * side * m, sp[k][1] + nrm[k][1] * KOI_W[k] * side * m, WATER_H);
  const S0 = sp.map(q => P(q[0], q[1], WATER_H)), zoomU = TW * cam.zoom;
  const nose = P(sp[0][0] + cs * 0.05, sp[0][1] + sn * 0.05, WATER_H);
  const bodyPath = (dx = 0, dy = 0) => {
    const L = [], R = [];
    for (let k = 0; k < N; k++) { L.push(W(k, 1)); R.push(W(k, -1)); }
    ctx.beginPath(); ctx.moveTo(nose[0] + dx, nose[1] + dy);
    const pts = [...L, ...R.reverse()];
    let prev = [nose[0], nose[1]];
    ctx.quadraticCurveTo(L[0][0] + dx, L[0][1] + dy, (L[0][0] + L[1][0]) / 2 + dx, (L[0][1] + L[1][1]) / 2 + dy);
    for (let k = 1; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1]; ctx.quadraticCurveTo(a[0] + dx, a[1] + dy, (a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy); }
    const last = pts[pts.length - 1]; ctx.quadraticCurveTo(last[0] + dx, last[1] + dy, nose[0] + dx, nose[1] + dy); ctx.closePath();
  };
  // tail: two soft lobes that trail and swish
  const tk = N - 1, tw = Math.sin(f.phase - N * 0.55) * 0.05, tc = [sp[tk][0] - cs * 0.02, sp[tk][1] - sn * 0.02];
  const lobe = (side) => [P(tc[0] - cs * 0.17 - sn * (tw + 0.1 * side), tc[1] - sn * 0.17 + cs * (tw + 0.1 * side), WATER_H), P(tc[0] - cs * 0.09 - sn * (tw * 0.6 + 0.02 * side), tc[1] - sn * 0.09 + cs * (tw * 0.6 + 0.02 * side), WATER_H)];
  const root = P(tc[0], tc[1], WATER_H), tip = P(tc[0] - cs * 0.1 - sn * tw * 0.8, tc[1] - sn * 0.1 + cs * tw * 0.8, WATER_H);
  const finCol = look.patches.length && !look.solid ? hex(f.p.koi[N - 2] || f.p.koi[7]) : look.base;
  // shadow on the pond floor
  ctx.fillStyle = rgba(lit([10, 30, 50]), 0.2); bodyPath(zoomU * 0.03, zoomU * 0.05); ctx.fill();
  // pectoral fins, fanning slowly
  const flap = Math.sin(f.phase * 0.8) * 0.25;
  ctx.fillStyle = rgba(lit(mix(look.base, [255, 255, 255], 0.3)), 0.8);
  for (const side of [1, -1]) {
    const a = W(2, side, 0.8), b = P(sp[3][0] + nrm[3][0] * side * (0.17 + flap * 0.04) - cs * 0.03, sp[3][1] + nrm[3][1] * side * (0.17 + flap * 0.04) - sn * 0.03, WATER_H), c = W(3, side, 0.9);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.closePath(); ctx.fill();
  }
  // tail
  ctx.fillStyle = rgba(lit(mix(finCol, [255, 255, 255], 0.15)), 0.72);
  ctx.beginPath(); ctx.moveTo(root[0], root[1]);
  const [lA, lAm] = lobe(1), [lB, lBm] = lobe(-1);
  ctx.quadraticCurveTo(lAm[0], lAm[1], lA[0], lA[1]); ctx.quadraticCurveTo(tip[0], tip[1], lB[0], lB[1]); ctx.quadraticCurveTo(lBm[0], lBm[1], root[0], root[1]); ctx.fill();
  ctx.strokeStyle = rgba(lit(mix(finCol, [0, 0, 0], 0.15)), 0.35); ctx.lineWidth = 0.7;
  for (const q of [lA, tip, lB]) { ctx.beginPath(); ctx.moveTo(root[0], root[1]); ctx.lineTo((root[0] * 0.3 + q[0] * 0.7), (root[1] * 0.3 + q[1] * 0.7)); ctx.stroke(); }
  // body with its colour patches clipped inside
  ctx.save(); bodyPath(); ctx.fillStyle = rgb(lit(look.base, 1.02)); ctx.fill(); ctx.clip();
  for (const q of look.patches) {
    const k = Math.min(N - 1, q.k + 0.5) | 0, c = P(sp[k][0] + nrm[k][0] * q.dx * 0.1, sp[k][1] + nrm[k][1] * q.dx * 0.1, WATER_H), r = zoomU * KOI_W[k] * 0.85 * q.s;
    ctx.fillStyle = rgb(lit(hex(q.c), 1.02)); ctx.beginPath(); ctx.ellipse(c[0], c[1], r * 1.1, r * 0.85, Math.atan2(S0[0][1] - S0[N - 1][1], S0[0][0] - S0[N - 1][0]), 0, Math.PI * 2); ctx.fill();
  }
  // soft shading along the flanks and a sheen down the back
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.strokeStyle = rgba([255, 255, 255], 0.28 * (0.4 + 0.6 * S.light)); ctx.lineWidth = Math.max(1, zoomU * 0.018);
  ctx.beginPath(); for (let k = 1; k < N - 2; k++) { const q = W(k, 0.35); k > 1 ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke();
  ctx.strokeStyle = rgba([0, 0, 0], 0.12); ctx.lineWidth = Math.max(1, zoomU * 0.03);
  ctx.beginPath(); for (let k = 1; k < N; k++) { const q = W(k, -1); k > 1 ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke();
  ctx.restore();
  // eyes
  ctx.fillStyle = "rgba(30,30,36,0.7)";
  for (const side of [1, -1]) { const e = P(sp[0][0] + nrm[0][0] * side * 0.036 + cs * 0.012, sp[0][1] + nrm[0][1] * side * 0.036 + sn * 0.012, WATER_H); ctx.beginPath(); ctx.arc(e[0], e[1], Math.max(0.6, zoomU * 0.0055), 0, Math.PI * 2); ctx.fill(); }
  if (f.hover || f.excite > 1.5) {
    ctx.strokeStyle = `rgba(255,236,190,${f.hover ? 0.9 : 0.4})`; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let k = 0; k <= 20; k++) { const a = k / 20 * Math.PI * 2, p = P(sp[3][0] + Math.cos(a) * 0.32, sp[3][1] + Math.sin(a) * 0.32, WATER_H); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
    ctx.stroke();
  }
  f.sx = S0[2][0]; f.sy = S0[2][1];
}
const calmRings = [];
function ringW(x, y, r) { ctx.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2, p = P(x + Math.cos(a) * r, y + Math.sin(a) * r, WATER_H); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } }
function drawWater(t) {
  { const e = RIBBON[RIBBON.length - 1];
    if (SEASON !== "winter") for (let q = 0; q < 3; q++) { const r = (t * 0.0001 + q / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${(1 - r) * 0.35})`; ctx.lineWidth = 1.2; ringW(e.x, e.y, 0.12 + r * 0.45); ctx.stroke(); } }
  ctx.save();
  // calm water: just a few slow, faint rings where a koi has touched the surface
  ctx.strokeStyle = rgb(mix([255, 255, 255], S.bot, 0.3)); ctx.lineWidth = 1;
  if (SEASON !== "winter") for (let k = 0; k < 4; k++) {
    const per = 9000 + k * 1700, c = Math.floor((t + k * 2300) / per), ph = ((t + k * 2300) % per) / per;
    // each ring starts where a koi is at that moment, then stays put as the fish swims on
    if (!koi.length) break;
    const cr = calmRings[k] || (calmRings[k] = { c: -1, x: 0, y: 0 });
    if (cr.c !== c) { const f = koi[(c + k * 3) % koi.length]; cr.c = c; cr.x = f.x; cr.y = f.y; }
    const x = cr.x, y = cr.y;
    for (const lag of [0, 0.18]) { const q = ph * 2.5 - lag; if (q <= 0 || q >= 1) continue; ctx.globalAlpha = (1 - q) * (1 - q) * (0.22 + 0.14 * S.light); ringW(x, y, 0.06 + q * 0.36); ctx.stroke(); }
  }
  // spring rain: small soft rings where the drops land
  for (const r of rainRings) for (const lag of [0, 0.3]) { const q = r.q - lag; if (q <= 0) continue; ctx.globalAlpha = (1 - q) * (1 - q) * (0.2 + 0.14 * S.light); ringW(r.x, r.y, 0.03 + q * 0.2); ctx.stroke(); }
  ctx.restore();
  for (const r of ripples) { ctx.strokeStyle = `rgba(255,255,255,${r.a})`; ctx.lineWidth = 1.2; ringW(r.x, r.y, r.r * 0.5); ctx.stroke(); }
  for (const fd of food) { const c = P(fd.x, fd.y, WATER_H); ctx.fillStyle = `rgba(214,170,98,${clamp(1 - fd.t / 12, 0, 1)})`; ctx.beginPath(); ctx.arc(c[0], c[1], Math.max(1.5, TW * 0.03), 0, Math.PI * 2); ctx.fill(); }
}

// ---------- leaves & fireflies (world space, so they turn with the island) ----------
const leaves = [];
const maples = trees.filter(t => t.blobs.length && !t.gone);
let windX = 0;
function spawnLeaf(t) {
  t = t || maples[(Math.random() * maples.length) | 0]; if (!t) return;
  const sp = t.kind === "bush" ? 0.3 : 0.5, x = t.i + (Math.random() - 0.5) * sp, y = t.j + (Math.random() - 0.5) * sp;
  leaves.push({ x, y, z: t.h + t.crown * (0.85 + Math.random() * 0.3), ph: Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 3, vz: 0.35 + Math.random() * 0.3,
    col: t.blobs.length ? t.blobs[(Math.random() * t.blobs.length) | 0][3] : C.maples[(Math.random() * 5) | 0], life: 0, landed: false, size: 0.05 + Math.random() * 0.03 });
}
function spawnSnow() {
  // a share of the flakes fall over the pond so a light dusting builds up on the ice
  const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()), onPond = Math.random() < 0.25;
  leaves.push({ x: onPond ? LAKE.cx + Math.cos(a) * r * LAKE.rx : ICX + Math.cos(a) * r * 10, y: onPond ? LAKE.cy + Math.sin(a) * r * LAKE.ry : ICY + Math.sin(a) * r * 10, z: 10 + Math.random() * 3, ph: Math.random() * 6, rot: 0, vr: 0, vz: 0.5 + Math.random() * 0.35, col: [250, 252, 255], life: 0, landed: false, size: 0.025 + Math.random() * 0.02, snow: true });
}
function stepLeaves(dt) {
  if (!reduceMotion) {
    if (SEASON === "winter") { if (leaves.length < 320 && Math.random() < dt * 14 * snowAmt) spawnSnow(); }
    else if (leaves.length < 70 && Math.random() < dt * (SEASON === "summer" ? 0.25 : SEASON === "spring" ? 1.6 : 2.2)) spawnLeaf();
  }
  windX *= Math.pow(0.2, dt);
  const rxv = [cosY, -sinY];
  for (let k = leaves.length - 1; k >= 0; k--) {
    const l = leaves[k]; l.life += dt;
    if (!l.landed) {
      l.ph += dt * 2.4;
      const sway = Math.sin(l.ph) * 0.35 + windX * 0.01;
      l.x += rxv[0] * sway * dt + 0.05 * dt; l.y += rxv[1] * sway * dt + 0.03 * dt; l.z -= l.vz * dt; l.rot += l.vr * dt;
      const g = inPond(l.x, l.y, 1) ? WATER_H : groundAt(l.x, l.y);
      if (g === null) { if (l.z < -4) leaves.splice(k, 1); continue; }
      if (l.z <= g) { l.z = g; l.landed = true; l.life = 0; l.stay = l.snow && g === WATER_H ? 20 + Math.random() * 10 : 6; }
    } else if (l.life > l.stay) leaves.splice(k, 1);
  }
}
function drawLeaves() {
  for (const l of leaves) drawLeaf(l);
}
function drawLeaf(l) {
    const a = l.landed ? clamp(Math.min(1, (l.stay - l.life) / 6), 0, 1) : 1, [x, y, f] = P(l.x, l.y, l.z), sz = Math.max(2.2, l.size * TW * f * cam.zoom);
    ctx.save(); ctx.translate(x, y); ctx.rotate(l.rot); ctx.scale(1, l.landed ? 0.5 : 0.6 + 0.4 * Math.abs(Math.sin(l.ph)));
    ctx.fillStyle = rgba(lit(l.col, 1.05), a);
    if (l.snow) { ctx.beginPath(); ctx.arc(0, 0, sz * 0.7, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return; }
    ctx.beginPath(); ctx.moveTo(-sz, 0); ctx.quadraticCurveTo(0, -sz * 0.9, sz, 0); ctx.quadraticCurveTo(0, sz * 0.9, -sz, 0); ctx.fill();
    ctx.restore();
}
const flies = Array.from({ length: 26 }, () => { const t = trees[(Math.random() * trees.length) | 0] || { i: 9, j: 9, h: 2 }; return { i: t.i, j: t.j, h: t.h + 0.6, ph: Math.random() * 10, sp: 0.5 + Math.random() }; });
function glow(x, y, r, c0, a) { a *= GLOW_A; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(c0, a)); g.addColorStop(1, rgba(c0, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function drawNightLights(t) {
  const night = clamp((0.75 - S.light) / 0.4, 0, 1);
  if (night <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  if (!occluded(...CW([0, 0, 0.6]))) { const [gx, gy] = P(...CW([0.2, 0, 0.55])); glow(gx, gy, TW * cam.zoom * 0.45, [140, 186, 255], 0.3 * night); } // laptop screen
  for (const m of MARKS) for (const w of (m.glowW || [])) {
    if (occluded(w[0], w[1], w[2])) continue;
    // the cabin's windows and the pavilion's lamp only spill a soft light, so walls still read as walls and the pond stays dark
    const soft = m.kind === "cabin" || m.kind === "pavilion", [x, y, f] = P(...w), r = TW * f * cam.zoom * (m.kind === "pavilion" ? 0.6 : soft ? 0.42 : 0.55);
    glow(x, y, r, [255, 180, 90], (soft ? 0.22 : 0.38) * night);
  }
  if (SEASON !== "winter") for (const f of flies) {
    const x = f.i + Math.sin(t * 0.0004 * f.sp + f.ph) * 0.6, y = f.j + Math.cos(t * 0.0003 * f.sp + f.ph * 1.3) * 0.6;
    const z = f.h + Math.sin(t * 0.001 + f.ph) * 0.3, [sx, sy] = P(x, y, z);
    // fade out behind the mountain or a hill instead of shining through it
    f.vis = lerp(f.vis ?? 1, occluded(x, y, z) ? 0 : 1, 0.15);
    if (f.vis < 0.02) continue;
    glow(sx, sy, 7 * GLOW_K, [220, 255, 150], f.vis * night * (0.4 + 0.6 * Math.max(0, Math.sin(t * 0.003 * f.sp + f.ph))));
  }
  if (!occluded(...RUNWAY.c, RUNWAY.h + 0.3)) {
    const tp = P(TOWER[0], TOWER[1], hf(...TOWER) + 1.6);
    if (Math.sin(t * 0.004) > 0.2) glow(tp[0], tp[1], TW * 0.5, [255, 70, 50], 0.8 * night);
    for (let q = 0; q <= 8; q++) for (const sd of [-1, 1]) {
      const m = q / 8, x = lerp(RUNWAY.a[0], RUNWAY.b[0], m) + RUNWAY.rad[0] * RW * 1.15 * sd, y = lerp(RUNWAY.a[1], RUNWAY.b[1], m) + RUNWAY.rad[1] * RW * 1.15 * sd;
      const [sx, sy] = P(x, y, RUNWAY.h + 0.05); glow(sx, sy, 5 * GLOW_K, [255, 200, 120], 0.8 * night);
    }
  }
  if (!occluded(LAKE.cx, LAKE.cy, WATER_H + 0.2)) for (const f of koi) if (f.sx) glow(f.sx, f.sy, TW * 0.3, [255, 180, 120], 0.07 * night); // faint, so a school of koi doesn't stack into a hot spot
  ctx.restore();
}

// ---------- scene ----------
function renderScene(t) {
  projectVerts();
  const byKey = (a, b) => a[0] - b[0];
  // Everything is gathered into one list in drawing order. Entries with a third field never change while the
  // view and the light hold still (ground, trees, buildings, stones...), so the scene cache below can keep them.
  const seq = [];
  // underside of the floating island, then the pond bed and far shore, then the water
  under.map(tr => [depthKey(tr.cx, tr.cy, tr.ch), tr]).sort(byKey).forEach(([, tr]) => seq.push([0, () => drawTri(tr), tr]));
  const lakeKey = depthKey(LAKE.cx, LAKE.cy, WATER_H);
  const items = [], early = [];
  for (const tr of tris) {
    const k = depthKey(tr.cx, tr.cy, tr.ch);
    if (tr.role === "bed" || (tr.role === "shore" && k < lakeKey)) early.push([k, tr]);
    else items.push([k, () => drawTri(tr), tr]);
  }
  early.sort(byKey).forEach(([, tr]) => seq.push([0, () => drawTri(tr), tr]));
  seq.push([lakeKey, drawLakeSurface, LAKE], [lakeKey, () => drawWater(t)]);
  const bias = 0.35;
  for (const tr of trees) if (!tr.gone) items.push([depthKey(tr.i, tr.j, tr.h) + bias, () => drawTreeCached(tr), tr]);
  for (const m of MARKS) items.push([depthKey(m.i + 0.5, m.j + 0.5, m.h) + bias + 0.1, () => drawMark(m), m]);
  for (const f of koi) items.push([depthKey(f.x, f.y, WATER_H) + 0.05, () => { if (SEASON === "winter") ctx.globalAlpha = 0.45; drawKoi(f); ctx.globalAlpha = 1; }]);
  for (let k = 0; k < RIBBON.length - 1; k++) { const a = RIBBON[k], b = RIBBON[k + 1]; items.push([depthKey((a.x + b.x) / 2, (a.y + b.y) / 2, (a.h + b.h) / 2) + 0.3, () => drawRibbonSeg(k, t)]); }
  const RN = 10;
  // flat ground decals sort by their front-most corner so the terrain under them never paints over
  const frontKey = (pts, h) => Math.max(...pts.map(([x, y]) => depthKey(x, y, h)));
  let rk;
  { const { a, b, rad } = RUNWAY, w = 0.3; rk = frontKey([[a[0] + rad[0] * w, a[1] + rad[1] * w], [a[0] - rad[0] * w, a[1] - rad[1] * w], [b[0] + rad[0] * w, b[1] + rad[1] * w], [b[0] - rad[0] * w, b[1] - rad[1] * w]], RUNWAY.h) + 0.05;
    items.push([rk, () => { for (let q = 0; q < RN; q++) drawRunwaySeg(q, RN); }, RUNWAY]); RWY_KEY = rk; }
  items.push([Math.max(depthKey(TOWER[0], TOWER[1], RUNWAY.h) + bias, rk + 0.01), drawTower]); // stands beside the runway, so never under it
  items.push([frontKey([[-0.6, -0.55], [0.8, -0.55], [0.8, 0.55], [-0.6, 0.55]].map(([u, v]) => CW([u, v, 0])), CAVE.h) + 0.05, () => drawMe(t)]);
  items.push([frontKey(MINI_RIM, MINI.h) + 0.05, () => drawMiniPond(t)]);
  items.push([depthKey(SWING.x, SWING.y, SWING.z - SWING.rope) + 0.35, drawSwing]);
  for (const s2 of STONES) items.push([depthKey(s2.x, s2.y, s2.h) + 0.25, () => drawStone(s2), s2]);
  items.push([depthKey(DOCK.x + DOCK.ax * 0.4, DOCK.y + DOCK.ay * 0.4, WATER_H) + 0.35, drawDockParts, DOCK]);
  const zk = frontKey([[ZEN.x0 - 0.1, ZEN.y0 - 0.1], [ZEN.x1 + 0.1, ZEN.y0 - 0.1], [ZEN.x1 + 0.1, ZEN.y1 + 0.1], [ZEN.x0 - 0.1, ZEN.y1 + 0.1]], ZEN.h) + 0.05;
  items.push([zk, () => { drawZen(t); ZEN_ROCKS.map((r, k) => [depthKey(r[0], r[1], ZEN.h), k]).sort((a, b) => a[0] - b[0]).forEach(([, k]) => drawZenRock(k)); drawZenFront(); }, ZEN]);
  for (const f of foxes) items.push([depthKey(f.x, f.y, hf(f.x, f.y)) + bias, () => drawFox(f)]);
  if (SEASON === "autumn") for (const b of bears) items.push([depthKey(b.x, b.y, hf(b.x, b.y)) + bias, () => drawBear(b)]);
  if (SEASON === "spring") for (const r of rabbits) items.push([depthKey(r.x, r.y, hf(r.x, r.y)) + bias, () => drawRabbit(r)]);
  if (SEASON === "summer") for (const [d, o] of [[doe, { antlers: false, ears: true, fur: [168, 112, 70], furD: [130, 84, 52] }], [fawn, { antlers: false, ears: true, spots: true, scale: 0.65, fur: [184, 124, 78], furD: [146, 96, 60] }]]) items.push([depthKey(d.x, d.y, hf(d.x, d.y)) + bias, () => drawReindeer(d, o)]);
  if (SEASON === "winter") for (const r of reindeer) items.push([depthKey(r.x, r.y, hf(r.x, r.y)) + bias, () => drawReindeer(r)]);
  const pp = planePose(), pg = groundAt(pp.x, pp.y), airborne = pg === null || pp.h - pg > 1.2;
  if (!airborne) items.push([Math.max(depthKey(pp.x, pp.y, pp.h) + bias + 0.1, rk + 0.01), drawPlane]);
  seasonalItems(items, t, bias); moreSeasonalItems(items, t, bias);
  items.sort(byKey);
  for (const it of items) seq.push(it);
  drawSeq(seq);
  if (airborne) drawPlane();
}
// ---------- scene cache ----------
// While the island holds still, the parts that never move (ground, trees, buildings, stones...) are drawn once into
// a picture the size of the screen. Each frame stamps that picture, then redraws only the screen squares where
// something moves (koi, water, stream, animals, the swing...): in those squares everything is drawn again in the
// usual back-to-front order, so a fox behind a tree or a koi under the dock still looks exactly as before.
const SCN = { c: document.createElement("canvas"), key: "", same: 0, ok: false, dyn: null, cell: 16, gw: 0, gh: 0, mark: null, sat: null };
let NO_CACHE = false;
try { NO_CACHE = new URLSearchParams(location.search).get("cache") === "0"; } catch (_) {}
// A stand-in for the canvas that passes every call through and notes the screen box it touches.
const TRK = { x0: 0, y0: 0, x1: 0, y1: 0, m: [1, 0, 0, 1, 0, 0], st: [], lw: 1, out: null };
// each shape gets its own box, so rings scattered over the pond don't mark the whole pond
function trkCut() {
  if (TRK.x1 >= TRK.x0) { const g = TRK.lw / 2 + 3; TRK.out.push([TRK.x0 - g, TRK.y0 - g, TRK.x1 + g, TRK.y1 + g]); }
  TRK.x0 = TRK.y0 = Infinity; TRK.x1 = TRK.y1 = -Infinity;
}
function trkPt(x, y, r = 0) {
  const m = TRK.m, X = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5];
  if (r) r *= Math.max(Math.hypot(m[0], m[1]), Math.hypot(m[2], m[3]));
  if (X - r < TRK.x0) TRK.x0 = X - r; if (X + r > TRK.x1) TRK.x1 = X + r;
  if (Y - r < TRK.y0) TRK.y0 = Y - r; if (Y + r > TRK.y1) TRK.y1 = Y + r;
}
function trkMul(a, b, c, d, e, f) { const m = TRK.m; TRK.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; }
const TRK_FN = {
  moveTo: (x, y) => trkPt(x, y), lineTo: (x, y) => trkPt(x, y),
  quadraticCurveTo: (a, b, x, y) => { trkPt(a, b); trkPt(x, y); },
  bezierCurveTo: (a, b, c, d, x, y) => { trkPt(a, b); trkPt(c, d); trkPt(x, y); },
  arc: (x, y, r) => trkPt(x, y, Math.abs(r)), arcTo: (a, b, c, d) => { trkPt(a, b); trkPt(c, d); },
  ellipse: (x, y, rx, ry) => trkPt(x, y, Math.max(Math.abs(rx), Math.abs(ry))),
  rect: (x, y, w, h) => { trkPt(x, y); trkPt(x + w, y + h); trkPt(x + w, y); trkPt(x, y + h); },
  fillText: (s, x, y) => trkPt(x, y, (TRK.real.measureText(s).width || 0) + 40), strokeText: (s, x, y) => trkPt(x, y, (TRK.real.measureText(s).width || 0) + 40),
  drawImage: (img, ...a) => { const [x, y, w, h] = a.length >= 8 ? a.slice(4, 8) : a.length >= 4 ? a : [a[0], a[1], img.width, img.height]; trkPt(x, y); trkPt(x + w, y + h); trkPt(x + w, y); trkPt(x, y + h); },
  stroke: () => { TRK.lw = Math.max(TRK.lw, TRK.real.lineWidth); }, beginPath: () => trkCut(),
  save: () => TRK.st.push(TRK.m), restore: () => { if (TRK.st.length) TRK.m = TRK.st.pop(); },
  translate: (x, y) => trkMul(1, 0, 0, 1, x, y), scale: (x, y) => trkMul(x, 0, 0, y, 0, 0),
  rotate: a => { const c = Math.cos(a), s2 = Math.sin(a); trkMul(c, s2, -s2, c, 0, 0); },
  transform: (a, b, c, d, e, f) => trkMul(a, b, c, d, e, f),
};
TRK_FN.fillRect = TRK_FN.strokeRect = TRK_FN.clearRect = TRK_FN.rect;
// a plain object (not a Proxy, which is slow on every call) with each canvas method and property forwarded
const trkCtx = {};
for (let o = CanvasRenderingContext2D.prototype; o && o !== Object.prototype; o = Object.getPrototypeOf(o)) {
  for (const k of Object.getOwnPropertyNames(o)) {
    if (k === "constructor" || Object.prototype.hasOwnProperty.call(trkCtx, k)) continue;
    const d = Object.getOwnPropertyDescriptor(o, k);
    if (typeof d.value === "function") {
      const hook = TRK_FN[k], real = d.value;
      trkCtx[k] = hook ? function () { hook.apply(null, arguments); return real.apply(TRK.real, arguments); } : function () { return real.apply(TRK.real, arguments); };
    } else if (d.get || d.set) Object.defineProperty(trkCtx, k, { get() { return TRK.real[k]; }, set(v) { TRK.real[k] = v; } });
  }
}
// draw one entry while noting the screen boxes it touches (CSS px), widened by its outlines and a safety margin
function tracked(fn, real, out) {
  TRK.real = real; TRK.m = [1, 0, 0, 1, 0, 0]; TRK.st.length = 0; TRK.lw = 1; TRK.out = out;
  TRK.x0 = TRK.y0 = Infinity; TRK.x1 = TRK.y1 = -Infinity;
  const prev = ctx; ctx = trkCtx;
  try { fn(); } finally { ctx = prev; trkCut(); }
  return out;
}
// one box around everything an entry drew
function trackedBox(fn, real) {
  const bs = tracked(fn, real, []);
  if (!bs.length) return null;
  const b = bs[0].slice(); for (const c of bs) { b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]); b[2] = Math.max(b[2], c[2]); b[3] = Math.max(b[3], c[3]); }
  return b;
}
function triBox(tr) {
  const a = verts[tr.v[0]], b = verts[tr.v[1]], c = verts[tr.v[2]];
  return [Math.min(a.sx, b.sx, c.sx) - 2, Math.min(a.sy, b.sy, c.sy) - 2, Math.max(a.sx, b.sx, c.sx) + 2, Math.max(a.sy, b.sy, c.sy) + 2];
}
function sceneKey() { return TREE_KEY + "|" + Math.round(OX * 8) + "," + Math.round(OY * 8) + "|" + LIGHT_V + "|" + cv.width + "x" + cv.height; }
function drawSeq(seq) {
  const key = sceneKey();
  SCN.same = key === SCN.key ? SCN.same + 1 : 0; SCN.key = key;
  if (NO_CACHE || SCN.same < 4) {
    // the view is moving: draw everything straight to the screen, as always
    SCN.ok = false; SCN.dyn = null;
    for (const e of seq) e[1]();
    return;
  }
  if (!SCN.ok) {
    // the view has settled: draw the still parts into the picture, noting where each one lands
    const c = SCN.c;
    if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; }
    const g = c.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.lineCap = mainCtx.lineCap; g.lineJoin = mainCtx.lineJoin; g.globalAlpha = 1;
    for (const e of seq) if (e[2]) e[2].bb = e[2].tri ? (ctxDraw(g, e[1]), triBox(e[2])) : trackedBox(e[1], g);
    SCN.ok = true;
    SCN.gw = Math.ceil(cv.width / SCN.cell); SCN.gh = Math.ceil(cv.height / SCN.cell);
    SCN.mark = new Uint8Array(SCN.gw * SCN.gh); SCN.sat = new Int32Array((SCN.gw + 1) * (SCN.gh + 1));
    SCN.dyn = null;
  }
  if (!SCN.dyn) {
    // first frame on the picture: no moving parts measured yet, so draw everything and measure them
    const dyn = [];
    for (const e of seq) { if (e[2]) e[1](); else tracked(e[1], mainCtx, dyn); }
    SCN.dyn = dyn;
    return;
  }
  // squares to redraw: wherever a moving part was last frame, with room to move
  const { gw, gh, mark, sat } = SCN, cs = SCN.cell / DPR, pad = 10;
  mark.fill(0);
  for (const b of SCN.dyn) {
    const i0 = Math.max(0, Math.floor((b[0] - pad) / cs)), i1 = Math.min(gw - 1, Math.floor((b[2] + pad) / cs));
    const j0 = Math.max(0, Math.floor((b[1] - pad) / cs)), j1 = Math.min(gh - 1, Math.floor((b[3] + pad) / cs));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) mark[j * gw + i] = 1;
  }
  for (let j = 0; j < gh; j++) { let row = 0; for (let i = 0; i < gw; i++) { row += mark[j * gw + i]; sat[(j + 1) * (gw + 1) + i + 1] = sat[j * (gw + 1) + i + 1] + row; } }
  const hit = (b) => {
    const i0 = Math.max(0, Math.floor(b[0] / cs)), i1 = Math.min(gw - 1, Math.floor(b[2] / cs)), j0 = Math.max(0, Math.floor(b[1] / cs)), j1 = Math.min(gh - 1, Math.floor(b[3] / cs));
    if (i1 < i0 || j1 < j0) return false;
    const W1 = gw + 1;
    return sat[(j1 + 1) * W1 + i1 + 1] - sat[j0 * W1 + i1 + 1] - sat[(j1 + 1) * W1 + i0] + sat[j0 * W1 + i0] > 0;
  };
  // the marked squares as runs along each row, on whole device pixels so the two passes meet without a seam
  const runs = [];
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) if (mark[j * gw + i]) { let e = i; while (e + 1 < gw && mark[j * gw + e + 1]) e++; runs.push(i * cs, j * cs, (e - i + 1) * cs, cs); i = e; }
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H);
  for (let q = 0; q < runs.length; q += 4) ctx.rect(runs[q], runs[q + 1], runs[q + 2], runs[q + 3]);
  ctx.clip("evenodd"); ctx.drawImage(SCN.c, 0, 0, W, H); ctx.restore();
  if (!runs.length) return;
  ctx.save(); ctx.beginPath();
  for (let q = 0; q < runs.length; q += 4) ctx.rect(runs[q], runs[q + 1], runs[q + 2], runs[q + 3]);
  ctx.clip();
  const dyn = [];
  for (const e of seq) {
    if (e[2]) { const b = e[2].bb; if (b && hit(b)) e[1](); }
    else tracked(e[1], mainCtx, dyn);
  }
  ctx.restore();
  // anything that moved further than the room allowed, or just appeared, is in these boxes, so the next frame covers it
  SCN.dyn = dyn;
}
function ctxDraw(g, fn) { const prev = ctx; ctx = g; try { fn(); } finally { ctx = prev; } }

// ---------- WebGL island ----------
// The whole picture on one graphics-card canvas: sky, island, buildings, trees, water, mist, animals.
//   shapes   ground, buildings and trees are real 3D meshes, uploaded once (again only when the season changes);
//            leaves, grass and mist are one small shape repeated thousands of times by the card (instancing)
//   light    one sun or moon with a soft shadow map, light from the sky's own colours, contact shading baked from a
//            height picture of the island, and a small warm pool of light around each lamp after dark
//   water    the pond and stream drift along a flow map and mirror the island
//   air      a little height fog, soft mist, light shafts at golden hour, a small bloom around lit windows
//   ink      everything drawn with canvas calls (koi, foxes, snow...) goes through a recorder that turns the same
//            calls into triangles, so those drawings didn't have to be redone and hide behind hills by themselves
// Shadows, contact shading and reflections are only drawn again when the light, season or view changes.
// ?gl=0 turns this off; it also stays off by itself where WebGL 2 is missing or runs in software, and the 2D
// painter above draws the island instead.
const GL = { on: false, g: null, cv: null, p: {}, key: "", season: "", night: null, lightV: -1, reflKey: "" };
// the area covered by the height, contact-shading and flow pictures
const MAP = { o: -1.5, size: 21, top: 14, n: 512 };
const GLSL_FRAME = `#version 300 es
  precision highp float; precision highp int;
  layout(std140) uniform Frame {
    vec4 rot;    // cos yaw, sin yaw, cos pitch, sin pitch
    vec4 cam;    // perspective, eye distance, pixels per unit, height unit
    vec4 scr;    // island centre x, y; canvas width, height (CSS px)
    vec4 ctr;    // turning point x, y, h; time (s)
    vec4 sun;    // direction, strength
    vec4 lit;    // light, night 0-1, alpenglow, winter 0/1
    vec4 tint;   // daylight colour, wind
    vec4 sk0, sk1, sk2, sk3; // sky colours, top to bottom; w: valley mist, deep fog, cloud shade, warmth
    vec4 lampP[8], lampC[8]; // lamps: position + reach, colour + strength
    vec4 lake;   // pond centre, radii
    vec4 lake2;  // water height, where the stream comes in x, y, mirror amount
    vec4 view;   // direction to the camera, device px per CSS px
    mat4 shM;    // world to shadow map
  };
  const vec2 MAPO = vec2(${MAP.o.toFixed(1)}); const float MAPS = ${MAP.size.toFixed(1)}, MAPT = ${MAP.top.toFixed(1)}, MAPN = ${MAP.n.toFixed(1)};
  vec3 skyAt(float y) { y = clamp(y, 0.0, 1.0) * 3.0; return y < 1.0 ? mix(sk0.rgb, sk1.rgb, y) : y < 2.0 ? mix(sk1.rgb, sk2.rgb, y - 1.0) : mix(sk2.rgb, sk3.rgb, y - 2.0); }
  // the same projection as P(): screen x, y, scale, and distance toward the camera
  vec4 proj(vec3 p) {
    float dx = p.x - ctr.x, dy = p.y - ctr.y, z = (p.z - ctr.z) * cam.w;
    float rx = dx * rot.x - dy * rot.y, ry = dx * rot.y + dy * rot.x;
    float d = ry * rot.z + z * rot.w, v = z * rot.z - ry * rot.w;
    float f = 1.0 + cam.x * (cam.y / max(4.0, cam.y - d) - 1.0);
    return vec4(scr.x + rx * cam.z * f, scr.y - v * cam.z * f, f, d);
  }
  vec4 clip(vec2 s, float d) { return vec4(s.x / scr.z * 2.0 - 1.0, 1.0 - s.y / scr.w * 2.0, clamp(-d / 40.0, -1.0, 1.0), 1.0); }
`;
const GLSL_LIGHT = `
  uniform highp sampler2DShadow uShadow; uniform sampler2D uAO, uGround, uNoise;
  uniform float uPass; // 0 picture, 1 only what glows
  vec2 mapUV(vec2 p) { return (p - MAPO) / MAPS; }
  // height of the ground under a point, smoothed between the picture's pixels
  float groundH(vec2 p) {
    vec2 q = clamp(mapUV(p), 0.0, 0.999) * MAPN - 0.5, f = fract(q); ivec2 i = max(ivec2(floor(q)), ivec2(0)), j = min(i + 1, ivec2(int(MAPN) - 1));
    float a = texelFetch(uGround, i, 0).r, b = texelFetch(uGround, ivec2(j.x, i.y), 0).r, c = texelFetch(uGround, ivec2(i.x, j.y), 0).r, d = texelFetch(uGround, j, 0).r;
    return (1.0 - mix(mix(a, b, f.x), mix(c, d, f.x), f.y)) * MAPT;
  }
  float shadowTap(vec3 s, vec2 o) { return textureLod(uShadow, vec3(s.xy + o, s.z), 0.0); }
  // soft shadow: a small ring of taps, each already smoothed by the card
  float shadowAt(vec3 wp, float bias, float spread) {
    vec3 s = (shM * vec4(wp.xy, wp.z * cam.w, 1.0)).xyz * 0.5 + 0.5; s.z -= bias;
    if (s.x < 0.0 || s.y < 0.0 || s.x > 1.0 || s.y > 1.0) return 1.0;
    vec2 e = vec2(spread) / vec2(textureSize(uShadow, 0)); float a = shadowTap(s, vec2(0.0)) * 1.5;
    a += shadowTap(s, e * vec2(0.9, 0.35)) + shadowTap(s, e * vec2(-0.35, 0.9)) + shadowTap(s, e * vec2(-0.9, -0.35)) + shadowTap(s, e * vec2(0.35, -0.9));
    a += shadowTap(s, e * vec2(1.3, 1.5)) + shadowTap(s, e * vec2(-1.5, 1.3)) + shadowTap(s, e * vec2(-1.3, -1.5)) + shadowTap(s, e * vec2(1.5, -1.3));
    return a / 9.5;
  }
  // slow, faint cloud shade sliding over the island
  float cloudShade(vec2 p) { return 1.0 - sk2.w * smoothstep(0.48, 0.72, textureLod(uNoise, p * 0.035 + ctr.w * vec2(0.0035, 0.002), 0.0).a); }
  float luma(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
  // light from the sky itself: what a face looking that way sees, as a gentle colour cast around 1
  vec3 skyLight(vec3 n) {
    vec3 up = mix(sk0.rgb, sk1.rgb, 0.6), side = mix(sk2.rgb, sk3.rgb, 0.4), low = vec3(0.62, 0.54, 0.44) * luma(side);
    vec3 e = n.z > 0.0 ? mix(side, up, n.z) : mix(side, low, -n.z);
    return mix(vec3(1.0), e / max(0.02, luma(e)), 0.17) * (n.z > 0.0 ? 1.0 : 1.0 + 0.12 * n.z);
  }
  vec3 sunCol() { return mix(vec3(1.0, 0.985, 0.95), vec3(1.16, 0.97, 0.74), sk3.w); }
  vec3 lamps(vec3 wp, vec3 n) {
    vec3 a = vec3(0.0); if (lit.y < 0.02) return a;
    for (int k = 0; k < 8; k++) {
      vec3 d = lampP[k].xyz - wp; d.z *= cam.w; float r = length(d), q = clamp(1.0 - r * r / (lampP[k].w * lampP[k].w), 0.0, 1.0);
      a += lampC[k].rgb * lampC[k].a * q * q * (0.35 + 0.65 * max(0.0, dot(n, d / max(r, 0.01))));
    }
    return a * lit.y;
  }
  // colour under the sun or moon: amb and dir are how much sky and sun this face gets
  vec3 shade(vec3 alb, vec3 n, vec3 wp, float amb, float dir) {
    return alb * (lit.x * tint.rgb * (skyLight(n) * amb + sunCol() * dir * sun.w) + lamps(wp, n)) + sk3.rgb * 0.05;
  }
  // the island's foot melts into the sky, and mist lies in the low ground at dawn, dusk and night
  vec3 fog(vec3 c, vec3 wp, float sy) {
    float deep = smoothstep(-0.5, -15.0, wp.z) * sk1.w;
    float low = exp(-max(wp.z - 1.2, 0.0) * 0.9) * sk0.w * step(0.0, wp.z) * (0.45 + 1.1 * textureLod(uNoise, wp.xy * 0.05 + ctr.w * 0.004, 0.0).r);
    return mix(c, skyAt(sy), clamp(deep + low, 0.0, 0.85));
  }
`;
// Direct3D (every Windows browser) can't compare against a shadow map before the pixel stage, and loses the whole
// context when asked to. Leaves, grass and small things are lit per corner, so they read the depth and compare it themselves.
const GLSL_LIGHT_V = GLSL_LIGHT.replace("sampler2DShadow uShadow", "sampler2D uShadowV").replace("textureSize(uShadow, 0)", "textureSize(uShadowV, 0)")
  .replace("return textureLod(uShadow, vec3(s.xy + o, s.z), 0.0);", "ivec2 n = textureSize(uShadowV, 0); return s.z <= texelFetch(uShadowV, clamp(ivec2((s.xy + o) * vec2(n)), ivec2(0), n - 1), 0).r ? 1.0 : 0.0;");
const GL_SRC = {
  // ground, buildings, trunks, pines: flat faces, each with its own colour
  mesh: [`
    layout(location=0) in vec3 pos; layout(location=1) in vec3 nrm; layout(location=2) in vec4 col; layout(location=3) in float bias; layout(location=4) in vec4 kind;
    uniform float uMirror; out vec3 vW; flat out vec3 vN; out vec4 vC; flat out vec4 vK; out float vY;
    void main() { vec3 p = pos; vW = p; if (uMirror > 0.5) p.z = 2.0 * lake2.x - p.z; vec4 q = proj(p); gl_Position = clip(q.xy, q.w + bias); vN = nrm; vC = col; vK = kind * 255.0; vY = q.y / scr.w; }`,
  `in vec3 vW; flat in vec3 vN; in vec4 vC; flat in vec4 vK; in float vY; uniform float uMirror; out vec4 o; ${GLSL_LIGHT}
    void main() {
      if (uMirror > 0.5 && vW.z < lake2.x - 0.02) discard;
      if (uPass > 0.5) { o = vec4(vK.x < 0.5 ? vC.rgb * vC.a * lit.y : vec3(0.0), 1.0); return; }
      vec3 n = normalize(vN), alb = vC.rgb; float ndl = max(0.0, dot(n, sun.xyz)), kind = vK.x, L = 1.0;
      vec2 ao2 = texture(uAO, mapUV(vW.xy)).rg; float up = vW.z - groundH(vW.xy), ao, sh = 1.0;
      if (kind > 1.5 && kind < 2.5) { // under the island: darkest just below the lip, no sun map there
        ao = mix(0.78, 1.0, smoothstep(0.4, -2.6, vW.z)); ndl *= 0.85;
      } else {
        sh = shadowAt(vW + n * vec3(0.05, 0.05, 0.085), 0.0012, 1.7) * cloudShade(vW.xy);
        ao = kind > 0.5 && kind < 3.5 ? ao2.r : mix(ao2.r, 1.0, smoothstep(0.0, 0.9, up)) * mix(0.84, 1.0, smoothstep(0.0, 0.3, up));
      }
      if (kind > 0.5 && kind < 1.5) {
        vec4 nz = texture(uNoise, vW.xy * 0.33), n2 = texture(uNoise, vW.xy * 1.7);
        alb *= 1.0 + (nz.r - 0.5) * 0.12 + (n2.a - 0.5) * 0.07;
        // grass does not hold on a cliff: steep green or gold faces turn to bare rock
        float veg = (1.0 - lit.w) * smoothstep(0.04, 0.16, max(alb.r, alb.g) - alb.b) * smoothstep(0.68, 0.5, n.z); alb = mix(alb, vec3(0.565, 0.525, 0.475) * (0.92 + 0.16 * nz.a), veg * 0.9);
        float rock = smoothstep(0.75, 0.5, n.z) * smoothstep(0.82, 0.7, max(alb.r, alb.g)); // faint uneven layers in bare rock
        alb *= 1.0 + rock * 0.1 * (texture(uNoise, vec2((vW.x + vW.y) * 0.05, vW.z * 0.42 + nz.a * 0.25)).a - 0.5);
        alb *= 1.0 - (1.0 - lit.w) * 0.22 * smoothstep(0.16, 0.02, vW.z - lake2.x) * step(length((vW.xy - lake.xy) / lake.zw), 1.6); // wet edge
      }
      float peak = vC.a * step(0.5, kind) * step(kind, 1.5) * lit.z, day = 1.0;
      if (peak > 0.003) { // alpenglow
        float s = ndl * mix(0.5, 1.0, sh);
        if (lit.w > 0.5) { float w = 0.45 + 0.55 * s; alb = mix(mix(alb, vec3(0.69, 0.73, 0.894), peak * 0.22 * (1.0 - s)), vec3(0.97, 0.59, 0.61), peak * 0.75 * w); day = 1.0 + peak * 0.22 * w; }
        else { alb = mix(alb, vec3(0.96, 0.54, 0.62), peak * 0.85); day = 1.0 + peak * 0.16; }
      }
      vec3 c = shade(alb, n, vW, 0.64 * ao * day, (0.58 + 0.3 * sk3.w) * ndl * sh * day);
      if (kind < 0.5) c = mix(c, vC.rgb * 1.12, vC.a); // lit windows and paper lanterns keep their own colour
      c = min(c, 0.8 + 0.2 * (1.0 - exp(-max(c - 0.8, 0.0) * 5.0))); // bright snow keeps its facets
      o = vec4(fog(c, vW, vY), 1.0);
    }`],
  // shapes seen from the sun (shadow map) or from straight above (height picture)
  depthMesh: [`layout(location=0) in vec3 pos; uniform float uTop;
    void main() { gl_Position = uTop > 0.5 ? vec4((pos.xy - MAPO) / MAPS * 2.0 - 1.0, 1.0 - 2.0 * pos.z / MAPT, 1.0) : shM * vec4(pos.xy, pos.z * cam.w, 1.0); }`, `void main() {}`],
  depthLeaf: [`layout(location=0) in vec2 tpl; layout(location=1) in vec4 at; layout(location=2) in vec4 dr; uniform float uTop; uniform vec3 uR, uU;
    void main() { float c = cos(dr.w), s = sin(dr.w); vec2 e = vec2(tpl.x * c - tpl.y * s * 1.1, tpl.x * s + tpl.y * c * 1.1) * at.w; vec3 p = vec3(at.xy, at.z * cam.w) + uR * e.x + uU * e.y;
      gl_Position = uTop > 0.5 ? vec4((p.xy - MAPO) / MAPS * 2.0 - 1.0, 1.0 - 2.0 * at.z / MAPT, 1.0) : shM * vec4(p, 1.0); }`, `void main() {}`],
  // how much sky each spot of ground can see: looks around itself on the height picture
  bakeAO: [`layout(location=0) in vec2 pos; out vec2 uv; void main() { uv = pos * 0.5 + 0.5; gl_Position = vec4(pos, 0.0, 1.0); }`,
  `in vec2 uv; out vec4 o; uniform sampler2D uTopH, uGround;
    float H(sampler2D s, vec2 u) { return (1.0 - texture(s, u).r) * MAPT * ${"0.588"}; }
    void main() {
      float g = H(uGround, uv), near = 0.0, far = 0.0;
      for (int a = 0; a < 16; a++) {
        float an = (float(a) + 0.5) * 0.3927; vec2 d = vec2(cos(an), sin(an)); float hn = 0.0, hf = 0.0;
        for (int k = 1; k <= 7; k++) { float r = float(k) * 0.13, h = (H(uTopH, uv + d * r / MAPS) - g) / r; hn = max(hn, h * (1.0 - r / 1.1)); }
        for (int k = 1; k <= 7; k++) { float r = float(k) * 0.55, h = (H(uGround, uv + d * r / MAPS) - g) / r; hf = max(hf, h * (1.0 - r / 5.5)); }
        near += hn * hn / (1.0 + hn * hn); far += hf * hf / (1.0 + hf * hf);
      }
      float over = smoothstep(0.1, 0.6, H(uTopH, uv) - g);
      o = vec4((1.0 - 0.42 * near / 16.0 - 0.16 * over) * (1.0 - 0.5 * far / 16.0), 1.0 - over, 0.0, 1.0);
    }`],
  // a crown is thousands of small leaves, each lit once at its own spot, swaying a little in the wind
  leaf: [`layout(location=0) in vec2 tpl; layout(location=1) in vec4 at; layout(location=2) in vec4 dr; layout(location=3) in vec4 col; uniform float uMirror; ${GLSL_LIGHT_V}
    out vec3 vc;
    void main() {
      vec3 p = at.xyz; float gust = sin(ctr.w * 0.9 + p.x * 0.7 + p.y * 0.5) + 0.5 * sin(ctr.w * 2.1 + p.x * 3.1 - p.y * 2.3), up = p.z - groundH(p.xy);
      vec3 w = p; w.xy += vec2(rot.x, -rot.y) * gust * tint.w * 0.011 * min(up, 3.0); w.z += sin(ctr.w * 1.6 + dr.w * 3.0) * tint.w * 0.012;
      if (uMirror > 0.5) w.z = 2.0 * lake2.x - w.z;
      vec4 q = proj(w); float r = at.w * cam.z * q.z, a = dr.w + gust * tint.w * 0.1, ca = cos(a) * r, sa = sin(a) * r * rot.z;
      gl_Position = clip(q.xy + tpl.x * vec2(ca, sa) + tpl.y * vec2(-sa * 1.1, ca * 1.1), q.w);
      if (uPass > 0.5) { vc = vec3(0.0); return; }
      float ndl = max(0.0, dot(dr.xyz, sun.xyz)), sh = shadowAt(p + sun.xyz * vec3(0.16, 0.16, 0.27), 0.0015, 2.2) * cloudShade(p.xy);
      float amb = (0.64 + 0.19 * dr.z + (col.a - 0.5) * 0.17) * mix(0.8, 1.0, smoothstep(0.0, 1.4, up));
      float through = pow(max(0.0, dot(normalize(view.xy + 0.001), -normalize(sun.xy))), 2.0) * 0.16 * sh; // sun behind the crown shines through
      vec3 n = normalize(dr.xyz + vec3(0.0, 0.0, 0.25));
      vc = fog(shade(col.rgb, n, p, amb, (0.5 + 0.22 * sk3.w) * ndl * mix(0.35, 1.0, sh) + through), p, q.y / scr.w);
    }`, `in vec3 vc; out vec4 o; void main() { o = vec4(vc, 1.0); }`],
  // grass: three thin blades to a tuft, bending in the same wind
  grass: [`layout(location=0) in vec3 tpl; layout(location=1) in vec4 at; layout(location=2) in vec4 col; ${GLSL_LIGHT_V} out vec3 vc;
    void main() {
      float ph = at.x * 0.9 + at.y * 0.6, bend = (sin(ctr.w * 1.1 + ph) + 0.4 * sin(ctr.w * 2.7 + at.x * 5.0)) * tint.w * 0.02 + tpl.z * 0.035 * at.w;
      float t = tpl.y; vec3 p = at.xyz; p.xy += vec2(rot.x, -rot.y) * (tpl.x * 0.016 * at.w + tpl.z * 0.03 * at.w + bend * t * t); p.z += t * 0.26 * at.w * (1.0 - 0.3 * abs(tpl.z));
      vec4 q = proj(p); gl_Position = clip(q.xy, q.w + 0.05);
      float sh = shadowAt(at.xyz + vec3(0.0, 0.0, 0.12), 0.002, 2.0) * cloudShade(at.xy), ao = textureLod(uAO, mapUV(at.xy), 0.0).r;
      vc = fog(shade(col.rgb * mix(0.86, 1.14, t), vec3(0.0, 0.0, 1.0), at.xyz, 0.62 * ao, 0.52 * sun.z * sh), p, q.y / scr.w);
    }`, `in vec3 vc; out vec4 o; void main() { o = vec4(vc, 1.0); }`],
  // small flat things on the ground: fallen leaves (mode 0), mushroom and flower parts (mode 1)
  sprite: [`layout(location=0) in vec2 tpl; layout(location=1) in vec4 at; layout(location=2) in vec4 sz; layout(location=3) in vec4 col; uniform float uUnit; ${GLSL_LIGHT_V} out vec3 vc;
    void main() {
      vec4 q = proj(at.xyz); vec2 o;
      if (at.w < 0.5) { float c = cos(sz.x), s = sin(sz.x); vec2 e = tpl * vec2(1.0, 0.36) * uUnit * sz.y; o = vec2(e.x * c - e.y * s, e.x * s + e.y * c); }
      else o = (tpl * sz.xy + sz.zw) * uUnit * vec2(1.0, at.w > 1.5 ? 1.0 : 1.0);
      gl_Position = clip(q.xy + o * q.z, q.w + 0.12 + at.w * 0.02);
      float sh = shadowAt(at.xyz + vec3(0.0, 0.0, 0.1), 0.002, 1.6) * cloudShade(at.xy);
      vc = fog(shade(col.rgb, vec3(0.0, 0.0, 1.0), at.xyz, 0.62 * textureLod(uAO, mapUV(at.xy), 0.0).r, 0.52 * sun.z * sh), at.xyz, q.y / scr.w);
    }`, `in vec3 vc; out vec4 o; void main() { o = vec4(vc, 1.0); }`],
  // the pond. Layer 0 is the water's body, under the koi; layer 1 its surface, over them: mirror image, glints, foam
  water: [`layout(location=0) in vec2 pos; out vec2 vP; out vec2 vS; void main() { vP = lake.xy + pos * lake.zw * 1.24; vec4 q = proj(vec3(vP, lake2.x)); vS = q.xy / scr.zw; gl_Position = clip(q.xy, q.w); }`,
  `in vec2 vP; in vec2 vS; out vec4 o; uniform float uLayer; uniform vec4 uDeep, uShallow; uniform sampler2D uFlow, uRefl; ${GLSL_LIGHT}
    void main() {
      float dep = lake2.x - groundH(vP), ice = lit.w, T = ctr.w; vec2 lp = (vP - lake.xy) / lake.zw;
      if (dep < -0.06) discard;
      // two copies of the ripples drift along the flow and take turns, so the pattern never stretches
      vec2 fl = (texture(uFlow, lp * 0.4 + 0.5).rg * 2.0 - 1.0) * (1.0 - ice);
      float a = fract(T * 0.055), b = fract(T * 0.055 + 0.5), w = abs(a * 2.0 - 1.0);
      vec4 n1 = mix(texture(uNoise, vP * vec2(0.24, 0.3) - fl * a * 0.75), texture(uNoise, vP * vec2(0.24, 0.3) + 0.37 - fl * b * 0.75), w);
      vec4 n2 = mix(texture(uNoise, vP * 0.85 - fl * a * 1.5 + 0.2), texture(uNoise, vP * 0.85 + 0.61 - fl * b * 1.5), w);
      vec2 N = ((n1.gb - 0.5) * 0.8 + (n2.gb - 0.5) * 0.22) * (1.0 - ice * 0.75);
      float sh = shadowAt(vec3(vP, lake2.x), 0.0012, 2.0) * cloudShade(vP), shore = smoothstep(0.0, 0.09, dep);
      if (uLayer < 0.5) {
        float k = smoothstep(0.05, 0.75, dep + N.x * 0.12);
        vec4 c = mix(uShallow, uDeep, k); c.rgb *= mix(mix(0.8, 0.88, ice), 1.0, mix(1.0, sh, sun.w));
        c.rgb += lamps(vec3(vP, lake2.x), vec3(0.0, 0.0, 1.0)) * 0.22;
        if (ice > 0.5) { // frost, a few long cracks, snow blown against the banks
          float fr = texture(uNoise, vP * 0.16).r, cr = abs(texture(uNoise, vP * 0.085 + 0.3).a - 0.5);
          c.rgb *= 0.95 + 0.16 * (fr - 0.35) + 0.05 * n2.a; c.rgb += uShallow.rgb * 0.25 * smoothstep(0.012, 0.002, cr) * smoothstep(0.45, 0.6, n1.r);
          c = mix(c, vec4(uShallow.rgb * 1.08, 0.97), smoothstep(0.62, 0.8, fr + (1.0 - smoothstep(0.0, 0.3, dep)) * 0.42));
        }
        c.a *= smoothstep(-0.02, 0.03, dep); o = vec4(c.rgb * c.a, c.a); return;
      }
      float vz = max(view.z, 0.05), fr = (0.18 + 0.6 * pow(1.0 - vz, 2.0)) * lake2.w;
      vec4 r = texture(uRefl, vec2(vS.x, 1.0 - vS.y) + N * vec2(0.022, 0.05));
      vec3 sky = mix(skyAt(0.55 + N.y * 0.8), skyAt(0.1), vz * 0.6);
      vec3 rc = r.a > 0.001 ? mix(sky, r.rgb / r.a, r.a) : sky;
      rc *= mix(vec3(0.74, 0.97, 1.02), vec3(1.0), ice); // teal water tints its mirror image
      fr *= mix(shore, 1.0, 0.3) * (1.0 - ice * 0.55) * mix(0.75, 1.25, r.a);
      vec4 c = vec4(rc * fr, fr);
      if (ice < 0.5) {
        vec3 H = normalize(sun.xyz + view.xyz), Nn = normalize(vec3(N * 0.9, 1.0));
        float gl = pow(max(0.0, dot(Nn, H)), 90.0) * sh * sun.w * lit.x * 0.32; c.rgb += sunCol() * tint.rgb * gl;
        // foam: a thin broken line at the bank and a soft patch where the stream lands
        float mouth = length((vP - lake2.yz) * vec2(1.0, 1.0)), fm = smoothstep(0.075, 0.015, dep + (n2.r - 0.5) * 0.09) * 0.5 + smoothstep(0.55, 0.05, mouth) * smoothstep(0.42, 0.62, n2.r) * 0.55;
        fm *= smoothstep(-0.05, 0.0, dep); vec3 fc = uShallow.rgb * 0.35 + vec3(0.72, 0.78, 0.8) * lit.x * tint.rgb * mix(0.75, 1.0, sh);
        c = vec4(fc * fm, fm) + c * (1.0 - fm);
      }
      o = c;
    }`],
  // the stream: long soft streaks sliding down the ribbon, whiter where it is steep
  river: [`layout(location=0) in vec3 pos; layout(location=1) in vec4 uvs; out vec4 vU; out vec3 vW; out float vY; void main() { vec4 q = proj(pos); gl_Position = clip(q.xy, q.w + 0.3); vU = uvs; vW = pos; vY = q.y / scr.w; }`,
  `in vec4 vU; in vec3 vW; in float vY; out vec4 o; uniform float uMirror; ${GLSL_LIGHT}
    void main() {
      float u = vU.x, v = vU.y, st = vU.z, ice = lit.w, T = ctr.w * (1.0 - ice);
      float s1 = texture(uNoise, vec2(u * 0.16 + 0.1, v * 0.10 - T * 0.055)).r, s2 = texture(uNoise, vec2(u * 0.34 + 0.5, v * 0.22 - T * 0.105)).a;
      float foam = smoothstep(0.42, 0.72, s1 * 0.6 + s2 * 0.5 + st * 0.12), edge = 1.0 - abs(u);
      vec3 base = mix(mix(vec3(0.25, 0.51, 0.65), vec3(0.62, 0.82, 0.9), st * 0.7), mix(vec3(0.72, 0.84, 0.92), vec3(0.9, 0.95, 0.98), st * 0.6), ice);
      vec3 alb = mix(base, vec3(0.94, 0.975, 0.985), foam * mix(0.35 + 0.4 * st, 0.5, ice) + smoothstep(0.35, 0.0, edge) * 0.3);
      float sh = shadowAt(vW + vec3(0.0, 0.0, 0.12), 0.002, 1.8) * cloudShade(vW.xy);
      vec3 c = fog(shade(alb, vec3(0.0, 0.0, 1.0), vW, 0.66, 0.42 * sh), vW, vY);
      float a = smoothstep(0.0, 0.3, edge) * vU.w * 0.96; o = vec4(c * a, a);
    }`],
  // sky: the four-colour sky, with slow curtains of northern light on winter nights
  sky: [`layout(location=0) in vec2 pos; out vec2 uv; void main() { uv = vec2(pos.x * 0.5 + 0.5, 0.5 - pos.y * 0.5); gl_Position = vec4(pos, 1.0, 1.0); }`,
  `in vec2 uv; out vec4 o; uniform sampler2D uNoise; uniform float uAurora;
    void main() {
      vec3 c = skyAt(uv.y);
      if (uAurora > 0.01 && uv.y < 0.6) for (int k = 0; k < 3; k++) {
        float fk = float(k), x = uv.x * scr.z / scr.w, t = ctr.w * (0.006 + 0.003 * fk);
        float base = 0.2 + 0.055 * fk + (texture(uNoise, vec2(x * 0.11 + fk * 0.31 + t, 0.17 + fk * 0.2)).r - 0.5) * 0.36;
        float ray = 0.55 + 0.75 * texture(uNoise, vec2(x * 0.62 + fk * 0.5 - t * 1.7, uv.y * 0.05 + t)).a, d = base - uv.y;
        float a = smoothstep(-0.035, 0.012, d) * exp(-max(d, 0.0) * (9.0 - fk)) * ray;
        c += mix(vec3(0.16, 0.95, 0.6), vec3(0.5, 0.36, 0.98), clamp(d * 5.0 + fk * 0.14, 0.0, 1.0)) * a * 0.25 * uAurora;
      }
      o = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0, 1.0);
    }`],
  // soft clouds high up and a thin sea of them far below the island
  cloud: [`layout(location=0) in vec2 pos; out vec2 uv; void main() { uv = vec2(pos.x * 0.5 + 0.5, 0.5 - pos.y * 0.5); gl_Position = vec4(pos, 1.0, 1.0); }`,
  `in vec2 uv; out vec4 o; uniform sampler2D uNoise; uniform vec3 uDir;
    float dens(vec2 p) { return texture(uNoise, p).r * 0.62 + texture(uNoise, p * 2.6 + 0.4).r * 0.27 + texture(uNoise, p * 6.1 + 0.1).a * 0.13; }
    void main() {
      float hi = smoothstep(0.0, 0.1, uv.y) * smoothstep(0.5, 0.16, uv.y), lo = smoothstep(0.66, 0.96, uv.y);
      if (hi + lo < 0.01) discard;
      vec2 p = vec2((uv.x + rot.y * 0.05) * scr.z / scr.w * 0.17 + ctr.w * 0.0007, uv.y * 0.42 + (lo > 0.0 ? 0.37 : 0.0));
      float d = dens(p), k = smoothstep(lo > 0.0 ? 0.62 - lo * 0.2 : 0.55, 0.78, d); if (k < 0.004) discard;
      float l = clamp(0.62 + (d - dens(p + uDir.xy * 0.012)) * 6.0, 0.0, 1.0);
      vec3 sky = skyAt(uv.y), c = mix(mix(sky, sk2.rgb, 0.5), mix(vec3(1.0), sk3.rgb, 0.4) * (0.25 + 0.75 * lit.x) * tint.rgb, 0.3 + 0.7 * l);
      float a = k * mix(hi * 0.8, 0.62, step(0.001, lo)) * (0.45 + 0.5 * lit.x) * max(hi, lo); o = vec4(c * a, a);
    }`],
  // mist and spray: big soft puffs that thin out where they meet the ground instead of cutting into it
  mist: [`layout(location=0) in vec2 tpl; layout(location=1) in vec4 at; layout(location=2) in vec4 sz; out vec2 q0; out vec3 vW; out float vY; flat out vec4 vS;
    void main() {
      vec3 p = at.xyz; float t = ctr.w * sz.w + at.w * 7.0; p.xy += vec2(sin(t), cos(t * 0.8 + at.w)) * sz.x * 0.35; p.z += sin(t * 0.7) * sz.y * 0.1;
      p.xy += vec2(rot.x, -rot.y) * tpl.x * sz.x; p.z += tpl.y * sz.y; vec4 q = proj(p); gl_Position = clip(q.xy, q.w); q0 = tpl; vW = p; vY = q.y / scr.w; vS = vec4(at.w, sz.z, sz.x, 0.0); }`,
  `in vec2 q0; in vec3 vW; in float vY; flat in vec4 vS; out vec4 o; uniform vec3 uAmt; ${GLSL_LIGHT}
    void main() {
      float r = dot(q0, q0); if (r > 1.0) discard;
      float n = texture(uNoise, q0 * vec2(0.13, 0.1) * min(vS.z, 2.0) + vS.x + ctr.w * vec2(0.004, 0.0015)).r * 0.7 + texture(uNoise, q0 * 0.3 + vS.x * 3.0 - ctr.w * 0.005).a * 0.4;
      float a = (1.0 - r) * (1.0 - r) * smoothstep(0.3, 0.75, n) * (vS.y < 0.5 ? uAmt.x : vS.y < 1.5 ? uAmt.y : uAmt.z);
      if (vS.y < 1.5 && vS.y > 0.5) a *= smoothstep(0.0, 0.5, vW.z - groundH(vW.xy)); // soft against the ground
      vec3 c = mix(skyAt(vY - 0.04), vec3(1.0) * lit.x * tint.rgb, 0.32) + lamps(vW, vec3(0.0, 0.0, 1.0)) * 0.25; o = vec4(c * a, a);
    }`],
  // canvas drawings turned into triangles; each one dims a little when it stands in shade
  ink: [`layout(location=0) in vec3 pos; layout(location=1) in vec4 col; layout(location=2) in vec4 anc; ${GLSL_LIGHT_V} out vec4 vc;
    void main() { gl_Position = clip(pos.xy, pos.z); float s = 1.0; if (anc.w > 0.5) s = mix(1.0, mix(0.72, 1.0, shadowAt(anc.xyz, 0.002, 2.5)), sun.w); vc = vec4(col.rgb * s, col.a); }`,
  `in vec4 vc; out vec4 o; void main() { o = vc; }`],
  // light shafts: walk each line of sight through the shadow map, a quarter size, only at golden hour
  shafts: [`layout(location=0) in vec2 pos; out vec2 uv; void main() { uv = vec2(pos.x * 0.5 + 0.5, 0.5 - pos.y * 0.5); gl_Position = vec4(pos, 0.0, 1.0); }`,
  `in vec2 uv; out vec4 o; uniform sampler2D uDepth, uEmis; uniform float uShaft; ${GLSL_LIGHT}
    void main() {
      vec2 s = uv * scr.zw, tuv = vec2(uv.x, 1.0 - uv.y); vec3 c = texture(uEmis, tuv).rgb;
      if (uShaft > 0.01) {
        float end = clamp((0.5 - texture(uDepth, tuv).r) * 80.0, -11.0, 11.0), j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), a = 0.0, all = 0.0;
        const int N = 22; float st = (11.0 - end) / float(N);
        for (int k = 0; k < N; k++) {
          float d = 11.0 - (float(k) + j) * st, f = 1.0 + cam.x * (cam.y / max(4.0, cam.y - d) - 1.0), rx = (s.x - scr.x) / (cam.z * f), v = -(s.y - scr.y) / (cam.z * f);
          float ry = d * rot.z - v * rot.w, z = d * rot.w + v * rot.z; vec3 p = vec3(rx * rot.x + ry * rot.y + ctr.x, -rx * rot.y + ry * rot.x + ctr.y, z / cam.w + ctr.z);
          float r = length(p.xy - 8.7), den = smoothstep(9.3, 7.0, r) * exp(-max(p.z - 1.5, 0.0) * 0.42) * step(1.0, p.z); if (den < 0.01) continue;
          vec3 q = (shM * vec4(p.xy, p.z * cam.w, 1.0)).xyz * 0.5 + 0.5; a += den * shadowTap(q, vec2(0.0)) * st; all += den * st;
        }
        // what counts is how much of the mist on this line is lit, so gaps between the trees read as beams
        c += sunCol() * mix(vec3(1.0), sk3.rgb, 0.4) * (1.0 - exp(-all * 0.26)) * smoothstep(0.3, 1.0, a / max(all, 0.01)) * uShaft * (end < -10.9 ? 0.04 : 0.46);
      }
      o = vec4(c, 1.0);
    }`],
  blur: [`layout(location=0) in vec2 pos; out vec2 uv; void main() { uv = pos * 0.5 + 0.5; gl_Position = vec4(pos, 0.0, 1.0); }`,
  `in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec2 uStep;
    void main() { vec3 c = texture(uTex, uv).rgb * 0.227; c += (texture(uTex, uv + uStep * 1.385).rgb + texture(uTex, uv - uStep * 1.385).rgb) * 0.316; c += (texture(uTex, uv + uStep * 3.231).rgb + texture(uTex, uv - uStep * 3.231).rgb) * 0.0703; o = vec4(c, 1.0); }`],
  add: [`layout(location=0) in vec2 pos; out vec2 uv; void main() { uv = pos * 0.5 + 0.5; gl_Position = vec4(pos, 0.0, 1.0); }`,
  `in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform float uK; void main() { o = vec4(texture(uTex, uv).rgb * uK, 0.0); }`],
};
// ---------- the ink recorder: canvas calls in, triangles out ----------
// Speaks the part of the canvas language the drawings use. Each drawing is given a place in the world first
// (INK.place), so its triangles know how far away they are: standing things lean on an upright card at their feet,
// floating things lie flat on the water.
const INK = (() => {
  let f32 = new Float32Array(8 * 40000), u32 = new Uint32Array(f32.buffer), n = 0;
  let m = [1, 0, 0, 1, 0, 0], st = [], subs = [], cur = null, d0 = 0, y0 = 0, k = 0, ax = 0, ay = 0, ah = 0, aw = 0, add = false, clipP = null;
  const css = new Map();
  const parse = s => {
    if (typeof s !== "string") return s;
    let c = css.get(s); if (c) return c;
    if (s[0] === "#") c = s.length < 7 ? [17 * parseInt(s[1], 16), 17 * parseInt(s[2], 16), 17 * parseInt(s[3], 16), 1] : [...hex(s), 1];
    else { const q = s.match(/[\d.]+/g).map(Number); c = [q[0], q[1], q[2], q[3] ?? 1]; }
    if (css.size > 4000) css.clear(); css.set(s, c); return c;
  };
  const b8 = v => v <= 0 ? 0 : v >= 255 ? 255 : v | 0;
  // premultiplied colour; "lighter" drawings add light, so they carry no cover of their own
  const pack = (c, a = 1) => { const al = clamp((c[3] ?? 1) * ctx2.globalAlpha * a, 0, 1); return (b8(add ? 0 : al * 255) << 24 | b8(c[2] * al) << 16 | b8(c[1] * al) << 8 | b8(c[0] * al)) >>> 0; };
  const vert = (x, y, c) => {
    if ((n + 1) * 8 > f32.length) { const g = new Float32Array(f32.length * 2); g.set(f32); f32 = g; u32 = new Uint32Array(g.buffer); }
    const o = n++ * 8; f32[o] = x; f32[o + 1] = y; f32[o + 2] = d0 + (y0 - y) * k; u32[o + 3] = c; f32[o + 4] = ax; f32[o + 5] = ay; f32[o + 6] = ah; f32[o + 7] = aw;
  };
  const X = (x, y) => m[0] * x + m[2] * y + m[4], Y = (x, y) => m[1] * x + m[3] * y + m[5];
  const put = (x, y) => { if (!cur) subs.push(cur = []); cur.push([x, y]); };
  const mul = (a, b, c, d, e, f) => { m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; };
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const area = p => { let s = 0; for (let q = 0; q < p.length; q++) { const a = p[q], b = p[(q + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s; };
  const convex = p => { let s = 0; for (let q = 0; q < p.length; q++) { const c = cross(p[q], p[(q + 1) % p.length], p[(q + 2) % p.length]); if (Math.abs(c) < 1e-3) continue; if (s && Math.sign(c) !== s) return false; s = Math.sign(c); } return true; };
  // cut polygon p to the inside of convex polygon c
  const cut = (p, c) => {
    const s = Math.sign(area(c)) || 1;
    for (let q = 0; q < c.length && p.length; q++) {
      const a = c[q], b = c[(q + 1) % c.length], out = [];
      for (let e = 0; e < p.length; e++) { const u = p[e], v = p[(e + 1) % p.length], du = cross(a, b, u) * s, dv = cross(a, b, v) * s; if (du >= 0) out.push(u); if (du * dv < 0) { const t = du / (du - dv); out.push([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]); } }
      p = out;
    }
    return p;
  };
  const tris = (p, c) => {
    if (p.length < 3) return;
    if (p.length < 4 || convex(p)) { for (let q = 1; q < p.length - 1; q++) { vert(p[0][0], p[0][1], c); vert(p[q][0], p[q][1], c); vert(p[q + 1][0], p[q + 1][1], c); } return; }
    const s = Math.sign(area(p)) || 1, id = p.map((_, q) => q); let guard = 0;
    while (id.length > 3 && guard++ < 400) {
      let cutOne = false;
      for (let q = 0; q < id.length; q++) {
        const a = p[id[(q + id.length - 1) % id.length]], b = p[id[q]], d = p[id[(q + 1) % id.length]];
        if (cross(a, b, d) * s < -1e-6) continue;
        let clear = true;
        for (const w of id) { const v = p[w]; if (v === a || v === b || v === d) continue; if (cross(a, b, v) * s > 1e-6 && cross(b, d, v) * s > 1e-6 && cross(d, a, v) * s > 1e-6) { clear = false; break; } }
        if (!clear) continue;
        vert(a[0], a[1], c); vert(b[0], b[1], c); vert(d[0], d[1], c); id.splice(q, 1); cutOne = true; break;
      }
      if (!cutOne) break;
    }
    if (id.length === 3) for (const w of id) vert(p[w][0], p[w][1], c);
  };
  const shape = (p, c) => { if (!clipP) return tris(p, c); tris(convex(p) ? cut(clipP, p) : p, c); };
  const area2 = (p, c) => { if (clipP) return tris(cut(clipP, p), c); vert(p[0][0], p[0][1], c); vert(p[1][0], p[1][1], c); vert(p[2][0], p[2][1], c); vert(p[0][0], p[0][1], c); vert(p[2][0], p[2][1], c); vert(p[3][0], p[3][1], c); };
  const gradFill = (g, p) => {
    if (g.r) { // soft round glow: rings of falling light
      const steps = 5, seg = clamp(Math.ceil(Math.sqrt(g.r1) * 3), 12, 40), c0 = parse(g.s[0][1]), c1 = parse(g.s[g.s.length - 1][1]);
      const col = q => { const e = (1 - q) * (1 - q); return pack([lerp(c1[0], c0[0], e), lerp(c1[1], c0[1], e), lerp(c1[2], c0[2], e), lerp(c1[3], c0[3], e)]); };
      const cx = X(g.x, g.y), cy = Y(g.x, g.y), sc = Math.hypot(m[0], m[1]);
      for (let r = 0; r < steps; r++) { const r0 = r / steps, r1 = (r + 1) / steps, A = col(r0), B = col(r1), R0 = r0 * g.r1 * sc, R1 = r1 * g.r1 * sc;
        for (let q = 0; q < seg; q++) { const a = q / seg * 6.28319, b = (q + 1) / seg * 6.28319, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
          vert(cx + ca * R0, cy + sa * R0, A); vert(cx + ca * R1, cy + sa * R1, B); vert(cx + cb * R1, cy + sb * R1, B);
          if (r) { vert(cx + ca * R0, cy + sa * R0, A); vert(cx + cb * R1, cy + sb * R1, B); vert(cx + cb * R0, cy + sb * R0, A); } } }
      return;
    }
    tris(p, pack(parse(g.s[0][1])));
  };
  const line = (p, w, c, cap, closed) => {
    if (p.length < 2) return;
    const N = p.length, L = [], R = [], h = Math.max(w, 0.7) / 2;
    for (let q = 0; q < N; q++) {
      const a = q ? p[q - 1] : closed ? p[N - 2] : null, b = p[q], d = q < N - 1 ? p[q + 1] : closed ? p[1] : null;
      let n1 = null, n2 = null;
      if (a) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; n1 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }
      if (d) { const l = Math.hypot(d[0] - b[0], d[1] - b[1]) || 1; n2 = [-(d[1] - b[1]) / l, (d[0] - b[0]) / l]; }
      let nx = n1 && n2 ? n1[0] + n2[0] : (n1 || n2)[0], ny = n1 && n2 ? n1[1] + n2[1] : (n1 || n2)[1];
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const r = n1 && n2 ? h / Math.max(0.45, nx * n1[0] + ny * n1[1]) : h;
      L.push([b[0] + nx * r, b[1] + ny * r]); R.push([b[0] - nx * r, b[1] - ny * r]);
    }
    for (let q = 0; q < N - 1; q++) area2([L[q], L[q + 1], R[q + 1], R[q]], typeof c === "function" ? c(q) : c);
    if (cap === "round" && w > 1.6 && !closed && !clipP) for (const [o, s, e] of [[p[0], L[0], R[0]], [p[N - 1], R[N - 1], L[N - 1]]]) {
      const a0 = Math.atan2(s[1] - o[1], s[0] - o[0]), fan = Array.from({ length: 6 }, (_, q) => [o[0] + Math.cos(a0 + q / 5 * Math.PI) * h, o[1] + Math.sin(a0 + q / 5 * Math.PI) * h]); tris(fan, typeof c === "function" ? c(s === L[0] ? 0 : N - 2) : c);
    }
  };
  // a few pen strokes are all the lettering needs ("</>" over my desk and the z's of sleeping animals)
  const PEN = { z: [[0, 0], [1, 0], [0, 1], [1, 1]], "<": [[0.9, 0], [0.1, 0.5], [0.9, 1]], ">": [[0.1, 0], [0.9, 0.5], [0.1, 1]], "/": [[0.75, -0.15], [0.25, 1.15]] };
  const ctx2 = {
    fillStyle: "#000", strokeStyle: "#000", lineWidth: 1, lineCap: "butt", lineJoin: "miter", globalAlpha: 1, font: "", textAlign: "",
    set globalCompositeOperation(v) { add = v === "lighter"; }, get globalCompositeOperation() { return add ? "lighter" : "source-over"; },
    beginPath() { subs = []; cur = null; }, closePath() { if (cur && cur.length) { cur.push(cur[0]); cur.closed = true; const s = cur[0]; cur = null; void s; } },
    moveTo(x, y) { cur = null; put(X(x, y), Y(x, y)); }, lineTo(x, y) { put(X(x, y), Y(x, y)); },
    quadraticCurveTo(a, b, x, y) {
      const p = cur ? cur[cur.length - 1] : [X(a, b), Y(a, b)], ax2 = X(a, b), ay2 = Y(a, b), x2 = X(x, y), y2 = Y(x, y), s = clamp(Math.ceil(Math.sqrt(Math.abs(ax2 - p[0]) + Math.abs(ay2 - p[1]) + Math.abs(x2 - ax2) + Math.abs(y2 - ay2)) * 0.9), 2, 12);
      for (let q = 1; q <= s; q++) { const t = q / s, u = 1 - t; put(u * u * p[0] + 2 * u * t * ax2 + t * t * x2, u * u * p[1] + 2 * u * t * ay2 + t * t * y2); }
    },
    arc(x, y, r, a0, a1, ccw) { ctx2.ellipse(x, y, r, r, 0, a0, a1, ccw); },
    ellipse(x, y, rx, ry, rot, a0, a1) {
      if (a1 < a0) a1 += Math.PI * 2; const R = Math.max(rx, ry) * Math.hypot(m[0], m[1]), s = Math.max(2, Math.ceil(clamp(Math.sqrt(R) * 4.2, 6, 44) * (a1 - a0) / 6.28319)), c = Math.cos(rot), sn = Math.sin(rot), full = a1 - a0 > 6.27;
      for (let q = 0; q <= s; q++) { const a = a0 + (a1 - a0) * q / s, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry, u = x + ex * c - ey * sn, v = y + ex * sn + ey * c; put(X(u, v), Y(u, v)); }
      if (full) cur.closed = true;
    },
    rect(x, y, w, h) { cur = null; for (const [u, v] of [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]) put(X(u, v), Y(u, v)); cur.closed = true; cur = null; },
    fill() { const g = ctx2.fillStyle; for (const s of subs) { if (s.length < 3) continue; const a = s[0], b = s[s.length - 1], p = Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-3 ? s.slice(0, -1) : s; if (g.s) gradFill(g, p); else shape(p, pack(parse(g))); } },
    stroke() { const g = ctx2.strokeStyle, w = ctx2.lineWidth * Math.hypot(m[0], m[1]);
      for (const s of subs) { if (g.s) { const A = parse(g.s[0][1]), B = parse(g.s[1][1]), a = s[0], b = s[s.length - 1], N = 8, p = Array.from({ length: N + 1 }, (_, q) => [lerp(a[0], b[0], q / N), lerp(a[1], b[1], q / N)]); line(p, w, q => pack([A[0], A[1], A[2], lerp(A[3], B[3], q / N)]), "butt"); } else line(s, w, pack(parse(g)), ctx2.lineCap, s.closed); } },
    fillRect(x, y, w, h) { const c = pack(parse(ctx2.fillStyle)); shape([[X(x, y), Y(x, y)], [X(x + w, y), Y(x + w, y)], [X(x + w, y + h), Y(x + w, y + h)], [X(x, y + h), Y(x, y + h)]], c); },
    fillText(s, x, y) { const u = parseFloat(ctx2.font.match(/([\d.]+)px/)?.[1] || 10) * 0.5, c = pack(parse(ctx2.fillStyle)); let ox = x - s.length * u * 0.6;
      for (const ch of s) { const pen = PEN[ch]; if (pen) line(pen.map(([a, b]) => [X(ox + a * u, y - u + b * u), Y(ox + a * u, y - u + b * u)]), Math.max(1, u * 0.24), c, "round"); ox += u * 1.2; } },
    clip() { clipP = subs[0]; }, save() { st.push([m, clipP, add, ctx2.globalAlpha, ctx2.fillStyle, ctx2.strokeStyle, ctx2.lineWidth, ctx2.lineCap]); },
    restore() { const s = st.pop(); if (s) [m, clipP, add, ctx2.globalAlpha, ctx2.fillStyle, ctx2.strokeStyle, ctx2.lineWidth, ctx2.lineCap] = s; },
    translate(x, y) { mul(1, 0, 0, 1, x, y); }, scale(x, y) { mul(x, 0, 0, y, 0, 0); }, rotate(a) { const c = Math.cos(a), s = Math.sin(a); mul(c, s, -s, c, 0, 0); },
    createRadialGradient(x0, y0, r0, x, y, r1) { return { r: true, x, y, r1, s: [], addColorStop(o, c) { this.s.push([o, c]); } }; },
    createLinearGradient() { return { s: [], addColorStop(o, c) { this.s.push([o, c]); } }; },
  };
  return {
    ctx: ctx2, get n() { return n; }, get data() { return f32.subarray(0, n * 8); }, reset() { n = 0; st.length = 0; clipP = null; add = false; m = [1, 0, 0, 1, 0, 0]; ctx2.globalAlpha = 1; },
    // how: "up" stands at x, y, h; "flat" lies level there; "face" keeps one distance; "sky" is behind everything
    place(x, y, h, how = "up", bias = 0) {
      if (how === "sky") { d0 = -39.9; k = 0; aw = 0; return; }
      const p = P(x, y, h), dd = depthKey(x, y, h); d0 = dd + bias; y0 = p[1]; k = 0; ax = x; ay = y; ah = h + 0.15; aw = how === "face" ? 0 : 1;
      if (how === "up") { const q = P(x, y, h + 1), e = p[1] - q[1]; if (e > 4) k = (depthKey(x, y, h + 1) - dd) / e; }
      if (how === "flat") { const q = P(x + sinY * 0.5, y + cosY * 0.5, h), e = p[1] - q[1]; if (Math.abs(e) > 0.5) k = (depthKey(x + sinY * 0.5, y + cosY * 0.5, h) - dd) / e; }
    },
  };
})();

// ---------- mesh building ----------
// While CAP is set, face() and friends collect their shapes here instead of painting them.
class MeshBuilder {
  constructor(tris = 2000) { this.n = 0; this.alloc(tris * 3); this.bias = 0; this.kind = 0; }
  alloc(v) { const b = new ArrayBuffer(v * 28), f = new Float32Array(b), u = new Uint8Array(b), i8 = new Int8Array(b); if (this.u) u.set(this.u.subarray(0, this.n * 28)); this.cap = v; this.f = f; this.u = u; this.i8 = i8; }
  tri(a, b, c, nn, col, glow = 0, peak = 0) {
    if (this.n + 3 > this.cap) this.alloc(this.cap * 2);
    for (const p of [a, b, c]) {
      const o = this.n++, q = o * 7, w = o * 28;
      this.f[q] = p[0]; this.f[q + 1] = p[1]; this.f[q + 2] = p[2];
      this.i8[w + 12] = Math.round(nn[0] * 127); this.i8[w + 13] = Math.round(nn[1] * 127); this.i8[w + 14] = Math.round(nn[2] * 127);
      this.u[w + 16] = clamp(col[0], 0, 255); this.u[w + 17] = clamp(col[1], 0, 255); this.u[w + 18] = clamp(col[2], 0, 255); this.u[w + 19] = Math.round(clamp(glow || peak, 0, 1) * 255);
      this.f[q + 5] = this.bias; this.u[w + 24] = this.kind;
    }
  }
  face(pts, col, boost = 1) {
    const [a, b, c] = pts, e1 = [b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * ZU], e2 = [c[0] - a[0], c[1] - a[1], (c[2] - a[2]) * ZU];
    let nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const l = Math.hypot(...nn) || 1; nn = nn.map(v => v / l);
    const glow = boost > 1.25 ? 1 : 0, k = glow ? 1 : boost;
    for (let q = 1; q < pts.length - 1; q++) this.tri(pts[0], pts[q], pts[q + 1], nn, col.map(v => v * k), glow);
  }
  bytes() { return this.u.subarray(0, this.n * 28); }
}
// flat shapes and thin bars in world space, for the parts the 2D painter draws as plain polygons and strokes
const flat3 = (pts, col, glow) => { const a = pts[0], b = pts[1], c = pts[2], up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) >= 0; CAP.face(up ? pts : [...pts].reverse(), col, glow ? 2 : 1); };
const both3 = (pts, col, glow) => { CAP.face(pts, col, glow ? 2 : 1); CAP.face([...pts].reverse(), col, glow ? 2 : 1); };
function bar3(a, b, w, col, glow, wb = w) {
  const d = [b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * ZU], l = Math.hypot(...d) || 1, t = d.map(v => v / l), s = Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
  let u = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]]; const ul = Math.hypot(...u); u = u.map(v => v / ul);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, q, r) => { const c = [[1, 1], [-1, 1], [-1, -1], [1, -1]][q % 4]; return [p[0] + (u[0] * c[0] + v[0] * c[1]) * r / 2, p[1] + (u[1] * c[0] + v[1] * c[1]) * r / 2, p[2] + (u[2] * c[0] + v[2] * c[1]) * r / 2 / ZU]; };
  for (let q = 0; q < 4; q++) CAP.face([at(a, q, w), at(a, q + 1, w), at(b, q + 1, wb), at(b, q, wb)], col, glow ? 2 : 1);
}
// a faceted ball, squashed by sx, sy, sz (sz in height units before the island's own height scale)
function ball3(x, y, z, sx, sy, sz, col, glow, seg = 10, rings = 6) {
  const at = (r, s) => { const a = r / rings * Math.PI, b = s / seg * Math.PI * 2; return [x + Math.sin(a) * Math.cos(b) * sx, y + Math.sin(a) * Math.sin(b) * sy, z + Math.cos(a) * sz / ZU]; };
  for (let r = 0; r < rings; r++) for (let s = 0; s < seg; s++) {
    const a = at(r, s), b = at(r + 1, s), c = at(r + 1, s + 1), d = at(r, s + 1);
    if (r === 0) CAP.face([a, b, c], col, glow ? 2 : 1); else if (r === rings - 1) CAP.face([a, b, d], col, glow ? 2 : 1); else CAP.face([a, b, c, d], col, glow ? 2 : 1);
  }
}
// where a point sits on the ground mesh itself (the smooth height hf() can differ a little between its corners)
const GRID = (() => { let cells = null; const n = 42, s = MAP.size / n;
  return (x, y) => {
    if (!cells) { cells = Array.from({ length: n * n }, () => []); for (const t of tris) { const v = t.v.map(q => verts[q]), i0 = Math.floor((Math.min(...v.map(p => p.x)) - MAP.o) / s), i1 = Math.floor((Math.max(...v.map(p => p.x)) - MAP.o) / s), j0 = Math.floor((Math.min(...v.map(p => p.y)) - MAP.o) / s), j1 = Math.floor((Math.max(...v.map(p => p.y)) - MAP.o) / s); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) cells[j * n + i].push(t); } }
    for (const t of cells[Math.floor((y - MAP.o) / s) * n + Math.floor((x - MAP.o) / s)] || []) {
      const [a, b, c] = t.v.map(q => verts[q]), D = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y), u = ((b.y - c.y) * (x - c.x) + (c.x - b.x) * (y - c.y)) / D, v = ((c.y - a.y) * (x - c.x) + (a.x - c.x) * (y - c.y)) / D, w = 1 - u - v;
      if (u >= -1e-6 && v >= -1e-6 && w >= -1e-6) return { h: u * a.h + v * b.h + w * c.h, t };
    }
    return null;
  }; })();
const meshH = (x, y) => GRID(x, y)?.h ?? hf(x, y);

// ---------- set-up ----------
(function initGL() {
  let want = null;
  try { const q = new URLSearchParams(location.search).get("gl"); if (q === "0") want = false; if (q === "1") want = true; } catch (_) {}
  if (want === false) return;
  const c = document.createElement("canvas");
  const g = c.getContext("webgl2", { alpha: false, antialias: true, depth: true, powerPreference: "high-performance" });
  if (!g) return;
  if (want !== true) {
    // software WebGL is slower than the 2D canvas, so keep the 2D painter there
    const dbg = g.getExtension("WEBGL_debug_renderer_info"), r = dbg ? String(g.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
    if (/swiftshader|llvmpipe|software|basic render/i.test(r)) return;
  }
  try {
    const sh = (type, src) => { const o = g.createShader(type); g.shaderSource(o, GLSL_FRAME + src); g.compileShader(o); return o; };
    const made = Object.entries(GL_SRC).map(([name, [vs, fs]]) => { const prog = g.createProgram(), a = sh(g.VERTEX_SHADER, vs), b = sh(g.FRAGMENT_SHADER, fs); g.attachShader(prog, a); g.attachShader(prog, b); g.linkProgram(prog); return [name, prog, a, b]; });
    for (const [name, prog, a, b] of made) {
      if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw new Error(name + ": " + (g.getShaderInfoLog(a) || g.getShaderInfoLog(b) || g.getProgramInfoLog(prog)));
      const u = {}; for (let k = 0, n = g.getProgramParameter(prog, g.ACTIVE_UNIFORMS); k < n; k++) { const nm = g.getActiveUniform(prog, k).name; const l = g.getUniformLocation(prog, nm); if (l) u[nm] = l; }
      const bi = g.getUniformBlockIndex(prog, "Frame"); if (bi !== g.INVALID_INDEX) g.uniformBlockBinding(prog, bi, 0);
      g.useProgram(prog); for (const [nm, unit] of Object.entries({ uShadow: 0, uAO: 1, uGround: 2, uNoise: 3, uFlow: 4, uRefl: 5, uDepth: 6, uEmis: 7, uTex: 7, uTopH: 7, uShadowV: 8 })) if (u[nm]) g.uniform1i(u[nm], unit);
      GL.p[name] = { prog, u };
    }
  } catch (e) { console.warn("Koi Valley: WebGL off", e); return; }
  GL.g = g; GL.cv = c; GL.on = true;
  GL.ubo = g.createBuffer(); GL.frame = new Float32Array(4 * (15 + 8 + 8 + 4)); g.bindBuffer(g.UNIFORM_BUFFER, GL.ubo); g.bufferData(g.UNIFORM_BUFFER, GL.frame.byteLength, g.DYNAMIC_DRAW); g.bindBufferBase(g.UNIFORM_BUFFER, 0, GL.ubo);
  c.setAttribute("aria-hidden", "true"); Object.assign(c.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none" });
  cv.parentNode.insertBefore(c, cv);
  // the old canvas stays on top as the invisible sheet that takes taps and drags
  cv.style.position = "relative"; cv.style.opacity = "0";
  c.addEventListener("webglcontextlost", e => { e.preventDefault(); GL.on = false; c.remove(); cv.style.opacity = ""; resize(); });
})();
const glBuf = (data, usage) => { const g = GL.g, b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); if (data) g.bufferData(g.ARRAY_BUFFER, data, usage || g.STATIC_DRAW); return b; };
// a vertex layout: [slot, buffer, size, type, normalised, stride, offset, per-instance]
function glVao(list, index) {
  const g = GL.g, v = g.createVertexArray(); g.bindVertexArray(v);
  for (const [loc, b, size, type, norm, stride = 0, off = 0, div = 0] of list) { g.bindBuffer(g.ARRAY_BUFFER, b); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, size, type, !!norm, stride, off); if (div) g.vertexAttribDivisor(loc, div); }
  if (index) g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, index);
  g.bindVertexArray(null); return v;
}
const meshVao = b => { const g = GL.g, F = g.FLOAT, U = g.UNSIGNED_BYTE; return glVao([[0, b, 3, F, 0, 28, 0], [1, b, 3, g.BYTE, 1, 28, 12], [2, b, 4, U, 1, 28, 16], [3, b, 1, F, 0, 28, 20], [4, b, 4, U, 1, 28, 24]]); };
function glTex(unit, w, h, ifmt, fmt, type, data, o = {}) {
  const g = GL.g, t = g.createTexture(); g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data);
  const f = o.near ? g.NEAREST : g.LINEAR, wr = o.repeat ? g.REPEAT : g.CLAMP_TO_EDGE;
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, o.mip ? g.LINEAR_MIPMAP_LINEAR : f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, wr); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, wr);
  if (o.compare) g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE);
  if (o.mip) g.generateMipmap(g.TEXTURE_2D);
  return t;
}
function glTarget(color, depth, rb) {
  const g = GL.g, f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f);
  if (color) g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, color, 0); else { g.drawBuffers([g.NONE]); g.readBuffer(g.NONE); }
  if (depth) g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, depth, 0);
  if (rb) { const r = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, r); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, rb[0], rb[1]); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, r); f.rb = r; }
  g.bindFramebuffer(g.FRAMEBUFFER, null); return f;
}
const GL_PHONE = () => W < 640;
function glInit() {
  const g = GL.g, F = g.FLOAT, U = g.UNSIGNED_BYTE;
  GL.ready = true;
  GL.quad = glVao([[0, glBuf(new Float32Array([-1, -1, 3, -1, -1, 3])), 2, F]]);
  // soft tileable noise: height, its slope (for ripples), and a second height
  { const n = 256, A = new Float32Array(n * n), B = new Float32Array(n * n), px = new Uint8Array(n * n * 4);
    for (const [T, sd] of [[A, 1], [B, 57]]) for (let o = 0, f = 4, a = 0.5; o < 5; o++, f *= 2, a *= 0.55) {
      const L = Float32Array.from({ length: f * f }, (_, q) => hash(q % f + sd * 3.7 + o * 11, (q / f | 0) + sd));
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * f, v = y / n * f, i = u | 0, j = v | 0, s = u - i, t = v - j, ss = s * s * (3 - 2 * s), tt = t * t * (3 - 2 * t), i1 = (i + 1) % f, j1 = (j + 1) % f;
        T[y * n + x] += a * lerp(lerp(L[j * f + i], L[j * f + i1], ss), lerp(L[j1 * f + i], L[j1 * f + i1], ss), tt); } }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = y * n + x, dx = A[y * n + (x + 1) % n] - A[y * n + (x + n - 1) % n], dy = A[((y + 1) % n) * n + x] - A[((y + n - 1) % n) * n + x]; px[q * 4] = clamp((A[q] / 1.05 - 0.5) * 1.5 + 0.5, 0, 1) * 255; px[q * 4 + 1] = clamp(0.5 + dx * 5, 0, 1) * 255; px[q * 4 + 2] = clamp(0.5 + dy * 5, 0, 1) * 255; px[q * 4 + 3] = clamp((B[q] / 1.05 - 0.5) * 1.5 + 0.5, 0, 1) * 255; }
    GL.noise = glTex(3, n, n, g.RGBA8, g.RGBA, U, px, { repeat: true, mip: true }); }
  // flow map of the pond: a slow turn around the middle that follows the banks, plus the push where the stream comes in
  { const n = 64, px = new Uint8Array(n * n * 4), e = RIBBON[RIBBON.length - 1], ex = (e.x - LAKE.cx) / LAKE.rx, ey = (e.y - LAKE.cy) / LAKE.ry;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) / 0.4, y = ((j + 0.5) / n - 0.5) / 0.4, r = Math.hypot(x, y), s = 0.55 * Math.max(0, 1 - r * r * 0.7) * r;
      let fx = -y / (r || 1) * s, fy = x / (r || 1) * s; const d = Math.hypot(x - ex, y - ey), p = 0.8 * Math.exp(-d * 1.5); fx += (x - ex) / (d || 1) * p; fy += (y - ey) / (d || 1) * p;
      px.set([(clamp(fx, -1, 1) * 0.5 + 0.5) * 255, (clamp(fy, -1, 1) * 0.5 + 0.5) * 255, 0, 255], (j * n + i) * 4); }
    GL.flow = glTex(4, n, n, g.RGBA8, g.RGBA, U, px); }
  // shadow map, height pictures, contact shading
  const sm = GL.smN = GL_PHONE() ? 1024 : 2048, D = [g.DEPTH_COMPONENT24, g.DEPTH_COMPONENT, g.UNSIGNED_INT];
  GL.shadow = glTex(0, sm, sm, ...D, null, { compare: true }); GL.shadowF = glTarget(null, GL.shadow);
  // the same map as plain depth, for the shaders that compare by themselves
  { const s = g.createSampler(); g.samplerParameteri(s, g.TEXTURE_MIN_FILTER, g.NEAREST); g.samplerParameteri(s, g.TEXTURE_MAG_FILTER, g.NEAREST); g.samplerParameteri(s, g.TEXTURE_COMPARE_MODE, g.NONE); g.bindSampler(8, s); g.activeTexture(g.TEXTURE8); g.bindTexture(g.TEXTURE_2D, GL.shadow); }
  GL.ground = glTex(2, MAP.n, MAP.n, ...D, null, { near: true }); GL.groundF = glTarget(null, GL.ground);
  GL.topH = glTex(7, MAP.n, MAP.n, ...D, null, { near: true }); GL.topF = glTarget(null, GL.topH);
  GL.ao = glTex(1, MAP.n, MAP.n, g.RGBA8, g.RGBA, U, null); GL.aoF = glTarget(GL.ao);
  // leaf outline in 4 steps per side, a 12-sided disc, a tuft of three blades, a square
  const leafT = [], ring = [0, 0]; for (let k = 0; k <= 4; k++) { const s = -1 + k * 0.5, q = (1 - s * s) / 2; leafT.push(s, q, s, -q); }
  GL.leafT = glBuf(new Float32Array(leafT)); for (let k = 0; k <= 12; k++) ring.push(Math.cos(k / 12 * 6.28319), Math.sin(k / 12 * 6.28319)); GL.ringT = glBuf(new Float32Array(ring));
  const tuft = []; for (const q of [-1, 0, 1]) tuft.push(-1, 0, q, 1, 0, q, 0, 1 - Math.abs(q) * 0.15, q); GL.tuftT = glBuf(new Float32Array(tuft));
  GL.boxT = glBuf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  { const half = [0, 0]; for (let k = 0; k <= 8; k++) { const a = Math.PI + k / 8 * Math.PI; half.push(Math.cos(a), Math.sin(a)); } GL.halfT = glBuf(new Float32Array(half)); }
  { const d = [0, 0]; for (let k = 0; k <= 48; k++) d.push(Math.cos(k / 48 * 6.28319), Math.sin(k / 48 * 6.28319)); GL.pond = glVao([[0, glBuf(new Float32Array(d)), 2, F]]); GL.pondN = 50; }
  // stream ribbon: 5 points across so the edges can fade
  { const v = []; let len = 0; const R = RIBBON, row = k => { const a = R[k], q = R[Math.min(k + 1, R.length - 1)], p = R[Math.max(k - 1, 0)], st = clamp((p.h - q.h) / (Math.hypot(q.x - p.x, q.y - p.y) || 0.01) / 2.4, 0, 1); if (k) len += Math.hypot(a.x - p.x, a.y - p.y, (a.h - p.h) * ZU);
      return [-1, -0.5, 0, 0.5, 1].map(u => [a.x + a.nx * a.w * 1.25 * u, a.y + a.ny * a.w * 1.25 * u, a.h, u, len, st, smooth(0, 3, k)]); };
    let A = row(0); for (let k = 1; k < R.length; k++) { const B = row(k); for (let q = 0; q < 4; q++) v.push(...A[q], ...A[q + 1], ...B[q], ...B[q], ...A[q + 1], ...B[q + 1]); A = B; }
    const b = glBuf(new Float32Array(v)); GL.river = glVao([[0, b, 3, F, 0, 28, 0], [1, b, 4, F, 0, 28, 12]]); GL.riverN = v.length / 7; }
  // mist: kind 0 lies under and around the island, 1 over the low ground and pond, 2 is spray where the stream lands
  { const v = [], few = GL_PHONE(), e = RIBBON[RIBBON.length - 1];
    for (let k = 0; k < (few ? 9 : 16); k++) { const a = k / (few ? 9 : 16) * 6.283 + hash(k, 3), r = 5.5 + hash(k, 5) * 4.5; v.push(ICX + Math.cos(a) * r, ICY + Math.sin(a) * r, -4.6 - hash(k, 7) * 5, hash(k, 1), 3.4 + hash(k, 9) * 2.2, 2.2 + hash(k, 2), 0, 0.05); }
    for (let k = 0; k < (few ? 9 : 18); k++) { const a = hash(k, 13) * 6.283, r = k % 3 ? 5 + hash(k, 15) * 3.4 : hash(k, 15) * 2.4, x = (k % 3 ? ICX : LAKE.cx) + Math.cos(a) * r, y = (k % 3 ? ICY : LAKE.cy) + Math.sin(a) * r; v.push(x, y, Math.max(WATER_H, Math.min(4, insideIsland(x, y) ? hf(x, y) : 1)) + 0.35, hash(k, 11), 1.5 + hash(k, 19) * 1.3, 0.8 + hash(k, 12) * 0.5, 1, 0.07); }
    for (let k = 0; k < 7; k++) v.push(e.x + (hash(k, 23) - 0.5) * 0.4, e.y + (hash(k, 25) - 0.5) * 0.4, WATER_H + 0.12 + hash(k, 22) * 0.35, hash(k, 21), 0.22 + hash(k, 27) * 0.16, 0.3 + hash(k, 28) * 0.2, 2, 0.35);
    const b = glBuf(new Float32Array(v)); GL.mist = glVao([[0, GL.boxT, 2, F], [1, b, 4, F, 0, 32, 0, 1], [2, b, 4, F, 0, 32, 16, 1]]); GL.mistN = v.length / 8; }
  GL.dynB = glBuf(); GL.dyn = meshVao(GL.dynB); GL.dynM = new MeshBuilder(1500);
  GL.inkB = glBuf(); GL.ink = glVao([[0, GL.inkB, 3, F, 0, 32, 0], [1, GL.inkB, 4, U, 1, 32, 12], [2, GL.inkB, 4, F, 0, 32, 16]]);
}
// ground, buildings and every tree's wood as one mesh; leaves, grass and small ground things as instances
function glBuildSeason() {
  const g = GL.g, F = g.FLOAT, U = g.UNSIGNED_BYTE;
  const M = new MeshBuilder(6000);
  for (const t of tris) { const v = t.v.map(q => { const p = verts[q]; return [p.x, p.y, p.h]; }); M.kind = t.role === "bed" ? 3 : 1; M.tri(...v, t.n, t.col, 0, t.peak || 0); }
  GL.topN = M.n;
  M.kind = 2; for (const t of under) M.tri(...t.v.map(q => { const p = verts[q]; return [p.x, p.y, p.h]; }), t.n, t.col);
  GL.landN = M.n; M.kind = 0;
  CAP = M; INKON = true; const pc = ctx; ctx = INK.ctx;
  // wood of the trees
  const leaves = [];
  for (const t of trees) {
    if (t.gone) continue;
    const k = t.s * 2.78, R0 = t.s * Math.SQRT2, lx = t.lean * t.s * 1.4, ly = t.lean * t.s * 0.6, foot = Math.min(t.h, meshH(t.i, t.j)) - 0.06;
    const trunk = (z, col, w) => { const top = [t.i + lx, t.j + ly, t.h + z * k], r = w * R0 * 0.72; bar3([t.i, t.j, foot], top, r, col, false, r * 0.6); return top; };
    const blobs = top => {
      const bs = SEASON === "winter" ? 0.82 : 1; if (!t.leaves) t.leaves = makeLeaves(t);
      const cl = t.blobs.map(([bx, bz, br, col, ry], q) => { const a = hash(t.i * 5.1 + q, t.j * 2.3 - q) * 6.28, off = Math.abs(bx) * R0, R = br * R0 * bs * 1.05; return { x: t.i + Math.cos(a) * off + lx * bz * 2, y: t.j + Math.sin(a) * off + ly * bz * 2, z: t.h + bz * k, R, Hh: R * (ry || 1) / ZU * 0.8, col }; });
      for (const L of t.leaves) { const c = cl[L.q]; leaves.push(c.x + L.dx * c.R, c.y + L.dy * c.R, c.z + L.dz * c.Hh, L.s * c.R, L.dx * L.out, L.dy * L.out, L.dz * L.out, L.rot, ...c.col, 128 + L.j / 0.14 * 250); }
      if (top) for (const c of cl) bar3(top, [c.x, c.y, c.z - c.Hh * 0.25], t.s * 0.032, C.bark.map(v => v * 0.85), false, t.s * 0.018);
    };
    if (t.kind === "maple") blobs(trunk(0.36, C.bark, 0.07));
    else if (t.kind === "ginkgo") blobs(trunk(0.42, C.bark, 0.055));
    else if (t.kind === "bush") blobs(null);
    else if (t.kind === "bare") blobs(trunk(0.55, [92, 66, 50], 0.05));
    else if (t.kind === "birch") { const top = trunk(0.72, [230, 226, 216], 0.05), r = 0.05 * R0 * 0.72 * 1.1;
      for (const q of [0.2, 0.38, 0.5, 0.68, 0.82]) { const at = u => [lerp(t.i, top[0], u), lerp(t.j, top[1], u), lerp(foot, top[2], u)]; bar3(at(q), at(q + 0.014), r * (1 - 0.38 * q), [60, 52, 50]); }
      blobs(top); }
    else { M.kind = 4; drawPine(t); M.kind = 0; }
    if (t.swing) drawSwingBranch(t.swing);
  }
  // buildings and props; a small bias keeps their feet clear of the ground mesh
  const put = (bias, fn) => { M.bias = bias; fn(); M.bias = 0; };
  for (const m of MARKS) put(0.1, () => drawMark(m));
  put(0.25, () => { for (let q = 0; q < 10; q++) drawRunwaySeg(q, 10); }); put(0.1, drawTower);
  put(0.18, () => drawDeskSpot()); put(0.18, drawMiniPond); put(0.1, drawDockParts);
  for (const s2 of STONES) put(0.12, () => drawStone(s2));
  put(0.12, () => { drawZen(); ZEN_ROCKS.forEach((_, k) => drawZenRock(k)); drawZenFront(); });
  if (SEASON === "winter") { if (XMAS) put(0.05, () => { M.kind = 4; bar3([XMAS.i, XMAS.j, XMAS.h - 0.1], [XMAS.i, XMAS.j, XMAS.h + 0.5], 0.09, C.bark); drawPine(XMAS); M.kind = 0; }); put(0.1, drawChimneyBox); if (SNOWMAN) put(0.05, () => snowman3(SNOWMAN)); }
  if (SEASON === "autumn") for (const p of PUMPKINS) put(0.08, () => pumpkin3(p));
  ctx = pc; INKON = false; CAP = null;
  const up = (k, data) => { if (!GL[k]) GL[k] = glBuf(); g.bindBuffer(g.ARRAY_BUFFER, GL[k]); g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW); return GL[k]; };
  up("meshB", M.bytes()); GL.meshN = M.n; if (!GL.mesh) GL.mesh = meshVao(GL.meshB);
  // instances as 48-byte rows: two vec4s and a colour
  const rows = (k, list, stride) => { const n = list.length / stride, b = new ArrayBuffer(n * 36), f = new Float32Array(b), u = new Uint8Array(b);
    for (let q = 0; q < n; q++) { for (let m = 0; m < stride - 4; m++) f[q * 9 + m] = list[q * stride + m]; for (let m = 0; m < 4; m++) u[q * 36 + 32 + m] = clamp(list[q * stride + stride - 4 + m], 0, 255); }
    up(k + "B", u); GL[k + "N"] = n; };
  rows("leaf", leaves, 12);
  if (!GL.leaf) GL.leaf = glVao([[0, GL.leafT, 2, F], [1, GL.leafB, 4, F, 0, 36, 0, 1], [2, GL.leafB, 4, F, 0, 36, 16, 1], [3, GL.leafB, 4, U, 1, 36, 32, 1]]);
  const grass = glGrass(); rows("grass", grass, 8); if (!GL.grass) GL.grass = glVao([[0, GL.tuftT, 3, F], [1, GL.grassB, 4, F, 0, 36, 0, 1], [2, GL.grassB, 4, U, 1, 36, 32, 1]]);
  // small things on the ground, one batch per outline
  const discs = [], boxes = [], halves = [];
  if (SEASON === "autumn") {
    for (const f of FALLEN) discs.push(f.x, f.y, meshH(f.x, f.y) + 0.015, 0, Math.sin(f.a) * 0.5, 1.2, 0, 0, ...(f.b[5] || LEAF_FALL_COLS[((f.a * 10) | 0) % 4]), 255);
    for (const m of MUSHROOMS) { const s = m.s, at = [m.x, m.y, meshH(m.x, m.y)]; boxes.push(...at, 1, 0.21 * s, 0.42 * s, 0, -0.42 * s, 240, 230, 210, 255); halves.push(...at, 1, 0.71 * s, 0.5 * s, 0, -0.83 * s, ...(m.red ? [210, 50, 40] : [180, 130, 80]), 255); if (m.red) for (const dx of [-0.3, 0.2]) discs.push(...at, 2, 0.11 * s, 0.11 * s, dx * s, -1.04 * s, 250, 250, 250, 255); }
  }
  if (SEASON === "spring") for (const f of FLOWERS) for (let q = 0; q < 3; q++) { const a = f.a + q * 2.1, x = f.x + Math.cos(a) * 0.07, y = f.y + Math.sin(a) * 0.07, at = [x, y, meshH(x, y)]; boxes.push(...at, 1, 0.05, 0.5, 0, -0.5, 92, 140, 70, 255); discs.push(...at, 1, 0.56, 0.52, 0, -1.12, ...f.col, 255); discs.push(...at, 2, 0.2, 0.19, 0, -1.12, 255, 220, 120, 255); }
  for (const [k, list, t] of [["disc", discs, GL.ringT], ["box", boxes, GL.boxT], ["half", halves, GL.halfT]]) { rows(k, list, 12); if (!GL[k]) GL[k] = glVao([[0, t, 2, F], [1, GL[k + "B"], 4, F, 0, 36, 0, 1], [2, GL[k + "B"], 4, F, 0, 36, 16, 1], [3, GL[k + "B"], 4, U, 1, 36, 32, 1]]); }
  GL.season = SEASON; GL.night = S.light < 0.7; GL.lightV = -1; GL.reflKey = "";
  glBake();
}
// where grass grows: open meadow, thicker in patches, clear of paths, buildings and steep rock
let GRASS_SPOTS = null;
function glGrass() {
  if (!GRASS_SPOTS) {
    GRASS_SPOTS = []; const n = GL_PHONE() ? 5200 : 15000;
    for (let k = 0; k < n; k++) {
      const x = ICX + (hash(k * 1.37, 2.1) * 2 - 1) * 9.8, y = ICY + (hash(k * 0.73, 7.9) * 2 - 1) * 9.8;
      if (!insideIsland(x, y, 0.975) || lakeD(x, y) < 1.18 || runwayD(x, y) < 0.3 || zenD(x, y) < 0.12 || riverInfo(x, y)[0] < 0.32) continue;
      if (MARKS.some(m => Math.abs(m.i + 0.5 - x) < 0.6 && Math.abs(m.j + 0.55 - y) < 0.66) || Math.hypot(x - CAVE.x, y - CAVE.y) < 0.85 || Math.hypot(x - MINI.x, y - MINI.y) < 0.5 || Math.hypot(x - TOWER[0], y - TOWER[1]) < 0.26 || STONES.some(s => Math.hypot(s.x - x, s.y - y) < s.r + 0.05)) continue;
      const m = GRID(x, y); if (!m || m.t.n[2] < 0.72 || m.h > 4.9) continue;
      const patch = Math.sin(x * 1.9 + 0.7) * Math.cos(y * 2.3) + 0.6 * Math.sin(x * 4.1 - y * 3.3); if (hash(k, 3.3) > 0.42 + patch * 0.4 - smooth(3.4, 4.9, m.h) * 0.4) continue;
      GRASS_SPOTS.push([x, y, m.h - 0.01, 0.6 + hash(k, 5.5) * 0.65, m.t, hash(k, 8.1)]);
    }
  }
  const out = [], win = SEASON === "winter", tip = { spring: [150, 196, 92], summer: [112, 170, 70], autumn: [214, 176, 84], winter: [198, 184, 150] }[SEASON];
  for (const [x, y, h, s, t, q] of GRASS_SPOTS) { if (win && q > 0.1) continue; const c = win ? tip : mix(t.col, tip, 0.25 + q * 0.3); out.push(x, y, h, s * (win ? 0.75 : 1), ...c.map(v => v * (0.92 + q * 0.16)), 255); }
  return out;
}
function drawPine(t) {
  const k = t.s * 2.78, R0 = t.s * Math.SQRT2, lx = t.lean * t.s * 1.4, ly = t.lean * t.s * 0.6, col = t.pcol, L = t.layers, n = 9, a0 = hash(t.i, t.j) * 6.28;
  bar3([t.i, t.j, t.h - 0.15], [t.i, t.j, t.h + 0.2 * k], 0.05 * R0 * 0.72, C.bark);
  for (let q = 0; q < L; q++) {
    const z0 = t.h + (0.12 + q * 0.6 / L) * k, z1 = z0 + (0.36 * 3 / L + 0.04) * k, w = (0.27 - q * (0.18 / L)) * R0, snow = SEASON === "winter";
    const apex = [t.i + lx * q / L, t.j + ly * q / L, z1], rim = Array.from({ length: n }, (_, m) => { const a = a0 + q * 0.4 + m / n * Math.PI * 2, j = (m % 2 ? 0.86 : 1.06) + 0.12 * hash(t.i * 3 + m, t.j + q); return [t.i + Math.cos(a) * w * j, t.j + Math.sin(a) * w * j, z0 - (m % 2 ? 0.015 : 0.06) * k]; });
    const c = [t.i, t.j, z0 + 0.05 * k], at = (p, u) => p.map((v, e) => lerp(apex[e], v, u)), cap = q === L - 1 ? 0.8 : 0.5;
    for (let m = 0; m < n; m++) { const A = rim[m], B = rim[(m + 1) % n];
      // in winter snow sits on the upper part of every tier and the needles show below it
      if (snow) { CAP.face([apex, at(A, cap + (m % 2) * 0.16), at(B, cap + ((m + 1) % n % 2) * 0.16)], [240, 244, 250]); CAP.face([at(A, cap + (m % 2) * 0.16), A, B, at(B, cap + ((m + 1) % n % 2) * 0.16)], mix(col, [236, 240, 246], 0.16)); }
      else CAP.face([apex, A, B], col.map(v => v * (0.94 + hash(m, q + t.i) * 0.14)));
      CAP.face([c, B, A], col.map(v => v * 0.6)); }
  }
}
function snowman3(sm) {
  const { x, y } = sm, h = meshH(x, y), u = 0.22, f = [Math.SQRT1_2, Math.SQRT1_2], s = [Math.SQRT1_2, -Math.SQRT1_2], at = (a, b, z) => [x + f[0] * a * u + s[0] * b * u, y + f[1] * a * u + s[1] * b * u, h + z * u / ZU], w = [246, 248, 252], ink = [36, 36, 42], red = [200, 50, 50];
  for (const [z, r] of [[0.8, 1.0], [2.15, 0.76], [3.2, 0.55]]) ball3(x, y, h + z * u / ZU, r * u, r * u, r * u, w, false, 12, 8);
  for (const b of [-0.2, 0.2]) ball3(...at(0.5, b, 3.34), 0.08 * u, 0.08 * u, 0.08 * u, ink, false, 6, 4);
  for (const z of [1.85, 2.2, 2.52]) ball3(...at(0.75 - Math.abs(z - 2.15) * 0.25, 0, z), 0.08 * u, 0.08 * u, 0.08 * u, ink, false, 6, 4);
  bar3(at(0.45, 0, 3.18), at(1.15, 0.05, 3.12), 0.17 * u, [240, 130, 40], false, 0.02 * u);
  const ring = (r, z0, z1, c, r1 = r) => { for (let q = 0; q < 12; q++) { const a = q / 12 * 6.28319, b = (q + 1) / 12 * 6.28319, p = (e, z, R) => [x + Math.cos(e) * R * u, y + Math.sin(e) * R * u, h + z * u / ZU]; CAP.face([p(a, z0, r), p(b, z0, r), p(b, z1, r1), p(a, z1, r1)], c); CAP.face([[x, y, h + z1 * u / ZU], p(a, z1, r1), p(b, z1, r1)], c); } };
  ring(0.6, 2.66, 2.88, red, 0.56); ring(0.62, 3.6, 3.7, ink); ring(0.41, 3.7, 3.84, red); ring(0.4, 3.84, 4.4, ink);
  bar3(at(0.6, 0.22, 2.78), at(0.82, 0.3, 2.2), 0.2 * u, red);
  for (const b of [-1, 1]) { bar3(at(0, b * 0.65, 2.2), at(0.1, b * 1.6, 2.8), 0.1 * u, [100, 70, 50]); bar3(at(0.1, b * 1.6, 2.8), at(0.1, b * 1.8, 3.15), 0.07 * u, [100, 70, 50]); bar3(at(0.1, b * 1.6, 2.8), at(0.3, b * 1.95, 2.85), 0.06 * u, [100, 70, 50]); }
}
function pumpkin3(p) {
  const { x, y } = p, r = 0.142 * p.sc, h = meshH(x, y), z = h + r * 0.68 / ZU, or = [228, 118, 34];
  for (let q = 0; q < 6; q++) { const a = q / 6 * 6.28319; ball3(x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42, z, r * 0.62, r * 0.62, r * 0.74, or.map(v => v * (q % 2 ? 0.95 : 1.04)), false, 8, 6); }
  bar3([x, y, z + r * 0.6 / ZU], [x + r * 0.16, y - r * 0.1, z + r * 1.15 / ZU], r * 0.24, [92, 112, 52], false, r * 0.17);
  if (!p.carved) return;
  const lit2 = S.light < 0.7, c = lit2 ? [255, 206, 96] : [60, 30, 20], f = [Math.SQRT1_2, Math.SQRT1_2], s = [Math.SQRT1_2, -Math.SQRT1_2], at = (b, v) => { const o = 1.07 - b * b * 0.35 - Math.max(0, v) * 0.18; return [x + (f[0] * o + s[0] * b) * r, y + (f[1] * o + s[1] * b) * r, z + v * r / ZU]; };
  for (const e of [-1, 1]) both3([at(e * 0.33, 0.36), at(e * 0.14, 0.1), at(e * 0.52, 0.1)], c, lit2);
  for (const [a, b] of [[-0.5, -0.2], [-0.2, 0.2], [0.2, 0.5]]) both3([at(a, a < -0.3 ? -0.1 : -0.2), at(b, b > 0.3 ? -0.1 : -0.2), at(b, b > 0.3 ? -0.14 : -0.38), at(a, a < -0.3 ? -0.14 : -0.38)], c, lit2);
}
// height pictures from straight above, then how much sky each spot of ground sees
function glBake() {
  const g = GL.g, u = GL.p; g.disable(g.CULL_FACE); g.enable(g.DEPTH_TEST); g.depthMask(true); g.depthFunc(g.LEQUAL); g.disable(g.BLEND); g.viewport(0, 0, MAP.n, MAP.n);
  glFrame(0);
  g.useProgram(u.depthMesh.prog); g.uniform1f(u.depthMesh.u.uTop, 1); g.bindVertexArray(GL.mesh);
  g.bindFramebuffer(g.FRAMEBUFFER, GL.groundF); g.clear(g.DEPTH_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, GL.topN);
  g.bindFramebuffer(g.FRAMEBUFFER, GL.topF); g.clear(g.DEPTH_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, GL.topN); g.drawArrays(g.TRIANGLES, GL.landN, GL.meshN - GL.landN);
  g.useProgram(u.depthLeaf.prog); g.uniform1f(u.depthLeaf.u.uTop, 1); g.uniform3f(u.depthLeaf.u.uR, 1, 0, 0); g.uniform3f(u.depthLeaf.u.uU, 0, 1, 0); g.bindVertexArray(GL.leaf); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 10, GL.leafN);
  g.bindFramebuffer(g.FRAMEBUFFER, GL.aoF); g.disable(g.DEPTH_TEST); g.useProgram(u.bakeAO.prog); g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, GL.topH); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, GL.ground);
  g.bindVertexArray(GL.quad); g.drawArrays(g.TRIANGLES, 0, 3); g.bindFramebuffer(g.FRAMEBUFFER, null);
}
// the sun's own view of the island, fitted tightly around it
function glShadow() {
  const g = GL.g, L = SUN, rl = Math.hypot(L[0], L[1]) || 1, r = [-L[1] / rl, L[0] / rl, 0], u = [L[1] * r[2] - L[2] * r[1], L[2] * r[0] - L[0] * r[2], L[0] * r[1] - L[1] * r[0]];
  if (!GL.fit) { GL.fit = rimIds.map(i => [verts[i].x, verts[i].y, verts[i].h * ZU]); for (const t of trees) if (!t.gone) GL.fit.push([t.i, t.j, (t.h + t.s * 3.3) * ZU]); for (const v of verts) if (!v.under && v.h > 6) GL.fit.push([v.x, v.y, v.h * ZU]); }
  const ax = [r, u, L].map(a => { let lo = 1e9, hi = -1e9; for (const p of GL.fit) { const d = p[0] * a[0] + p[1] * a[1] + p[2] * a[2]; if (d < lo) lo = d; if (d > hi) hi = d; } return [(lo + hi) / 2, (hi - lo) / 2 + 0.5]; });
  const M = GL.shM = new Float32Array(16); [r, u, L].forEach((a, k) => { const s = (k === 2 ? -1 : 1) / ax[k][1]; M[k] = a[0] * s; M[4 + k] = a[1] * s; M[8 + k] = a[2] * s; M[12 + k] = -ax[k][0] * s; }); M[15] = 1;
  GL.depthSpan = ax[2][1]; glFrame(0);
  const p = GL.p; g.bindFramebuffer(g.FRAMEBUFFER, GL.shadowF); g.viewport(0, 0, GL.smN, GL.smN); g.enable(g.DEPTH_TEST); g.depthMask(true); g.depthFunc(g.LEQUAL); g.disable(g.CULL_FACE); g.clear(g.DEPTH_BUFFER_BIT);
  g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.5, 2);
  g.useProgram(p.depthMesh.prog); g.uniform1f(p.depthMesh.u.uTop, 0); g.bindVertexArray(GL.mesh); g.drawArrays(g.TRIANGLES, 0, GL.topN); g.drawArrays(g.TRIANGLES, GL.landN, GL.meshN - GL.landN);
  g.useProgram(p.depthLeaf.prog); g.uniform1f(p.depthLeaf.u.uTop, 0); g.uniform3f(p.depthLeaf.u.uR, ...r); g.uniform3f(p.depthLeaf.u.uU, ...u); g.bindVertexArray(GL.leaf); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 10, GL.leafN);
  g.disable(g.POLYGON_OFFSET_FILL); g.bindFramebuffer(g.FRAMEBUFFER, null);
}
// ---------- each frame ----------
const GLOW = { shaft: 0, bloom: 0 };
function glFrame(t) {
  const F = GL.frame, c = v => [v[0] / 255, v[1] / 255, v[2] / 255], h = hourNow, bump = (m, w) => Math.exp(-(((h - m) / w) ** 2)), night = clamp((0.75 - S.light) / 0.4, 0, 1);
  const dusk = Math.max(bump(6.6, 0.9), bump(17.9, 1.1)), sunUp = h > 5.5 && h < 19.5;
  // the sun hands over to the moon while its shadows are faded out, so they never jump
  const hand = clamp(Math.min(Math.abs(h - 5.5), Math.abs(h - 19.5)) / 0.7, 0, 1), sunK = (sunUp ? 1 : 0.75) * hand * hand * (3 - 2 * hand), wind = reduceMotion ? 0 : rainOn ? 1.6 : 1;
  GLOW.shaft = (dusk * 0.85 + bump(8, 0.8) * 0.25) * hand * (SEASON === "summer" ? 0.8 : 1); GLOW.bloom = night;
  let o = 0; const put = (...v) => { F.set(v, o); o += 4; };
  put(cosY, sinY, cosP, sinP); put(cam.persp, DP, SC, ZU); put(OX, OY, W, H); put(CX, CY, CZ, (t / 1000) % 3600);
  put(...SUN, sunK); put(S.light * (1 + 0.12 * night), night, ALPEN, SEASON === "winter" ? 1 : 0); put(...S.tint, wind);
  const mist = 0.05 + dusk * 0.13 + night * 0.1 + (SEASON === "winter" ? 0.04 : 0) + (rainOn ? 0.1 : 0), shade2 = sunUp ? 0.16 : 0.08, warm = Math.max(dusk, bump(16.8, 1) * 0.7);
  [mist, 0.62, shade2, warm].forEach((w, k) => put(...c(S.stops[k]), w));
  const Lp = GL.lamps || [], none = [0, 0, -99, 0.1]; for (let k = 0; k < 8; k++) put(...(Lp[k]?.p || none)); for (let k = 0; k < 8; k++) put(...(Lp[k]?.c || [0, 0, 0, 0]));
  const e = RIBBON[RIBBON.length - 1]; put(LAKE.cx, LAKE.cy, LAKE.rx, LAKE.ry); put(WATER_H, e.x, e.y, GL.mirror ? 1 : 0.8); put(...V, DPR); if (GL.shM) F.set(GL.shM, o);
  const g = GL.g; g.bindBuffer(g.UNIFORM_BUFFER, GL.ubo); g.bufferSubData(g.UNIFORM_BUFFER, 0, F);
}
function glLamps() {
  const out = []; for (const m of MARKS) (m.glowW || []).forEach((w, k) => out.push({ p: [w[0], w[1], w[2] - (m.kind === "pavilion" ? 0.25 : 0.1), m.kind === "cabin" ? 0.95 : 1.15], c: [1, 0.62, 0.28, m.kind === "cabin" ? 0.55 : m.kind === "pavilion" ? 0.7 : 0.75] }));
  const desk = CW([0.1, 0, 0.45]); out.push({ p: [...desk, 0.7], c: [0.5, 0.7, 1, 0.45] });
  if (SEASON === "autumn" && PUMPKINS[0]) out.push({ p: [PUMPKINS[0].x + 0.12, PUMPKINS[0].y + 0.12, PUMPKINS[0].h + 0.12, 0.55], c: [1, 0.6, 0.25, 0.5] });
  if (SEASON === "winter" && XMAS) out.push({ p: [XMAS.i + 0.3, XMAS.j + 0.3, XMAS.h + 0.8, 1.1], c: [1, 0.75, 0.45, 0.32] });
  GL.lamps = out;
}
const LEAF_ON = () => { const g = GL.g; g.bindVertexArray(GL.leaf); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 10, GL.leafN); };
// ground, buildings and leaves, for the picture, the mirror image and the glow picture alike
function glSolids(pass, mirror) {
  const g = GL.g, p = GL.p; g.enable(g.CULL_FACE); g.cullFace(g.BACK); g.frontFace(mirror ? g.CCW : g.CW);
  g.useProgram(p.mesh.prog); g.uniform1f(p.mesh.u.uPass, pass); g.uniform1f(p.mesh.u.uMirror, mirror ? 1 : 0); g.bindVertexArray(GL.mesh);
  if (mirror) { g.drawArrays(g.TRIANGLES, 0, GL.topN); g.drawArrays(g.TRIANGLES, GL.landN, GL.meshN - GL.landN); } else g.drawArrays(g.TRIANGLES, 0, GL.meshN);
  if (GL.dynN) { g.bindVertexArray(GL.dyn); g.drawArrays(g.TRIANGLES, 0, GL.dynN); }
  g.disable(g.CULL_FACE); g.useProgram(p.leaf.prog); g.uniform1f(p.leaf.u.uPass, pass); g.uniform1f(p.leaf.u.uMirror, mirror ? 1 : 0); LEAF_ON();
}
function glSmallTargets() {
  const g = GL.g, w = Math.max(8, Math.round(W * 0.6)), h = Math.max(8, Math.round(H * 0.6)), key = w + "x" + h; if (GL.tKey === key) return; GL.tKey = key; GL.reflKey = "";
  for (const f of [GL.reflF, GL.lowF, GL.aF, GL.bF]) if (f) { if (f.rb) g.deleteRenderbuffer(f.rb); g.deleteFramebuffer(f); } for (const t of [GL.refl, GL.lowC, GL.lowD, GL.a, GL.b]) if (t) g.deleteTexture(t);
  GL.rw = w; GL.rh = h; GL.refl = glTex(5, w, h, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, null); GL.reflF = glTarget(GL.refl, null, [w, h]);
  const lw = GL.lw = Math.max(8, Math.round(W / 2)), lh = GL.lh = Math.max(8, Math.round(H / 2));
  GL.lowC = glTex(7, lw, lh, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, null); GL.lowD = glTex(6, lw, lh, g.DEPTH_COMPONENT24, g.DEPTH_COMPONENT, g.UNSIGNED_INT, null, { near: true }); GL.lowF = glTarget(GL.lowC, GL.lowD);
  GL.a = glTex(7, lw, lh, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, null); GL.aF = glTarget(GL.a); GL.b = glTex(7, lw, lh, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, null); GL.bF = glTarget(GL.b);
}
const glFull = () => { GL.g.bindVertexArray(GL.quad); GL.g.drawArrays(GL.g.TRIANGLES, 0, 3); };
function glRender(t) {
  const g = GL.g, p = GL.p;
  if (!GL.ready) glInit();
  if (GL.cv.width !== Math.round(W * DPR) || GL.cv.height !== Math.round(H * DPR)) { GL.cv.width = Math.round(W * DPR); GL.cv.height = Math.round(H * DPR); }
  glSmallTargets();
  if (GL.season !== SEASON || GL.night !== S.light < 0.7) { glBuildSeason(); glLamps(); }
  for (const [u, tx] of [[1, GL.ao], [2, GL.ground], [3, GL.noise], [4, GL.flow]]) { g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, tx); }
  if (GL.lightV !== LIGHT_V) { g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, null); glShadow(); GL.lightV = LIGHT_V; GL.reflKey = ""; }
  g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, GL.shadow);
  // moving things: me at my desk, the plane, the swing and the windsock as meshes, all other drawings as ink
  const D = GL.dynM; D.n = 0; D.bias = 0.1; D.kind = 0; INK.reset(); INKON = true; const pc = ctx; ctx = INK.ctx;
  CAP = D; if (GL.deskSeen = !occluded(...CW([0, 0, 0.6]))) drawMe(t); D.bias = 0.3; drawPlane(); D.bias = 0.12; drawSwing(); drawWindsock(); CAP = null;
  const cuts = glInk(t); ctx = pc; INKON = false; GL.dynN = D.n;
  g.bindBuffer(g.ARRAY_BUFFER, GL.dynB); g.bufferData(g.ARRAY_BUFFER, D.bytes(), g.STREAM_DRAW); g.bindBuffer(g.ARRAY_BUFFER, GL.inkB); g.bufferData(g.ARRAY_BUFFER, INK.data, g.STREAM_DRAW);
  // can the pond be seen at all? its mirror image is only redrawn when the view or light changes
  GL.mirror = V[2] < 0.97; glFrame(t);
  g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true); g.disable(g.BLEND);
  const box = [[-1.2, 0], [1.2, 0], [0, -1.2], [0, 1.2], [-0.9, -0.9], [0.9, 0.9], [-0.9, 0.9], [0.9, -0.9]].map(([a, b]) => P(LAKE.cx + a * LAKE.rx, LAKE.cy + b * LAKE.ry, WATER_H));
  const bx0 = Math.min(...box.map(q => q[0])) - 12, bx1 = Math.max(...box.map(q => q[0])) + 12, by0 = Math.min(...box.map(q => q[1])) - 12, by1 = Math.max(...box.map(q => q[1])) + 12;
  const rk = [cosY, sinP, SC, OX, OY, cam.persp].map(v => v.toFixed(3)).join();
  if (GL.mirror && bx1 > 0 && bx0 < W && by1 > 0 && by0 < H && GL.reflKey !== rk) {
    GL.reflKey = rk; const k = GL.rw / W; g.activeTexture(g.TEXTURE5); g.bindTexture(g.TEXTURE_2D, null);
    g.bindFramebuffer(g.FRAMEBUFFER, GL.reflF); g.viewport(0, 0, GL.rw, GL.rh); g.enable(g.SCISSOR_TEST); g.scissor(Math.floor(bx0 * k), Math.floor((H - by1) * k), Math.ceil((bx1 - bx0) * k), Math.ceil((by1 - by0) * k));
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); const dn = GL.dynN; GL.dynN = 0; glSolids(0, true); GL.dynN = dn; g.disable(g.SCISSOR_TEST);
  }
  g.activeTexture(g.TEXTURE5); g.bindTexture(g.TEXTURE_2D, GL.refl);
  // what glows after dark, and the light shafts, at a quarter of the size
  const glowOn = GLOW.bloom > 0.02 || (GLOW.shaft > 0.03 && !GL.lite);
  if (glowOn) {
    for (const u of [6, 7]) { g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, null); }
    g.bindFramebuffer(g.FRAMEBUFFER, GL.lowF); g.viewport(0, 0, GL.lw, GL.lh); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); glSolids(1, false);
    g.disable(g.DEPTH_TEST);
    g.bindFramebuffer(g.FRAMEBUFFER, GL.aF); g.activeTexture(g.TEXTURE6); g.bindTexture(g.TEXTURE_2D, GL.lowD); g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, GL.lowC);
    g.useProgram(p.shafts.prog); g.uniform1f(p.shafts.u.uShaft, GL.lite ? 0 : GLOW.shaft); glFull();
    g.useProgram(p.blur.prog); for (const [f, tx, x, y] of [[GL.bF, GL.a, 1, 0], [GL.aF, GL.b, 0, 1], [GL.bF, GL.a, 2.2, 0], [GL.aF, GL.b, 0, 2.2]]) { g.bindTexture(g.TEXTURE_2D, null); g.bindFramebuffer(g.FRAMEBUFFER, f); g.bindTexture(g.TEXTURE_2D, tx); g.uniform2f(p.blur.u.uStep, x / GL.lw, y / GL.lh); glFull(); }
  }
  // the picture itself: solids front, then sky where nothing covers it, then everything see-through
  g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, GL.cv.width, GL.cv.height); g.enable(g.DEPTH_TEST); g.depthMask(true); g.clear(g.DEPTH_BUFFER_BIT);
  glSolids(0, false);
  g.useProgram(p.grass.prog); g.bindVertexArray(GL.grass); g.drawArraysInstanced(g.TRIANGLES, 0, 9, GL.grassN);
  g.useProgram(p.sprite.prog); g.uniform1f(p.sprite.u.uUnit, TW * cam.zoom * 0.05); for (const [k, m, n] of [["disc", g.TRIANGLE_FAN, 14], ["box", g.TRIANGLE_STRIP, 4], ["half", g.TRIANGLE_FAN, 10]]) if (GL[k + "N"]) { g.bindVertexArray(GL[k]); g.drawArraysInstanced(m, 0, n, GL[k + "N"]); }
  g.depthMask(false); g.useProgram(p.sky.prog); g.uniform1f(p.sky.u.uAurora, SEASON === "winter" ? clamp((0.62 - S.light) / 0.2, 0, 1) : 0); glFull();
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  const ink = (a, b) => { if (b > a) { g.useProgram(p.ink.prog); g.bindVertexArray(GL.ink); g.drawArrays(g.TRIANGLES, a, b - a); } };
  ink(0, cuts[0]);
  g.useProgram(p.cloud.prog); { const s = sunSpot(); g.uniform3f(p.cloud.u.uDir, s ? (s[0] - W / 2) / W : -0.4, s ? (s[1] - H * 0.3) / H : -0.6, 0); } glFull();
  { const ice = SEASON === "winter", n3 = v => v.map(q => q / 255), deep = n3(lit(mix(ice ? [146, 186, 210] : [34, 92, 122], S.top, 0.2))), shal = n3(lit(mix(ice ? [206, 226, 236] : [86, 152, 162], S.bot, 0.22)));
    g.useProgram(p.water.prog); g.uniform4f(p.water.u.uDeep, ...deep, ice ? 0.93 : 0.92); g.uniform4f(p.water.u.uShallow, ...shal, ice ? 0.93 : 0.6); g.uniform1f(p.water.u.uLayer, 0); g.bindVertexArray(GL.pond); g.drawArrays(g.TRIANGLE_FAN, 0, GL.pondN);
    ink(cuts[0], cuts[1]);
    g.useProgram(p.water.prog); g.uniform1f(p.water.u.uLayer, 1); g.bindVertexArray(GL.pond); g.drawArrays(g.TRIANGLE_FAN, 0, GL.pondN); }
  g.useProgram(p.river.prog); g.bindVertexArray(GL.river); g.drawArrays(g.TRIANGLES, 0, GL.riverN);
  ink(cuts[1], cuts[2]);
  { const h = hourNow, dawn = Math.max(Math.exp(-(((h - 6.4) / 1.3) ** 2)), 0.7 * Math.exp(-(((h - 18.9) / 1.2) ** 2))); g.useProgram(p.mist.prog); g.uniform3f(p.mist.u.uAmt, 0.42 + 0.3 * dawn, 0.05 + 0.24 * dawn + 0.14 * GLOW.bloom + (rainOn ? 0.15 : 0), SEASON === "winter" ? 0 : 0.34); g.bindVertexArray(GL.mist); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, GL.mistN); }
  if (glowOn) { g.disable(g.DEPTH_TEST); g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, GL.a); g.useProgram(p.add.prog); g.uniform1f(p.add.u.uK, 0.75); glFull(); }
  g.disable(g.DEPTH_TEST); ink(cuts[2], INK.n);
  g.bindVertexArray(null);
}
const sunSpot = () => { const sp = (hourNow - 6) / 13; return sp > -0.05 && sp < 1.05 ? [W * (0.08 + 0.84 * sp), H * 0.62 - Math.sin(sp * Math.PI) * H * 0.5, sp] : null; };
// every drawing that still speaks canvas, in four groups: sky, under the water's surface, among the scenery, over everything
function glInk(t) {
  const at = INK.place, cuts = [], night = clamp((0.72 - S.light) / 0.36, 0, 1), nl = clamp((0.75 - S.light) / 0.4, 0, 1);
  at(0, 0, 0, "sky"); drawStars(t, night); drawSkyExtras(t, night); drawSunMoon(night);
  cuts.push(INK.n);
  const flat = (b = 0.02) => at(LAKE.cx, LAKE.cy, WATER_H, "flat", b), winter = SEASON === "winter";
  for (const f of koi) { at(f.x, f.y, WATER_H, "flat", 0.03); if (winter) ctx.globalAlpha = 0.32; drawKoi(f); ctx.globalAlpha = 1; }
  cuts.push(INK.n);
  flat(); drawWater(t);
  const list = [], add = (x, y, h, fn, how, bias = 0.12) => list.push([depthKey(x, y, h), x, y, h, how, bias, fn]);
  const walk = (a, fn) => add(a.x, a.y, hf(a.x, a.y), fn, "up", 0.2);
  add(MINI.x, MINI.y, MINI.h, () => drawMiniFish(t), "flat", 0.25);
  if (GL.deskSeen) add(...CW([0.1, 0, 0]), () => drawDeskCode(t), "up", 0.4);
  for (const f of foxes) walk(f, () => drawFox(f));
  if (SEASON === "autumn") { for (const b of bears) walk(b, () => drawBear(b)); if (SCARECROW) add(SCARECROW.x, SCARECROW.y, SCARECROW.h, () => drawScarecrow(SCARECROW, t)); }
  if (SEASON === "spring") { for (const r of rabbits) walk(r, () => drawRabbit(r)); if (S.light > 0.6) for (const b of butterflies) add(b.x, b.y, b.z, () => drawButterfly(b)); for (const pt of POND_PETALS) add(LAKE.cx, LAKE.cy, WATER_H, () => drawPondPetal(pt, t), "flat", 0.04); }
  if (SEASON === "summer") {
    for (const [d, o] of [[doe, { antlers: false, ears: true, fur: [168, 112, 70], furD: [130, 84, 52] }], [fawn, { antlers: false, ears: true, spots: true, scale: 0.65, fur: [184, 124, 78], furD: [146, 96, 60] }]]) walk(d, () => drawReindeer(d, o));
    if (S.light < 0.6) for (const l of LANTERNS) add(LAKE.cx, LAKE.cy, WATER_H, () => drawPondLantern(l, t), "flat", 0.3);
    if (S.light > 0.55 && KITE) add(KITE.x, KITE.y, KITE.h, () => drawKiteFlyer(t));
  }
  if (winter) {
    for (const r of reindeer) walk(r, () => drawReindeer(r));
    if (S.light > 0.55) for (const sk of SKATERS) { const [x, y] = skaterPos(sk, t); add(x, y, WATER_H, () => drawSkater(sk, t)); }
    if (XMAS) add(XMAS.i, XMAS.j, XMAS.h, () => drawBaubles(XMAS), "up", 0.5);
    const m = MARKS[0]; add(m.i + 0.5, V[1] > 0 ? m.j + 0.98 : m.j + 0.02, m.h + 1.08, drawEaveLights, "up", 0.35);
    for (const q of smoke) add(q.x, q.y, q.z, () => drawPuff(q), "face", 0.2);
  }
  for (const l of leaves) add(l.x, l.y, l.z, () => drawLeaf(l), "face", 0.08);
  if (nl > 0) glNightInk(t, nl, add);
  list.sort((a, b) => a[0] - b[0]); for (const [, x, y, h, how, bias, fn] of list) { at(x, y, h, how, bias); fn(); }
  if (SEASON === "summer") { at(ICX, ICY, 14, "face"); drawBirds(t); }
  if (bursts.length) { at(ICX, ICY, 11, "face", -6); drawFireworks(); }
  cuts.push(INK.n);
  at(0, 0, 0, "face"); drawRain();
  return cuts;
}
// fireflies, runway edge lights, the tower's beacon and a faint warmth on the koi; hills hide them by themselves
function glNightInk(t, night, add) {
  const spot = (x, y, h, r, c, a, b = 0.15) => add(x, y, h, () => { const [sx, sy] = P(x, y, h); ctx.globalCompositeOperation = "lighter"; glow(sx, sy, r, c, a); ctx.globalCompositeOperation = "source-over"; }, "face", b);
  if (SEASON !== "winter") for (const f of flies) spot(f.i + Math.sin(t * 0.0004 * f.sp + f.ph) * 0.6, f.j + Math.cos(t * 0.0003 * f.sp + f.ph * 1.3) * 0.6, f.h + Math.sin(t * 0.001 + f.ph) * 0.3, 8 * GLOW_K, [220, 255, 150], night * (0.4 + 0.6 * Math.max(0, Math.sin(t * 0.003 * f.sp + f.ph))), 0.8);
  const u = TW * cam.zoom; if (Math.sin(t * 0.004) > 0.2) spot(TOWER[0], TOWER[1], hf(...TOWER) + 1.6, u * 0.3, [255, 70, 50], 0.8 * night);
  for (let q = 0; q <= 8; q++) for (const sd of [-1, 1]) spot(lerp(RUNWAY.a[0], RUNWAY.b[0], q / 8) + RUNWAY.rad[0] * RW * 1.15 * sd, lerp(RUNWAY.a[1], RUNWAY.b[1], q / 8) + RUNWAY.rad[1] * RW * 1.15 * sd, RUNWAY.h + 0.08, 5.5 * GLOW_K * Math.sqrt(cam.zoom), [255, 200, 120], 0.85 * night);
}

// ---------- tags (HTML buttons over the scene) ----------
const tagsEl = document.getElementById("tags");
const TAGS = [...MARKS.map(m => ({ key: m.key, label: m.label, m })), { key: "projects", label: "Projects", pond: true }, { key: "pond", label: "The Pond", mini: true }, { key: "forest", label: "The Forest", grove: true }, { key: "swing", label: "The Swing", swing: true }];
for (const t of TAGS) {
  const b = document.createElement("button"); b.className = "tag-btn"; b.textContent = t.label; b.type = "button";
  // The Pond is its own page with its own root layout, so a full page load
  b.addEventListener("click", e => { e.stopPropagation(); if (t.mini) goPond(); else if (t.grove) goForest(); else if (t.swing) goSwing(); else openPlace(t.key); });
  t.el = b; tagsEl.appendChild(b);
}
// this runs for every label each frame, so it reads the ground from a grid worked out once (-99 off the island)
const HGRID = (() => { const n = 128, s = 20 / n, a = new Float32Array((n + 1) * (n + 1)); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = i * s - 1, y = j * s - 1; a[j * (n + 1) + i] = insideIsland(x, y) ? hf(x, y) : -99; } return { n, s, a }; })();
function gridH(x, y) {
  const { n, s, a } = HGRID, u = (x + 1) / s, v = (y + 1) / s, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= n || j >= n) return -99;
  const f = u - i, g = v - j, q = j * (n + 1) + i; return lerp(lerp(a[q], a[q + 1], f), lerp(a[q + n + 1], a[q + n + 2], f), g);
}
function occluded(x, y, h) {
  for (let d = 0.45; d < 18; d += 0.35) {
    const ph = h + V[2] * d / ZU; if (ph > 11) return false;
    if (gridH(x + V[0] * d, y + V[1] * d) > ph) return true;
  }
  return false;
}
let tagsMeasured = -1e9, tagsW = 0;
function placeTags() {
  for (const t of TAGS) {
    let x, y, hidden;
    if (t.pond) {
      [x, y] = P(LAKE.cx, LAKE.cy, WATER_H + 1.1);
      hidden = occluded(LAKE.cx, LAKE.cy, WATER_H + 0.2);
    } else if (t.mini) {
      // over the little pond in front of my desk
      [x, y] = P(MINI.x, MINI.y, MINI.h + 0.9);
      hidden = occluded(MINI.x, MINI.y, MINI.h + 0.2);
    } else if (t.grove) {
      // above the thick grove in the wood on the right
      [x, y] = P(GROVE.x, GROVE.y, GROVE.h + 3.3);
      hidden = occluded(GROVE.x, GROVE.y, GROVE.h + 1);
    } else if (t.swing) {
      // just above the branch the swing hangs from, so it points straight at the swing
      [x, y] = P(SWING.x, SWING.y, SWING.t.h + SWING.t.s * 2.78 * 0.62);
      hidden = occluded(SWING.x, SWING.y, SWING.z);
    } else if (t.m.topW) {
      [x, y] = P(...t.m.topW);
      hidden = occluded(t.m.i + 0.5, t.m.j + 0.5, t.m.h + 1.1);
    } else continue;
    // a label whose place is hidden behind the mountain hides with it
    if (hidden !== t.far) { t.far = hidden; t.el.classList.toggle("far", hidden); t.el.tabIndex = hidden ? -1 : 0; }
    t.x = x; t.y = y;
  }
  // labels that land on top of each other (Projects and About on a phone) slide apart sideways,
  // so each still points at its own place
  const shown = TAGS.filter(t => t.x !== undefined && !t.far);
  // label sizes only change with the window or the fonts, and asking for them makes the browser lay the page out again
  const now = performance.now(); if (now - tagsMeasured > 2000 || tagsW !== W) { tagsMeasured = now; tagsW = W; for (const t of TAGS) { t.w = t.el.offsetWidth; t.h = t.el.offsetHeight; } }
  for (const t of shown) t.dx = 0;
  for (let pass = 0; pass < 3; pass++)
    for (let a = 0; a < shown.length; a++) for (let b = a + 1; b < shown.length; b++) {
      const A = shown[a], B = shown[b], [L, R] = A.x + A.dx <= B.x + B.dx ? [A, B] : [B, A];
      const over = (L.x + L.dx + L.w / 2 + 6) - (R.x + R.dx - R.w / 2);
      if (over > 0 && Math.abs(A.y - B.y) < (A.h + B.h) / 2 + 2) { L.dx -= over / 2; R.dx += over / 2; }
    }
  for (const t of TAGS) {
    if (t.x === undefined) continue;
    const dx = t.far ? 0 : t.dx || 0;
    const X = (t.x + dx).toFixed(1), Y = t.y.toFixed(1), key = X + "," + Y + "," + dx.toFixed(1); if (key === t.at) continue; t.at = key; // still labels cost nothing
    t.el.style.left = X + "px"; t.el.style.top = Y + "px";
    t.el.style.setProperty("--dx", dx.toFixed(1) + "px");
  }
}

// ---------- pointer: drag to turn, tap to interact ----------
const tip = document.getElementById("tip");
const hint = document.getElementById("hint");
function koiAt(x, y) { let best = null, bd = Math.max(16, TW * 0.32); for (const f of koi) { const d = Math.hypot((f.sx || -99) - x, (f.sy || -99) - y); if (d < bd) { bd = d; best = f; } } return best; }
function markAt(x, y) {
  for (const m of MARKS) { const [cx, cy, f] = P(m.i + 0.5, m.j + 0.5, m.h + 0.8); if (Math.hypot(x - cx, (y - cy) * 0.8) < TW * 0.75 * f * cam.zoom) return m; }
  return null;
}
let drag = null, mouse = [-1, -1];
// two fingers pinch to zoom and slide together to pan; once two fingers are down, nothing else fires until every finger lifts
const ZOOM_MIN = 0.7, ZOOM_MAX = 2.5;
const touches = new Map();
let pinch = null, mpan = null, panX = 0, panY = 0;
const pinchDist = () => { const [a, b] = [...touches.values()]; return Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])); };
const pinchMid = () => { const [a, b] = [...touches.values()]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
const setPan = (x, y) => { panX = clamp(x, -W * 0.45, W * 0.45); panY = clamp(y, -H * 0.35, H * 0.35); };
// on desktop the middle mouse button (or Shift + drag, for trackpads) pans
cv.addEventListener("mousedown", e => { if (e.button === 1) e.preventDefault(); }); // no autoscroll
cv.addEventListener("pointerdown", e => {
  if (e.pointerType === "mouse" && (e.button === 1 || (e.button === 0 && e.shiftKey))) {
    e.preventDefault();
    if (camFocus.on) return;
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    mpan = { id: e.pointerId, x: e.clientX, y: e.clientY, px: panX, py: panY }; holdYaw = null; cam.yawV = 0; tip.hidden = true; cv.style.cursor = "move";
    return;
  }
  if (e.pointerType === "touch") touches.set(e.pointerId, [e.clientX, e.clientY]);
  if (touches.size === 2) {
    for (const id of touches.keys()) try { cv.setPointerCapture(id); } catch (_) {}
    const [mx, my] = pinchMid(); pinch = { d: pinchDist(), z: VIEWS[view].zoomUser || 1, mx, my, px: panX, py: panY }; drag = null; cam.yawV = 0; tip.hidden = true;
    return;
  }
  if (pinch) return;
  holdYaw = null;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, lt: performance.now(), yaw: cam.yaw, pitch: cam.pitch, moved: false };
  cam.yawV = 0;
});
cv.addEventListener("pointermove", e => {
  const x = e.clientX, y = e.clientY;
  if (touches.has(e.pointerId)) touches.set(e.pointerId, [x, y]);
  if (mpan) { if (mpan.id === e.pointerId) setPan(mpan.px + x - mpan.x, mpan.py + y - mpan.y); return; }
  if (pinch) {
    if (touches.size === 2) {
      VIEWS[view].zoomUser = clamp(pinch.z * pinchDist() / pinch.d, ZOOM_MIN, ZOOM_MAX);
      if (!camFocus.on) { const [mx, my] = pinchMid(); setPan(pinch.px + mx - pinch.mx, pinch.py + my - pinch.my); }
    }
    return;
  }
  if (drag && drag.id === e.pointerId) {
    const dx = x - drag.x, dy = y - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 5) { drag.moved = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} cv.style.cursor = "grabbing"; tip.hidden = true; hint.classList.add("seen"); }
    if (drag.moved && camFocus.on) { cv.style.cursor = "default"; return; } // zoomed in on a place: no spinning
    if (drag.moved) {
      const now = performance.now(), k = 0.0085;
      cam.yaw = drag.yaw - dx * k;
      cam.yawV = -(x - drag.lx) * k / Math.max(0.008, (now - drag.lt) / 1000);
      drag.lx = x; drag.lt = now;
      if (view === "persp") cam.pitch = clamp(drag.pitch + dy * 0.005, 0.1, 1.25);
      return;
    }
  }
  if (mouse[0] >= 0) windX += (x - mouse[0]) * 0.8;
  mouse = [x, y];
  for (const fx of foxes) if (fx.sx && Math.hypot(fx.sx - x, fx.sy - y) < TW * 0.9 && fx.scared <= 0) { fx.scared = 1.4; foxTarget(fx, true, Math.atan2(fx.y - unproject(x, y, 2)[1], fx.x - unproject(x, y, 2)[0])); }
  const f = koiAt(x, y), m = f ? null : markAt(x, y);
  koi.forEach(k => k.hover = k === f);
  TAGS.forEach(t => t.el.classList.toggle("hot", !!m && t.m === m));
  if (f) { tip.hidden = false; tip.innerHTML = `${esc(f.p.title)}<small>${f.p.when}</small>`; tip.style.left = x + "px"; tip.style.top = y + "px"; }
  else tip.hidden = true;
  const [wi, wj] = unproject(x, y, WATER_H);
  cv.style.cursor = (f || m || inPond(wi, wj, 0.95) || planeAt(x, y) || caveAt(x, y) || miniAt(x, y)) ? "pointer" : camFocus.on ? "default" : "grab";
});
function endDrag(e) {
  touches.delete(e.pointerId);
  if (mpan) { if (mpan.id === e.pointerId) { mpan = null; releasedAt = performance.now(); cv.style.cursor = "grab"; } return; }
  if (pinch) { releasedAt = performance.now(); if (!touches.size) pinch = null; return; }
  if (!drag || drag.id !== e.pointerId) return;
  const wasDrag = drag.moved, still = performance.now() - drag.lt > 80; drag = null; cv.style.cursor = "grab";
  if (wasDrag) { releasedAt = performance.now(); if (still) cam.yawV = 0; cam.yawV = clamp(cam.yawV, -6, 6); return; }
  if (e.type === "pointerup") tap(e.clientX, e.clientY);
}
cv.addEventListener("pointerup", endDrag);
cv.addEventListener("pointercancel", endDrag);
cv.addEventListener("pointerleave", () => { if (!drag) { tip.hidden = true; koi.forEach(k => k.hover = false); mouse = [-1, -1]; } });
function planeAt(x, y) {
  if (plane.mode === "flying" || !plane.sx) return false;
  const c = P(...RUNWAY.c, RUNWAY.h);
  return (Math.hypot(plane.sx - x, plane.sy - y) < TW * 0.7 || Math.hypot(c[0] - x, c[1] - y) < TW * 1.2) && !occluded(...RUNWAY.c, RUNWAY.h + 0.3);
}
function tap(x, y) {
  if (planeAt(x, y)) return launchPlane();
  if (caveAt(x, y)) return visitCave();
  if (miniAt(x, y)) return goPond();
  if (groveAt(x, y)) return goForest();
  if (swingAt(x, y)) { SWING.push = 0.12; return goSwing(); }
  for (const fx of foxes) if (fx.sx && Math.hypot(fx.sx - x, fx.sy - y) < TW * 0.6) { fx.hop = 1; fx.scared = 1.6; foxTarget(fx, true); return; }
  const f = koiAt(x, y); if (f) return openProject(f.p.id);
  const m = markAt(x, y); if (m) return openPlace(m.key);
  const [wi, wj] = unproject(x, y, WATER_H);
  if (inPond(wi, wj, 0.95) && SEASON !== "winter") {
    ripples.push({ x: wi, y: wj, r: 0, a: 0.8 });
    for (let k = 0; k < 4; k++) food.push({ x: wi + (Math.random() - 0.5) * 0.35, y: wj + (Math.random() - 0.5) * 0.35, t: 0 });
    return;
  }
  if (camFocus.on) { closeDrawer(); return; }
  let best = null, bd = TW * 1.2;
  for (const t of maples) { const [tx, ty] = P(t.i, t.j, t.h + t.crown); const d = Math.hypot(tx - x, ty - y); if (d < bd) { bd = d; best = t; } }
  if (best) for (let k = 0; k < 12; k++) spawnLeaf(best);
}
cv.addEventListener("wheel", e => { e.preventDefault(); VIEWS[view].zoomUser = clamp((VIEWS[view].zoomUser || 1) * Math.exp(-e.deltaY * 0.001), ZOOM_MIN, ZOOM_MAX); }, { passive: false });
let holdYaw = null;
document.querySelectorAll(".chip[data-view]").forEach(b => b.addEventListener("click", () => setView(b.dataset.view)));
// on phones the time panel is a pill; tapping it opens the full panel, touching the island folds it again
const clockEl = document.querySelector(".clock"), clockToggle = document.getElementById("clockToggle"), clockSeason = document.getElementById("clockSeason");
function foldClock(open) { clockEl.classList.toggle("open", open); clockToggle.setAttribute("aria-expanded", String(open)); }
clockToggle.addEventListener("click", () => { if (innerWidth <= 640) foldClock(!clockEl.classList.contains("open")); });
cv.addEventListener("pointerdown", () => foldClock(false));
document.addEventListener("keydown", e => { if (e.key === "Escape") foldClock(false); });
function setSeason(v) {
  SEASON = v;
  for (const t of tris) triPrep(t, false);
  LIGHT_V++;
  applyTreeSeason();
  leaves.length = 0;
  document.querySelectorAll(".chip[data-season]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.season === v)));
  clockSeason.textContent = v[0].toUpperCase() + v.slice(1);
}
document.querySelectorAll(".chip[data-season]").forEach(b => b.addEventListener("click", () => setSeason(b.dataset.season)));
document.querySelectorAll(".chip[data-season]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.season === SEASON)));
clockSeason.textContent = SEASON[0].toUpperCase() + SEASON.slice(1);
window.__season = setSeason;
function setView(v) {
  view = v;
  document.querySelectorAll(".chip[data-view]").forEach(b => b.setAttribute("aria-pressed", b.dataset.view === v ? "true" : "false"));
}
// after letting go the island glides to a stop and stays put for a few seconds, then eases back to its home angle and position together
const HOME_YAW = Math.PI / 4, HOME_DELAY = 5000;
let releasedAt = -Infinity;
const homeYaw = y => HOME_YAW + Math.round((y - HOME_YAW) / (Math.PI * 2)) * Math.PI * 2;
function stepCamera(dt) {
  const tv = VIEWS[view], k = 1 - Math.pow(0.004, dt);
  // a press that hasn't moved yet (a click or tap) keeps the island where it is instead of starting the trip home
  const resting = (!drag || !drag.moved) && !pinch && !mpan && !camFocus.on && performance.now() - releasedAt < HOME_DELAY;
  if (resting) { cam.yaw += cam.yawV * dt; cam.yawV *= Math.pow(0.02, dt); } else if (!drag) cam.yawV = 0;
  if (!(drag && drag.moved && view === "persp") && !resting) cam.pitch = lerp(cam.pitch, tv.pitch, k);
  cam.persp = lerp(cam.persp, tv.persp, k);
  camFocus.amt = lerp(camFocus.amt, camFocus.on ? 1 : 0, 1 - Math.pow(0.02, dt));
  { const g = 1 - Math.pow(0.06, dt); camFocus.x = lerp(camFocus.x, camFocus.tx, g); camFocus.y = lerp(camFocus.y, camFocus.ty, g); camFocus.h = lerp(camFocus.h, camFocus.th, g); }
  const narrowF = W < 640, fz = 1 + (narrowF ? 2.0 : 1.7) * camFocus.amt; // about 2.7x on desktop, 3x on phones
  cam.zoom = lerp(cam.zoom, tv.zoom * (tv.zoomUser || 1) * fz, k);
  const homing = !(drag && drag.moved) && !pinch && !mpan && !resting;
  if (homing) cam.yaw = holdYaw !== null ? holdYaw : lerp(cam.yaw, homeYaw(cam.yaw), 1 - Math.pow(0.03, dt));
  if (homing || camFocus.on) { const g = 1 - Math.pow(0.03, dt); panX = lerp(panX, 0, g); panY = lerp(panY, 0, g); }
  camUpdate();
  // slide the island so the focused place sits in the middle of what the drawer leaves visible
  OX = BASE_OX + panX; OY = BASE_OY + panY;
  if (camFocus.amt > 0.001) {
    const [fx, fy] = P(camFocus.x, camFocus.y, camFocus.h), narrowF = W < 640;
    const tx = narrowF ? W / 2 : (W - Math.min(440, W)) / 2, ty = narrowF ? H * 0.13 : H * 0.56;
    OX = BASE_OX + panX + (tx - fx) * camFocus.amt; OY = BASE_OY + panY + (ty - fy) * camFocus.amt;
  }
}

const toast = document.getElementById("toast");
let toastTimer = 0;
function showToast(html) { toast.innerHTML = html; toast.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.hidden = true, 11000); }
toast.addEventListener("click", e => {
  const pr = e.target.closest("[data-proj]"); if (pr) { toast.hidden = true; openProject(pr.dataset.proj); }
  const pl = e.target.closest("[data-place]"); if (pl) { toast.hidden = true; openPlace(pl.dataset.place); }
});
// ---------- seasonal extras ----------
let sd2 = 20251; const r2 = () => (sd2 = (sd2 * 16807) % 2147483647, (sd2 - 1) / 2147483646);
function okGround(x, y) {
  if (!insideIsland(x, y, 0.9) || lakeD(x, y) < 1.45 || riverInfo(x, y)[0] < 0.45 || runwayD(x, y) < 0.5 || zenD(x, y) < 0.25 || Math.hypot(x - CAVE.x, y - CAVE.y) < 1.4) return false;
  if (MARKS.some(m => Math.hypot(m.i + 0.5 - x, m.j + 0.5 - y) < 0.8)) return false;
  CRAGS = false; const h = hf(x, y); CRAGS = true; return h > WATER_H + 0.2 && h < 4.6;
}
function scatter(n, minGap) {
  const out = [];
  for (let k = 0; k < n * 40 && out.length < n; k++) { const x = r2() * N, y = r2() * N; if (okGround(x, y) && !out.some(q => Math.hypot(q.x - x, q.y - y) < minGap) && !trees.some(t => Math.hypot(t.i - x, t.j - y) < 0.28)) out.push({ x, y, h: hf(x, y), s: r2(), a: r2() * 6.28 }); }
  return out;
}
// spring flowers
const FLOWER_COLS = [[248, 150, 190], [255, 214, 90], [250, 250, 246], [186, 140, 230], [255, 140, 110]];
const FLOWERS = scatter(90, 0.3).map(f => ({ ...f, col: FLOWER_COLS[(f.s * FLOWER_COLS.length) | 0] }));
function drawFlower(f) {
  const u = TW * cam.zoom * 0.05;
  for (let q = 0; q < 3; q++) {
    const a = f.a + q * 2.1, [x, y] = P(f.x + Math.cos(a) * 0.07, f.y + Math.sin(a) * 0.07, f.h + 0.02);
    ctx.strokeStyle = rgb(lit([92, 140, 70])); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - u * 1.2); ctx.stroke();
    ctx.fillStyle = rgb(lit(f.col)); ctx.beginPath(); ctx.arc(x, y - u * 1.3, Math.max(1.3, u * 0.55), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rgb(lit([255, 220, 120])); ctx.beginPath(); ctx.arc(x, y - u * 1.3, Math.max(0.6, u * 0.2), 0, Math.PI * 2); ctx.fill();
  }
}
// butterflies drift between flowers by day
let RWY_KEY = 0; // set each frame in renderScene so things flying over the runway draw above it
const BUTTERFLY_COLS = [[255, 170, 60], [140, 190, 255], [250, 214, 60], [240, 120, 180]];
const butterflies = Array.from({ length: 10 }, (_, k) => { const f = FLOWERS[(k * 7) % Math.max(1, FLOWERS.length)] || { x: 9, y: 12, h: 2 }; return { x: f.x, y: f.y, z: f.h + 0.5, t: null, ph: k, col: BUTTERFLY_COLS[k % 4] }; });
function stepButterflies(dt) {
  for (const b of butterflies) {
    if (!b.t || Math.hypot(b.t.x - b.x, b.t.y - b.y) < 0.15) b.t = FLOWERS[(Math.random() * FLOWERS.length) | 0] || b.t;
    if (!b.t) continue;
    const dx = b.t.x - b.x, dy = b.t.y - b.y, d = Math.hypot(dx, dy) || 1;
    b.ph += dt * 14; b.x += (dx / d * 0.45 + Math.sin(b.ph * 0.17) * 0.3) * dt; b.y += (dy / d * 0.45 + Math.cos(b.ph * 0.13) * 0.3) * dt;
    b.z = lerp(b.z, (groundAt(b.x, b.y) ?? b.t.h) + 0.45 + Math.sin(b.ph * 0.2) * 0.2, dt * 2);
  }
}
function drawButterfly(b) {
  const [x, y] = P(b.x, b.y, b.z), u = TW * cam.zoom * 0.1, w = Math.abs(Math.sin(b.ph)) * 0.9 + 0.1;
  ctx.fillStyle = rgb(lit(b.col));
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sd * u * 0.55 * w, y - u * 0.2, u * 0.6 * w, u * 0.5, sd * 0.4, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + sd * u * 0.4 * w, y + u * 0.35, u * 0.4 * w, u * 0.32, -sd * 0.3, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = rgb(lit([50, 40, 40])); ctx.fillRect(x - 0.7, y - u * 0.5, 1.4, u);
}
// autumn: fallen leaves under the trees and across the meadow, pumpkins by the buildings
const FALLEN = [];
for (const t of trees) if (t.blobs.length && t.kind !== "bush") for (let q = 0; q < 7; q++) { const a = r2() * 6.28, r = 0.15 + r2() * 0.6, x = t.i + Math.cos(a) * r, y = t.j + Math.sin(a) * r; if (insideIsland(x, y, 0.95) && lakeD(x, y) > 1.3) FALLEN.push({ x, y, h: hf(x, y), a: r2() * 6.28, b: t.blobs[q % t.blobs.length] }); }
for (const f of scatter(60, 0.2)) FALLEN.push({ ...f, b: [0, 0, 0, null] });
const LEAF_FALL_COLS = [[214, 84, 32], [232, 140, 44], [186, 54, 30], [240, 182, 58]];
function drawFallen(f) {
  const [x, y] = P(f.x, f.y, f.h + 0.015), u = TW * cam.zoom * 0.06;
  ctx.fillStyle = rgb(lit(f.b[5] || LEAF_FALL_COLS[((f.a * 10) | 0) % 4], 0.92));
  ctx.beginPath(); ctx.ellipse(x, y, u, u * 0.3, Math.sin(f.a) * 0.5, 0, Math.PI * 2); ctx.fill();
}
const PUMPKIN_SPOTS = [[16.2, 11.3, 1.1], [16.25, 11.75, 0.8], [16.0, 12.05, 0.9], [13.2, 9.35, 0.9], [13.25, 9.75, 0.7], [6.25, 14.75, 1], [6.05, 14.35, 0.8], [14.2, 6.95, 0.9]];
const PUMPKINS = PUMPKIN_SPOTS.filter(([x, y]) => insideIsland(x, y, 0.95) && hf(x, y) > WATER_H + 0.15 && lakeD(x, y) > 1.1).map(([x, y, sc], k) => ({ x, y, h: hf(x, y), sc, carved: k === 0 || isHalloween() }));
function drawPumpkin(p) {
  const [x, y, f] = P(p.x, p.y, p.h), r = TW * f * cam.zoom * 0.1 * p.sc;
  ctx.fillStyle = rgba([0, 0, 0], 0.15 * S.light); ctx.beginPath(); ctx.ellipse(x, y, r * 1.2, r * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  for (const [dx, sc, k] of [[-0.45, 0.7, 0.85], [0.45, 0.7, 0.85], [0, 0.85, 1.05]]) { ctx.fillStyle = rgb(lit([228, 118, 34], k)); ctx.beginPath(); ctx.ellipse(x + dx * r, y - r * 0.75, r * sc, r * 0.78, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = rgb(lit([92, 112, 52])); ctx.lineWidth = Math.max(1.5, r * 0.18); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y - r * 1.45); ctx.lineTo(x + r * 0.15, y - r * 1.85); ctx.stroke();
  if (p.carved) {
    const lit2 = S.light < 0.7, c = lit2 ? "rgba(255,200,90,0.95)" : "rgba(60,30,20,0.85)";
    ctx.fillStyle = c;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sd * r * 0.35, y - r * 1.05); ctx.lineTo(x + sd * r * 0.15, y - r * 0.8); ctx.lineTo(x + sd * r * 0.5, y - r * 0.8); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(x - r * 0.45, y - r * 0.55); ctx.quadraticCurveTo(x, y - r * 0.2, x + r * 0.45, y - r * 0.55); ctx.lineTo(x, y - r * 0.42); ctx.fill();
    if (lit2) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(x, y - r * 0.7, r * 2, [255, 160, 60], 0.25); ctx.restore(); }
  }
}
// winter: a Christmas tree by the cabin, lights on the eaves, skaters on the pond
const XMAS = (() => {
  const m = MARKS[0], cx = m.i + 0.5, cy = m.j + 0.5;
  for (let r = 1.3; r < 3; r += 0.2) for (let k = 0; k < 16; k++) {
    const a = Math.PI / 4 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.35, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (insideIsland(x, y, 0.9) && lakeD(x, y) > 1.35 && hf(x, y) > WATER_H + 0.2 && !trees.some(t => Math.hypot(t.i - x, t.j - y) < 0.5) && runwayD(x, y) > 0.6) return { i: x, j: y, h: hf(x, y), kind: "pine", s: 1.15, lean: 0, layers: 4, pcol: [40, 96, 64], pcol0: [40, 96, 64], blobs: [], crown: 1.6 };
  }
  return null;
})();
const BAUBLE_COLS = [[230, 50, 50], [250, 200, 60], [70, 140, 240], [240, 240, 250]];
function drawXmasTree(t) {
  drawTree(t); drawBaubles(t);
}
function drawBaubles(t) {
  const [x, y, f] = P(t.i, t.j, t.h), s = t.s * TW * f * cam.zoom, k = t.s * 2.78, L = t.layers, up = z => P(t.i, t.j, t.h + z * k);
  if (cosP < 0.35) return;
  const now = performance.now(), night = S.light < 0.7;
  for (let q = 0; q < L; q++) {
    const sp = 0.6 / L, b = up(0.12 + q * sp), w = s * (0.27 - q * (0.18 / L));
    for (let n = 0; n < 3; n++) {
      const bx = b[0] + (n - 1) * w * 0.55, by = b[1] - s * 0.03 - (n === 1 ? s * 0.04 : 0), col = BAUBLE_COLS[(q * 3 + n) % 4];
      const tw = night ? 0.6 + 0.4 * Math.sin(now * 0.004 + q * 2 + n) : 1;
      ctx.fillStyle = rgba(night ? col : lit(col), tw); ctx.beginPath(); ctx.arc(bx, by, Math.max(1.5, s * 0.028), 0, Math.PI * 2); ctx.fill();
      if (night) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(bx, by, s * 0.1, col, 0.35 * tw); ctx.restore(); }
    }
  }
  const top = up(0.12 + 0.6 + 0.36 * 3 / L + 0.04 - 0.6 / L), r = Math.max(3, s * 0.07);
  ctx.fillStyle = "#ffd75e"; ctx.beginPath();
  for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? r * 0.45 : r; ctx.lineTo(top[0] + Math.cos(a) * rr, top[1] - r * 0.4 + Math.sin(a) * rr); }
  ctx.fill();
  if (night) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(top[0], top[1] - r * 0.4, s * 0.3, [255, 220, 120], 0.5); ctx.restore(); }
}
const LIGHT_COLS = [[255, 70, 60], [80, 220, 120], [255, 210, 80], [90, 160, 255]];
function drawEaveLights() {
  const m = MARKS[0], { i, j, h } = m, zr = h + 1.08, X0 = i + 0.02, X1 = i + 1.02, Y = V[1] > 0 ? j + 0.95 : j + 0.05;
  const now = performance.now(), night = S.light < 0.7;
  for (let q = 0; q <= 12; q++) {
    const x = lerp(X0, X1, q / 12), [sx, sy] = P(x, Y, zr - Math.sin(q / 12 * Math.PI * 4) ** 2 * 0.05), col = LIGHT_COLS[q % 4];
    const tw = 0.55 + 0.45 * Math.sin(now * 0.003 + q * 1.3);
    ctx.fillStyle = rgba(col, night ? 0.5 + 0.35 * tw : 0.9); ctx.beginPath(); ctx.arc(sx, sy, Math.max(1.2, TW * cam.zoom * 0.02), 0, Math.PI * 2); ctx.fill();
    if (night) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(sx, sy, TW * cam.zoom * 0.07, col, 0.16 * tw); ctx.restore(); }
  }
}
const SKATERS = [{ off: 0, coat: [200, 50, 50], hat: [240, 240, 240] }, { off: Math.PI * 0.9, coat: [60, 110, 200], hat: [230, 180, 60] }];
function skaterPos(sk, t) { const a = t * 0.00032 + sk.off; return [LAKE.cx + Math.cos(a) * LAKE.rx * 0.42, LAKE.cy + Math.sin(2 * a) * LAKE.ry * 0.28]; }
function drawSkater(sk, t) {
  const [wx, wy] = skaterPos(sk, t), [nx, ny] = skaterPos(sk, t + 60), [x, y, f] = P(wx, wy, WATER_H), [x2] = P(nx, ny, WATER_H);
  const u = TW * f * cam.zoom * 0.2, face = x2 >= x ? 1 : -1, glide = Math.sin(t * 0.004 + sk.off);
  ctx.fillStyle = rgba([0, 0, 0], 0.15); ctx.beginPath(); ctx.ellipse(x, y, u * 0.5, u * 0.15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.scale(face, 1); ctx.rotate(0.12);
  ctx.lineCap = "round"; ctx.strokeStyle = rgb(lit([40, 40, 52])); ctx.lineWidth = Math.max(1.4, u * 0.16);
  ctx.beginPath(); ctx.moveTo(0, -u * 0.9); ctx.lineTo(-u * 0.15 + glide * u * 0.25, -u * 0.05); ctx.moveTo(0, -u * 0.9); ctx.lineTo(u * 0.2 - glide * u * 0.35, -u * 0.12 - Math.max(0, -glide) * u * 0.25); ctx.stroke();
  ctx.strokeStyle = "#c9d2dc"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-u * 0.32 + glide * u * 0.25, 0); ctx.lineTo(u * 0.05 + glide * u * 0.25, 0); ctx.stroke();
  ctx.fillStyle = rgb(lit(sk.coat)); ctx.beginPath(); ctx.ellipse(0, -u * 1.25, u * 0.28, u * 0.45, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = rgb(lit(sk.coat)); ctx.lineWidth = Math.max(1.3, u * 0.13); ctx.beginPath(); ctx.moveTo(-u * 0.15, -u * 1.45); ctx.lineTo(-u * 0.7, -u * 1.25 + glide * u * 0.1); ctx.moveTo(u * 0.15, -u * 1.45); ctx.lineTo(u * 0.7, -u * 1.6 - glide * u * 0.1); ctx.stroke();
  ctx.fillStyle = rgb(lit([238, 198, 162])); ctx.beginPath(); ctx.arc(0, -u * 1.95, u * 0.24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = rgb(lit(sk.hat)); ctx.beginPath(); ctx.arc(0, -u * 2.05, u * 0.24, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(0, -u * 2.33, u * 0.09, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = rgb(lit([250, 250, 250])); ctx.fillRect(-u * 0.24, -u * 1.75, u * 0.48, u * 0.09);
  ctx.restore();
}
// summer: birds by day, fireworks by night
const BIRDS = Array.from({ length: 7 }, (_, k) => ({ k, ox: [0, -0.5, -0.5, -1, -1, -1.5, -1.5][k], oy: [0, -0.45, 0.45, -0.9, 0.9, -1.35, 1.35][k] }));
function drawBirds(t) {
  if (S.light < 0.6) return;
  const a = t * 0.00009, R = 8.5, cx = ICX + Math.cos(a) * R, cy = ICY + Math.sin(a) * R, d = [-Math.sin(a), Math.cos(a)], nrm = [Math.cos(a), Math.sin(a)];
  ctx.strokeStyle = rgba(lit([50, 50, 62]), 0.85); ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const b of BIRDS) {
    const wx = cx + d[0] * b.ox * 0.9 + nrm[0] * b.oy * 0.6, wy = cy + d[1] * b.ox * 0.9 + nrm[1] * b.oy * 0.6, [x, y] = P(wx, wy, 14 + Math.sin(t * 0.001 + b.k) * 0.3);
    const u = TW * cam.zoom * 0.17, fl = Math.sin(t * 0.012 + b.k * 0.9) * 0.6;
    ctx.lineWidth = Math.max(1.2, u * 0.18); ctx.beginPath(); ctx.moveTo(x - u, y - u * fl); ctx.quadraticCurveTo(x - u * 0.4, y - u * 0.4, x, y); ctx.quadraticCurveTo(x + u * 0.4, y - u * 0.4, x + u, y - u * fl); ctx.stroke();
  }
}
const bursts = [];
const FW_COLS = [[255, 90, 90], [255, 210, 90], [120, 200, 255], [190, 140, 255], [140, 255, 170], [255, 150, 210]];
function stepFireworks(dt) {
  const night = clamp((0.7 - S.light) / 0.3, 0, 1);
  if ((SEASON === "summer" || isNewYear()) && night > 0.4 && !reduceMotion && bursts.length < 6 && Math.random() < dt * 0.9) {
    const a = Math.random() * 6.28, r = Math.random() * 5;
    bursts.push({ x: ICX + Math.cos(a) * r, y: ICY + Math.sin(a) * r, h0: 3, h1: 10.5 + Math.random() * 2.5, t: 0, col: FW_COLS[(Math.random() * FW_COLS.length) | 0], parts: Array.from({ length: 46 }, (_, k) => { const an = k / 46 * 6.28 + Math.random() * 0.1, sp = 0.8 + Math.random() * 0.4; return [Math.cos(an) * sp, Math.sin(an) * sp]; }) });
  }
  for (let k = bursts.length - 1; k >= 0; k--) { bursts[k].t += dt; if (bursts[k].t > 2.6) bursts.splice(k, 1); }
}
function drawFireworks() {
  if (!bursts.length) return;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (const b of bursts) {
    const rise = 0.7;
    if (b.t < rise) { const [x, y] = P(b.x, b.y, lerp(b.h0, b.h1, b.t / rise)); ctx.fillStyle = "rgba(255,230,180,0.9)"; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill(); continue; }
    const e = b.t - rise, [cx, cy] = P(b.x, b.y, b.h1), R = TW * cam.zoom * 2.3, fade = clamp(1 - e / 1.9, 0, 1);
    const d = R * (1 - Math.exp(-e * 2.6)), d0 = R * (1 - Math.exp(-Math.max(0, e - 0.12) * 2.6)), g = e * e * TW * cam.zoom * 0.35;
    ctx.strokeStyle = rgba(b.col, fade); ctx.lineWidth = Math.max(1.6, TW * cam.zoom * 0.045); ctx.lineCap = "round";
    for (const [vx, vy] of b.parts) { ctx.beginPath(); ctx.moveTo(cx + vx * d0, cy + vy * d0 + g * 0.8); ctx.lineTo(cx + vx * d, cy + vy * d + g); ctx.stroke(); }
    ctx.fillStyle = rgba([255, 255, 255], fade * 0.8);
    for (const [vx, vy] of b.parts) { ctx.beginPath(); ctx.arc(cx + vx * d, cy + vy * d + g, Math.max(0.8, TW * cam.zoom * 0.02), 0, Math.PI * 2); ctx.fill(); }
    if (e < 0.25) glow(cx, cy, R * 0.8, b.col, 0.25 * (1 - e / 0.25));
  }
  ctx.restore();
}
function seasonalItems(items, t, bias) {
  if (SEASON === "spring") { for (const f of FLOWERS) items.push([depthKey(f.x, f.y, f.h) + 0.03, () => drawFlower(f), f]); if (S.light > 0.6) for (const b of butterflies) items.push([Math.max(depthKey(b.x, b.y, b.z) + 0.4, runwayD(b.x, b.y) < 1 ? RWY_KEY + 0.02 : -1e9), () => drawButterfly(b)]); }
  if (SEASON === "autumn") { for (const f of FALLEN) items.push([depthKey(f.x, f.y, f.h) + 0.01, () => drawFallen(f), f]); for (const p of PUMPKINS) items.push([depthKey(p.x, p.y, p.h) + bias, () => drawPumpkin(p)]); }
  if (SEASON === "winter") {
    if (XMAS) items.push([depthKey(XMAS.i, XMAS.j, XMAS.h) + bias, () => drawXmasTree(XMAS)]);
    const m = MARKS[0]; items.push([depthKey(m.i + 0.5, m.j + 0.5, m.h) + bias + 0.12, drawEaveLights]);
    if (S.light > 0.55) for (const sk of SKATERS) { const [x, y] = skaterPos(sk, t); items.push([depthKey(x, y, WATER_H) + 0.08, () => drawSkater(sk, t)]); }
  }
}
// ---------- more seasonal touches ----------
function isHalloween(d = new Date()) { return d.getMonth() === 9 && d.getDate() === 31; }
function isNewYear(d = new Date()) { return (d.getMonth() === 11 && d.getDate() === 31 && hourNow >= 20) || (d.getMonth() === 0 && d.getDate() === 1 && hourNow < 1); }
const shooting = [];
let rainT = 0, rainOn = false, rainSpawn = 0, snowAmt = 0;
const rainRings = []; // where raindrops land on the pond
const rainDrops = Array.from({ length: 140 }, () => [Math.random(), Math.random(), 0.6 + Math.random() * 0.6]);
function stepSkyExtras(dt) {
  const night = clamp((0.72 - S.light) / 0.36, 0, 1);
  if (night > 0.5 && !reduceMotion && Math.random() < dt * 0.12) shooting.push({ x: 0.15 + Math.random() * 0.7, y: 0.05 + Math.random() * 0.25, a: 0.35 + Math.random() * 0.4, t: 0 });
  for (let k = shooting.length - 1; k >= 0; k--) if ((shooting[k].t += dt) > 0.9) shooting.splice(k, 1);
  // spring showers: rain for a while, then it clears
  rainT += dt;
  if (SEASON === "spring" && !reduceMotion) { const c = rainT % 60; rainOn = c > 40 && c < 52; }
  else rainOn = false;
  // winter snows in spells: about half of each minute, easing in and out
  { const c = rainT % 60, want = SEASON === "winter" && c > 5 && c < 35 ? 1 : 0; snowAmt += clamp(want - snowAmt, -dt / 4, dt / 4); }
  if (rainOn) for (rainSpawn += dt * 9; rainSpawn >= 1; rainSpawn--) {
    for (let n = 0; n < 6; n++) { const x = LAKE.cx + (Math.random() * 2 - 1) * LAKE.rx, y = LAKE.cy + (Math.random() * 2 - 1) * LAKE.ry; if (inPond(x, y, 0.9)) { rainRings.push({ x, y, q: 0 }); break; } }
  }
  for (let k = rainRings.length - 1; k >= 0; k--) if ((rainRings[k].q += dt * 0.6) >= 1) rainRings.splice(k, 1);
  if (SEASON === "winter") stepSmoke(dt);
}
function drawSkyExtras(t, night) {
  // northern lights on winter nights
  if (SEASON === "winter" && night > 0.2 && !GL.on) { // (the WebGL sky draws its own)
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (let b = 0; b < 3; b++) {
      const base = H * (0.16 + b * 0.06), col = b === 1 ? [150, 110, 255] : [80, 255, 170];
      ctx.beginPath();
      for (let k = 0; k <= 40; k++) { const x = W * (-0.05 + k / 40 * 1.1), y = base + Math.sin(k * 0.35 + t * 0.0004 * (b + 1) + b) * H * 0.03; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      for (let k = 40; k >= 0; k--) { const x = W * (-0.05 + k / 40 * 1.1), y = base + Math.sin(k * 0.35 + t * 0.0004 * (b + 1) + b) * H * 0.03 + H * (0.12 + 0.04 * Math.sin(k * 0.5 + t * 0.0007)); ctx.lineTo(x, y); }
      const g = ctx.createLinearGradient(0, base, 0, base + H * 0.16); g.addColorStop(0, rgba(col, 0)); g.addColorStop(0.35, rgba(col, 0.16 * night)); g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g; ctx.fill();
    }
    ctx.restore();
  }
  // shooting stars
  for (const sh of shooting) {
    const p = sh.t / 0.9, x = (sh.x + Math.cos(sh.a) * p * 0.25) * W, y = (sh.y + Math.sin(sh.a) * p * 0.25) * H, L = 60 * (1 - Math.abs(p - 0.5));
    const g = ctx.createLinearGradient(x, y, x - Math.cos(sh.a) * L, y - Math.sin(sh.a) * L); g.addColorStop(0, `rgba(255,255,240,${0.9 * night})`); g.addColorStop(1, "rgba(255,255,240,0)");
    ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(sh.a) * L, y - Math.sin(sh.a) * L); ctx.stroke();
  }
  // Santa crosses the winter night sky now and then
  if (SEASON === "winter" && night > 0.5) {
    const cyc = (t / 1000) % 45, p = cyc / 9;
    if (p < 1) drawSanta(W * (-0.15 + p * 1.3), H * (0.28 - Math.sin(p * Math.PI) * 0.12), t);
  }
}
function drawSanta(x, y, t) {
  const u = Math.max(6, TW * 0.22), bob = Math.sin(t * 0.008) * u * 0.3;
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = "rgba(230,200,140,0.8)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(u * 1.2, -u * 0.3); ctx.lineTo(u * 9.5, -u * 0.6 + bob); ctx.stroke();
  for (let k = 0; k < 4; k++) {
    const rx = u * (3 + k * 2), ry = -u * 0.7 + bob * (0.5 + k * 0.2) + Math.sin(t * 0.01 + k) * u * 0.2, lg = Math.sin(t * 0.02 + k) * u * 0.35;
    ctx.fillStyle = "#8a5a3a"; ctx.beginPath(); ctx.ellipse(rx, ry, u * 0.8, u * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(rx + u * 0.85, ry - u * 0.4, u * 0.28, u * 0.2, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a5a3a"; ctx.lineWidth = Math.max(1, u * 0.15); ctx.beginPath(); ctx.moveTo(rx - u * 0.5, ry); ctx.lineTo(rx - u * 0.7 - lg, ry + u * 0.6); ctx.moveTo(rx + u * 0.5, ry); ctx.lineTo(rx + u * 0.7 + lg, ry + u * 0.6); ctx.stroke();
    ctx.strokeStyle = "#d8c8a8"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(rx + u * 0.9, ry - u * 0.55); ctx.lineTo(rx + u * 0.75, ry - u * 0.95); ctx.moveTo(rx + u * 0.9, ry - u * 0.55); ctx.lineTo(rx + u * 1.15, ry - u * 0.9); ctx.stroke();
    if (k === 3) { ctx.fillStyle = "#ff4a3a"; ctx.beginPath(); ctx.arc(rx + u * 1.12, ry - u * 0.38, u * 0.12, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.fillStyle = "#c8322a"; ctx.beginPath(); ctx.moveTo(-u * 1.4, -u * 0.2); ctx.lineTo(u * 1.4, -u * 0.2); ctx.quadraticCurveTo(u * 1.6, u * 0.5, u * 0.8, u * 0.6); ctx.lineTo(-u * 1.2, u * 0.6); ctx.quadraticCurveTo(-u * 1.8, u * 0.3, -u * 1.4, -u * 0.2); ctx.fill();
  ctx.strokeStyle = "#e8c060"; ctx.lineWidth = Math.max(1, u * 0.12); ctx.beginPath(); ctx.moveTo(-u * 1.6, u * 0.85); ctx.quadraticCurveTo(0, u * 1.0, u * 1.7, u * 0.7); ctx.stroke();
  ctx.fillStyle = "#c8322a"; ctx.beginPath(); ctx.arc(0, -u * 0.55, u * 0.45, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f0d0b0"; ctx.beginPath(); ctx.arc(u * 0.05, -u * 1.1, u * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(u * 0.12, -u * 0.92, u * 0.25, 0, Math.PI); ctx.fill();
  ctx.fillStyle = "#c8322a"; ctx.beginPath(); ctx.moveTo(-u * 0.3, -u * 1.25); ctx.lineTo(u * 0.35, -u * 1.25); ctx.lineTo(-u * 0.55, -u * 1.75); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(-u * 0.58, -u * 1.75, u * 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6a4a2a"; ctx.beginPath(); ctx.ellipse(-u * 0.9, -u * 0.45, u * 0.45, u * 0.38, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawRain() {
  if (SEASON === "winter" && !reduceMotion && snowAmt > 0) drawSnowfall();
  if (!rainOn) return;
  ctx.save(); ctx.strokeStyle = rgba(lit([210, 225, 240]), 0.45); ctx.lineWidth = 1;
  const now = performance.now();
  ctx.beginPath();
  for (const [rx, ry, sp] of rainDrops) { const y = ((ry + now * 0.0009 * sp) % 1) * H, x = (rx * W + y * 0.18) % W; ctx.moveTo(x, y); ctx.lineTo(x - 14 * 0.18, y - 14); }
  ctx.stroke(); ctx.fillStyle = "rgba(120,130,150,0.08)"; ctx.fillRect(0, 0, W, H); ctx.restore();
}
// winter: soft snow drifting down across the whole sky, nearer flakes a little bigger and faster
function drawSnowfall() {
  const now = performance.now(), u = Math.min(W, H) / 800;
  ctx.save(); ctx.fillStyle = rgba(lit([248, 250, 255]), 0.8);
  ctx.beginPath();
  const n = Math.round(rainDrops.length * snowAmt);
  for (let k = 0; k < n; k++) {
    const [rx, ry, sp] = rainDrops[k], y = ((ry + now * 0.00005 * sp) % 1) * (H + 20) - 10, x = ((rx * W + Math.sin(now * 0.0006 * sp + rx * 40) * 18 * sp + y * 0.05) % W + W) % W, r = (0.9 + (sp - 0.6) * 2) * Math.max(1, u * 1.4);
    ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2);
  }
  ctx.fill(); ctx.restore();
}
// winter: a snowman and chimney smoke
const SNOWMAN = (() => {
  // the most open patch of ground on the front half of the island, away from trees and landmarks
  const blockers = [...trees.map(t => [t.i, t.j]), ...MARKS.map(m => [m.i + 0.5, m.j + 0.5]), ...STONES.map(s => [s.x, s.y]), [XMAS.x, XMAS.y], [DOCK.x, DOCK.y]];
  let best = null, bestD = 0;
  for (let x = 4; x <= 17; x += 0.25) for (let y = 4; y <= 17; y += 0.25) {
    if (x + y < 20 || !okGround(x, y)) continue;
    let d = 9; for (const [bx, by] of blockers) { const q = Math.hypot(bx - x, by - y) * ((bx + by > x + y) ? 0.6 : 1); if (q < d) d = q; }
    if (d > bestD) { bestD = d; best = { x, y, h: hf(x, y) }; }
  }
  return best;
})();
function drawSnowman(sm) {
  const [x, y, f] = P(sm.x, sm.y, sm.h), u = TW * f * cam.zoom * 0.16;
  ctx.fillStyle = rgba([0, 0, 0], 0.12 * S.light); ctx.beginPath(); ctx.ellipse(x, y, u * 1.4, u * 0.45, 0, 0, Math.PI * 2); ctx.fill();
  for (const [cy, r] of [[-1.0, 1.05], [-2.55, 0.78], [-3.7, 0.55]]) { ctx.fillStyle = rgb(lit([246, 248, 252])); ctx.beginPath(); ctx.arc(x, y + cy * u, r * u, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = rgb(lit([214, 222, 234])); ctx.beginPath(); ctx.arc(x + r * u * 0.25, y + cy * u + r * u * 0.25, r * u * 0.7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = rgb(lit([246, 248, 252])); ctx.beginPath(); ctx.arc(x - r * u * 0.1, y + cy * u - r * u * 0.1, r * u * 0.78, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = rgb(lit([30, 30, 36])); ctx.fillRect(x - u * 0.55, y - u * 4.3, u * 1.1, u * 0.12); ctx.fillRect(x - u * 0.38, y - u * 5.0, u * 0.76, u * 0.72);
  ctx.fillStyle = rgb(lit([200, 50, 50])); ctx.fillRect(x - u * 0.38, y - u * 4.42, u * 0.76, u * 0.14);
  ctx.fillStyle = rgb(lit([30, 30, 36])); for (const dx of [-0.2, 0.2]) { ctx.beginPath(); ctx.arc(x + dx * u, y - u * 3.8, u * 0.08, 0, Math.PI * 2); ctx.fill(); }
  for (const dy of [-2.8, -2.45, -2.1]) { ctx.beginPath(); ctx.arc(x, y + dy * u, u * 0.08, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = rgb(lit([240, 130, 40])); ctx.beginPath(); ctx.moveTo(x, y - u * 3.68); ctx.lineTo(x + u * 0.65, y - u * 3.6); ctx.lineTo(x, y - u * 3.52); ctx.fill();
  ctx.strokeStyle = rgb(lit([100, 70, 50])); ctx.lineWidth = Math.max(1, u * 0.12); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - u * 0.7, y - u * 2.6); ctx.lineTo(x - u * 1.7, y - u * 3.2); ctx.lineTo(x - u * 1.9, y - u * 3.5); ctx.moveTo(x + u * 0.7, y - u * 2.6); ctx.lineTo(x + u * 1.6, y - u * 3.1); ctx.stroke();
  ctx.strokeStyle = rgb(lit([200, 50, 50])); ctx.lineWidth = Math.max(1.5, u * 0.25); ctx.beginPath(); ctx.moveTo(x - u * 0.55, y - u * 3.2); ctx.lineTo(x + u * 0.55, y - u * 3.2); ctx.lineTo(x + u * 0.45, y - u * 2.6); ctx.stroke();
}
const CHIMNEY = (() => { const m = MARKS[0]; return { x: m.i + 0.78, y: m.j + 0.35, z0: m.h + 1.35, z1: m.h + 2.05 }; })();
const smoke = [];
function stepSmoke(dt) {
  if (Math.random() < dt * 2.2 && smoke.length < 20) smoke.push({ x: CHIMNEY.x, y: CHIMNEY.y, z: CHIMNEY.z1, t: 0, dx: (Math.random() - 0.5) * 0.1 });
  for (let k = smoke.length - 1; k >= 0; k--) { const p = smoke[k]; p.t += dt; p.z += dt * 0.45; p.x += dt * (0.12 + p.dx); p.y -= dt * 0.05; if (p.t > 4.5) smoke.splice(k, 1); }
}
function drawChimney() { drawChimneyBox(); for (const p of smoke) { const [x, y] = P(p.x, p.y, p.z), r = TW * cam.zoom * (0.06 + p.t * 0.05); ctx.fillStyle = rgba(lit([230, 232, 236]), 0.45 * (1 - p.t / 4.5)); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); } }
// one puff of smoke with a soft edge
function drawPuff(p) {
  const [x, y] = P(p.x, p.y, p.z), r = TW * cam.zoom * (0.09 + p.t * 0.075), c = lit([236, 238, 242]), g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, 0.6 * Math.min(1, p.t * 3) * (1 - p.t / 4.5))); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function drawChimneyBox() {
  const c = CHIMNEY;
  box(c.x - 0.08, c.y - 0.08, c.x + 0.08, c.y + 0.08, c.z0, c.z1, [150, 90, 70]);
  box(c.x - 0.1, c.y - 0.1, c.x + 0.1, c.y + 0.1, c.z1 - 0.02, c.z1 + 0.05, [244, 246, 250]);
}
// spring: petals on the pond and a duck family
const POND_PETALS = Array.from({ length: 26 }, (_, k) => ({ a: r2() * 6.28, r: Math.sqrt(r2()) * 0.85, rot: r2() * 6.28, sp: 0.02 + r2() * 0.03, col: [[248, 196, 210], [252, 220, 230], [242, 174, 196]][k % 3] }));
function drawPondPetal(pt, t) {
  const a = pt.a + t * 0.00002 * (pt.sp * 40), x = LAKE.cx + Math.cos(a) * pt.r * LAKE.rx * 0.8, y = LAKE.cy + Math.sin(a) * pt.r * LAKE.ry * 0.8;
  if (lakeD(x, y) > 0.75) return;
  const [sx, sy] = P(x, y, WATER_H + 0.01), u = TW * cam.zoom * 0.045;
  ctx.fillStyle = rgba(lit(pt.col), 0.95); ctx.beginPath(); ctx.ellipse(sx, sy, u, u * 0.45, pt.rot + t * 0.0002, 0, Math.PI * 2); ctx.fill();
}
const DUCKS = Array.from({ length: 5 }, (_, k) => ({ k, lag: k === 0 ? 0 : 0.22 + k * 0.16 }));
function duckPos(d, t) { const a = t * 0.00012 - d.lag; return [LAKE.cx + Math.cos(a) * LAKE.rx * 0.55, LAKE.cy + Math.sin(a) * LAKE.ry * 0.5, a]; }
function drawDuck(d, t) {
  const [wx, wy, a] = duckPos(d, t), [x, y, f] = P(wx, wy, WATER_H), nx = P(wx - Math.sin(a) * 0.2, wy + Math.cos(a) * 0.2, WATER_H)[0], face = nx >= x ? 1 : -1;
  const u = TW * f * cam.zoom * (d.k === 0 ? 0.18 : 0.1), body = d.k === 0 ? [236, 232, 220] : [246, 214, 90];
  ctx.save(); ctx.translate(x, y + Math.sin(t * 0.004 + d.k) * u * 0.08); ctx.scale(face, 1);
  ctx.fillStyle = rgba([255, 255, 255], 0.25); ctx.beginPath(); ctx.ellipse(0, 0, u * 1.3, u * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = rgb(lit(body)); ctx.beginPath(); ctx.ellipse(0, -u * 0.35, u, u * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(u * 0.7, -u * 1.0, u * 0.42, 0, Math.PI * 2); ctx.fill();
  if (d.k === 0) { ctx.fillStyle = rgb(lit([60, 130, 80])); ctx.beginPath(); ctx.arc(u * 0.7, -u * 1.0, u * 0.42, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = rgb(lit([240, 150, 40])); ctx.beginPath(); ctx.moveTo(u * 1.05, -u * 1.05); ctx.lineTo(u * 1.45, -u * 0.95); ctx.lineTo(u * 1.05, -u * 0.85); ctx.fill();
  ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(u * 0.82, -u * 1.1, Math.max(0.7, u * 0.07), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// summer: floating lanterns at night, someone fishing off the dock, a kite
const LANTERNS = Array.from({ length: 9 }, () => ({ a: r2() * 6.28, r: 0.2 + r2() * 0.6, sp: 0.4 + r2() }));
function drawPondLantern(l, t) {
  const a = l.a + t * 0.00003 * l.sp, x = LAKE.cx + Math.cos(a) * l.r * LAKE.rx * 0.8, y = LAKE.cy + Math.sin(a) * l.r * LAKE.ry * 0.8;
  if (lakeD(x, y) > 0.7) return;
  const [sx, sy] = P(x, y, WATER_H), u = TW * cam.zoom * 0.07;
  ctx.fillStyle = rgb(lit([110, 70, 50])); ctx.fillRect(sx - u * 0.6, sy - u * 0.25, u * 1.2, u * 0.3);
  ctx.fillStyle = "rgba(255,196,110,0.95)"; ctx.fillRect(sx - u * 0.45, sy - u * 1.15, u * 0.9, u * 0.95);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(sx, sy - u * 0.6, u * 4, [255, 170, 80], 0.35); glow(sx, sy + u * 0.6, u * 3, [255, 170, 80], 0.15); ctx.restore();
}
function drawFisher(t) {
  const { x, y, ax, ay } = DOCK, ex = x + ax * 1.1, ey = y + ay * 1.1, [sx, sy, f] = P(ex, ey, WATER_H + 0.14), u = TW * f * cam.zoom * 0.2;
  const tip = P(ex + ax * 0.9, ey + ay * 0.9, WATER_H + 0.9), bob = P(ex + ax * 1.3, ey + ay * 1.3, WATER_H);
  const by = bob[1] + Math.sin(t * 0.003) * 1.5;
  ctx.lineCap = "round";
  ctx.strokeStyle = rgb(lit([60, 70, 100])); ctx.lineWidth = Math.max(1.5, u * 0.16); ctx.beginPath(); ctx.moveTo(sx, sy - u * 0.15); ctx.lineTo(sx + (tip[0] - sx) * 0.12, sy + u * 0.45); ctx.stroke();
  ctx.fillStyle = rgb(lit([90, 150, 200])); ctx.beginPath(); ctx.ellipse(sx, sy - u * 0.55, u * 0.28, u * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = rgb(lit([238, 198, 162])); ctx.beginPath(); ctx.arc(sx, sy - u * 1.15, u * 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = rgb(lit([230, 200, 120])); ctx.beginPath(); ctx.ellipse(sx, sy - u * 1.28, u * 0.42, u * 0.1, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(sx, sy - u * 1.3, u * 0.2, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = rgb(lit([110, 80, 50])); ctx.lineWidth = Math.max(1, u * 0.07); ctx.beginPath(); ctx.moveTo(sx, sy - u * 0.6); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
  ctx.strokeStyle = "rgba(240,240,240,0.7)"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.quadraticCurveTo((tip[0] + bob[0]) / 2, (tip[1] + by) / 2 + 6, bob[0], by); ctx.stroke();
  ctx.fillStyle = "#e33"; ctx.beginPath(); ctx.arc(bob[0], by, Math.max(1.3, u * 0.08), 0, Math.PI * 2); ctx.fill();
}
const KITE = (() => { const c = scatter(1, 0)[0] || { x: 6, y: 13, h: 2 }; for (let r = 0; r < 3; r += 0.3) for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28, x = 6.4 + Math.cos(a) * r, y = 13.2 + Math.sin(a) * r; if (okGround(x, y) && !trees.some(t => Math.hypot(t.i - x, t.j - y) < 0.4)) return { x, y, h: hf(x, y) }; } return c; })();
function drawKiteFlyer(t) {
  const k = KITE, [sx, sy, f] = P(k.x, k.y, k.h), u = TW * f * cam.zoom * 0.17;
  ctx.fillStyle = rgb(lit([60, 60, 80])); ctx.fillRect(sx - u * 0.18, sy - u * 0.7, u * 0.12, u * 0.7); ctx.fillRect(sx + u * 0.06, sy - u * 0.7, u * 0.12, u * 0.7);
  ctx.fillStyle = rgb(lit([240, 200, 60])); ctx.beginPath(); ctx.ellipse(sx, sy - u * 1.1, u * 0.3, u * 0.45, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = rgb(lit([238, 198, 162])); ctx.beginPath(); ctx.arc(sx, sy - u * 1.75, u * 0.24, 0, Math.PI * 2); ctx.fill();
  const hand = [sx + u * 0.35, sy - u * 1.4];
  const kx = k.x - 1.6 + Math.sin(t * 0.0006) * 0.5, ky = k.y - 1.8 + Math.cos(t * 0.0005) * 0.4, [kxs, kys] = P(kx, ky, k.h + 6 + Math.sin(t * 0.0011) * 0.5), ks = TW * cam.zoom * 0.3, rot = Math.sin(t * 0.0013) * 0.25;
  ctx.strokeStyle = "rgba(250,250,250,0.6)"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(hand[0], hand[1]); ctx.quadraticCurveTo((hand[0] + kxs) / 2 + 20, (hand[1] + kys) / 2 + 10, kxs, kys + ks * 0.6); ctx.stroke();
  ctx.save(); ctx.translate(kxs, kys); ctx.rotate(rot);
  ctx.fillStyle = rgb(lit([220, 60, 60])); ctx.beginPath(); ctx.moveTo(0, -ks * 0.7); ctx.lineTo(ks * 0.45, 0); ctx.lineTo(0, ks * 0.6); ctx.lineTo(-ks * 0.45, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = rgb(lit([250, 210, 70])); ctx.beginPath(); ctx.moveTo(0, -ks * 0.7); ctx.lineTo(ks * 0.45, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, ks * 0.6); ctx.lineTo(-ks * 0.45, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgb(lit([60, 120, 220])); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, ks * 0.6); for (let q = 1; q <= 6; q++) ctx.lineTo(Math.sin(t * 0.006 + q) * ks * 0.15, ks * (0.6 + q * 0.18)); ctx.stroke();
  ctx.restore();
}
// autumn: a scarecrow and mushrooms
const SCARECROW = SNOWMAN ? { ...SNOWMAN } : null; // same open patch the snowman uses in winter
function drawScarecrow(sc, t) {
  const [x, y, f] = P(sc.x, sc.y, sc.h), u = TW * f * cam.zoom * 0.15, sway = Math.sin(t * 0.0015) * u * 0.15;
  ctx.strokeStyle = rgb(lit([110, 80, 50])); ctx.lineWidth = Math.max(1.5, u * 0.22); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - u * 4.2); ctx.moveTo(x - u * 1.8, y - u * 3.0 + sway); ctx.lineTo(x + u * 1.8, y - u * 3.0 - sway); ctx.stroke();
  ctx.fillStyle = rgb(lit([120, 150, 90])); ctx.fillRect(x - u * 0.7, y - u * 3.3, u * 1.4, u * 1.7);
  ctx.fillStyle = rgb(lit([200, 120, 60])); ctx.fillRect(x - u * 1.7, y - u * 3.25 + sway, u * 1.0, u * 0.5); ctx.fillRect(x + u * 0.7, y - u * 3.25 - sway, u * 1.0, u * 0.5);
  ctx.fillStyle = rgb(lit([236, 200, 110])); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sd * u * 1.75, y - u * 3.1); ctx.lineTo(x + sd * u * 2.1, y - u * 3.3); ctx.lineTo(x + sd * u * 2.1, y - u * 2.9); ctx.fill(); }
  ctx.fillStyle = rgb(lit([236, 214, 170])); ctx.beginPath(); ctx.arc(x, y - u * 3.85, u * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = rgb(lit([140, 100, 60])); ctx.beginPath(); ctx.ellipse(x, y - u * 4.3, u * 1.1, u * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - u * 0.5, y - u * 4.3); ctx.lineTo(x, y - u * 5.1); ctx.lineTo(x + u * 0.5, y - u * 4.3); ctx.fill();
  ctx.fillStyle = "#333"; for (const dx of [-0.2, 0.2]) { ctx.beginPath(); ctx.arc(x + dx * u, y - u * 3.95, u * 0.08, 0, Math.PI * 2); ctx.fill(); }
}
const MUSHROOMS = [];
for (const t of trees) if (t.h < 4.5 && r2() < 0.25) for (let q = 0; q < 3; q++) { const a = r2() * 6.28, r = 0.2 + r2() * 0.25, x = t.i + Math.cos(a) * r, y = t.j + Math.sin(a) * r; if (insideIsland(x, y, 0.95) && lakeD(x, y) > 1.3) MUSHROOMS.push({ x, y, h: hf(x, y), s: 0.7 + r2() * 0.6, red: r2() < 0.6 }); }
function drawMushroom(m) {
  const [x, y] = P(m.x, m.y, m.h), u = TW * cam.zoom * 0.05 * m.s;
  ctx.fillStyle = rgb(lit([240, 230, 210])); ctx.fillRect(x - u * 0.25, y - u * 1.0, u * 0.5, u);
  ctx.fillStyle = rgb(lit(m.red ? [210, 50, 40] : [180, 130, 80])); ctx.beginPath(); ctx.ellipse(x, y - u, u * 0.85, u * 0.6, 0, Math.PI, 0); ctx.fill();
  if (m.red) { ctx.fillStyle = rgb(lit([250, 250, 250])); for (const dx of [-0.35, 0.25]) { ctx.beginPath(); ctx.arc(x + dx * u, y - u * 1.25, u * 0.13, 0, Math.PI * 2); ctx.fill(); } }
}
function moreSeasonalItems(items, t, bias) {
  if (SEASON === "winter") {
    if (SNOWMAN) items.push([depthKey(SNOWMAN.x, SNOWMAN.y, SNOWMAN.h) + bias, () => drawSnowman(SNOWMAN), SNOWMAN]);
    const m = MARKS[0]; items.push([depthKey(m.i + 0.5, m.j + 0.5, m.h) + bias + 0.13, drawChimney]);
  }
  if (SEASON === "spring") {
    for (const pt of POND_PETALS) items.push([depthKey(LAKE.cx, LAKE.cy, WATER_H) + 0.02, () => drawPondPetal(pt, t)]);
  }
  if (SEASON === "summer") {
    if (S.light < 0.6) for (const l of LANTERNS) items.push([depthKey(LAKE.cx, LAKE.cy, WATER_H) + 0.06, () => drawPondLantern(l, t)]);
    if (S.light > 0.55 && KITE) items.push([depthKey(KITE.x, KITE.y, KITE.h) + bias, () => drawKiteFlyer(t)]);
  }
  if (SEASON === "autumn") {
    if (SCARECROW) items.push([depthKey(SCARECROW.x, SCARECROW.y, SCARECROW.h) + bias, () => drawScarecrow(SCARECROW, t)]);
    for (const mu of MUSHROOMS) items.push([depthKey(mu.x, mu.y, mu.h) + 0.05, () => drawMushroom(mu), mu]);
  }
}
function stepSeasonal(dt) {
  stepSkyExtras(dt); if (SEASON === "autumn") stepBears(dt); if (SEASON === "winter") stepBears(dt, reindeer, 0.45); if (SEASON === "spring") stepBears(dt, rabbits, 0.7); if (SEASON === "summer") stepDeer(dt); if (SEASON === "spring") stepButterflies(dt); stepFireworks(dt); }
// ---------- loop ----------
let dirty = true, last = performance.now(), clockTick = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (tween) { const p = clamp((now - tween.t0) / tween.dur, 0, 1), e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2; setHour(tween.from + tween.d * e); if (p >= 1) { const fin = tween.done; tween = null; fin && fin(); } }
  else if (live && (clockTick += dt) > 20) { clockTick = 0; setHour(localHour()); }
  else if (!live && now - lastScrub > 50000) {
    // 50s after the visitor last scrubbed, time-lapse forward to their real time, then follow the clock again
    const ahead = ((localHour() - hourNow) % 24 + 24) % 24;
    tween = { from: hourNow, d: ahead, t0: now, dur: reduceMotion ? 1 : clamp(ahead * 450, 2500, 9000), done: () => { live = true; } };
  }
  if (dirty) { sunUpdate(); LIGHT_V++; dirty = false; }
  stepCamera(dt);
  adaptRes(now);
  stepKoi(reduceMotion ? dt * 0.4 : dt); stepLeaves(dt); stepFoxes(dt); stepSwing(now, dt); stepPlane(dt); stepSeasonal(dt);
  if (GL.on) glRender(now);
  else {
    treeCacheKey();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawSky(now); drawFireworks(); renderScene(now);
    if (SEASON === "summer") drawBirds(now);
    drawLeaves(); drawNightLights(now); drawRain();
  }
  placeTags();
  requestAnimationFrame(frame);
}
window.__setHour = h => { live = false; setHour(h); };
window.__cam = (v, yaw) => { setView(v); if (yaw !== undefined) { cam.yaw = yaw; holdYaw = yaw; } const tv = VIEWS[v]; cam.pitch = tv.pitch; cam.persp = tv.persp; cam.zoom = tv.zoom; };
window.__fly = t => { plane.mode = "flying"; plane.t = t; };
addEventListener("resize", resize);
resize(); camUpdate(); setHour(localHour());
for (let k = 0; k < 25; k++) spawnLeaf();
requestAnimationFrame(frame);
})();
