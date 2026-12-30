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
// The bank in front of the pond and the cut for the steps came after the wood was planted, so they are left out while
// trees and flowers pick their spots.
let NEWLAND = true;
const rimR = a => 8.7 + 0.7 * Math.sin(3 * a + 1) + 0.35 * Math.sin(5 * a + 2) + (NEWLAND ? 1.05 * Math.exp(-((((a - 0.76) % 6.2832 + 9.4248) % 6.2832 - 3.1416) ** 2) / 0.194) : 0);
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
// the little pond lies down on the meadow below the desk, well in from the island's edge and on level ground of its own
const MINI = { x: 6.45, y: 2.6, r: 0.4 };
MINI.lie = hRaw(MINI.x, MINI.y); MINI.h = MINI.lie + 0.04;
// zen garden on the right of the island
const ZEN = { x0: 14.3, x1: 16.2, y0: 5.4, y1: 6.9 };
ZEN.cx = (ZEN.x0 + ZEN.x1) / 2; ZEN.cy = (ZEN.y0 + ZEN.y1) / 2; ZEN.h = hRaw(ZEN.cx, ZEN.cy);
// the sand's free outline: how far it reaches at angle a, and how far outside it a spot is
const zenR = a => { const c = Math.abs(Math.cos(a)) / 0.99, d = Math.abs(Math.sin(a)) / 0.79; return Math.pow(c ** 2.5 + d ** 2.5, -0.4) * (0.965 + 0.05 * Math.sin(a * 2 + 0.6) + 0.045 * Math.sin(a * 3 + 2.1) + 0.02 * Math.sin(a * 5)); };
const zenOut = (x, y) => Math.hypot(x - ZEN.cx, y - ZEN.cy) - zenR(Math.atan2(y - ZEN.cy, x - ZEN.cx));
const zenD = (x, y) => Math.hypot(Math.max(ZEN.x0 - x, 0, x - ZEN.x1), Math.max(ZEN.y0 - y, 0, y - ZEN.y1));
// a trail sweeps in from the grass by the cabin and forks: level on to the pavilion, or up a flight of logs to the gate
const bez = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
// (stepping stones once ran along this line; trees still keep off it, so the wood stays as it was planted)
const STONE_A = [15.0, 11.0], STONE_C = [15.0, 9.4], STONE_B = [13.05, 9.75];
const sampleBez = (a, c, b, n) => Array.from({ length: n + 1 }, (_, k) => bez(a, c, b, k / n));
const STONE_LINE = sampleBez(STONE_A, STONE_C, STONE_B, 40);
const lineD = (L, x, y) => { let d = 1e9; for (const q of L) d = Math.min(d, Math.hypot(q[0] - x, q[1] - y)); return d; };
const CLIMB = (() => {
  const K = [[15.05, 9.72], [14.5, 9.5], [13.98, 9.25], [13.66, 8.95], [13.36, 8.62], [13.02, 8.28], [12.68, 8.04], [12.38, 7.86], [12.06, 7.66], [11.8, 7.42], [11.55, 7.12], [11.5, 6.72]], pts = [];
  const at = (q, t, c) => { const [a, b, d, e] = [-1, 0, 1, 2].map(o => K[clamp(q + o, 0, K.length - 1)][c]); return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); };
  for (let q = 0; q < K.length - 1; q++) for (let k = 0; k < 14; k++) pts.push([at(q, k / 14, 0), at(q, k / 14, 1), 0]);
  pts.push([...K[K.length - 1], 0]); let len = 0; for (let k = 1; k < pts.length; k++) pts[k][2] = len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
  return { pts, len, knee: pts[28][2], h0: hRaw(...K[0]), hk: hRaw(...K[2]), h1: MARKS[2].flat, top: 0.34 };
})();
// how high the path is, s along it: nearly level over the grass, then from the knee a steady climb; the last stretch,
// under the gate, is level again
const climbH = s => s < CLIMB.knee ? lerp(CLIMB.h0, CLIMB.hk, clamp(s / CLIMB.knee, 0, 1)) : lerp(CLIMB.hk, CLIMB.h1, clamp((s - CLIMB.knee) / (CLIMB.len - CLIMB.top - CLIMB.knee), 0, 1));
function climbAt(x, y) { let d = 1e9, s = 0; if (x < 10.6 || x > 15.8 || y < 5.8 || y > 10.8) return [9, 0]; for (const p of CLIMB.pts) { const q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; s = p[2]; } } return [d, s]; }
// beside the pavilion the ground drops away from the trail, so a dry stone wall holds that side up. wallK says how much
// of the wall there is s along the trail, sideOf which side of the trail a point is on (below 0: the pavilion's)
const WALL = [1.22, 2.95], WALL_D = 0.345, wallK = s => smooth(WALL[0] - 0.12, WALL[0] + 0.1, s) * smooth(WALL[1] + 0.25, WALL[1] - 0.05, s);
const sideOf = (x, y, s) => { const [tx, ty, a] = trailAt(s); return (ty - y) * -Math.cos(a) - (x - tx) * Math.sin(a); };
// the fork to the pavilion: a short earth path off the trail, easing down to the foot of the pavilion's steps
const SPUR = sampleBez([14.3, 9.42], [13.72, 9.68], [13.14, 9.5], 24);
function spurAt(x, y) { let d = 1e9, u = 0; if (x < 12.4 || x > 15 || y < 8.8 || y > 10.3) return [9, 0]; SPUR.forEach((p, k) => { const q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; u = k / 24; } }); return [d, u]; }
const SPUR_H = climbH(climbAt(...SPUR[0])[1]) - 0.1, spurH = u => lerp(SPUR_H, MARKS[1].flat - 0.14, smooth(0.08, 0.86, u));
const pathD = (x, y) => Math.min(climbAt(x, y)[0], spurAt(x, y)[0] + 0.06); // how far the nearest path is
function hf(x, y) {
  let h = hRaw(x, y);
  { const d = Math.hypot(x - CAVE.x, y - CAVE.y); if (d < 2.0) h = lerp(h, CAVE.h, smooth(2.0, 1.45, d)); }
  { const d = zenD(x, y); if (d < 1.1) { h = lerp(h, ZEN.h, smooth(1.1, 0.5, d)); } }
  const rw = runwayD(x, y); if (rw < 1.5) h = lerp(h, RUNWAY.h, smooth(1.5, 0.8, rw));
  for (const m of MARKS) { const d = Math.hypot(x - m.i - 0.5, y - m.j - 0.5); if (d < 1.05) h = lerp(h, m.flat, smooth(1.05, 0.6, d)); }
  if (NEWLAND) {
    { const d = Math.hypot(x - MINI.x, y - MINI.y); if (d < 1.15) h = lerp(h, MINI.lie, smooth(1.15, 0.6, d)); }
    const [d, s] = climbAt(x, y), [e, u] = spurAt(x, y);
    const w = d < 0.78 && wallK(s) > 0 && sideOf(x, y, s) < 0 ? wallK(s) : 0; // behind the wall the bank falls at once
    if (d < 0.78) h = lerp(h, climbH(s) - 0.1, smooth(lerp(0.78, 0.3, w), lerp(0.34, 0.08, w), d));
    if (e < 0.5) h = lerp(h, spurH(u), smooth(0.5, 0.2, e));
  }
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
for (const [max, last] of [[0.62], [0.4], [0.4, 0.4]]) {
  const mids = new Map(), out = [];
  const mid = (a, b) => {
    const key = a < b ? a * 1e5 + b : b * 1e5 + a; if (mids.has(key)) return mids.get(key);
    const A = verts[a], B = verts[b]; let id = -1;
    const cut = pathD((A.x + B.x) / 2, (A.y + B.y) / 2) < 0.7; // finer where the steps are cut in
    if (cut ? Math.hypot(A.x - B.x, A.y - B.y) > 0.2 : max !== last && ((A.h + B.h) / 2 > 3.6 || Math.abs(A.h - B.h) > 0.9) && Math.hypot(A.x - B.x, A.y - B.y, (A.h - B.h) * 0.45) > max) {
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
  const G = GROUND[SEASON], MEADOW = G.meadow, trail = pathD(t.cx, t.cy);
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
  // bare earth showing beside the log trail
  if (SEASON !== "winter" && trail < 0.7) col = mixC([172, 132, 88], col, smooth(0.32, 0.7, trail + 0.16 * (hash(t.cx * 4, t.cy * 4) - 0.5)));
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
CRAGS = false; NEWLAND = false;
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
NEWLAND = true;
// the few trees that stood where the steps now climb make way, and the rest settle on the new ground
for (const t of trees) { t.h = hf(t.i, t.j); if (climbAt(t.i, t.j)[0] < 0.42) t.gone = true; }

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
const RW = 0.19;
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
function launchPlane() {
  if (plane.mode === "flying") return;
  plane.mode = "flying"; plane.t = 0;
  showToast(`<span><b>Koi Valley Tower:</b> Runway 03, wind calm, cleared for takeoff.</span><button class="chip" data-proj="runway" type="button">My runway study</button>`);
}
// me: a desk on the grass behind the mountain
const CK = 0.95, CW = ([u, v, z]) => [CAVE.x + (CAVE.out[0] * u + CAVE.tan[0] * v) * CK, CAVE.y + (CAVE.out[1] * u + CAVE.tan[1] * v) * CK, CAVE.h + 0.05 + z * CK];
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
// a little "</>" drifting up from the laptop now and then
function drawDeskCode(t) {
  const ph = (t * 0.0004) % 1;
  if (ph < 0.6) { const c = P(...CW([0.42, 0, 0.98 + ph * 0.3])); ctx.font = `600 ${Math.max(8, TW * cam.zoom * 0.11) | 0}px ui-monospace, monospace`; ctx.textAlign = "center"; ctx.fillStyle = rgba(lit([255, 250, 240]), (1 - ph / 0.6) * 0.85); ctx.fillText("</>", c[0], c[1]); }
}
// the little pond down the slope from my desk, the way into The Pond page
const miniRing = (r, k0) => Array.from({ length: 20 }, (_, k) => { const a = k / 20 * Math.PI * 2, w = r * (1 + 0.1 * Math.sin(a * 3 + k0) + 0.05 * Math.cos(a * 5)); return [MINI.x + Math.cos(a) * w, MINI.y + Math.sin(a) * w * 0.85]; });
const MINI_RIM = miniRing(MINI.r, 0.7), MINI_WATER = miniRing(MINI.r * 0.8, 0.7);
// rounded stones around the edge, drawn back to front so the near ones sit over the water
const MINI_STONES = miniRing(MINI.r * 0.9, 0.7).filter((_, k) => k % 2 === 0).map(([x, y], k) => ({ x, y, s: 0.045 + hash(k, 41) * 0.025, z: 0.035 + hash(k, 42) * 0.03, a: hash(k, 43) * 3 }));
function drawMiniPond(t) {
  const ice = SEASON === "winter";
  if (CAP) return drawMini3();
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
  const w = t * (ice ? 0.0002 : 0.0005), at = (back, side) => { const a = w - back / 0.15, wag = side + Math.sin(t * 0.006 - back * 40) * back * 0.12; return P(MINI.x + 0.04 + Math.cos(a) * (0.17 + wag), MINI.y + Math.sin(a) * (0.13 + wag), MINI.h + 0.02); };
  const shape = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach((q, k) => k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fill(); }, body = [[0, 0.007], [0.012, 0.016], [0.035, 0.021], [0.06, 0.016], [0.085, 0.007]], both = m => [...body.map(([b, s]) => at(b, s * m)), ...[...body].reverse().map(([b, s]) => at(b, -s * m))];
  ctx.globalAlpha = ice ? 0.35 : 1;
  shape([at(0.08, 0), at(0.125, 0.026), at(0.108, 0), at(0.125, -0.026)], rgba(lit([250, 176, 110]), 0.85)); for (const s of [1, -1]) shape([at(0.024, s * 0.016), at(0.05, s * 0.04), at(0.046, s * 0.014)], rgba(lit([250, 176, 110]), 0.8));
  shape(both(1), rgb(lit([236, 120, 52]))); shape([at(0.018, 0.012), at(0.034, 0.017), at(0.05, 0.004), at(0.034, -0.01)], rgb(lit([250, 240, 228])));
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
// It sways a little on its own, as if the breeze moves it; a tap gives it a push before the page opens.
function stepSwing(t, dt) {
  const sw = SWING;
  sw.push = Math.max(0, sw.push - dt * 0.12);
  const amp = reduceMotion ? 0 : 0.07 + 0.025 * Math.sin(t * 0.00013) + sw.push;
  sw.ang = amp * Math.sin(t * 0.0019);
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
// The Mind takes its colours from the hour.
function mindLink() { return "/mind" + (live ? "" : "?hour=" + hourNow.toFixed(2)); }
function groveAt(x, y) { const c = P(GROVE.x, GROVE.y, GROVE.h + 0.8); return Math.hypot(c[0] - x, c[1] - y) < TW * cam.zoom * 0.9 && !occluded(GROVE.x, GROVE.y, GROVE.h + 1); }
function miniAt(x, y) { const c = P(MINI.x, MINI.y, MINI.h); return Math.hypot(c[0] - x, c[1] - y) < TW * cam.zoom * 0.45 && !occluded(MINI.x, MINI.y, MINI.h + 0.2); }
function caveAt(x, y) { return CAVE.sx && Math.hypot(CAVE.sx - x, CAVE.sy - y) < TW * 0.5 && !occluded(...CW([0, 0, 0.6])); }
function visitCave() {
  showToast(`<span><b>You found me.</b> Probably fixing a bug I wrote yesterday.</span><a class="chip" href="${mindLink()}">What's on my mind</a><button class="chip" data-place="about" type="button">About me</button>`);
}
// a point s along the path up to the gate, and which way it heads there
function trailAt(s) {
  const { pts } = CLIMB; let q = 1; while (q < pts.length - 1 && pts[q][2] < s) q++;
  const a = pts[q - 1], b = pts[q], u = (s - a[2]) / (b[2] - a[2]), o = pts[Math.min(pts.length - 1, q + 6)], i = pts[Math.max(0, q - 7)];
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(o[1] - i[1], o[0] - i[0])];
}

// dock: off the shore between the cabin and the front of the pond, reaching toward the middle
const DOCK = (() => {
  const ang = 0.62, k = Math.round(((ang + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * SHORE.length) % SHORE.length;
  const [sx, sy] = SHORE[k], d = [LAKE.cx - sx, LAKE.cy - sy], dl = Math.hypot(...d);
  return { x: sx, y: sy, ax: d[0] / dl, ay: d[1] / dl };
})();
// zen garden: an open patch of raked sand, a few rocks with rings around them, moss and stones along its edge
const ZEN_ROCKS = [[14.9, 6.0, 0.22, 0.28], [15.75, 5.8, 0.15, 0.2], [15.55, 6.5, 0.12, 0.14]];
function drawZen() {
  if (CAP) place3(model("sand" + SEASON, S2 => makeZenSand(S2, SEASON)), ZEN.cx, ZEN.cy, ZEN.h);
  else {
    const G = (x, y) => P(x, y, ZEN.h + 0.04), edge = Array.from({ length: 48 }, (_, k) => { const a = k / 48 * 6.2832, q = zenR(a); return G(ZEN.cx + Math.cos(a) * q, ZEN.cy + Math.sin(a) * q); });
    poly(edge, rgb(lit(SEASON === "winter" ? [234, 237, 243] : [228, 222, 206]))); ctx.lineWidth = 1; ctx.strokeStyle = rgba(lit([186, 178, 160]), 0.9);
    for (const [rx, ry, rr] of ZEN_ROCKS) for (const R of [0.1, 0.18, 0.26]) { ctx.beginPath(); for (let q = 0; q <= 28; q++) { const a = q / 28 * Math.PI * 2, [X, Y] = G(rx + Math.cos(a) * (rr + R), ry + Math.sin(a) * (rr + R)); q ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); }
  }
  place3(model("zen" + SEASON, S2 => makeZen(S2, SEASON)), ZEN.cx, ZEN.cy, ZEN.h);
}
// after dark the animals settle down and sleep where they stop; each has its own bedtime so they don't all drop at once
const bedtime = a => S.light < (a.nap ??= 0.43 + Math.random() * 0.07);
// foxes
function foxOk(x, y) { const h = hf(x, y); return insideIsland(x, y, 0.9) && lakeD(x, y) > 1.3 && h > WATER_H + 0.35 && h < 4.3 && riverInfo(x, y)[0] > 0.3 && runwayD(x, y) > 0.3 && pathD(x, y) > 0.45 && !MARKS.some(m => Math.hypot(m.i + 0.5 - x, m.j + 0.5 - y) < 1.05) && Math.hypot(x - CAVE.x, y - CAVE.y) > 1.1 && zenD(x, y) > 0.35 && Math.hypot(x - (SWING.t.i + SWING.x) / 2, y - (SWING.t.j + SWING.y) / 2) > 1.15; }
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

// ---------- sky ----------
const stars = Array.from({ length: 170 }, () => [Math.random(), Math.random() * 0.7, Math.random() * 1.4 + 0.4, Math.random() * 6]);
const clouds = Array.from({ length: 5 }, () => ({ x: Math.random(), y: 0.08 + Math.random() * 0.25, s: 0.6 + Math.random() * 0.8, v: 0.004 + Math.random() * 0.006 }));
// the northern lights wait for a properly dark sky: over a blue dawn or a violet dusk they would only look like haze
const auroraAmt = () => { if (SEASON !== "winter") return 0; const c = S.stops[1], q = clamp((0.2 - (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255) / 0.09, 0, 1); return q * q * (3 - 2 * q); };
// They cycle slowly between green (0) and pink (1), about a minute there and back. ?aurora=pink or ?aurora=green keeps one.
const AURORA = { every: 64, turn: 13, keep: (() => { try { return { pink: 1, green: 0 }[new URLSearchParams(location.search).get("aurora")]; } catch (_) {} })() };
const auroraPink = t => { if (AURORA.keep !== undefined) return AURORA.keep; const c = t / 1000 % AURORA.every, q = clamp(Math.min(c - AURORA.every / 2 + AURORA.turn, AURORA.every - c) / AURORA.turn, 0, 1); return q * q * (3 - 2 * q); };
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
  drawSanta(t);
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
    if (best && bd < 3.5) { tx = best.x; ty = best.y; want = 0.85; if (bd < 0.18) { best.eaten = true; f.excite = 1.6; addRipple(best.x, best.y, 0.45, 2.8); } }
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
  for (let k = ripples.length - 1; k >= 0; k--) { if ((ripples[k].t += dt) >= ripples[k].life) ripples.splice(k, 1); }
}
function addRipple(x, y, a, life) { if (ripples.length >= 14) ripples.shift(); ripples.push({ x, y, a, life, t: 0 }); }
// Every ring on the pond right now, as a small train of waves: its middle, how far the main crest has travelled,
// how high it stands and its wavelength. The heights of all trains are added up wherever they overlap, so rings
// pass through one another: two crests make a taller one, a crest and a trough leave the water flat.
const RINGS_MAX = 32;
function pondWaves(t) {
  const out = [], add = (x, y, q, R, A, L) => { if (q > 0 && q < 1 && out.length < RINGS_MAX) out.push({ x, y, R, A: A * Math.pow(1 - q, 1.6) * Math.min(1, q * 9), L }); };
  if (SEASON === "winter") return out;
  for (const r of ripples) add(r.x, r.y, r.t / r.life, r.t * 0.36, r.a, 0.17);
  // calm water: just a few slow, faint rings where a koi has touched the surface
  if (koi.length) for (let k = 0; k < 4; k++) {
    const per = 9000 + k * 1700, c = Math.floor((t + k * 2300) / per), ph = ((t + k * 2300) % per) / per;
    // each ring starts where a koi is at that moment, then stays put as the fish swims on
    const cr = calmRings[k] || (calmRings[k] = { c: -1, x: 0, y: 0 });
    if (cr.c !== c) { const f = koi[(c + k * 3) % koi.length]; cr.c = c; cr.x = f.x; cr.y = f.y; }
    add(cr.x, cr.y, ph * 2.2, 0.04 + ph * 1.2, 0.34, 0.13);
  }
  // spring rain: small soft rings where the drops land
  for (const r of rainRings) add(r.x, r.y, r.q, 0.02 + r.q * 0.34, 0.34, 0.11);
  return out;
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
  // u along the spine (0 the head, N - 1 the tail root), v across it (1 is the edge of the body)
  const on = (u, v, w = 0) => { const k = clamp(Math.floor(u), 0, N - 2), e = u - k, a = sp[k], b = sp[k + 1], n = nrm[k], o = nrm[k + 1], r = lerp(KOI_W[k], KOI_W[k + 1], e) * v + w; return P(lerp(a[0], b[0], e) + lerp(n[0], o[0], e) * r, lerp(a[1], b[1], e) + lerp(n[1], o[1], e) * r, WATER_H); };
  const curve = (pts, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((q, k) => k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); };
  const day = 0.4 + 0.6 * S.light, fine = zoomU > 150, pale = mix(look.base, [255, 255, 255], 0.22); // the finest marks are left out from afar
  // shadow on the pond floor
  ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.fillStyle = rgba(lit([10, 30, 50]), 0.2); bodyPath(zoomU * 0.03, zoomU * 0.05); ctx.fill();
  // a fin: a soft fan from the body out to the tips, with rays
  const fan = (root, tips, c, a) => {
    ctx.fillStyle = rgba(lit(c), a); ctx.beginPath(); ctx.moveTo(root[0][0], root[0][1]); ctx.quadraticCurveTo((root[0][0] + tips[0][0]) / 2 + (tips[0][0] - tips[1][0]) * 0.18, (root[0][1] + tips[0][1]) / 2 + (tips[0][1] - tips[1][1]) * 0.18, tips[0][0], tips[0][1]);
    for (let k = 1; k < tips.length; k++) { const p = tips[k - 1], q = tips[k]; ctx.quadraticCurveTo((p[0] + q[0]) / 2 + (p[0] + q[0] - 2 * root[0][0]) * 0.035, (p[1] + q[1]) / 2 + (p[1] + q[1] - 2 * root[0][1]) * 0.035, q[0], q[1]); }
    ctx.lineTo(root[1][0], root[1][1]); ctx.closePath(); ctx.fill();
    if (fine) tips.forEach((q, k) => { const o = [lerp(root[0][0], root[1][0], k / (tips.length - 1)), lerp(root[0][1], root[1][1], k / (tips.length - 1))]; curve([o, [lerp(o[0], q[0], 0.88), lerp(o[1], q[1], 0.88)]], rgba(lit(mix(c, [40, 30, 40], 0.35)), 0.3), Math.max(0.6, zoomU * 0.0032)); });
  };
  // the fins at the chest row slowly; a smaller pair sits further back
  const flap = Math.sin(f.phase * 0.8) * 0.25;
  for (const side of [1, -1]) {
    fan([on(1.7, side * 0.8), on(2.7, side * 0.85)], [on(2.7 - flap * 1.2, side, 0.105 * side), on(3.4 - flap, side, 0.115 * side), on(4.0 - flap * 0.8, side, 0.085 * side), on(4.0 - flap * 0.4, side, 0.04 * side)], pale, 0.72);
    fan([on(4.7, side * 0.8), on(5.4, side * 0.8)], [on(5.6, side, 0.05 * side), on(6.1, side, 0.046 * side), on(6.2, side, 0.02 * side)], pale, 0.62);
  }
  // the tail: a long forked veil that swishes a beat behind the body
  const tk = N - 1, finCol = look.patches.length && !look.solid ? hex(f.p.koi[N - 2] || f.p.koi[7]) : look.base, tail = (l, w) => { const lag = Math.sin(f.phase - N * 0.55 - l * 5) * (0.02 + l * 0.32); return P(sp[tk][0] - cs * l - sn * (w + lag), sp[tk][1] - sn * l + cs * (w + lag), WATER_H); };
  fan([on(tk - 0.4, 0.9), on(tk - 0.4, -0.9)], [tail(0.12, 0.066), tail(0.2, 0.105), tail(0.165, 0.055), tail(0.115, 0), tail(0.165, -0.055), tail(0.2, -0.105), tail(0.12, -0.066)], mix(finCol, [255, 255, 255], 0.18), 0.74);
  // body with its colour patches clipped inside
  ctx.save(); bodyPath(); ctx.fillStyle = rgb(lit(look.base, 1.02)); ctx.fill(); ctx.clip();
  for (const q of look.patches) {
    const k = Math.min(N - 1, q.k + 0.5) | 0, r = zoomU * KOI_W[k] * 0.85 * q.s, turn = Math.atan2(S0[0][1] - S0[N - 1][1], S0[0][0] - S0[N - 1][0]);
    ctx.fillStyle = rgb(lit(hex(q.c), 1.02)); for (const [du, dv, m] of [[0, q.dx, 1], [0.55, -q.dx - 0.35, 0.62], [-0.5, q.dx + 0.4, 0.5]]) { const c = on(clamp(k + du, 0, N - 1.01), dv); ctx.beginPath(); ctx.ellipse(c[0], c[1], r * 1.1 * m, r * 0.85 * m, turn, 0, Math.PI * 2); ctx.fill(); }
  }
  // rounded: darker down both flanks, more so on the side away from the light, and lighter along the back
  const line = (v, u0, u1) => Array.from({ length: 13 }, (_, k) => on(lerp(u0, u1, k / 12), v)), far = on(3, 1)[1] > on(3, -1)[1] ? 1 : -1;
  for (const [v, w, a] of [[1, 0.05, 0.1], [1.02, 0.026, 0.12]]) { curve(line(far * v, 0.1, N - 1), rgba([20, 20, 50], a * 1.35), zoomU * w); curve(line(-far * v, 0.1, N - 1), rgba([20, 20, 50], a * 0.7), zoomU * w); }
  for (const [w, a] of [[0.075, 0.09], [0.04, 0.12]]) curve(line(-far * 0.22, 0.7, N - 2.4), rgba([255, 255, 255], a * day), zoomU * w);
  // scales, row behind row, and the edge of the gills
  if (fine) {
    const c = rgba([30, 24, 50], 0.17), w = Math.max(0.6, zoomU * 0.0034);
    for (let k = 0; k < 15; k++) { const u = 1.75 + k * 0.36; for (let e = 0; e < 5; e++) { const v = (e - 2 + (k % 2) * 0.5) * 0.38; if (Math.abs(v) < 0.95) curve([on(u - 0.1, v - 0.19), on(u + 0.13, v - 0.1), on(u + 0.19, v), on(u + 0.13, v + 0.1), on(u - 0.1, v + 0.19)], c, w); } }
    for (const s of [1, -1]) curve([on(0.95, s * 0.92), on(1.38, s * 0.72), on(1.42, s * 0.42)], rgba([30, 24, 50], 0.28), Math.max(0.7, zoomU * 0.0055));
  }
  ctx.restore();
  // the fin along the back leans over as the fish turns
  { const lean = Math.sin(f.phase - 1.6) * 0.022; ctx.fillStyle = rgba(lit(mix(look.base, [30, 30, 50], 0.12)), 0.62); const a = on(2.3, 0), b = on(3.1, 0, lean + 0.022 * -far), c = on(5.2, 0, lean * 1.6 + 0.03 * -far), d = on(4.9, 0); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); curve([a, on(3.6, 0), d], rgba([20, 20, 50], 0.22), Math.max(0.7, zoomU * 0.006)); }
  // eyes with a glint, and the whiskers at the mouth
  for (const side of [1, -1]) {
    const e = P(sp[0][0] + nrm[0][0] * side * 0.038 + cs * 0.008, sp[0][1] + nrm[0][1] * side * 0.038 + sn * 0.008, WATER_H), r = Math.max(0.7, zoomU * 0.0075); ctx.fillStyle = "rgba(24,24,30,0.88)"; ctx.beginPath(); ctx.arc(e[0], e[1], r, 0, Math.PI * 2); ctx.fill();
    if (!fine) continue; ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.beginPath(); ctx.arc(e[0] - r * 0.3, e[1] - r * 0.35, r * 0.32, 0, Math.PI * 2); ctx.fill();
    const w = (l, o) => P(sp[0][0] + cs * l - sn * o * side, sp[0][1] + sn * l + cs * o * side, WATER_H); curve([w(0.036, 0.016), w(0.052, 0.032), w(0.05, 0.05 + 0.006 * flap)], rgba(lit(pale), 0.75), Math.max(0.6, zoomU * 0.0045));
  }
  if (f.hover || f.excite > 1.5) {
    ctx.strokeStyle = `rgba(255,236,190,${f.hover ? 0.9 : 0.4})`; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let k = 0; k <= 20; k++) { const a = k / 20 * Math.PI * 2, p = P(sp[3][0] + Math.cos(a) * 0.32, sp[3][1] + Math.sin(a) * 0.32, WATER_H); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
    ctx.stroke();
  }
  f.sx = S0[2][0]; f.sy = S0[2][1];
}
const calmRings = [];
// the 2D painter follows each crest around in short strokes and draws it as bright as the water stands high there
// (with WebGL the water's own shader does this for every pixel instead)
function drawRings(waves) {
  const STEPS = 6, strokes = Array.from({ length: STEPS }, () => []);
  for (const r of waves) {
    const near = waves.filter(o => Math.hypot(o.x - r.x, o.y - r.y) < o.R + r.R + 2 * (o.L + r.L)), n = 28 + Math.round(r.R * 30);
    for (const back of [-1, 0, 1]) {
      const R = r.R - back * r.L; if (R <= 0.02) continue;
      let was = null;
      for (let k = 0; k <= n; k++) {
        const a = k / n * Math.PI * 2, x = r.x + Math.cos(a) * R, y = r.y + Math.sin(a) * R; let h = 0;
        for (const o of near) { const s = Math.hypot(x - o.x, y - o.y) - o.R, e = s / (o.L * 1.15); if (Math.abs(e) < 2.5) h += o.A * Math.exp(-e * e) * Math.cos(s / o.L * Math.PI * 2); }
        const p = P(x, y, WATER_H), b = inPond(x, y, 0.97) ? Math.min(STEPS, Math.round(h * 1.6 * STEPS)) : 0;
        if (was && b > 0) strokes[b - 1].push(was, p);
        was = p;
      }
    }
  }
  ctx.save(); ctx.strokeStyle = rgb(mix([255, 255, 255], S.bot, 0.25)); ctx.lineWidth = 1.2;
  strokes.forEach((s, k) => { if (!s.length) return; ctx.globalAlpha = (k + 1) / STEPS * (0.36 + 0.22 * S.light); ctx.beginPath(); for (let q = 0; q < s.length; q += 2) { ctx.moveTo(s[q][0], s[q][1]); ctx.lineTo(s[q + 1][0], s[q + 1][1]); } ctx.stroke(); });
  ctx.restore();
}
function drawWater(t) {
  if (!GL.on) drawRings(pondWaves(t));
  for (const fd of food) { const c = P(fd.x, fd.y, WATER_H); ctx.fillStyle = `rgba(214,170,98,${clamp(1 - fd.t / 12, 0, 1)})`; ctx.beginPath(); ctx.arc(c[0], c[1], Math.max(1.5, TW * 0.03), 0, Math.PI * 2); ctx.fill(); }
}

// ---------- leaves & fireflies (world space, so they turn with the island) ----------
const leaves = [];
const hidden = t => t.gone || (t.yule && SEASON === "winter");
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
  for (const tr of trees) if (!hidden(tr)) items.push([depthKey(tr.i, tr.j, tr.h) + bias, () => drawTreeCached(tr), tr]);
  for (const m of MARKS) items.push([depthKey(m.i + 0.5, m.j + 0.5, m.h) + bias + 0.1, () => drawMark(m), m]);
  for (const q of TRAIL_PARTS) { const s = q[0] < TRAIL_LEAD ? Math.max(0, q[0]) / TRAIL_LEAD * CLIMB.knee : lerp(CLIMB.knee, TRAIL_END, (q[0] - TRAIL_LEAD) / (TRAIL_LOGS - TRAIL_LEAD)), [x, y] = trailAt(s); items.push([depthKey(x, y, climbH(s)) + 0.5, () => drawSteps(q), q]); }
  { const [x, y] = trailAt(1.7); items.push([depthKey(x, y, climbH(1.7)) + 0.52, drawTrailWall, WALL]); }
  items.push([depthKey(...SPUR[12], spurH(0.5)) + 0.3, drawSpur, SPUR]);
  for (const q of POND_EDGE.rocks) items.push([depthKey(q.x, q.y, q.h) + bias * 0.6, () => drawRock(q), q]);
  for (const q of POND_EDGE.tufts) items.push([depthKey(q.x, q.y, q.h) + bias, () => drawReeds(q), q]);
  if (SEASON !== "winter") for (const q of POND_EDGE.pads) items.push([depthKey(q.x, q.y, WATER_H) + 0.06, () => drawLily(q), q]);
  { const e = RIBBON[RIBBON.length - 1]; items.push([depthKey(e.x, e.y, WATER_H) + 0.7, () => drawSplash(t)]); }
  for (const f of koi) items.push([depthKey(f.x, f.y, WATER_H) + 0.05, () => { if (SEASON === "winter") ctx.globalAlpha = 0.45; drawKoi(f); ctx.globalAlpha = 1; }]);
  for (let k = 0; k < RIBBON.length - 1; k++) { const a = RIBBON[k], b = RIBBON[k + 1]; items.push([depthKey((a.x + b.x) / 2, (a.y + b.y) / 2, (a.h + b.h) / 2) + 0.3, () => drawRibbonSeg(k, t)]); }
  // flat ground decals sort by their front-most corner so the terrain under them never paints over
  const frontKey = (pts, h) => Math.max(...pts.map(([x, y]) => depthKey(x, y, h)));
  let rk;
  { const { a, b, rad } = RUNWAY, w = 0.3; rk = frontKey([[a[0] + rad[0] * w, a[1] + rad[1] * w], [a[0] - rad[0] * w, a[1] - rad[1] * w], [b[0] + rad[0] * w, b[1] + rad[1] * w], [b[0] - rad[0] * w, b[1] - rad[1] * w]], RUNWAY.h) + 0.05;
    items.push([rk, drawRunway, RUNWAY]); RWY_KEY = rk; }
  items.push([Math.max(depthKey(TOWER[0], TOWER[1], RUNWAY.h) + bias, rk + 0.01), () => { drawTower(); drawWindsock(); }]); // stands beside the runway, so never under it
  items.push([frontKey([[-0.6, -0.55], [0.8, -0.55], [0.8, 0.55], [-0.6, 0.55]].map(([u, v]) => CW([u, v, 0])), CAVE.h) + 0.05, () => { drawDeskSpot(); drawMe(t); drawDeskCode(t); }]);
  items.push([frontKey(MINI_RIM, MINI.h) + 0.05, () => drawMiniPond(t)]);
  items.push([depthKey(SWING.x, SWING.y, SWING.z - SWING.rope) + 0.35, drawSwing]);
  items.push([depthKey(DOCK.x + DOCK.ax * 0.4, DOCK.y + DOCK.ay * 0.4, WATER_H) + 0.35, drawDockParts, DOCK]);
  const zk = frontKey([[ZEN.x0 - 0.1, ZEN.y0 - 0.1], [ZEN.x1 + 0.1, ZEN.y0 - 0.1], [ZEN.x1 + 0.1, ZEN.y1 + 0.1], [ZEN.x0 - 0.1, ZEN.y1 + 0.1]], ZEN.h) + 0.05;
  items.push([zk, drawZen, ZEN]);
  for (const c of creatures()) { const [a, fn] = c; items.push([depthKey(a.x, a.y, hf(a.x, a.y)) + bias, () => { shadeUnder(c); fn(); if (asleep(a)) drawZs(a); }]); }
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
    uniform float uMirror, uSize; uniform vec4 uAt, uTurn; out vec3 vW; out vec3 vN; out vec4 vC; flat out vec4 vK; out float vY;
    void main() {
      vec3 p = pos, n = nrm; float near = bias;
      // things that move keep their own unchanging mesh and are only told where to stand (see place3)
      if (uSize > 0.0) { p = uAt.xyz + vec3(pos.x * uTurn.x - pos.y * uTurn.y, pos.x * uTurn.y + pos.y * uTurn.x, pos.z + pos.x * uTurn.z + pos.y * uTurn.w) * vec3(1.0, 1.0, uSize); n = vec3(nrm.x * uTurn.x - nrm.y * uTurn.y, nrm.x * uTurn.y + nrm.y * uTurn.x, nrm.z * length(uTurn.xy)); near = uAt.w; }
      vW = p; if (uMirror > 0.5) p.z = 2.0 * lake2.x - p.z; vec4 q = proj(p); gl_Position = clip(q.xy, q.w + near); vN = n; vC = col; vK = kind * 255.0; vY = q.y / scr.w; }`,
  `in vec3 vW; in vec3 vN; in vec4 vC; flat in vec4 vK; in float vY; uniform float uMirror; out vec4 o; ${GLSL_LIGHT}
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
  // ferns, vines and ivy: detailed plants painted on curved strips, with everything between the leaflets cut away.
  // The cut-out is turned into pixel coverage, so edges stay as smooth as real geometry and nothing needs sorting.
  plant: [`layout(location=0) in vec3 pos; layout(location=1) in vec2 uv; layout(location=2) in vec4 nrm; layout(location=3) in vec4 col; uniform float uMirror; ${GLSL_LIGHT_V} out vec3 vc; out vec2 vU;
    void main() {
      vec3 p = pos; float gust = sin(ctr.w * 0.9 + p.x * 0.7 + p.y * 0.5) + 0.45 * sin(ctr.w * 1.9 + p.x * 3.1 - p.y * 2.3 + p.z);
      p.xy += vec2(rot.x, -rot.y) * gust * tint.w * 0.03 * nrm.w; vec3 w = p; if (uMirror > 0.5) w.z = 2.0 * lake2.x - w.z;
      vec4 q = proj(w); gl_Position = clip(q.xy, q.w + 0.04); vU = uv;
      if (uPass > 0.5) { vc = vec3(0.0); return; }
      vec3 n = normalize(nrm.xyz); float sh = shadowAt(p + vec3(0.0, 0.0, 0.05) + sun.xyz * 0.05, 0.002, 2.0) * cloudShade(p.xy), ndl = max(0.0, dot(n, sun.xyz));
      float through = max(0.0, dot(normalize(view.xy + 0.001), -normalize(sun.xy))) * 0.14 * sh; // sun behind a leaf shines through
      vc = fog(shade(col.rgb, n, p, (0.6 + 0.12 * n.z) * mix(0.5, 1.0, col.a), (0.56 + 0.24 * sk3.w) * ndl * sh * mix(0.6, 1.0, col.a) + through), w, q.y / scr.w);
    }`, `in vec3 vc; in vec2 vU; out vec4 o; uniform sampler2D uPlant; uniform float uHard; uniform vec4 uRim;
    void main() {
      vec4 t = texture(uPlant, vU); vec2 sz = vec2(textureSize(uPlant, 0)), dx = dFdx(vU * sz), dy = dFdy(vU * sz);
      float a = t.a * (1.0 + 0.3 * max(0.0, 0.5 * log2(max(dot(dx, dx), dot(dy, dy))))); // far away the thin parts would vanish
      if (uHard > 0.5) { if (a < 0.5) discard; a = 1.0; } else { a = clamp((a - 0.5) / max(fwidth(a), 0.02) + 0.5, 0.0, 1.0); if (a < 0.05) discard; }
      t.rgb /= max(t.a, 0.01); vec3 c = vc * t.r * 1.25; c = mix(c, vc * vec3(0.62, 0.5, 0.42), t.g * 0.75); c = mix(c, dot(vc, vec3(0.42)) * uRim.rgb, t.b * uRim.a);
      o = vec4(c, a);
    }`],
  // the same cut-outs seen from the sun or from above
  depthPlant: [`layout(location=0) in vec3 pos; layout(location=1) in vec2 uv; uniform float uTop; out vec2 vU;
    void main() { vU = uv; gl_Position = uTop > 0.5 ? vec4((pos.xy - MAPO) / MAPS * 2.0 - 1.0, 1.0 - 2.0 * pos.z / MAPT, 1.0) : shM * vec4(pos.xy, pos.z * cam.w, 1.0); }`,
  `in vec2 vU; uniform sampler2D uPlant; void main() { if (texture(uPlant, vU).a < 0.4) discard; }`],
  // the pond. Layer 0 is the water's body, under the koi; layer 1 its surface, over them: mirror image, glints, foam
  water: [`layout(location=0) in vec2 pos; out vec2 vP; out vec2 vS; void main() { vP = lake.xy + pos * lake.zw * 1.24; vec4 q = proj(vec3(vP, lake2.x)); vS = q.xy / scr.zw; gl_Position = clip(q.xy, q.w); }`,
  `in vec2 vP; in vec2 vS; out vec4 o; uniform float uLayer; uniform vec4 uDeep, uShallow; uniform sampler2D uFlow, uRefl; uniform int uRings; uniform vec4 uRing[32]; uniform float uRingL[32]; ${GLSL_LIGHT}
    // rings on the water (see pondWaves): the summed height in z, the summed slope in xy
    vec3 rings(vec2 p) {
      vec3 s = vec3(0.0);
      for (int i = 0; i < uRings; i++) {
        vec4 r = uRing[i]; vec2 d = p - r.xy; float q = length(d), x = q - r.z, L = uRingL[i], e = x / (L * 1.15);
        if (abs(e) < 2.5) { float a = r.w * exp(-e * e), f = x / L * 6.2832; s += vec3(-d / max(q, 0.001) * a * sin(f), a * cos(f)); }
      }
      return s;
    }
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
      vec3 wv = ice < 0.5 ? rings(vP) * shore : vec3(0.0); N += wv.xy * 0.45; // rings bend the mirror image too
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
        // crests catch the sky, more so on the side that faces the light; troughs sink a little darker
        float up = max(0.0, wv.z + 0.3 * dot(wv.xy, normalize(sun.xy + 0.001))), dn = max(0.0, -wv.z), wa = min(0.75, up * 0.7), da = min(0.3, dn * 0.4);
        c = vec4(uDeep.rgb * 0.45 * da, da) + c * (1.0 - da); c = vec4(mix(vec3(1.0), skyAt(0.75), 0.35) * (0.3 + 0.7 * min(lit.x, 1.0)) * wa, wa) + c * (1.0 - wa);
        // foam: a thin broken line at the bank and a soft patch where the stream lands
        float mouth = length((vP - lake2.yz) * vec2(1.0, 1.0)), fm = smoothstep(0.075, 0.015, dep + (n2.r - 0.5) * 0.09) * 0.5 + smoothstep(0.75, 0.1, mouth) * smoothstep(0.36, 0.6, texture(uNoise, vP * 1.9 - normalize(vP - lake2.yz + 0.001) * T * 0.1).a * 0.6 + n2.r * 0.4 + 0.16 * smoothstep(0.35, 0.0, mouth)) * 0.85;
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
  // Northern lights on winter nights, drawn small (they are soft anyway) and laid over the top half of the sky.
  // The curtains hang from two winding lines on a sheet high overhead. For each spot we climb down the light above it
  // and ask at every step whether a curtain's foot is there, so folds pass in front of each other and rays stand upright.
  aurora: [`layout(location=0) in vec2 pos; out vec2 uv; void main() { uv = vec2(pos.x * 0.5 + 0.5, 0.25 - pos.y * 0.25); gl_Position = vec4(pos, 0.0, 1.0); }`,
  `in vec2 uv; out vec4 o; uniform sampler2D uNoise; uniform float uPink;
    void main() {
      float pink = smoothstep(0.0, 1.0, uPink * 1.9 - uv.x * 0.9); // the colour turns from one side of the sky to the other
      vec2 p = vec2((uv.x - 0.5) * scr.z / scr.w, uv.y); const int N = 26; float t = ctr.w, j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); vec3 sum = vec3(0.0);
      for (int k = 0; k < N; k++) {
        float h = (float(k) + j) / float(N), y = p.y + h * h * 0.3; if (y > 0.46) break;
        float z = 0.3 / (0.74 - y), x = p.x * z; vec2 w = textureLod(uNoise, vec2(x * 0.3 + t * 0.0009, z * 0.42 - t * 0.0006), 0.0).ra - 0.5; x += w.x * 0.5 + w.y * 0.16;
        for (int i = 0; i < 2; i++) {
          float fi = float(i), f = z - 0.53 - 0.15 * fi - (textureLod(uNoise, vec2(x * 0.4 + fi * 0.43 - t * 0.0007, 0.21 + fi * 0.37), 0.0).r - 0.5) * 0.34;
          float line = exp(-f * f * 1100.0) + 0.07 * exp(-f * f * 70.0); if (line < 0.003) continue;
          float ray = textureLod(uNoise, vec2(x * 2.6 + fi * 0.3 + t * 0.004, 0.6 + fi * 0.1), 0.0).a, big = textureLod(uNoise, vec2(x * 0.21 + fi * 0.57 - t * 0.0014, 0.83), 0.0).a;
          float a = line * smoothstep(0.46, 0.34, y) * smoothstep(0.0, 0.05, h) * exp(-h * (5.2 - 3.4 * ray)) * (0.2 + 1.7 * ray * ray) * (0.22 + smoothstep(0.32, 0.6, big)) * (1.0 - 0.35 * fi);
          // a trace of rose at the foot, green, then teal, then violet where it thins out
          vec3 c = mix(vec3(0.2, 0.98, 0.56), vec3(0.14, 0.72, 0.78), smoothstep(0.12, 0.45, h)); c = mix(c, vec3(0.56, 0.32, 0.92), smoothstep(0.34, 0.8, h)); c = mix(vec3(0.85, 0.45, 0.6), c, smoothstep(0.02, 0.12, h));
          // the pink kind: a little gold at the foot, rose, magenta, then deep violet
          vec3 r = mix(vec3(1.0, 0.36, 0.6), vec3(0.94, 0.32, 0.74), smoothstep(0.12, 0.45, h)); r = mix(r, vec3(0.6, 0.32, 0.94), smoothstep(0.38, 0.85, h)); r = mix(vec3(1.0, 0.66, 0.52), r, smoothstep(0.02, 0.14, h));
          vec3 v = vec3(0.36, 0.5, 1.0); c = pink < 0.5 ? mix(c, v, pink * 2.0) : mix(v, r, pink * 2.0 - 1.0); // by way of blue, as green and pink mixed would be grey
          sum += c * a * (0.4 + h);
        }
      }
      o = vec4(1.0 - exp(-sum * 28.6 / float(N)), 1.0);
    }`],
  // sky: the four-colour sky
  sky: [`layout(location=0) in vec2 pos; out vec2 uv; void main() { uv = vec2(pos.x * 0.5 + 0.5, 0.5 - pos.y * 0.5); gl_Position = vec4(pos, 1.0, 1.0); }`,
  `in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform float uAurora;
    void main() {
      vec3 c = skyAt(uv.y);
      if (uAurora > 0.01 && uv.y < 0.5) c += texture(uTex, vec2(uv.x, 1.0 - uv.y * 2.0)).rgb * 0.56 * uAurora;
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
      vec3 p = at.xyz; float t = ctr.w * sz.w + at.w * 7.0, life = 1.0, grow = 1.0;
      // spray billows up from the foot of the falls, spreads over the water and thins away
      if (sz.z > 1.5) { float q = fract(ctr.w * sz.w + at.w), a = at.w * 39.0; p.z += (0.1 + 0.55 * at.w) * sqrt(q) * 1.7; p.xy += vec2(cos(a), sin(a)) * q * 0.45; life = sin(3.1416 * sqrt(q)); grow = 0.55 + 1.0 * q; } p.xy += vec2(sin(t), cos(t * 0.8 + at.w)) * sz.x * 0.35; p.z += sin(t * 0.7) * sz.y * 0.1;
      p.xy += vec2(rot.x, -rot.y) * tpl.x * sz.x * grow; p.z += tpl.y * sz.y * grow; vec4 q = proj(p); gl_Position = clip(q.xy, q.w); q0 = tpl; vW = p; vY = q.y / scr.w; vS = vec4(at.w, sz.z, sz.x, life); }`,
  `in vec2 q0; in vec3 vW; in float vY; flat in vec4 vS; out vec4 o; uniform vec3 uAmt; ${GLSL_LIGHT}
    void main() {
      float r = dot(q0, q0); if (r > 1.0) discard;
      float n = texture(uNoise, q0 * vec2(0.13, 0.1) * min(vS.z, 2.0) + vS.x + ctr.w * vec2(0.004, 0.0015)).r * 0.7 + texture(uNoise, q0 * 0.3 + vS.x * 3.0 - ctr.w * 0.005).a * 0.4;
      float a = (1.0 - r) * (1.0 - r) * smoothstep(0.3, 0.75, n) * (vS.y < 0.5 ? uAmt.x : vS.y < 1.5 ? uAmt.y : uAmt.z * vS.w);
      if (vS.y < 1.5 && vS.y > 0.5) a *= smoothstep(0.0, 0.5, vW.z - groundH(vW.xy)); // soft against the ground
      vec3 c = mix(skyAt(vY - 0.04), vec3(1.0) * lit.x * tint.rgb, vS.y > 1.5 ? 0.72 : 0.32) + lamps(vW, vec3(0.0, 0.0, 1.0)) * 0.25; o = vec4(c * a, a);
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
      const cx = X(g.x, g.y), cy = Y(g.x, g.y);
      for (let r = 0; r < steps; r++) { const r0 = r / steps, r1 = (r + 1) / steps, A = col(r0), B = col(r1), R0 = r0 * g.r1, R1 = r1 * g.r1;
        for (let q = 0; q < seg; q++) { const a = q / seg * 6.28319, b = (q + 1) / seg * 6.28319, ca = m[0] * Math.cos(a) + m[2] * Math.sin(a), sa = m[1] * Math.cos(a) + m[3] * Math.sin(a), cb = m[0] * Math.cos(b) + m[2] * Math.sin(b), sb = m[1] * Math.cos(b) + m[3] * Math.sin(b);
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
const both3 = (pts, col, glow) => { CAP.face(pts, col, glow ? 2 : 1); CAP.face([...pts].reverse(), col, glow ? 2 : 1); };
function bar3(a, b, w, col, glow, wb = w) {
  const d = [b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * ZU], l = Math.hypot(...d) || 1, t = d.map(v => v / l), s = Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
  let u = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]]; const ul = Math.hypot(...u); u = u.map(v => v / ul);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, q, r) => { const c = [[1, 1], [-1, 1], [-1, -1], [1, -1]][q % 4]; return [p[0] + (u[0] * c[0] + v[0] * c[1]) * r / 2, p[1] + (u[1] * c[0] + v[1] * c[1]) * r / 2, p[2] + (u[2] * c[0] + v[2] * c[1]) * r / 2 / ZU]; };
  for (let q = 0; q < 4; q++) CAP.face([at(a, q, w), at(a, q + 1, w), at(b, q + 1, wb), at(b, q, wb)], col, glow ? 2 : 1);
}
const ball3 = (x, y, z, sx, sy, sz, col, glow, seg = 10, rings = 6) => place3(new Sculpt().lit(q => q.ball(0, 0, 0, sx, sy, sz, col, seg + 4, rings + 3), glow ? 1 : 0).done(), x, y, z);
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

// ---------- sculpted models ----------
// Buildings, animals and people are built once as small 3D models, in real units (one unit is one step across the
// ground, up included) with x forward and z up, then kept. Placing one copies it into the scene at a spot, turned
// and scaled. Round parts carry smooth normals, so light runs over them softly; flat parts keep their crisp faces.
const DETAIL = () => GL.on && !GL_PHONE() ? 1 : 0.7;
const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
const shadeC = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
class Sculpt {
  constructor() { this.P = []; this.N = []; this.C = []; this.n = 0; this.m = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; this.glow = 0; }
  // draw fn's parts moved to x, y, z and turned: rz around the upright, then ry (nose down), then rx (roll), scaled by s
  at(x, y, z, fn, { rz = 0, ry = 0, rx = 0, s = 1 } = {}) {
    const o = this.m, cz = Math.cos(rz), sz = Math.sin(rz), cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const r = [cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx, sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx, -sy, cy * sx, cy * cx].map(v => v * s), m = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i * 3 + j] = o[i * 3] * r[j] + o[i * 3 + 1] * r[3 + j] + o[i * 3 + 2] * r[6 + j];
    for (let i = 0; i < 3; i++) m[9 + i] = o[i * 3] * x + o[i * 3 + 1] * y + o[i * 3 + 2] * z + o[9 + i];
    this.m = m; fn(this); this.m = o; return this;
  }
  vert(p, n, c) {
    const m = this.m, l = Math.hypot(n[0], n[1], n[2]) * Math.hypot(m[0], m[3], m[6]) || 1;
    this.P.push(m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[9], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + m[10], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + m[11]);
    this.N.push((m[0] * n[0] + m[1] * n[1] + m[2] * n[2]) / l, (m[3] * n[0] + m[4] * n[1] + m[5] * n[2]) / l, (m[6] * n[0] + m[7] * n[1] + m[8] * n[2]) / l);
    this.C.push(c[0], c[1], c[2], this.glow); this.n++;
  }
  // flat polygon, corners counter-clockwise from outside
  poly(pts, col) { const n = v3.unit(v3.cross(v3.sub(pts[1], pts[0]), v3.sub(pts[2], pts[0]))); for (let q = 1; q < pts.length - 1; q++) for (const p of [pts[0], pts[q], pts[q + 1]]) this.vert(p, n, col); return this; }
  poly2(pts, col, back = col) { this.poly(pts, col); return this.poly([...pts].reverse(), back); }
  lit(fn, k = 1) { const g = this.glow; this.glow = k; fn(this); this.glow = g; return this; }
  // box with its edges planed off, so they catch the light
  box(x0, x1, y0, y1, z0, z1, col, e = 0) {
    if (!e) { for (const f of [[[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]]]) this.poly(f, col); return this; }
    const X = [x0, x1], Y = [y0, y1], Z = [z0, z1], c = (i, j, k, a) => [X[i] + (a === 0 ? 0 : i ? -e : e), Y[j] + (a === 1 ? 0 : j ? -e : e), Z[k] + (a === 2 ? 0 : k ? -e : e)], mid = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
    const out = (pts, cl) => { const n = v3.cross(v3.sub(pts[1], pts[0]), v3.sub(pts[2], pts[0])); this.poly(v3.dot(n, v3.sub(pts[0], mid)) >= 0 ? pts : [...pts].reverse(), cl); };
    for (const s of [0, 1]) { out([c(s, 0, 0, 0), c(s, 1, 0, 0), c(s, 1, 1, 0), c(s, 0, 1, 0)], col); out([c(0, s, 0, 1), c(1, s, 0, 1), c(1, s, 1, 1), c(0, s, 1, 1)], col); out([c(0, 0, s, 2), c(1, 0, s, 2), c(1, 1, s, 2), c(0, 1, s, 2)], col); }
    const hi = shadeC(col, 1.06);
    for (const a of [0, 1]) for (const b of [0, 1]) { out([c(a, b, 0, 0), c(a, b, 1, 0), c(a, b, 1, 1), c(a, b, 0, 1)], hi); out([c(a, 0, b, 0), c(a, 1, b, 0), c(a, 1, b, 2), c(a, 0, b, 2)], hi); out([c(0, a, b, 1), c(1, a, b, 1), c(1, a, b, 2), c(0, a, b, 2)], hi); for (const k of [0, 1]) out([c(a, b, k, 0), c(a, b, k, 1), c(a, b, k, 2)], hi); }
    return this;
  }
  // a skin over a net of points; near(i, j) tells which way is in, so every face turns outward
  net(nu, nv, at, col, near, flat, loop = true) {
    const G = [], cf = typeof col === "function" ? col : () => col;
    for (let i = 0; i <= nu; i++) { G.push([]); for (let j = 0; j <= nv; j++) G[i].push(at(i, loop ? j % nv : j)); }
    const N = G.map((row, i) => row.map((p, j) => {
      const a = G[Math.max(0, i - 1)][j], b = G[Math.min(nu, i + 1)][j], c = loop ? G[i][(j + nv - 1) % nv] : G[i][Math.max(0, j - 1)], d = loop ? G[i][(j + 1) % nv] : G[i][Math.min(nv, j + 1)];
      let n = v3.cross(v3.sub(b, a), v3.sub(d, c)); const o = v3.sub(p, near(i, j)); if (Math.hypot(...n) < 1e-9) n = o; n = v3.unit(n); return v3.dot(n, o) < 0 ? [-n[0], -n[1], -n[2]] : n;
    }));
    const tri = (A, B, C) => {
      const [a, b, c] = [A, B, C].map(([i, j]) => G[i][j]), f = v3.cross(v3.sub(b, a), v3.sub(c, a)); if (Math.hypot(...f) < 1e-10) return;
      const s = [A, B, C].reduce((q, [i, j]) => q + v3.dot(f, N[i][j]), 0), L = s >= 0 ? [A, B, C] : [A, C, B], fn = flat ? v3.unit(s >= 0 ? f : [-f[0], -f[1], -f[2]]) : null;
      const cc = flat ? cf(...A) : null; for (const [i, j] of L) this.vert(G[i][j], fn || N[i][j], cc || cf(i, j));
    };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { tri([i, j], [i + 1, j], [i + 1, j + 1]); tri([i, j], [i + 1, j + 1], [i, j + 1]); }
    return this;
  }
  // turned on a lathe: profile is [radius, height] from bottom to top
  lathe(x, y, prof, col, seg = 16, { flat = false, rot = 0, sx = 1, sy = 1 } = {}) {
    const n = seg > 8 ? Math.max(8, Math.round(seg * DETAIL())) : seg;
    return this.net(prof.length - 1, n, (i, j) => { const a = rot + j / n * 6.283185; return [x + Math.cos(a) * prof[i][0] * sx, y + Math.sin(a) * prof[i][0] * sy, prof[i][1]]; }, col, i => [x, y, prof[Math.min(prof.length - 1, Math.max(0, i))][1] + (i === 0 ? 1e-3 : i === prof.length - 1 ? -1e-3 : 0)], flat);
  }
  ball(x, y, z, rx, ry, rz, col, seg = 12, rings = 8) {
    const s = Math.max(6, Math.round(seg * DETAIL())), r = Math.max(4, Math.round(rings * DETAIL())), f = typeof col === "function" ? (i, j) => { const a = i / r * Math.PI, b = j / s * 6.283185; return col(Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)); } : col;
    return this.net(r, s, (i, j) => { const a = i / r * Math.PI, b = j / s * 6.283185; return [x + Math.sin(a) * Math.cos(b) * rx, y + Math.sin(a) * Math.sin(b) * ry, z + Math.cos(a) * rz]; }, f, () => [x, y, z]);
  }
  // a limb, rope or body along a line of points; r is one radius or [sideways, up] at each point, and col may be a
  // function of (how far along 0-1, which way that bit of skin faces: -1 down to 1 up). Ends are rounded off.
  tube(pts, r, col, seg = 8, { ends = true, flat = false } = {}) {
    const n = seg > 6 ? Math.max(5, Math.round(seg * DETAIL())) : seg, R = pts.map((_, k) => { const q = Array.isArray(r) ? r[Math.min(k, r.length - 1)] : r; return Array.isArray(q) ? q : [q, q]; }), rows = [], last = pts.length - 1;
    const tan = k => v3.unit(v3.sub(pts[Math.min(last, k + 1)], pts[Math.max(0, k - 1)])), cap = (k, sg) => { const t = tan(k), m = Math.min(...R[k]); for (const q of sg < 0 ? [1, 0.7] : [0.7, 1]) { const c = Math.sqrt(Math.max(0, 1 - q * q)); rows.push({ p: pts[k].map((v, e) => v + t[e] * sg * q * m), r: R[k].map(v => v * c), t, u: k / (last || 1) }); } };
    if (ends) cap(0, -1); pts.forEach((p, k) => rows.push({ p, r: R[k], t: tan(k), u: k / (last || 1) })); if (ends) cap(last, 1);
    for (const w of rows) { let s = v3.cross([0, 0, 1], w.t); if (Math.hypot(...s) < 0.12) s = v3.cross([1, 0, 0], w.t).map(v => -v); w.s = v3.unit(s); w.v = v3.cross(w.t, w.s); }
    for (let k = 1; k < rows.length; k++) if (v3.dot(rows[k].s, rows[k - 1].s) < 0) { rows[k].s = rows[k].s.map(v => -v); rows[k].v = rows[k].v.map(v => -v); }
    const f = typeof col === "function" ? (i, j) => col(rows[i].u, Math.sin(j / n * 6.283185) * Math.sign(rows[i].v[2] || 1), j / n) : col;
    return this.net(rows.length - 1, n, (i, j) => { const w = rows[i], a = j / n * 6.283185, c = Math.cos(a) * w.r[0], d = Math.sin(a) * w.r[1]; return [0, 1, 2].map(e => w.p[e] + w.s[e] * c + w.v[e] * d); }, f, i => { const w = rows[i], e = !ends ? 0 : i === 0 ? 1e-3 : i === rows.length - 1 ? -1e-3 : 0; return w.p.map((v, q) => v + w.t[q] * e); }, flat);
  }
  // a tapered square bar between two points
  bar(a, b, w, col, wb = w) { return this.tube([a, b], [w / 2 * 1.4142, wb / 2 * 1.4142], col, 4, { ends: false, flat: true }); }
  cone(a, b, r, col, seg = 7) { return this.tube([a, b], [r, 0.0005], col, seg, { ends: false }); }
  done() { this.P = new Float32Array(this.P); this.N = new Float32Array(this.N); this.C = Uint8Array.from(this.C, (v, k) => k % 4 === 3 ? Math.round(clamp(v, 0, 1) * 255) : clamp(Math.round(v), 0, 255)); return this; }
}
const MODELS = new Map();
function model(key, make) { let m = MODELS.get(key); if (!m) { m = new Sculpt(); make(m); m.kept = true; MODELS.set(key, m.done()); } return m; }
// Stand a model at x, y, h, facing dir; gx, gy tilt its feet to the slope of the ground. sheen is the least each
// part glows, for things that are lit from inside.
function place3(m, x, y, h, dir = 0, s = 1, gx = 0, gy = 0) {
  const c = Math.cos(dir) * s, d = Math.sin(dir) * s, cn = Math.cos(dir), dn = Math.sin(dir), { P: p, N: nn, C: cc, n } = m;
  if (CAP && CAP === GL.dynM && m.kept) { GL.moving.push([m, x, y, h, CAP.bias, c, d, gx, gy, s / ZU]); return; }
  if (CAP) {
    while (CAP.n + n > CAP.cap) CAP.alloc(CAP.cap * 2);
    const { f, u, i8, bias, kind } = CAP;
    for (let k = 0, o = CAP.n, a = 0, b = 0; k < n; k++, o++, a += 3, b += 4) {
      const q = o * 7, w = o * 28, X = p[a], Y = p[a + 1];
      f[q] = x + X * c - Y * d; f[q + 1] = y + X * d + Y * c; f[q + 2] = h + (p[a + 2] + X * gx + Y * gy) * s / ZU;
      i8[w + 12] = (nn[a] * cn - nn[a + 1] * dn) * 127; i8[w + 13] = (nn[a] * dn + nn[a + 1] * cn) * 127; i8[w + 14] = nn[a + 2] * 127;
      u[w + 16] = cc[b]; u[w + 17] = cc[b + 1]; u[w + 18] = cc[b + 2]; u[w + 19] = cc[b + 3]; f[q + 5] = bias; u[w + 24] = kind;
    }
    CAP.n += n; return;
  }
  // without WebGL: the faces turned toward the viewer, far ones first
  const L = [], at = a => { const X = p[a], Y = p[a + 1]; return [x + X * c - Y * d, y + X * d + Y * c, h + (p[a + 2] + X * gx + Y * gy) * s / ZU]; };
  for (let k = 0; k < n; k += 3) {
    const a = k * 3, A = at(a), B = at(a + 3), C3 = at(a + 6), sa = P(...A), sb = P(...B), sc = P(...C3); if ((sb[0] - sa[0]) * (sc[1] - sa[1]) - (sb[1] - sa[1]) * (sc[0] - sa[0]) <= 0.02) continue;
    L.push([depthKey((A[0] + B[0] + C3[0]) / 3, (A[1] + B[1] + C3[1]) / 3, (A[2] + B[2] + C3[2]) / 3), sa, sb, sc, k]);
  }
  L.sort((a, b) => a[0] - b[0]); ctx.lineWidth = 0.7; ctx.lineJoin = "round";
  for (const [, sa, sb, sc, k] of L) {
    const a = k * 3, b = k * 4, X = nn[a] + nn[a + 3] + nn[a + 6], Y = nn[a + 1] + nn[a + 4] + nn[a + 7], Z = nn[a + 2] + nn[a + 5] + nn[a + 8], g = cc[b + 3] / 255, col = [0, 1, 2].map(e => (cc[b + e] + cc[b + 4 + e] + cc[b + 8 + e]) / 3);
    const l = lit(col, 0.6 + 0.46 * Math.max(0, ((X * cn - Y * dn) * SUN[0] + (X * dn + Y * cn) * SUN[1] + Z * SUN[2]) / 3)); ctx.fillStyle = ctx.strokeStyle = rgb(g ? lerp3(l, col, g) : l);
    ctx.beginPath(); ctx.moveTo(sa[0], sa[1]); ctx.lineTo(sb[0], sb[1]); ctx.lineTo(sc[0], sc[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}
// how much the ground rises ahead of and beside something standing on it, in the model's own directions
function slopeAt(x, y, dir, r = 0.14) { const c = Math.cos(dir) * r, d = Math.sin(dir) * r, k = ZU / (2 * r); return [clamp((gridH(x + c, y + d) - gridH(x - c, y - d)) * k, -0.7, 0.7), clamp((gridH(x - d, y + c) - gridH(x + d, y - c)) * k, -0.7, 0.7)]; }
// the soft dark patch under something that moves (standing things get real shadows)
function footShadow(x, y, h, dir, a, b, gx = 0, gy = 0) {
  for (const [k, al] of [[1.25, 0.07], [1, 0.08], [0.72, 0.09]]) {
    ctx.beginPath();
    for (let q = 0; q < 14; q++) { const t = q / 14 * 6.2832, u = Math.cos(t) * a * k, v = Math.sin(t) * b * k, p = P(x + u * Math.cos(dir) - v * Math.sin(dir), y + u * Math.sin(dir) + v * Math.cos(dir), h + (u * gx + v * gy) / ZU); q ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
    ctx.closePath(); ctx.fillStyle = rgba([16, 14, 24], al * (0.4 + 0.6 * S.light)); ctx.fill();
  }
}
const isNight = () => S.light < 0.7, SNOW = [240, 244, 250];

// ---------- buildings ----------
// A tiled roof with n sides, hollowed on its way up and lifting at the corners. R is how far the eaves reach, r the
// width left at the top; ribs are the rows of round tiles.
function tiledRoof(S2, n, R, r, z0, H, lift, col, { ribs = 0, th = 0.035, snow = false, rot = 0, ridge = shadeC(col, 1.35), trim = shadeC(col, 0.72), hollow = 0.42, ridgeW = 0.016 } = {}) {
  const T = Math.tan(Math.PI / n), nv = 5, nu = 10, half = v => lerp(R, r, v), z = (u, v) => z0 + H * v * (1 - hollow + hollow * v) + lift * Math.pow(Math.abs(u), 3.2) * (1 - v) * (1 - v);
  for (let k = 0; k < n; k++) S2.at(0, 0, 0, () => {
    const at = (u, v, dz = 0) => [half(v), u * half(v) * T, z(u, v) + dz], inn = () => [0, 0, z0 - 9];
    S2.net(nv, nu, (i, j) => at(j / nu * 2 - 1, i / nv), (i, j) => shadeC(col, 0.94 + 0.12 * hash(i * 3 + k, j)), inn, false, false);
    // the edge under the tiles, and the boards seen from below
    S2.net(1, nu, (i, j) => { const p = at(j / nu * 2 - 1, 0); return i ? p : [p[0] - 0.006, p[1] * 0.99, p[2] - th]; }, trim, () => [0, 0, z0], true, false);
    S2.net(1, nu, (i, j) => { const u = j / nu * 2 - 1, p = at(u, 0); return i ? [p[0] - 0.006, p[1] * 0.99, p[2] - th] : [r * 0.9 + R * 0.25, u * (r * 0.9 + R * 0.25) * T, z0 - th * 0.4]; }, [104, 66, 44], () => [0, 0, z0 + 9], true, false);
    if (ribs && !snow) for (let q = 0; q < ribs; q++) {
      const y = ((q + 0.5) / ribs * 2 - 1) * R * T, top = Math.min(1, (R - Math.abs(y) / T) / (R - r)) - 0.02, w = R * T / ribs * 0.42, m = 4; if (top < 0.06) continue;
      for (let e = 0; e < m; e++) { const P2 = [e, e + 1].map(g => { const v = top * g / m, h = half(v), b = [h, y, z(clamp(y / (h * T), -1, 1), v)]; return [[b[0], y - w, b[2]], [b[0], y, b[2] + 0.013], [b[0], y + w, b[2]]]; }); S2.poly([P2[0][0], P2[0][1], P2[1][1], P2[1][0]], shadeC(col, 1.1)); S2.poly([P2[0][1], P2[0][2], P2[1][2], P2[1][1]], shadeC(col, 1.02)); if (!e) S2.poly([[P2[0][0][0], y - w, P2[0][0][2] - 0.008], [P2[0][2][0], y + w, P2[0][2][2] - 0.008], P2[0][1]], shadeC(col, 1.3)); }
    }
    if (snow) {
      // a quilt of snow that stops at an uneven line above the eaves
      const lo = u => 0.05 + 0.1 * hash(Math.round(u * 5) + k * 7, 3), sn = (i, j) => { const u = j / nu * 2 - 1, v = i === 0 ? lo(u) : lerp(lo(u), 1, (i - 1) / (nv - 1)); return at(u, v, i === 0 ? 0 : 0.032 + 0.008 * hash(i + k, j)); };
      S2.net(nv, nu, sn, SNOW, inn, false, false);
    }
    const c = Array.from({ length: 6 }, (_, q) => { const v = q / 5 * 0.98; return [half(v), half(v) * T, z(1, v) + (snow ? 0.022 : 0.006)]; }); c[0][2] += 0.012;
    S2.tube(c, c.map((_, q) => ridgeW * (q ? 1 : 1.25)), snow ? SNOW : ridge, 6);
  }, { rz: rot + k / n * 6.283185 });
}
// rows of slightly different stones around a block
function stoneBase(S2, x0, x1, y0, y1, z0, z1, col, n = 4, rows = 1, seed = 1) {
  const e = 0.012; S2.box(x0 + e, x1 - e, y0 + e, y1 - e, z0, z1 - 0.004, shadeC(col, 0.62));
  for (let r = 0; r < rows; r++) { const a = lerp(z0, z1, r / rows), b = lerp(z0, z1, (r + 1) / rows);
    for (const [ax, lo, hi] of [[0, x0, x1], [1, y0, y1]]) for (const sd of [0, 1]) { let p = 0; for (let q = 0; q < n; q++) { const w = q === n - 1 ? 1 : (q + 1 + (hash(q + seed, r * 3 + ax + sd * 5) - 0.5) * 0.5) / n, c = shadeC(col, 0.88 + 0.22 * hash(q * 3 + seed, r + ax * 2 + sd * 7)), u0 = lerp(lo, hi, p) + 0.003, u1 = lerp(lo, hi, w) - 0.003, d = 0.05; p = w;
      ax ? S2.box(sd ? x1 - d : x0, sd ? x1 : x0 + d, u0, u1, a + 0.002, b - 0.002, c, 0.007) : S2.box(u0, u1, sd ? y1 - d : y0, sd ? y1 : y0 + d, a + 0.002, b - 0.002, c, 0.007); } } }
}
const TILE = [82, 70, 84], VERM = [204, 58, 38], VERMD = [150, 40, 30], GOLD = [222, 176, 78], STONE = [164, 158, 150];
function makePagoda(S2, snow, night) {
  const wood = [128, 82, 52], dark = [92, 58, 38];
  stoneBase(S2, -0.5, 0.5, -0.5, 0.5, -0.12, 0.045, STONE, 5, 2, 3); S2.box(-0.47, 0.47, -0.47, 0.47, 0.03, 0.062, shadeC(STONE, 1.12), 0.012);
  S2.box(-0.17, 0.17, 0.47, 0.6, -0.1, 0.03, shadeC(STONE, 1.02), 0.012); S2.box(-0.17, 0.17, 0.58, 0.71, -0.12, -0.012, shadeC(STONE, 0.94), 0.012);
  if (snow) { S2.box(-0.15, 0.15, 0.61, 0.7, -0.014, 0.002, SNOW, 0.006); for (const s of [-1, 1]) S2.box(s < 0 ? -0.48 : 0.41, s < 0 ? -0.41 : 0.48, -0.46, 0.46, 0.06, 0.078, SNOW, 0.008); }
  for (let q = 0; q < 9; q++) S2.box(-0.4 + q * 0.089, -0.314 + q * 0.089, -0.4, 0.4, 0.06, 0.09, shadeC(wood, 0.86 + 0.22 * hash(q, 5)), 0.004);
  const p = 0.33, top = 0.6;
  for (const [x, y] of [[-p, -p], [p, -p], [-p, p], [p, p]]) {
    S2.lathe(x, y, [[0.056, 0.085], [0.056, 0.105], [0.04, 0.118], [0.036, 0.13], [0.036, top - 0.1], [0.036, top]], VERM, 12); S2.lathe(x, y, [[0.0375, 0.5], [0.0415, 0.503], [0.0415, 0.522], [0.0375, 0.525]], GOLD, 12);
    S2.box(x - 0.07, x + 0.07, y - 0.026, y + 0.026, top - 0.065, top - 0.035, VERMD, 0.005); S2.box(x - 0.026, x + 0.026, y - 0.07, y + 0.07, top - 0.066, top - 0.036, VERMD, 0.005);
  }
  for (const s of [-1, 1]) { S2.box(-0.4, 0.4, s * p - 0.024, s * p + 0.024, top - 0.04, top + 0.02, VERMD, 0.005); S2.box(s * p - 0.024, s * p + 0.024, -0.4, 0.4, top - 0.041, top + 0.019, VERMD, 0.005); }
  // railings on three sides; the steps lead in on the fourth
  const rail = (rz) => S2.at(0, 0, 0, () => { S2.box(p - 0.017, p + 0.017, -p, p, 0.255, 0.283, VERM, 0.006); S2.box(p - 0.01, p + 0.01, -p, p, 0.145, 0.162, VERMD, 0.003); for (let q = 0; q < 7; q++) S2.box(p - 0.007, p + 0.007, -0.255 + q * 0.085 - 0.007, -0.255 + q * 0.085 + 0.007, 0.09, 0.258, VERMD); }, { rz });
  rail(0); rail(Math.PI); rail(-Math.PI / 2);
  // a low tea table with two cushions, under a hanging paper lamp
  S2.box(-0.11, 0.11, -0.08, 0.08, 0.15, 0.17, dark, 0.006); for (const [x, y] of [[-0.09, -0.06], [0.09, -0.06], [-0.09, 0.06], [0.09, 0.06]]) S2.box(x - 0.01, x + 0.01, y - 0.01, y + 0.01, 0.09, 0.15, dark);
  S2.lathe(-0.03, 0.01, [[0.02, 0.17], [0.027, 0.185], [0.02, 0.2], [0.004, 0.207]], [96, 122, 110], 10); S2.lathe(0.05, -0.02, [[0.01, 0.17], [0.014, 0.188]], [236, 232, 220], 8);
  for (const s of [-1, 1]) S2.ball(s * 0.19, 0, 0.105, 0.065, 0.065, 0.02, [96, 78, 128]);
  S2.tube([[0, 0, 0.6], [0, 0, 0.52]], 0.004, [50, 40, 40], 4); S2.lit(() => S2.ball(0, 0, 0.475, 0.048, 0.048, 0.05, [255, 214, 150], 10, 8), night ? 1 : 0.15); for (const z of [0.43, 0.515]) S2.lathe(0, 0, [[0.026, z], [0.028, z + 0.006], [0.02, z + 0.013]], [60, 44, 40], 10);
  tiledRoof(S2, 4, 0.7, 0.2, 0.625, 0.27, 0.075, TILE, { ribs: 11, snow, ridge: [124, 108, 122] });
  // upper storey: lattice windows between red posts
  S2.box(-0.165, 0.165, -0.165, 0.165, 0.84, 1.03, [234, 222, 200]); S2.box(-0.205, 0.205, -0.205, 0.205, 0.872, 0.888, VERMD, 0.004);
  for (let k = 0; k < 4; k++) S2.at(0, 0, 0, () => {
    S2.box(0.15, 0.182, 0.15, 0.182, 0.84, 1.03, VERM, 0.005); S2.box(0.16, 0.178, -0.165, 0.165, 0.995, 1.03, VERMD); S2.box(0.198, 0.206, -0.206, 0.206, 0.915, 0.925, VERM); for (let q = -4; q <= 4; q++) S2.box(0.199, 0.205, q * 0.049 - 0.004, q * 0.049 + 0.004, 0.885, 0.918, VERM);
    S2.lit(() => S2.poly([[0.1665, -0.085, 0.905], [0.1665, 0.085, 0.905], [0.1665, 0.085, 0.985], [0.1665, -0.085, 0.985]], night ? [246, 190, 118] : [92, 74, 66]), night ? 0.8 : 0);
    for (let q = -2; q <= 2; q++) S2.box(0.165, 0.172, q * 0.042 - 0.004, q * 0.042 + 0.004, 0.9, 0.99, dark); S2.box(0.165, 0.173, -0.09, 0.09, 0.941, 0.949, dark);
  }, { rz: k * Math.PI / 2 });
  tiledRoof(S2, 4, 0.37, 0.022, 1.04, 0.25, 0.055, TILE, { ribs: 7, snow, ridge: [124, 108, 122], ridgeW: 0.013 });
  S2.lathe(0, 0, [[0.04, 1.28], [0.042, 1.3], [0.022, 1.315], [0.03, 1.335], [0.009, 1.35], [0.008, 1.47], [0.018, 1.485], [0.02, 1.5], [0.001, 1.535]], GOLD, 12); for (let q = 0; q < 4; q++) S2.lathe(0, 0, [[0.008, 1.363 + q * 0.026], [0.026 - q * 0.003, 1.369 + q * 0.026], [0.026 - q * 0.003, 1.374 + q * 0.026], [0.008, 1.38 + q * 0.026]], GOLD, 12);
}
const flowerBox = (S2, w, snow) => { S2.box(-0.004, 0.06, -w, w, -0.045, 0, [112, 70, 44], 0.005); for (let q = 0; q < 7; q++) { const y = lerp(-w + 0.02, w - 0.02, q / 6), g = hash(q, 77); S2.ball(0.03, y, 0.01, 0.024, 0.024, 0.022, snow ? [70, 104, 74] : [92, 138, 70], 6, 4); if (snow) S2.ball(0.034, y, 0.026, 0.021, 0.021, 0.011, SNOW, 6, 4); else S2.ball(0.042, y, 0.024 + g * 0.012, 0.0125, 0.0125, 0.0125, [[232, 86, 92], [250, 206, 92], [246, 240, 236]][q % 3], 6, 4); } };
// the cabin dressed for Christmas: coloured lights along the eaves and up the gable, fir garlands with red bows, a
// wreath round the little window, candy canes by the step and presents beside the door
function yuletide(S2, night) {
  const RED = [214, 48, 44], FIR = [54, 104, 62], WHITE = [246, 244, 240], BULB = [[255, 96, 80], [110, 232, 140], [255, 222, 110], [120, 180, 255]], X1 = 0.56, X0 = -0.52, wall = 0.42;
  const slope = v => [0.479 * (1 - v), 0.6 + 0.518 * v * (0.84 + 0.16 * v)];
  // a wire that sags between hooks, with a bulb at every dip and hook
  const string = (at, n, k0) => { const pts = Array.from({ length: n * 2 + 1 }, (_, k) => { const p = at(k / (n * 2)); return [p[0], p[1], p[2] - (k % 2 ? 0.014 : 0)]; }); S2.tube(pts, 0.0035, [44, 70, 50], 4); S2.lit(() => pts.forEach((p, k) => S2.ball(p[0], p[1], p[2] - 0.013, 0.0125, 0.0125, 0.0155, BULB[(k + k0) % 4], 6, 5)), night ? 1 : 0.5); };
  for (const s of [-1, 1]) { string(u => [lerp(X0 + 0.02, X1 - 0.01, u), s * 0.492, 0.588], 8, s + 1); string(u => { const [y, z] = slope(u); return [X1 + 0.024, s * y, z - 0.006]; }, 5, s + 2); }
  const bow = (x, y, z, q) => { for (const s of [-1, 1]) { S2.ball(x, y + s * 0.022 * q, z + 0.004 * q, 0.009 * q, 0.02 * q, 0.013 * q, RED, 8, 5); S2.tube([[x, y, z], [x + 0.003, y + s * 0.012 * q, z - 0.022 * q], [x, y + s * 0.02 * q, z - 0.046 * q]], [[0.005 * q, 0.008 * q]], shadeC(RED, 0.88), 5); } S2.ball(x + 0.005, y, z, 0.01 * q, 0.01 * q, 0.01 * q, shadeC(RED, 1.1), 6, 4); };
  // fir twigs bunched along a line, with a berry here and there
  const garland = (at, n, r) => { for (let k = 0; k <= n; k++) { const [x, y, z] = at(k / n), g = hash(k, 41); S2.ball(x, y, z, r * (0.9 + 0.3 * g), r * (0.9 + 0.3 * hash(k, 42)), r * (0.85 + 0.3 * hash(k, 43)), shadeC(FIR, 0.82 + 0.4 * g), 6, 4); if (k % 3 === 1) S2.ball(x + r * 0.8, y + (g - 0.5) * r, z + r * 0.3, 0.008, 0.008, 0.008, k % 2 ? RED : GOLD, 6, 4); } };
  // over the door
  garland(u => { const a = u * Math.PI, y = -Math.cos(a) * 0.125; return [wall + 0.03, y, 0.485 + 0.03 * Math.sin(a) - (Math.abs(y) > 0.115 ? 0.03 : 0)]; }, 13, 0.02); bow(wall + 0.056, 0, 0.518, 0.95);
  // the wreath round the window in the gable
  garland(u => [wall + 0.03, Math.cos(u * 6.283) * 0.074, 0.8 + Math.sin(u * 6.283) * 0.074], 18, 0.0195); bow(wall + 0.056, 0, 0.727, 1.05);
  // candy canes, striped by winding red round white
  for (const s of [-1, 1]) {
    const x = 0.665, y = s * 0.2, L = [[x, y, -0.06], [x, y, 0.03], [x, y, 0.1], [x, y, 0.17], ...[0, 1, 2, 3, 4].map(k => { const a = k / 4 * Math.PI; return [x, y - s * (0.034 - 0.034 * Math.cos(a)), 0.2 + 0.034 * Math.sin(a)]; }), [x, y - s * 0.068, 0.178]], fine = [];
    for (let k = 0; k < L.length - 1; k++) for (let e = 0; e < (k < 3 ? 4 : 2); e++) fine.push([0, 1, 2].map(c => lerp(L[k][c], L[k + 1][c], e / (k < 3 ? 4 : 2)))); fine.push(L[L.length - 1]);
    for (let k = 0; k < fine.length - 1; k++) S2.tube([fine[k], fine[k + 1]], 0.0145, k % 2 ? RED : WHITE, 8, { ends: k === fine.length - 2 });
    S2.ball(x, y, -0.002, 0.045, 0.045, 0.018, SNOW, 9, 5); bow(x + 0.015, y, 0.135, 0.7);
  }
  // presents by the door, ribbon both ways and a bow on top
  for (const [x, y, z, w, h, turn, c, rib] of [[0.53, -0.285, -0.01, 0.062, 0.1, 0.2, [52, 116, 92], GOLD], [0.61, -0.36, -0.01, 0.046, 0.07, -0.35, [206, 58, 52], WHITE], [0.53, -0.283, 0.09, 0.042, 0.055, 0.65, [84, 116, 178], WHITE]]) S2.at(x, y, z, () => {
    S2.box(-w, w, -w, w, 0, h, c, 0.005); S2.box(-w - 0.003, w + 0.003, -0.009, 0.009, 0, h + 0.003, rib, 0.002); S2.box(-0.009, 0.009, -w - 0.003, w + 0.003, 0, h + 0.003, rib, 0.002);
    for (const s of [-1, 1]) S2.ball(s * 0.015, 0, h + 0.011, 0.016, 0.009, 0.01, rib, 7, 4);
  }, { rz: turn });
}
function makeCabin(S2, snow, night) {
  const x0 = -0.38, x1 = 0.42, y0 = -0.35, y1 = 0.35, wb = 0.06, wt = 0.647, T = [96, 60, 40], plas = [240, 230, 210], frame = [84, 52, 36], glass = night ? [255, 206, 128] : [92, 118, 140], ym = 0, X0 = -0.52, X1 = 0.56, zt = 1.088, Y = 0.47;
  stoneBase(S2, x0 - 0.045, x1 + 0.045, y0 - 0.045, y1 + 0.045, -0.1, wb, [156, 148, 140], 6, 2, 9);
  S2.box(x0, x1, y0, y1, wb, wt, plas);
  // weatherboards along the foot of the walls, corner posts, a rail and a top beam
  for (const [rz, w, d, o] of [[0, y1, x1, 0], [Math.PI, y1, -x0, 0], [Math.PI / 2, (x1 - x0) / 2, y1, -0.02], [-Math.PI / 2, (x1 - x0) / 2, y1, 0.02]]) S2.at(0, 0, 0, () => { const n = Math.round(w * 2 / 0.07); for (let q = 0; q < n; q++) S2.box(d, d + 0.012, o - w + q * 2 * w / n + 0.002, o - w + (q + 1) * 2 * w / n - 0.002, wb, 0.215, shadeC([142, 94, 60], 0.88 + 0.22 * hash(q, d * 9 + rz)), 0.003); S2.box(d, d + 0.02, o - w, o + w, 0.21, 0.236, T, 0.004); S2.box(d - 0.01, d + 0.022, o - w - 0.02, o + w + 0.02, wt - 0.055, wt, T, 0.005); }, { rz });
  for (const x of [x0, x1]) for (const y of [y0, y1]) S2.box(x - 0.026, x + 0.026, y - 0.026, y + 0.026, wb, wt, T, 0.006);
  // a window in its frame: glass, glazing bars, a sill; shut is how wide the shutters are
  const win = (w, h, box, shut) => {
    S2.box(0, 0.022, -w - 0.022, w + 0.022, -h - 0.022, h + 0.022, frame, 0.005); S2.lit(() => S2.poly([[0.023, -w, -h], [0.023, w, -h], [0.023, w, h], [0.023, -w, h]], glass), night ? 1 : 0.1);
    if (!night) S2.poly([[0.0235, -w * 0.2, -h], [0.0235, w * 0.3, -h], [0.0235, w * 0.85, h], [0.0235, w * 0.35, h]], [148, 176, 194]);
    S2.box(0.02, 0.032, -0.006, 0.006, -h, h, frame); S2.box(0.02, 0.031, -w, w, -0.006, 0.006, frame); S2.box(0, 0.05, -w - 0.04, w + 0.04, -h - 0.042, -h - 0.02, T, 0.005); if (snow) S2.box(0.012, 0.048, -w - 0.03, w + 0.03, -h - 0.021, -h - 0.008, SNOW, 0.005);
    if (shut) for (const s of [-1, 1]) { const a = s * (w + 0.026), b = s * (w + 0.026 + shut); S2.box(0, 0.016, Math.min(a, b), Math.max(a, b), -h - 0.018, h + 0.018, [74, 104, 96], 0.004); for (let q = 0; q < 5; q++) S2.box(0.014, 0.02, Math.min(a, b) + 0.01, Math.max(a, b) - 0.01, -h + 0.012 + q * h * 0.4, -h + 0.024 + q * h * 0.4, [92, 124, 114]); }
    if (box) S2.at(0.012, 0, -h - 0.045, () => flowerBox(S2, w + 0.02, snow));
  };
  S2.at(0.02, y1, 0.42, () => win(0.115, 0.1, true, 0.07), { rz: Math.PI / 2 }); S2.at(0.02, y0, 0.42, () => win(0.115, 0.1, false, 0.07), { rz: -Math.PI / 2 }); S2.at(x0, 0, 0.42, () => win(0.1, 0.1, false, 0), { rz: Math.PI });
  // the front door in the gable end: planks, a small pane, a knob, a step, a porch lamp and a little round window above
  S2.at(x1, 0, 0, () => {
    S2.box(0, 0.026, -0.108, 0.108, wb, 0.49, frame, 0.005); for (let q = 0; q < 4; q++) S2.box(0.02, 0.034, -0.083 + q * 0.0415, -0.0435 + q * 0.0415, wb + 0.005, 0.465, shadeC([168, 74, 52], 0.92 + 0.14 * hash(q, 4)), 0.003);
    S2.lit(() => S2.box(0.03, 0.037, -0.042, 0.042, 0.345, 0.425, glass), night ? 1 : 0.1); S2.box(0.034, 0.041, -0.004, 0.004, 0.345, 0.425, frame); S2.box(0.034, 0.041, -0.042, 0.042, 0.381, 0.389, frame); S2.ball(0.045, 0.062, 0.25, 0.011, 0.011, 0.011, GOLD, 8, 6);
    S2.box(0.02, 0.19, -0.14, 0.14, -0.06, 0.03, [162, 154, 146], 0.012); if (snow) S2.box(0.1, 0.185, -0.13, 0.13, 0.028, 0.042, SNOW, 0.006);
    S2.box(0.0, 0.05, 0.143, 0.157, 0.435, 0.449, frame); S2.box(0.032, 0.068, 0.132, 0.168, 0.418, 0.43, [50, 44, 44], 0.004); S2.lit(() => S2.box(0.037, 0.063, 0.137, 0.163, 0.366, 0.418, [255, 212, 140]), night ? 1 : 0.2); S2.box(0.034, 0.066, 0.134, 0.166, 0.355, 0.367, [50, 44, 44], 0.003);
    if (snow) { const n = 20; for (let q = 0; q < n; q++) { const a = q / n * 6.283; S2.ball(0.046, Math.cos(a) * 0.046, 0.3 + Math.sin(a) * 0.046, 0.013, 0.015, 0.015, q % 5 === 0 ? [214, 48, 44] : [54, 104, 62], 6, 4); } for (const s of [-1, 1]) S2.cone([0.058, 0, 0.256], [0.06, s * 0.03, 0.225], 0.012, [214, 48, 44], 5); S2.ball(0.06, 0, 0.256, 0.011, 0.012, 0.011, [214, 48, 44], 6, 4); }
  });
  // gables: upright boards up to the roof
  for (const [x, s] of [[x1, 1], [x0, -1]]) { const n = 10; for (let q = 0; q < n; q++) { const a = lerp(y0, y1, q / n), b = lerp(y0, y1, (q + 1) / n), h = y => lerp(zt, wt, Math.abs(y) / Y) - 0.03, pts = [[x + s * 0.012, a + 0.002, wt], [x + s * 0.012, b - 0.002, wt], [x + s * 0.012, b - 0.002, h(b)], [x + s * 0.012, a + 0.002, h(a)]]; S2.poly(s > 0 ? pts : pts.reverse(), shadeC([142, 94, 60], 0.86 + 0.24 * hash(q, x * 9))); } }
  S2.at(x1 + 0.014, 0, 0.8, () => { const ring = (r, d, c, k) => S2.lit(() => S2.poly(Array.from({ length: 14 }, (_, q) => [d, Math.cos(q / 14 * 6.283) * r, Math.sin(q / 14 * 6.283) * r]), c), k); ring(0.062, 0.004, frame, 0); ring(0.046, 0.008, glass, night ? 1 : 0.1); S2.box(0.008, 0.013, -0.004, 0.004, -0.046, 0.046, frame); S2.box(0.008, 0.013, -0.046, 0.046, -0.004, 0.004, frame); });
  // the roof: two hollowed slopes of tiles, a thick edge, barge boards and a ridge with an end tile
  const zr = 0.6, nv = 5, zz = v => zr + (zt + 0.03 - zr) * v * (0.84 + 0.16 * v), n = 13;
  for (const s of [-1, 1]) {
    const at = (x, v, d = 0) => [x, s * Y * (1 - v) * 1.02, zz(v) + d], inn = () => [0, 0, -9];
    S2.net(nv, 8, (i, j) => at(lerp(X0, X1, j / 8), i / nv, 0.03), (i, j) => shadeC([100, 74, 74], 0.94 + 0.12 * hash(i + 3, j * s)), inn, false, false); S2.net(nv, 1, (i, j) => at(j ? X1 : X0, i / nv, -0.018), [104, 68, 46], () => [0, 0, 9], true, false);
    S2.net(1, 1, (i, j) => at(j ? X1 : X0, 0, i ? 0.03 : -0.018), [66, 48, 48], () => [0, 0, zr], true, false);
    if (!snow) for (let q = 0; q < n; q++) for (let e = 0; e < 4; e++) { const x = lerp(X0, X1, (q + 0.5) / n), w = 0.017, A = [e, e + 1].map(g => { const a = at(x, g / 4 * 0.97, 0.029); return [[x - w, a[1], a[2]], [x, a[1], a[2] + 0.016], [x + w, a[1], a[2]]]; }); for (const m of [0, 1]) { const f = [A[0][m], A[0][m + 1], A[1][m + 1], A[1][m]]; S2.poly(s > 0 ? f.reverse() : f, shadeC([100, 74, 74], m ? 1.0 : 1.12)); } if (!e) { const f = [[x - w, A[0][0][1], A[0][0][2] - 0.01], [x + w, A[0][0][1], A[0][0][2] - 0.01], A[0][1]]; S2.poly(s > 0 ? f.reverse() : f, [140, 110, 106]); } }
    else { const lo = j => 0.03 + 0.09 * hash(j * 3, s + 4); S2.net(nv + 1, 12, (i, j) => { const v = i < 2 ? lo(j) : lerp(lo(j), 1, (i - 1) / nv); return at(lerp(X0 + 0.015, X1 - 0.015, j / 12), v, i ? 0.066 + 0.012 * hash(i, j) : 0.028); }, SNOW, inn, false, false); }
    for (const x of [X0, X1]) for (let e = 0; e < nv; e++) { const a = at(x, e / nv), b = at(x, (e + 1) / nv), t = 0.016, f = [[x - t, a[1], a[2] - 0.035], [x + t, a[1], a[2] - 0.035]], g = [[x - t, b[1], b[2] - 0.035], [x + t, b[1], b[2] - 0.035]], up = p => [p[0], p[1], p[2] + 0.078], q1 = [[f[1], g[1], up(g[1]), up(f[1])], [g[0], f[0], up(f[0]), up(g[0])], [up(f[0]), up(f[1]), up(g[1]), up(g[0])], ...(e ? [] : [[f[0], f[1], up(f[1]), up(f[0])]])]; for (const p of q1) { const nrm = v3.cross(v3.sub(p[1], p[0]), v3.sub(p[2], p[0])), c = p.reduce((o, r2) => o.map((v, k) => v + r2[k] / 4), [0, 0, 0]), o = v3.sub(c, [(f[0][0] + f[1][0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); S2.poly(v3.dot(nrm, o) >= 0 ? p : [...p].reverse(), snow && p === q1[2] ? SNOW : [84, 54, 40]); } }
  }
  S2.tube([[X0 - 0.015, 0, zt + 0.065], [X1 + 0.015, 0, zt + 0.065]], [[0.032, 0.03]], snow ? SNOW : [84, 64, 68], 8); for (const x of [X0 - 0.01, X1 + 0.01]) S2.ball(x, 0, zt + 0.075, 0.024, 0.044, 0.046, [84, 64, 68], 10, 7);
  // chimney of odd stones
  const cx = 0.28, cy = -0.15; S2.box(cx - 0.066, cx + 0.066, cy - 0.066, cy + 0.066, 0.74, 1.23, [112, 92, 84]);
  for (let r = 0; r < 7; r++) for (let k = 0; k < 4; k++) S2.at(cx, cy, 0, () => { const m = (hash(r, k) - 0.5) * 0.05; for (const [a, b, q] of [[-0.075, m - 0.003, 1], [m + 0.003, 0.075, 2]]) S2.box(0.05, 0.076, a, b, 0.8 + r * 0.06 + 0.002, 0.857 + r * 0.06, shadeC([158, 126, 108], 0.84 + 0.3 * hash(r * 5 + k, q)), 0.006); }, { rz: k * Math.PI / 2 });
  S2.box(cx - 0.095, cx + 0.095, cy - 0.095, cy + 0.095, 1.22, 1.25, [120, 100, 92], 0.007); S2.lathe(cx, cy, [[0.05, 1.25], [0.044, 1.31], [0.05, 1.312], [0.05, 1.325], [0.032, 1.325], [0.03, 1.27]], [176, 104, 78], 10); if (snow) S2.box(cx - 0.09, cx + 0.09, cy - 0.09, cy + 0.09, 1.248, 1.27, SNOW, 0.012);
  if (snow) yuletide(S2, night);
  // firewood stacked by the wall
  for (let r = 0; r < 3; r++) for (let q = 0; q < 4 - r; q++) { const x = x0 + 0.05 + q * 0.058 + r * 0.029, z = 0.0 + r * 0.05; S2.tube([[x, y1 + 0.05, z], [x, y1 + 0.17, z]], 0.028, [112, 78, 54], 8, { ends: false }); S2.poly(Array.from({ length: 8 }, (_, e) => [x - Math.cos(e / 8 * 6.283) * 0.028, y1 + 0.17, z + Math.sin(e / 8 * 6.283) * 0.028]), [216, 176, 126]); }
}
function makeTorii(S2, snow) {
  const red = [212, 60, 38], redD = [170, 44, 30], ink = [48, 38, 42], legs = [-0.29, 0.29];
  for (const x of legs) {
    const in2 = -Math.sign(x) * 0.018, L = (r, z) => [r, z]; S2.box(x - 0.085, x + 0.085, -0.085, 0.085, -0.05, 0.022, [156, 150, 144], 0.014);
    S2.at(x, 0, 0, () => { S2.lathe(0, 0, [L(0.058, 0.015), L(0.058, 0.11), L(0.05, 0.12)], ink, 14); S2.lathe(0, 0, [L(0.047, 0.115), L(0.044, 0.4), L(0.041, 0.78)], red, 14); S2.lathe(0, 0, [L(0.043, 0.755), L(0.055, 0.765), L(0.055, 0.785), L(0.043, 0.79)], ink, 14); }, { ry: in2 * 1.6 });
  }
  S2.box(-0.42, 0.42, -0.024, 0.024, 0.585, 0.64, red, 0.006); for (const x of legs) for (const s of [-1, 1]) S2.box(x * 0.965 + s * 0.052 - 0.015, x * 0.965 + s * 0.052 + 0.015, -0.034, 0.034, 0.594, 0.63, redD, 0.004);
  // the name plate in its gold frame
  S2.box(-0.045, 0.045, -0.03, 0.036, 0.638, 0.79, GOLD, 0.006); for (const s of [-1, 1]) S2.box(-0.031, 0.031, s > 0 ? 0.036 : -0.034, s > 0 ? 0.04 : -0.03, 0.655, 0.772, [40, 44, 66]);
  for (const s of [0.0405, -0.0345]) for (const [z, w] of [[0.745, 0.016], [0.72, 0.02], [0.69, 0.012]]) S2.box(-w, w, Math.min(s, s * 1.02), Math.max(s, s * 1.02) + 0.001, z - 0.004, z + 0.004, GOLD);
  // two top beams that sweep up toward their ends
  const beam = (L, z0, h, w, w2, c, cap) => { const n = 14, z = u => z0 + 0.07 * Math.pow(Math.abs(u), 2.6); for (let q = 0; q < n; q++) { const u = [q, q + 1].map(v => v / n * 2 - 1), s = u.map(v => [[v * L, -w, z(v)], [v * L, w, z(v)], [v * L, w2, z(v) + h], [v * L, -w2, z(v) + h]]); for (let e = 0; e < 4; e++) S2.poly([s[0][(e + 1) % 4], s[0][e], s[1][e], s[1][(e + 1) % 4]], e === 2 ? cap : c); if (!q) S2.poly([...s[0]].reverse(), c); if (q === n - 1) S2.poly(s[1], c); } };
  beam(0.52, 0.785, 0.05, 0.036, 0.042, red, red); beam(0.58, 0.834, 0.036, 0.056, 0.068, ink, shadeC(ink, 1.25)); if (snow) beam(0.56, 0.868, 0.03, 0.06, 0.03, SNOW, SNOW);
  // the straw rope with its paper streamers
  const rope = Array.from({ length: 17 }, (_, q) => { const u = q / 8 - 1; return [u * 0.27, 0.052, 0.548 - 0.045 * (1 - u * u)]; }); S2.tube(rope, rope.map((_, q) => 0.0135 + 0.007 * (1 - Math.abs(q / 8 - 1))), (u, v, j) => Math.sin(u * 60 + j * 6.283) > 0 ? [226, 198, 132] : [186, 154, 92], 8);
  for (const x of [-0.17, 0, 0.17]) { let px = x, pz = 0.548 - 0.045 * (1 - (x / 0.27) ** 2) - 0.014; for (let q = 0; q < 4; q++) { const nx = x + (q % 2 ? -0.013 : 0.013), nz = pz - 0.029; S2.poly2([[px - 0.014, 0.058 + q * 0.002, pz], [px + 0.014, 0.058 + q * 0.002, pz], [nx + 0.014, 0.06 + q * 0.002, nz], [nx - 0.014, 0.06 + q * 0.002, nz]], [250, 250, 246]); px = nx; pz = nz; } }
  for (const x of [-0.09, 0.09]) S2.tube([[x, 0.052, 0.5], [x, 0.054, 0.42]], [0.007, 0.014], [214, 184, 116], 7);
}
// a stone lantern: six-sided, with a curled roof and a jewel on top
function makeToro(S2, snow, night) {
  const st = [168, 164, 158], hex = { flat: true }, moss = (c, k) => mixC(c, [122, 138, 92], k), paper = [255, 226, 176];
  S2.lathe(0, 0, [[0.235, -0.06], [0.235, 0.03], [0.21, 0.05], [0, 0.05]], shadeC(st, 0.86), 6, hex); S2.lathe(0, 0, [[0.17, 0.045], [0.17, 0.075], [0.13, 0.1], [0.085, 0.115], [0, 0.116]], (i, j) => moss(st, snow ? 0 : 0.35 * hash(j, i)), 6, hex);
  S2.lathe(0, 0, [[0.068, 0.1], [0.06, 0.13], [0.057, 0.27], [0.073, 0.28], [0.073, 0.305], [0.057, 0.315], [0.06, 0.44], [0.075, 0.465]], st, 16);
  S2.lathe(0, 0, [[0.075, 0.455], [0.12, 0.478], [0.175, 0.515], [0.175, 0.545], [0, 0.546]], shadeC(st, 1.04), 6, hex);
  S2.lathe(0, 0, [[0.112, 0.54], [0.112, 0.735], [0, 0.736]], shadeC(st, 0.7), 6, hex);
  for (let k = 0; k < 6; k++) S2.at(0, 0, 0, () => { const a = 0.112 * Math.cos(Math.PI / 6); S2.box(a - 0.004, a + 0.011, -0.056, 0.056, 0.54, 0.566, st); S2.box(a - 0.004, a + 0.011, -0.056, 0.056, 0.71, 0.737, st); for (const s of [-1, 1]) S2.box(a - 0.004, a + 0.011, s * 0.047 - 0.01, s * 0.047 + 0.01, 0.56, 0.715, st);
    S2.lit(() => S2.poly([[a + 0.003, -0.037, 0.566], [a + 0.003, 0.037, 0.566], [a + 0.003, 0.037, 0.71], [a + 0.003, -0.037, 0.71]], paper), night ? 1 : 0.25); S2.box(a + 0.002, a + 0.008, -0.003, 0.003, 0.566, 0.71, [92, 74, 62]); S2.box(a + 0.002, a + 0.008, -0.037, 0.037, 0.634, 0.64, [92, 74, 62]); }, { rz: (k + 0.5) * Math.PI / 3 });
  tiledRoof(S2, 6, 0.255, 0.04, 0.755, 0.13, 0.05, shadeC(st, 0.88), { snow, rot: Math.PI / 6, ridge: shadeC(st, 0.98), trim: shadeC(st, 0.8), hollow: 0.6, th: 0.03, ridgeW: 0.012 });
  S2.lathe(0, 0, [[0.048, 0.87], [0.052, 0.89], [0.034, 0.905], [0.03, 0.915], [0.05, 0.94], [0.052, 0.96], [0.034, 0.99], [0.001, 1.03]], shadeC(st, 1.03), 14); if (snow) S2.ball(0, 0, 0.995, 0.034, 0.034, 0.03, SNOW, 10, 6);
}
// a round red pillar box, its slot and plates facing +x
function makePostbox(S2, snow) {
  const red = [208, 44, 34], redD = [158, 30, 26], ink = [46, 42, 46], white = [246, 242, 232];
  S2.lathe(0, 0, [[0.142, -0.05], [0.142, 0.018], [0.128, 0.03], [0.128, 0.045]], [120, 114, 110], 22); S2.lathe(0, 0, [[0.126, 0.04], [0.126, 0.066], [0.114, 0.076]], ink, 22);
  S2.lathe(0, 0, [[0.112, 0.07], [0.112, 0.36], [0.112, 0.4]], red, 24); S2.lathe(0, 0, [[0.112, 0.1], [0.119, 0.104], [0.119, 0.118], [0.112, 0.122]], redD, 24); S2.lathe(0, 0, [[0.112, 0.372], [0.121, 0.377], [0.121, 0.39], [0.112, 0.396]], redD, 24);
  S2.lathe(0, 0, [[0.112, 0.395], [0.112, 0.468], [0.13, 0.476], [0.143, 0.482], [0.143, 0.498], [0.137, 0.51], [0.118, 0.535], [0.086, 0.56], [0.046, 0.576], [0.024, 0.581], [0.024, 0.592], [0.031, 0.6], [0.024, 0.614], [0.001, 0.62]], (i) => i >= 2 && i <= 3 ? redD : red, 24);
  const arc = (r, a0, a1, z0, z1, c, n = 6) => S2.net(1, n, (i, j) => { const a = lerp(a0, a1, j / n); return [Math.cos(a) * r, Math.sin(a) * r, i ? z1 : z0]; }, c, () => [0, 0, (z0 + z1) / 2], false, false);
  // slot under a little hood, the post mark, the times plate and the door with its keyhole
  arc(0.1135, -0.52, 0.52, 0.422, 0.443, ink); S2.net(2, 8, (i, j) => { const a = lerp(-0.62, 0.62, j / 8); return [[0.111, 0.458], [0.141, 0.45], [0.141, 0.442]][i].reduce((r, z) => [Math.cos(a) * r, Math.sin(a) * r, z]); }, redD, () => [0, 0, 0.3], false, false); S2.net(1, 8, (i, j) => { const a = lerp(-0.62, 0.62, j / 8), r = i ? 0.141 : 0.111; return [Math.cos(a) * r, Math.sin(a) * r, i ? 0.442 : 0.447]; }, redD, () => [0, 0, 9], false, false);
  arc(0.1138, -0.3, 0.3, 0.285, 0.36, white); for (const [z, w] of [[0.348, 0.17], [0.331, 0.17]]) arc(0.1146, -w, w, z - 0.0045, z + 0.0045, red, 4); arc(0.1146, -0.036, 0.036, 0.294, 0.331, red, 2);
  arc(0.1136, -0.48, 0.48, 0.135, 0.268, redD); arc(0.1146, -0.44, 0.44, 0.143, 0.26, red); arc(0.1156, -0.27, 0.27, 0.192, 0.246, white, 4); for (let q = 0; q < 3; q++) arc(0.1162, -0.2, 0.2, 0.202 + q * 0.014, 0.206 + q * 0.014, [120, 116, 120], 3); S2.ball(0.1135, 0.036, 0.166, 0.006, 0.009, 0.009, GOLD, 8, 5);
  if (snow) S2.lathe(0, 0, [[0.139, 0.5], [0.143, 0.516], [0.122, 0.556], [0.084, 0.586], [0.03, 0.605], [0.001, 0.632]], SNOW, 20);
}
// ---------- airfield ----------
function makeTower(S2, snow, night) {
  const conc = [232, 226, 214], dk = [178, 174, 168], trim = [58, 60, 72], glass = night ? [148, 204, 200] : [112, 168, 196], W = 0.118;
  S2.box(-0.17, 0.17, -0.17, 0.17, -0.08, 0.02, dk, 0.012); S2.box(-W, W, -W, W, 0.01, 0.58, conc, 0.01);
  for (const z of [0.155, 0.3, 0.445]) S2.box(-W - 0.004, W + 0.004, -W - 0.004, W + 0.004, z, z + 0.008, dk);
  S2.box(-W - 0.007, W + 0.007, -W - 0.007, W + 0.007, 0.49, 0.535, [214, 74, 48], 0.003);
  for (let k = 0; k < 4; k++) S2.at(0, 0, 0, () => { for (const z of [0.19, 0.335]) { S2.box(W, W + 0.007, -0.024, 0.024, z, z + 0.075, trim, 0.002); S2.lit(() => S2.poly([[W + 0.0075, -0.017, z + 0.008], [W + 0.0075, 0.017, z + 0.008], [W + 0.0075, 0.017, z + 0.067], [W + 0.0075, -0.017, z + 0.067]], night ? [250, 206, 138] : [112, 150, 172]), night && k % 2 === 0 ? 0.9 : 0.05); } }, { rz: k * Math.PI / 2 });
  S2.at(0, 0, 0, () => { S2.box(W, W + 0.01, -0.04, 0.04, 0.018, 0.135, trim, 0.003); S2.box(W + 0.008, W + 0.014, -0.032, 0.032, 0.02, 0.126, [92, 118, 138], 0.002); S2.box(W, W + 0.05, -0.052, 0.052, 0.14, 0.149, trim, 0.003); });
  // the walkway with its rail, then the glass cab: straight panes between posts
  S2.box(-0.15, 0.15, -0.15, 0.15, 0.575, 0.6, dk, 0.006); S2.box(-0.215, 0.215, -0.215, 0.215, 0.598, 0.62, shadeC(conc, 0.96), 0.006);
  for (let k = 0; k < 4; k++) S2.at(0, 0, 0, () => { for (const z of [0.655, 0.684]) S2.box(0.202, 0.208, -0.208, 0.208, z, z + 0.006, trim); for (let q = -3; q <= 3; q++) S2.box(0.202, 0.208, q * 0.067 - 0.003, q * 0.067 + 0.003, 0.618, 0.688, trim); }, { rz: k * Math.PI / 2 });
  S2.lathe(0, 0, [[0.176, 0.618], [0.176, 0.655], [0.17, 0.656]], conc, 8, { flat: true, rot: Math.PI / 8 }); S2.box(-0.06, 0.06, -0.06, 0.06, 0.62, 0.7, [92, 96, 108], 0.006);
  S2.lit(() => S2.lathe(0, 0, [[0.168, 0.655], [0.168, 0.785]], (i, j) => shadeC(glass, 0.93 + 0.14 * hash(j, 3)), 8, { flat: true, rot: Math.PI / 8 }), night ? 0.55 : 0.08);
  for (let k = 0; k < 8; k++) S2.at(0, 0, 0, () => { S2.box(0.161, 0.177, -0.007, 0.007, 0.65, 0.79, trim); }, { rz: (k + 0.5) * Math.PI / 4 });
  S2.lathe(0, 0, [[0.165, 0.782], [0.228, 0.788], [0.228, 0.812], [0.2, 0.822], [0, 0.826]], trim, 8, { flat: true, rot: Math.PI / 8 }); if (snow) S2.lathe(0, 0, [[0.218, 0.813], [0.212, 0.83], [0.17, 0.842], [0, 0.846]], SNOW, 16);
  S2.lathe(0, 0, [[0.07, 0.82], [0.07, 0.862], [0, 0.864]], dk, 12); S2.tube([[0, 0, 0.86], [0, 0, 1.0]], [0.008, 0.005], [214, 214, 218], 6); S2.lit(() => S2.ball(0, 0, 1.005, 0.015, 0.015, 0.015, [232, 64, 52], 8, 6), night ? 1 : 0.2);
  S2.tube([[-0.13, -0.05, 0.82], [-0.13, -0.05, 0.94]], 0.004, trim, 4); S2.tube([[-0.13, 0.05, 0.82], [-0.13, 0.05, 0.91]], 0.004, trim, 4); S2.box(0.03, 0.045, -0.055, 0.055, 0.905, 0.93, [236, 236, 238], 0.003); S2.tube([[0.037, 0, 0.86], [0.037, 0, 0.91]], 0.005, trim, 5);
}
function makePlane(S2) {
  const w = [246, 246, 244], red = [214, 58, 44], glass = [58, 88, 118], st = (u, v) => v < -0.55 ? [206, 212, 220] : v < 0.02 && v > -0.3 ? red : w;
  S2.tube([[0.47, 0, 0.092], [0.43, 0, 0.1], [0.34, 0, 0.108], [0.2, 0, 0.11], [-0.2, 0, 0.11], [-0.36, 0, 0.126], [-0.47, 0, 0.146]], [[0.012, 0.012], [0.036, 0.034], [0.055, 0.054], [0.06, 0.06], [0.06, 0.06], [0.038, 0.036], [0.012, 0.014]], st, 14);
  S2.ball(0.365, 0, 0.142, 0.045, 0.034, 0.02, glass, 10, 6); for (const s of [-1, 1]) for (let q = 0; q < 8; q++) S2.ball(0.24 - q * 0.058, s * 0.0575, 0.123, 0.011, 0.005, 0.009, glass, 6, 4);
  const wing = (x0, x1, y0, xt0, xt1, y1, z0, z1, th, tip) => { for (const s of [-1, 1]) { const A = [[x0, s * y0, z0], [x1, s * y0, z0]], B = [[xt0, s * y1, z1], [xt1, s * y1, z1]], up = (p, k) => [p[0], p[1], p[2] + k], q = [[A[0], A[1], B[1], B[0]].map(p => up(p, th)), [A[0], B[0], B[1], A[1]], [A[0], up(A[0], th), up(B[0], th * 0.4), B[0]], [A[1], B[1], up(B[1], th * 0.4), up(A[1], th)], [B[0], up(B[0], th * 0.4), up(B[1], th * 0.4), B[1]]], c = [(x0 + xt1) / 2, s * (y0 + y1) / 2, (z0 + z1) / 2 + th / 2]; for (const f of q) { const n = v3.cross(v3.sub(f[1], f[0]), v3.sub(f[2], f[0])), m = f.reduce((o, p) => o.map((v, k) => v + p[k] / 4), [0, 0, 0]); S2.poly(v3.dot(n, v3.sub(m, c)) >= 0 ? f : [...f].reverse(), w); } if (tip) S2.poly2([[xt0, s * y1, z1], [xt1, s * y1, z1], [xt1 - 0.02, s * (y1 + 0.012), z1 + 0.055], [xt0 - 0.045, s * (y1 + 0.012), z1 + 0.055]], red); } };
  wing(0.13, -0.09, 0.045, -0.08, -0.15, 0.52, 0.078, 0.11, 0.018, true); wing(-0.34, -0.43, 0.02, -0.43, -0.475, 0.19, 0.135, 0.145, 0.01, false);
  { const f = [[-0.32, 0, 0.15], [-0.46, 0, 0.155], [-0.5, 0, 0.32], [-0.435, 0, 0.32]], t = 0.007; S2.poly(f.map(p => [p[0], t, p[2]]), red); S2.poly(f.map(p => [p[0], -t, p[2]]).reverse(), red); for (let q = 0; q < 4; q++) { const a = f[q], b = f[(q + 1) % 4]; S2.poly2([[a[0], -t, a[2]], [a[0], t, a[2]], [b[0], t, b[2]], [b[0], -t, b[2]]], shadeC(red, 0.9)); } S2.ball(-0.45, 0, 0.255, 0.022, 0.0085, 0.022, w, 10, 6); }
  for (const s of [-1, 1]) { S2.tube([[0.1, s * 0.19, 0.055], [-0.02, s * 0.19, 0.055]], [0.028, 0.021], [224, 228, 234], 12); S2.ball(0.116, s * 0.19, 0.055, 0.012, 0.022, 0.022, [66, 70, 82], 10, 6); S2.tube([[-0.03, s * 0.05, 0.075], [-0.03, s * 0.05, 0.02]], 0.007, [120, 124, 132], 5); S2.ball(-0.03, s * 0.05, 0.014, 0.017, 0.009, 0.017, [40, 40, 46], 10, 6); }
  S2.tube([[0.33, 0, 0.07], [0.33, 0, 0.02]], 0.006, [120, 124, 132], 5); S2.ball(0.33, 0, 0.013, 0.014, 0.008, 0.014, [40, 40, 46], 10, 6);
}

// ---------- animals ----------
// Each animal is one unbroken skin grown around its bones, so a leg runs into the shoulder and the neck into the head
// without a seam. Its parts are lines of points, each with a radius, listed from the head end to the tail end or from the
// hip to the toes. growSkin() melts them together and nets the surface once; poseSkin() then bends that skin to follow
// the bones, so every step of a walk is cheap. Parts with a frame (the head) are given in the head's own directions.
//   p points, r radius or [side, up] at each point, f frame, s which way is sideways, paint(u, q, n) the colour of a spot
//   (u how far along the part, q where, n which way it faces), fur { n how many tufts, l how long, lift how far they stand out }
const frameM = ({ x = 0, y = 0, z = 0, ry = 0, rz = 0 }) => { const c = Math.cos(rz), d = Math.sin(rz), e = Math.cos(ry), f = Math.sin(ry); return { o: [x, y, z], t: [c * e, d * e, -f], s: [-d, c, 0], v: [c * f, d * f, e] }; };
const inFrame = (F, q) => [0, 1, 2].map(e => F.o[e] + F.t[e] * q[0] + F.s[e] * q[1] + F.v[e] * q[2]);
const toFrame = (F, p) => { const d = v3.sub(p, F.o); return [v3.dot(d, F.t), v3.dot(d, F.s), v3.dot(d, F.v)]; };
// the bones of a set of parts: short straight pieces along each smoothed line
function bonesOf(parts) {
  const out = [];
  parts.forEach((a, part) => {
    const F = a.f && frameM(a.f), side = F ? a.s ? v3.sub(inFrame(F, a.s), F.o) : F.s : a.s || [0, 1, 0], rows = curvy(a.p.map((p, k) => { const r = a.r[Math.min(k, a.r.length - 1)], [w, u] = Array.isArray(r) ? r : [r, r]; return [...(F ? inFrame(F, p) : p), u, w / u]; }), 2), n = rows.length - 1;
    for (let k = 0; k < n; k++) {
      const A = rows[k], B = rows[k + 1], d = v3.sub(B, A), len = Math.hypot(...d) || 1e-6, t = d.map(v => v / len), g = v3.dot(side, t), s = v3.unit(side.map((v, e) => v - t[e] * g));
      out.push(F ? { ...F, a: A, b: B, len, dir: t, part, at: out.length, u: k / n, du: 1 / n, first: !k, last: k === n - 1, rigid: true, side } : { o: A, a: A, b: B, len, t, dir: t, s, v: v3.cross(t, s), part, at: out.length, u: k / n, du: 1 / n, first: !k, last: k === n - 1, side: s });
    }
  });
  return out;
}
function* growSkin({ head, parts }, { h, k = 0.01, bumps = [], seed = 1, fluff = GL.on ? GL_PHONE() ? 0.6 : 1 : 0 }) {
  const F0 = frameM(head), bones = bonesOf(parts), np = parts.length, by = parts.map((_, i) => bones.filter(b => b.part === i)), ball = by.map(L => { const c = [0, 1, 2].map(e => L.reduce((m, b) => m + b.a[e] + b.b[e], 0) / (2 * L.length)); return [...c, Math.max(...L.map(b => Math.max(Math.hypot(...v3.sub(b.a, c)) + b.a[3] * Math.max(1, b.a[4]), Math.hypot(...v3.sub(b.b, c)) + b.b[3] * Math.max(1, b.b[4]))))]; });
  const flat = by.map(L => Float64Array.from(L.flatMap(b => [...b.a.slice(0, 3), ...v3.sub(b.b, b.a), b.a[3], b.b[3] - b.a[3], 1 / (b.a[4] * b.a[4]) - 1, 1 / (b.b[4] * b.b[4]) - 1 / (b.a[4] * b.a[4]), ...b.side, 1 / (b.len * b.len)]))), dist = new Float64Array(np), seg = new Int32Array(np), along = new Float64Array(np), near = 6.5 * k;
  const bump = bumps.map(b => [...inFrame(F0, b.p), 1 / (b.q * b.q), b.h]);
  // how far a spot is from the skin, below zero inside
  const D = (x, y, z) => {
    let sum = 0, low = 1e9;
    for (let i = 0; i < np; i++) {
      const c = ball[i], away = Math.hypot(x - c[0], y - c[1], z - c[2]) - c[3]; dist[i] = 1e9; if (away > near) { if (away < low) low = away; continue; }
      const f = flat[i]; let best = 1e9;
      for (let q = 0; q < f.length; q += 14) { const px = x - f[q], py = y - f[q + 1], pz = z - f[q + 2], t = clamp((px * f[q + 3] + py * f[q + 4] + pz * f[q + 5]) * f[q + 13], 0, 1), ox = px - f[q + 3] * t, oy = py - f[q + 4] * t, oz = pz - f[q + 5] * t, o = ox * f[q + 10] + oy * f[q + 11] + oz * f[q + 12], d = Math.sqrt(Math.max(0, ox * ox + oy * oy + oz * oz + o * o * (f[q + 8] + f[q + 9] * t))) - f[q + 6] - f[q + 7] * t; if (d < best) { best = d; seg[i] = q / 14; along[i] = t; } }
      dist[i] = best; sum += Math.exp(-best / k);
    }
    let d = sum > 0 ? -k * Math.log(sum) : low; for (const b of bump) d -= b[4] * Math.exp(-((x - b[0]) ** 2 + (y - b[1]) ** 2 + (z - b[2]) ** 2) * b[3]); return d;
  };
  // a grid around the animal; blocks of four cells far from the skin are skipped
  const pad = h * 2.5, wide = b => Math.max(b.a[3], b.b[3]) * Math.max(1, b.a[4], b.b[4]), lo = [0, 1, 2].map(e => Math.min(...bones.map(b => Math.min(b.a[e], b.b[e]) - wide(b))) - pad), hi = [0, 1, 2].map(e => Math.max(...bones.map(b => Math.max(b.a[e], b.b[e]) + wide(b))) + pad);
  const [nx, ny, nz] = lo.map((v, e) => Math.ceil((hi[e] - v) / h / 4) * 4 + 1), G = new Float32Array(nx * ny * nz).fill(1), id = (i, j, q) => (q * ny + j) * nx + i, reach = h * 4 * 0.87 * 1.7;
  for (let q = 0; q < nz - 1; q += 4) for (let j = 0; j < ny - 1; j += 4, yield) for (let i = 0; i < nx - 1; i += 4) {
    const m = D(lo[0] + (i + 2) * h, lo[1] + (j + 2) * h, lo[2] + (q + 2) * h), far = Math.abs(m) > reach; if (far && m > 0) continue;
    for (let c = 0; c <= 4; c++) for (let b = 0; b <= 4; b++) for (let a = 0, was = 0; a <= 4; a++) { const g = id(i + a, j + b, q + c); if (G[g] === 1) G[g] = far ? -0.5 : Math.abs(was) > h * 3.2 ? was : D(lo[0] + (i + a) * h, lo[1] + (j + b) * h, lo[2] + (q + c) * h); was = was === G[g] ? 0 : G[g]; }
  }
  // one point in every cell the skin passes through, pulled onto the skin, then a square across every crossed edge
  const at = new Int32Array(nx * ny * nz).fill(-1), P3 = [], N3 = [], C3 = [], W3 = [], T3 = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], val = new Float64Array(8), who = [];
  for (let q = 0; q < nz - 1; q++, yield) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let e = 0; e < 8; e++) { val[e] = G[id(i + (e & 1), j + ((e >> 1) & 1), q + (e >> 2))]; if (val[e] < 0) m |= 1 << e; } if (!m || m === 255) continue;
    const c = [0, 0, 0]; let n = 0; for (const [a, b] of E) if ((val[a] < 0) !== (val[b] < 0)) { const t = val[a] / (val[a] - val[b]); for (let e = 0; e < 3; e++) c[e] += lerp((a >> e) & 1, (b >> e) & 1, t); n++; }
    let p = c.map((v, e) => lo[e] + ([i, j, q][e] + v / n) * h);
    { const g = [1, 2, 4].map(b => { let m = 0; for (let e = 0; e < 8; e++) m += e & b ? val[e] : -val[e]; return m / (4 * h); }), l = v3.dot(g, g) || 1, d = clamp(D(p[0], p[1], p[2]) / l, -h * 0.5, h * 0.5); p = p.map((v, o) => v - g[o] * d); }
    const e0 = h * 0.35, d0 = D(p[0], p[1], p[2]), nn = v3.unit([D(p[0] + e0, p[1], p[2]) - d0, D(p[0], p[1] + e0, p[2]) - d0, D(p[0], p[1], p[2] + e0) - d0]), hush = smooth(-0.15, 0.85, D(p[0] + nn[0] * h * 3, p[1] + nn[1] * h * 3, p[2] + nn[2] * h * 3) / (h * 3)); D(p[0], p[1], p[2]);
    // which bones hold this spot, and its colour: a blend of the parts that meet here
    const w = [], col = [0, 0, 0], g = Array.from(dist, d => d < 1e8 ? Math.exp(-d / k) : 0), most = Math.max(...g), top = g.indexOf(most); let all = 0;
    for (let o = 0; o < np; o++) {
      if (g[o] < most * 0.03) continue; const b = by[o][seg[o]], t = along[o], a = parts[o], cc = a.paint(b.u + b.du * t, a.f ? toFrame(F0, p) : p, nn); all += g[o]; for (let e = 0; e < 3; e++) col[e] += cc[e] * g[o];
      const other = b.rigid ? -1 : t < 0.5 ? (b.first ? -1 : b.at - 1) : (b.last ? -1 : b.at + 1), x = other < 0 ? 0 : Math.abs(t - 0.5); w.push([b.at, g[o] * (1 - x)]); if (x) w.push([other, g[o] * x]);
    }
    at[id(i, j, q)] = P3.length; P3.push(p); N3.push(nn); W3.push(w.map(([b, m]) => [b, m / all])); C3.push(col.map(v => v / all * (0.66 + 0.34 * hush) * (0.965 + 0.07 * hash(P3.length, seed)))); who.push([top, by[top][seg[top]]]);
  }
  const quad = (a, b, c, d) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; for (const t of v3.dot(v3.sub(P3[a], P3[c]), v3.sub(P3[a], P3[c])) < v3.dot(v3.sub(P3[b], P3[d]), v3.sub(P3[b], P3[d])) ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) { const f = v3.cross(v3.sub(P3[t[1]], P3[t[0]]), v3.sub(P3[t[2]], P3[t[0]])); T3.push(v3.dot(f, N3[t[0]]) + v3.dot(f, N3[t[1]]) + v3.dot(f, N3[t[2]]) >= 0 ? t : [t[0], t[2], t[1]]); } };
  for (let q = 1; q < nz - 1; q++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const g = G[id(i, j, q)] < 0;
    if (g !== G[id(i + 1, j, q)] < 0) quad(at[id(i, j - 1, q - 1)], at[id(i, j, q - 1)], at[id(i, j, q)], at[id(i, j - 1, q)]);
    if (g !== G[id(i, j + 1, q)] < 0) quad(at[id(i - 1, j, q - 1)], at[id(i, j, q - 1)], at[id(i, j, q)], at[id(i - 1, j, q)]);
    if (g !== G[id(i, j, q + 1)] < 0) quad(at[id(i - 1, j - 1, q)], at[id(i, j - 1, q)], at[id(i, j, q)], at[id(i - 1, j, q)]);
  }
  // tufts of fur lying back along the body, longer where the coat is long
  for (let q = 0, nT = fluff ? T3.length : 0, owe = 0.5; q < nT; q++) {
    const [a, b, c] = T3[q], [top, bone] = who[a], fur = parts[top].fur; if (!fur) continue; const u = bone.u, amt = typeof fur.n === "function" ? fur.n(u, parts[top].f ? toFrame(F0, P3[a]) : P3[a], N3[a]) : fur.n; if (!amt) continue;
    owe += Math.hypot(...v3.cross(v3.sub(P3[b], P3[a]), v3.sub(P3[c], P3[a]))) / 2 * amt * fluff;
    for (; owe >= 1; owe--) {
      const r1 = hash(P3.length, seed + 3), r2 = hash(P3.length, seed + 9), e1 = Math.sqrt(r1), wa = [1 - e1, e1 * (1 - r2), e1 * r2], p = [0, 1, 2].map(e => P3[a][e] * wa[0] + P3[b][e] * wa[1] + P3[c][e] * wa[2]), n = N3[a], L = (typeof fur.l === "function" ? fur.l(u) : fur.l) * (0.7 + 0.6 * hash(P3.length, seed + 5)), sg = fur.way || 1;
      const way = bone.dir, g = v3.dot(way, n) * sg, lie = v3.unit(way.map((v, e) => v * sg - n[e] * g + 0.35 * (hash(P3.length + e, seed + 7) - 0.5))), ax = v3.unit(v3.cross(n, lie)), wd = L * (fur.w || 0.3), lift = fur.lift ?? 0.25, tone = 1 + (fur.tone || 0.07) * (hash(P3.length, seed + 11) * 2 - 1), i0 = P3.length;
      const mid = p.map((v, e) => v + lie[e] * L * 0.55 + n[e] * L * lift * 0.75), tip = p.map((v, e) => v + lie[e] * L + n[e] * L * lift);
      for (const [pt, m] of [[p.map((v, e) => v - n[e] * h * 0.12 + ax[e] * wd * 0.6), 0.95], [p.map((v, e) => v - n[e] * h * 0.12 - ax[e] * wd * 0.6), 0.95], [mid.map((v, e) => v - ax[e] * wd), 1], [mid.map((v, e) => v + ax[e] * wd), 1], [tip, 1.06]]) { P3.push(pt); N3.push(n); W3.push(W3[a]); C3.push(C3[a].map(v => v * tone * m)); who.push(who[a]); }
      const up = v3.dot(v3.cross(v3.sub(P3[i0 + 1], P3[i0]), v3.sub(P3[i0 + 2], P3[i0])), n) >= 0; for (const f of [[0, 1, 2], [0, 2, 3], [3, 2, 4]]) { const t = f.map(e => e + i0), back = [t[0], t[2], t[1]]; T3.push(up ? t : back); if (fur.both) T3.push(up ? back : t); }
    }
  }
  // where a line from a spot inside the head comes out through the skin, in the head's own directions
  const hit = (q, way) => { const a = inFrame(F0, q), d = v3.sub(inFrame(F0, v3.unit(way)), F0.o); let l = 0; for (let e = 0; e < 40; e++) { const m = D(a[0] + d[0] * l, a[1] + d[1] * l, a[2] + d[2] * l); if (m > -2e-4) break; l += Math.max(2e-4, -m * 0.6); } return toFrame(F0, a.map((v, e) => v + d[e] * l)); };
  yield; const from = [0]; for (const w of W3) from.push(from[from.length - 1] + w.length);
  return { bones, P: Float32Array.from(P3.flat()), N: Float32Array.from(N3.flat()), C: C3, W: Float32Array.from(W3.flat(2)), from, T: T3.flat(), hit };
}
// skins grown so far; until is when to stop for now (a skin takes a few hundredths of a second, so it can be grown in slices)
const SKINS = new Map();
function skinFor(key, make, until = Infinity) {
  let k = SKINS.get(key); if (!k) SKINS.set(key, k = { grow: make() });
  while (!k.skin) { const q = k.grow.next(); if (q.done) k.skin = q.value; else if (performance.now() > until) return null; }
  return k.skin;
}
// bend a skin so its bones lie where the same parts are now
function poseSkin(S2, K, parts) {
  const to = bonesOf(parts), { P: p, N: n, C, W, from, T } = K, M = K.bones.map((a, i) => { const b = to[i], q = a.rigid ? 1 : b.len / a.len, m = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) m.push(b.t[r] * a.t[c] * q + b.s[r] * a.s[c] + b.v[r] * a.v[c]); for (let r = 0; r < 3; r++) m.push(b.o[r] - m[r * 3] * a.o[0] - m[r * 3 + 1] * a.o[1] - m[r * 3 + 2] * a.o[2]); return m; });
  const P2 = new Float32Array(p.length), N2 = new Float32Array(p.length), m = new Float64Array(12);
  for (let i = 0, e = 0; e < p.length; i++, e += 3) {
    m.fill(0); for (let q = from[i]; q < from[i + 1]; q++) { const B = M[W[q * 2]], w = W[q * 2 + 1]; for (let k = 0; k < 12; k++) m[k] += w * B[k]; }
    for (let r = 0; r < 3; r++) { const a = m[r * 3], b = m[r * 3 + 1], c = m[r * 3 + 2]; P2[e + r] = a * p[e] + b * p[e + 1] + c * p[e + 2] + m[9 + r]; N2[e + r] = a * n[e] + b * n[e + 1] + c * n[e + 2]; }
    const l = Math.hypot(N2[e], N2[e + 1], N2[e + 2]) || 1; N2[e] /= l; N2[e + 1] /= l; N2[e + 2] /= l;
  }
  for (const i of T) { const e = i * 3, c = C[i]; S2.P.push(P2[e], P2[e + 1], P2[e + 2]); S2.N.push(N2[e], N2[e + 1], N2[e + 2]); S2.C.push(c[0], c[1], c[2], S2.glow); }
  S2.n += T.length;
}
const finer = h => h / (GL.on ? GL_PHONE() ? 0.78 : 1 : 0.5);
// the joint between two bones of length l1 and l2 that reach from a to c, bent toward way (1 forward, -1 back)
function joint(a, c, l1, l2, way) {
  const dx = c[0] - a[0], dz = c[2] - a[2], d = clamp(Math.hypot(dx, dz), Math.abs(l1 - l2) + 1e-4, (l1 + l2) * 0.999), m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), o = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * way, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
  return [a[0] + ux * m - uz * o, lerp(a[1], c[1], 0.5), a[2] + uz * m + ux * o];
}
// where the feet are at this moment of a walk: [forward, lifted]
const stride = (ph, off, len, up) => [Math.sin(ph + off) * len, Math.max(0, Math.cos(ph + off)) * up];
// A leg from hip to toes. rest is the standing leg as [x, z] for hip, knee, ankle, foot, toe; the foot goes forward by fx
// and up by lift, the ankle folds as it swings and the knee finds its own place.
function limb(rest, y, dy, fx, lift, fold, way) {
  const [a, b, c, d, e] = rest, L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), turn = ([p, q]) => [p * Math.cos(fold) + q * Math.sin(fold), -p * Math.sin(fold) + q * Math.cos(fold)], F = [d[0] + fx, d[1] + lift], k = turn([c[0] - d[0], c[1] - d[1]]), t = turn([e[0] - d[0], e[1] - d[1]]), hip = [a[0], y, a[1]], an = [F[0] + k[0], y + dy, F[1] + k[1]];
  const kn = joint(hip, an, L(a, b), L(b, c), way); kn[1] = y + dy * 1.4; return [hip, kn, an, [F[0], y + dy, F[1]], [F[0] + t[0], y + dy, Math.max(e[1], F[1] + t[1])]];
}
// an ear: a cupped leaf from base to tip, open toward face, dark outside and pale within
function earLeaf(S2, base, tip, w, face, out, inn, { shape = u => Math.sqrt(Math.max(0, 1 - u)) * (0.75 + 0.9 * u), cup = 0.7, bend = 0, rim = 0.2 } = {}) {
  const ax = v3.unit(v3.sub(tip, base)), fx = v3.unit(v3.sub(face, ax.map(v => v * v3.dot(face, ax)))), sd = v3.cross(ax, fx), n = 7, m = 8, len = Math.hypot(...v3.sub(tip, base));
  const pt = (i, j, o) => { const u = i / n, v = j / m * 2 - 1, q = w * shape(u); return [0, 1, 2].map(e => base[e] + ax[e] * len * u + sd[e] * v * q * (1 - 0.18 * v * v * cup) + fx[e] * (cup * q * (v * v - 0.4) + bend * len * u * u + o)); };
  S2.net(n, m, (i, j) => pt(i, j, -0.0022), i => out(i / n), (i, j) => pt(i, j, 1), false, false); S2.net(n, m, (i, j) => pt(i, j, 0.0004), (i, j) => { const v = Math.abs(j / m * 2 - 1), u = i / n; return mixC(out(u), inn(u), smooth(1, 1 - rim * 2, v) * smooth(1, 0.8, u)); }, (i, j) => pt(i, j, -1), false, false);
}
// eyes set into the skin where a line out of the head meets it: a dark lid line, the iris, the pupil and a glint; or shut
function eyesIn(S2, K, q, way, r, { iris = [92, 58, 34], shut = false, lid = [36, 26, 26] } = {}) {
  for (const s of [-1, 1]) {
    const w = v3.unit([way[0], way[1] * s, way[2]]), p = K.hit([q[0], q[1] * s, q[2]], w), back = v3.unit([-w[1] * s, w[0] * s, 0]).map(v => v * -1), o = (a, b, c) => [0, 1, 2].map(e => p[e] + w[e] * a + back[e] * b + (e === 2 ? c : 0));
    if (shut) { S2.tube([o(0.0006, r * 1.25, r * 0.1), o(0.001, r * 0.45, -r * 0.42), o(0.001, -r * 0.45, -r * 0.42), o(0.0006, -r * 1.25, r * 0.2)], [r * 0.12, r * 0.24, r * 0.24, r * 0.1], lid, 5); continue; }
    const at = (a, b, c, m, k, col, g = 8, h = 6) => S2.at(...o(a, b, c), () => S2.ball(0, 0, 0, m * 0.55, m * k, m, col, g, h), { rz: Math.atan2(w[1], w[0]), ry: -Math.asin(w[2]) });
    at(-r * 0.22, 0, 0, r * 1.22, 1.12, lid); at(-r * 0.02, 0, r * 0.02, r * 0.92, 1, iris); at(r * 0.13, 0, 0, r * 0.7, 0.92, [18, 13, 15]); at(r * 0.44, r * 0.24, r * 0.36, r * 0.3, 1, [255, 255, 255], 6, 5);
  }
}
// simple bead eyes, for people and the teddy bear
const eyes =(S2, x, y, z, r, closed) => { for (const s of [-1, 1]) if (closed) S2.tube([[x - r, s * y * 1.03, z], [x, s * y * 1.08, z - r * 0.6], [x + r, s * y * 1.0, z]], r * 0.32, [40, 30, 28], 4); else { S2.ball(x, s * y, z, r, r * 0.8, r * 1.12, [30, 24, 26], 8, 6); S2.ball(x + r * 0.55, s * y * 1.06, z + r * 0.5, r * 0.32, r * 0.3, r * 0.32, [255, 255, 255], 5, 4); } };
function foxParts(pose, ph, snow, still) {
  const fur = snow ? [240, 243, 249] : [224, 108, 40], top = snow ? [214, 221, 232] : [186, 76, 28], white = snow ? [255, 255, 255] : [253, 246, 235], sock = snow ? [188, 197, 211] : [58, 38, 36], run = pose === "run", sit = pose === "sit", UP = [0, 0, 1];
  const B = 0.182 + (run && !still ? Math.sin(ph * 2) * 0.007 : 0), w = still ? 0 : Math.sin(ph) * 0.03, st = o => still ? [0, 0] : stride(ph, o, 0.09, 0.05);
  const head = run ? { x: 0.226, z: B + 0.112, ry: 0.05 } : sit ? { x: 0.066, z: 0.304, ry: 0.04 } : { x: 0.112, y: -0.066, z: 0.098, ry: 0.3, rz: 1.62 };
  // face: rust above, white below a line that climbs from the nose over the cheeks, with a dark streak down the muzzle
  const face = (u, q, n) => { const line = lerp(-0.004, -0.021, smooth(0.0, 0.07, q[0])) - 0.02 * smooth(-0.02, -0.06, q[0]), c = mixC(mixC(fur, top, 0.45 * smooth(0.2, 1, n[2]) * smooth(0.05, 0, q[0])), white, smooth(line + 0.006, line - 0.004, q[2])); return q[0] > 0.05 && q[2] < 0.0 ? mixC(c, sock, 0.35 * smooth(0.008, 0, Math.abs(q[2] - line - 0.006))) : c; };
  const coat = (u, q, n) => mixC(mixC(fur, top, 0.75 * smooth(0.45, 1, n[2])), white, smooth(-0.62, -0.88, n[2]) * 0.9), leg = a => u => mixC(fur, sock, smooth(a - 0.09, a + 0.09, u)), brush = (u, q, n) => u > 0.735 ? white : mixC(mixC(fur, top, 0.55 * smooth(0, 0.9, n[2])), sock, 0.45 * smooth(0.6, 0.72, u));
  const skull = [{ f: head, p: [[-0.036, 0, 0.0], [0.004, 0, 0.004], [0.04, 0, -0.006]], r: [[0.042, 0.04], [0.049, 0.045], [0.034, 0.031]], paint: face, fur: { n: (u, q) => q[0] < 0.03 ? 2400 : 0, l: 0.018, lift: 0.12, way: -1 } }, { f: head, p: [[0.036, 0, -0.012], [0.074, 0, -0.0205], [0.108, 0, -0.0245]], r: [[0.025, 0.0245], [0.0155, 0.016], [0.0092, 0.0098]], paint: face },
    ...[1, -1].map(s => ({ f: head, p: [[0.022, s * 0.03, -0.016], [-0.008, s * 0.046, -0.022], [-0.034, s * 0.058, -0.03]], r: [0.02, 0.0225, 0.011], paint: face, fur: { n: 6000, l: 0.03, lift: 0.3, tone: 0.12, both: true } }))];
  const tail = (p, s) => ({ p, s, r: [0.016, 0.031, 0.044, 0.045, 0.031, 0.008], paint: brush, fur: { n: u => u > 0.1 ? 2300 : 0, l: u => 0.034 + 0.016 * u, lift: 0.2, both: true, w: 0.26, tone: 0.12 } }), bib = { n: (u, q, n) => n[0] > 0.1 || n[2] < -0.3 ? 3800 : 1700, l: 0.03, lift: 0.18, way: -1 };
  if (pose === "sleep") {
    const curl = [0, 0.006, 0.006, 0, 0.002, 0.004, -0.008].map((z, k) => { const a = lerp(5.55, 1.15, k / 6); return [Math.cos(a) * 0.092, Math.sin(a) * 0.092, 0.062 + z]; });
    return { head, parts: [{ p: curl, s: UP, r: [[0.046, 0.042], [0.06, 0.056], [0.062, 0.062], [0.058, 0.062], [0.064, 0.066], [0.066, 0.062], [0.044, 0.04]], paint: (u, q, n) => mixC(fur, top, 0.75 * smooth(0.45, 1, n[2])), fur: { n: 1700, l: 0.026, lift: 0.1 } },
      { p: [[0.075, -0.075, 0.07], [0.11, -0.09, 0.088]], r: [0.044, 0.038], paint: coat }, { p: [[0.02, 0.092, 0.07], [0.075, 0.062, 0.05], [0.06, 0.02, 0.03]], s: UP, r: [0.05, 0.036, 0.018], paint: leg(1.05), fur: { n: 2400, l: 0.024, lift: 0.1 } },
      tail([[0.045, 0.115, 0.045], [0.118, 0.098, 0.042], [0.162, 0.03, 0.043], [0.158, -0.05, 0.04], [0.112, -0.118, 0.036], [0.04, -0.138, 0.034]], UP), ...skull] };
  }
  if (sit) return { head, parts: [
    { p: [[0.05, 0, 0.236], [0.04, 0, 0.19], [0.004, 0, 0.128], [-0.045, 0, 0.076], [-0.082, 0, 0.048]], r: [[0.036, 0.036], [0.046, 0.045], [0.052, 0.05], [0.06, 0.056], [0.044, 0.042]], paint: (u, q, n) => mixC(mixC(fur, top, 0.7 * smooth(-0.2, -0.9, n[0])), white, smooth(0.42, 0.72, n[0]) * smooth(0.62, 0.4, u)), fur: { n: (u, q, n) => n[0] > 0.4 && u < 0.45 ? 4200 : 1700, l: 0.03, lift: 0.16 } },
    { p: [[0.05, 0, 0.225], [0.056, 0, 0.268]], r: [[0.042, 0.04], [0.038, 0.036]], paint: (u, q, n) => mixC(fur, white, smooth(0.15, 0.5, n[0])), fur: { n: (u, q, n) => n[0] > 0.2 ? 6000 : 2000, l: 0.036, lift: 0.22, way: -1 } },
    ...[1, -1].flatMap(s => [{ p: [[0.034, s * 0.03, 0.17], [0.026, s * 0.037, 0.115], [0.054, s * 0.031, 0.052], [0.055, s * 0.03, 0.015], [0.077, s * 0.031, 0.011]], r: [0.027, 0.0195, 0.0125, 0.012, 0.0115], paint: leg(0.45) }, { p: [[-0.052, s * 0.036, 0.078], [0.008, s * 0.057, 0.074], [-0.03, s * 0.06, 0.024], [0.03, s * 0.062, 0.013]], r: [0.05, 0.034, 0.018, 0.0125], paint: leg(0.86), fur: { n: u => u < 0.6 ? 1700 : 0, l: 0.026, lift: 0.1 } }]),
    tail([[-0.09, 0.0, 0.05], [-0.146, 0.034, 0.042], [-0.146, 0.105, 0.046], [-0.076, 0.143, 0.046], [0.0, 0.136, 0.038], [0.07, 0.104, 0.024]], UP), ...skull] };
  const legs = [[1, 0], [-1, Math.PI]].flatMap(([s, o]) => { const [a, l] = st(o), [b, m] = st(o + Math.PI + 0.5); return [
    { p: limb([[0.112, B], [0.092, 0.12], [0.108, 0.052], [0.106, 0.014], [0.128, 0.011]], s * 0.028, s * 0.006, a, l, l * 17, -1), r: [0.033, 0.0215, 0.0125, 0.0115, 0.0115], paint: leg(0.45) },
    { p: limb([[-0.12, B + 0.002], [-0.088, 0.118], [-0.15, 0.064], [-0.136, 0.014], [-0.114, 0.011]], s * 0.03, s * 0.005, b, m, m * 9, 1), r: [0.044, 0.028, 0.0125, 0.0115, 0.0115], paint: leg(0.56) }]; });
  return { head, parts: [{ p: [[0.14, 0, B + 0.012], [0.095, 0, B + 0.002], [0.01, 0, B + 0.006], [-0.075, 0, B + 0.014], [-0.142, 0, B + 0.006]], r: [[0.042, 0.052], [0.05, 0.062], [0.045, 0.05], [0.044, 0.047], [0.04, 0.044]], paint: coat, fur: { n: 2300, l: 0.03, lift: 0.14 } },
    { p: [[0.125, 0, B + 0.016], [0.17, 0, B + 0.056], [0.205, 0, B + 0.096]], r: [[0.044, 0.05], [0.042, 0.044], [0.037, 0.036]], paint: (u, q, n) => mixC(mixC(fur, top, 0.6 * smooth(0.4, 1, n[2])), white, smooth(-0.05, -0.45, n[2] - 0.5 * n[0])), fur: bib },
    ...legs, tail([[-0.15, 0, B + 0.014], [-0.205, w * 0.3, B - 0.004], [-0.27, w * 0.7, B - 0.008], [-0.34, w * 1.1, B + 0.012], [-0.405, w * 1.4, B + 0.046], [-0.462, w * 1.6, B + 0.086]]), ...skull] };
}
const foxSkin = (pose, snow, until) => skinFor("fox" + pose + snow, () => growSkin(foxParts(pose, 0, snow, true), { h: finer(0.0105), k: 0.0085, bumps: [1, -1].map(s => ({ p: [0.05, s * 0.034, 0.01], q: 0.012, h: -0.004 })), seed: 3 }), until);
function makeFox(S2, pose, ph, snow, blink) {
  const fur = snow ? [240, 243, 249] : [224, 108, 40], sock = snow ? [188, 197, 211] : [58, 38, 36], now = foxParts(pose, ph, snow), K = foxSkin(pose, snow), f = now.head; poseSkin(S2, K, now.parts);
  S2.at(f.x, f.y || 0, f.z, () => {
    const n = K.hit([0.1, 0, -0.022], [1, 0, 0.12]); S2.ball(n[0] - 0.002, 0, n[2] + 0.001, 0.0095, 0.0098, 0.0078, [34, 25, 27], 10, 7); S2.ball(n[0] + 0.004, 0.002, n[2] + 0.0055, 0.0028, 0.003, 0.002, [150, 140, 146], 6, 4);
    for (const s of [-1, 1]) {
      const m = K.hit([0.085, 0, -0.026], [0.1, s, -0.35]), e = K.hit([0.05, 0, -0.026], [0, s, -0.35]); S2.tube([[n[0] - 0.004, s * 0.003, n[2] - 0.0085], m, e], [0.0013, 0.0016, 0.0009], [92, 58, 50], 4);
      const lay = pose === "sleep" ? 0.35 : 0; earLeaf(S2, [-0.014, s * 0.03, 0.024], [-0.02 - lay * 0.08, s * (0.052 + lay * 0.03), 0.122 - lay * 0.05], 0.029, [0.86, s * 0.5, 0.1], u => mixC(fur, sock, smooth(0.4, 0.62, u)), u => mixC([255, 236, 220], [214, 150, 128], smooth(0.3, 0, u)), { shape: u => Math.pow(1 - u, 0.72) * (0.86 + 0.5 * u), cup: 0.75 });
    }
    eyesIn(S2, K, [0.04, 0, 0.006], [0.5, 1, 0.16], 0.0086, { iris: snow ? [120, 146, 172] : [206, 132, 44], shut: blink || pose === "sleep" });
  }, { ry: f.ry, rz: f.rz || 0 });
}
const REIN_FUR = [146, 106, 76], REIN_DARK = [98, 70, 52];
// a deer: reindeer with antlers and a shaggy throat, doe, or spotted fawn; g lowers the head to graze
function deerParts(pose, ph, g, o, still) {
  const stag = o.antlers !== false, baby = !!o.spots, fur = o.fur || REIN_FUR, dk = o.furD || REIN_DARK, pale = stag ? [232, 222, 206] : [250, 240, 224], hoof = [46, 37, 36], mane = stag ? [226, 214, 196] : fur, UP = [0, 0, 1], sleep = pose === "sleep", fly = pose === "fly", hb = baby ? 1.2 : 1;
  // the fawn's spots: broken rows along each side
  const speck = (q, B) => { let m = 0; for (let k = 0; k < 27; k++) { const row = k % 3, x = -0.17 + ((k / 3) | 0) * 0.036 + row * 0.012 + 0.008 * hash(k, 4), z = B + [0.05, 0.028, 0.004][row] + 0.008 * hash(k, 6); m = Math.max(m, smooth(0.0125, 0.006, Math.hypot(q[0] - x, q[2] - z))); } return 0.9 * m; };
  const B = (fly ? 0.3 : 0.312) + (still ? 0 : Math.sin(ph * 2) * 0.006), L = (a, b) => lerp(a, b, g), nk = [[0.135, 0, B + 0.016], [L(0.198, 0.206), 0, L(B + 0.072, B + 0.012)], [L(0.232, 0.268), 0, L(B + 0.142, B - 0.062)], [L(0.252, 0.312), 0, L(B + 0.206, B - 0.142)]];
  const head = sleep ? { x: 0.178, y: 0.128, z: 0.104, ry: 0.16, rz: 2.75 } : { x: L(0.272, 0.326), z: L(B + 0.232, B - 0.176), ry: L(0.2, 1.05) };
  const face = (u, q, n) => { const c = mixC(mixC(fur, dk, (stag ? 0.55 : 0.3) * smooth(0.02, 0.07, q[0]) * smooth(-0.4, 0.5, n[2])), pale, smooth(-0.35, -0.75, n[2]) * smooth(0.1, 0.02, q[0]) * 0.9); return mixC(c, pale, (stag ? 0.75 : 0.6) * smooth(0.094, 0.104, q[0]) * smooth(0.124, 0.114, q[0]) + 0.5 * smooth(0.013, 0.004, Math.hypot(q[0] - 0.03, Math.abs(q[1]) - 0.035, q[2] - 0.004))); };
  const coat = (u, q, n) => mixC(mixC(mixC(fur, dk, 0.55 * smooth(0.55, 1, n[2])), pale, smooth(-0.35, -0.8, n[2]) * 0.92), pale, 0.9 * smooth(0.965, 1, u) * smooth(-0.35, -0.8, n[0]) + (baby ? speck(q, sleep ? 0.1 : B) : 0)), hair = { n: o.sleek ? 0 : stag ? 1500 : 900, l: stag ? 0.036 : 0.026, lift: 0.1, tone: 0.05 };
  const leg = a => (u, q, n) => u > 0.86 ? hoof : mixC(mixC(fur, dk, 0.65 * smooth(0.32, 0.7, u)), pale, 0.55 * smooth(0.25, 0.8, -n[0] * a) * smooth(0.45, 0.2, u));
  const skull = [{ f: head, p: [[-0.034, 0, 0.008], [0.006, 0, 0.007], [0.05, 0, -0.007]], r: [[0.034 * hb, 0.036 * hb], [0.039 * hb, 0.04 * hb], [0.0265, 0.0285]], paint: face }, { f: head, p: [[0.05, 0, -0.008], [0.088, 0, -0.0175], [baby ? 0.108 : 0.122, 0, -0.0235]], r: [[0.026, 0.0275], [0.0185, 0.0205], [0.0165, 0.0165]], paint: face }];
  if (sleep) return { head, parts: [
    { p: [[0.165, 0, 0.112], [0.09, 0, 0.1], [-0.02, 0, 0.098], [-0.12, 0, 0.1], [-0.195, 0, 0.082]], r: [[0.05, 0.05], [0.078, 0.076], [0.086, 0.08], [0.082, 0.078], [0.052, 0.052]], paint: coat, fur: hair },
    { p: [[0.15, 0, 0.13], [0.21, 0.018, 0.168], [0.222, 0.078, 0.158], [0.196, 0.12, 0.116]], s: UP, r: [0.05, 0.041, 0.034, 0.031], paint: (u, q, n) => mixC(mane, fur, smooth(-0.3, 0.4, n[2])), fur: { n: 1600, l: 0.03, lift: 0.14, way: -1 } },
    ...[1, -1].flatMap(s => [{ p: [[0.135, s * 0.05, 0.085], [0.12, s * 0.074, 0.042], [0.212, s * 0.066, 0.026], [0.15, s * 0.05, 0.014], [0.128, s * 0.048, 0.012]], r: [0.036, 0.022, 0.0135, 0.0105, 0.0105], paint: leg(0) }, { p: [[-0.13, s * 0.046, 0.09], [-0.05, s * 0.09, 0.066], [-0.158, s * 0.098, 0.024], [-0.05, s * 0.108, 0.015], [-0.03, s * 0.108, 0.012]], r: [0.062, 0.04, 0.0145, 0.011, 0.0105], paint: leg(0) }]), ...skull] };
  const legs = [1, -1].flatMap(s => {
    const F = [[0.13, B], [0.108, 0.212], [0.124, 0.124], [0.12, 0.034], [0.136, 0.0125]], H = [[-0.138, B + 0.006], [-0.092, 0.218], [-0.178, 0.136], [-0.162, 0.034], [-0.146, 0.0125]];
    if (fly) { const q = ph + s * 0.28, a = 0.45 + 0.72 * Math.sin(q), b = -0.5 + 0.72 * Math.sin(q + 2.5), c = Math.max(0, Math.cos(q)), d = Math.max(0, -Math.cos(q + 2.5)); return [{ p: limb(F, s * 0.036, 0, Math.sin(a) * 0.25, 0.262 - Math.cos(a) * 0.24 + 0.03 * c, -0.5 + 1.6 * c, -1), r: [0.045, 0.0265, 0.0155, 0.0115, 0.0125], paint: leg(1) }, { p: limb(H, s * 0.038, 0, Math.sin(b) * 0.25, 0.262 - Math.cos(b) * 0.24 + 0.02 * d, 0.55 + 0.5 * d, 1), r: [0.06, 0.036, 0.0155, 0.0115, 0.0125], paint: leg(1) }]; }
    const go = pose === "walk" && !still, [a, l] = go ? stride(ph, s > 0 ? 0 : Math.PI, 0.085, 0.045) : [0, 0], [b, m] = go ? stride(ph, (s > 0 ? Math.PI : 0) + 0.4, 0.085, 0.04) : [0, 0];
    return [{ p: limb(F, s * 0.036, 0, a, l, l * 17, -1), r: [0.045, 0.0265, 0.0145, 0.0108, 0.0125], paint: leg(1) }, { p: limb(H, s * 0.038, s * 0.002, b, m, m * 8, 1), r: [0.06, 0.036, 0.0145, 0.0108, 0.0125], paint: leg(1) }];
  });
  return { head, parts: [{ p: [[0.168, 0, B + 0.012], [0.11, 0, B - 0.002], [0.01, 0, B + 0.002], [-0.09, 0, B + 0.013], [-0.182, 0, B + 0.012]], r: [[0.05, 0.056], [0.066, 0.079], [0.066, 0.07], [0.062, 0.066], [0.046, 0.052]], paint: coat, fur: hair },
    { p: nk, r: [[0.054, 0.062], [0.042, 0.049], [0.034 * (stag ? 1.12 : 1), 0.039], [0.0305, 0.033]], paint: (u, q, n) => { const f = n[0] * L(1, 0.2) - n[2] * L(0.45, 1); return stag ? mixC(mane, fur, 0.85 * smooth(0.15, -0.5, f)) : mixC(fur, pale, 0.85 * smooth(0.35, 0.75, f) * smooth(0.45, 0.75, u)); }, fur: { n: (u, q, n) => stag ? (n[0] > 0 ? 3600 : 2200) : 900, l: stag ? u => 0.05 - 0.015 * u : 0.024, lift: stag ? 0.17 : 0.1, way: -1 } },
    { p: [[-0.2, 0, B + 0.052], [-0.228, 0, B + 0.036], [-0.236, 0, B - (stag ? 0.0 : 0.012)]], r: [0.018, 0.0165, 0.008], paint: (u, q, n) => n[0] < -0.1 ? pale : mixC(fur, dk, 0.4), fur: { n: 5000, l: 0.028, lift: 0.2, both: true } }, ...legs, ...skull] };
}
const deerSkin = (pose, low, o, until) => skinFor("deer" + o.key + (pose === "sleep" ? pose : low), () => growSkin(deerParts(pose === "sleep" ? pose : "stand", 0, low, o, true), { h: finer(o.spots ? 0.0095 : 0.0125), k: 0.0085, bumps: [1, -1].map(s => ({ p: [0.034, s * (o.spots ? 0.043 : 0.036), 0.008], q: 0.012, h: -0.0035 })), seed: 5 }), until);
function makeDeer(S2, pose, ph, g, o, blink) {
  const stag = o.antlers !== false, baby = !!o.spots, sleep = pose === "sleep", fur = o.fur || REIN_FUR, dk = o.furD || REIN_DARK, now = deerParts(pose, ph, g, o), K = deerSkin(pose, Math.round(g), o), f = now.head; poseSkin(S2, K, now.parts);
  S2.at(f.x, f.y || 0, f.z, () => {
    const n = K.hit([0.105, 0, -0.018], [1, 0, 0.12]), nose = [40, 31, 32]; S2.ball(n[0] - 0.003, 0, n[2], 0.0095, 0.0145, 0.0105, nose, 10, 7); S2.ball(n[0] + 0.0045, 0.003, n[2] + 0.005, 0.003, 0.0045, 0.0025, mixC(nose, [255, 255, 255], 0.55), 6, 4);
    for (const s of [-1, 1]) {
      const m = K.hit([0.1, 0, -0.026], [0.05, s, -0.3]), e = K.hit([0.08, 0, -0.026], [0, s, -0.2]); S2.tube([[n[0] - 0.004, s * 0.003, n[2] - 0.0125], m, e], [0.0013, 0.0016, 0.0008], [84, 60, 52], 4);
      const lay = sleep ? 0.02 : 0, el = baby ? 0.098 : 0.09; earLeaf(S2, [-0.026, s * 0.026, 0.026], [-0.052 - lay, s * (0.03 + el), 0.066 - lay], baby ? 0.034 : 0.029, [0.8, s * 0.1, 0.32], u => mixC(fur, dk, smooth(0.55, 1, u)), u => mixC([252, 238, 226], [226, 176, 160], smooth(0.5, 0.05, u)), { shape: u => Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + 0.84 * u)), 0.8), cup: 0.8 });
      if (!stag) continue;
      // antlers: one long beam that sweeps back, out and forward again, with a brow tine, a middle tine and a forked top
      const bone = u => mixC([150, 116, 82], [238, 222, 192], smooth(0, 0.75, u)), beam = curvy([[-0.012, s * 0.018, 0.036, 0.0118], [-0.045, s * 0.045, 0.095, 0.0098], [-0.092, s * 0.09, 0.168, 0.0088], [-0.088, s * 0.13, 0.25, 0.0074], [-0.034, s * 0.144, 0.318, 0.0052], [0.022, s * 0.128, 0.352, 0.0018]], 3), tine = (k, a, b) => { const p = beam[k], w = Math.min(0.0078, p[3]); S2.tube(curvy([p.slice(0, 3), a, b], 3), [1, 0.93, 0.83, 0.7, 0.55, 0.38, 0.18].map(v => v * w), u => bone(lerp(k / 20, 1, u)), 7); };
      S2.tube(beam.map(p => p.slice(0, 3)), beam.map(p => p[3]), bone, 9); S2.lathe(-0.012, s * 0.018, [[0.012, 0.036], [0.0165, 0.041], [0.0125, 0.047]], [128, 98, 70], 9);
      tine(2, [0.028, s * 0.046, 0.094], [0.066, s * 0.034, 0.128]); tine(6, [-0.034, s * 0.1, 0.205], [0.012, s * 0.09, 0.236]); tine(9, [-0.128, s * 0.152, 0.288], [-0.142, s * 0.156, 0.336]); tine(12, [-0.044, s * 0.164, 0.358], [-0.03, s * 0.172, 0.398]);
    }
    eyesIn(S2, K, [0.032, 0, 0.007], [0.32, 1, 0.14], baby ? 0.0108 : 0.0092, { iris: [74, 46, 32], shut: blink || sleep });
  }, { ry: f.ry, rz: f.rz || 0 });
}
// a fat autumn bear; s is how far it has sat down
const BEAR_MUZZLE = [206, 168, 124];
function bearParts(pose, ph, s, still) {
  const fur = [128, 84, 54], dk = [88, 58, 40], lite = [160, 112, 72], muz = BEAR_MUZZLE, sleep = pose === "sleep";
  // the back tips up from level to upright as it sits
  const L = (a, b) => lerp(a, b, s), a = L(0.02, 1.12), c = Math.cos(a), d = Math.sin(a), hx = L(-0.15, -0.05), hz = L(0.215, 0.128), at = (u, v) => [hx + c * u - d * v, 0, hz + d * u + c * v], nod = still ? 0 : Math.sin(ph) * 0.006 * (1 - s);
  const hd = at(L(0.362, 0.33), L(0.028, -0.036)), head = sleep ? { x: 0.215, y: 0.045, z: 0.088, ry: 0.22, rz: 0.5 } : { x: hd[0], z: hd[2] + nod, ry: L(0.2, 0.08) };
  const face = (u, q) => mixC(mixC(fur, lite, 0.45 * smooth(0.02, 0.07, q[0])), muz, smooth(0.074, 0.086, q[0] + 0.15 * Math.max(0, -q[2] - 0.01)) * smooth(0.036, 0.016, q[2])), coat = (u, q, n) => mixC(mixC(fur, lite, 0.35 * smooth(0.5, 1, n[2]) * (1 - s)), dk, 0.35 * smooth(0, -0.8, n[2])), leg = u => mixC(fur, dk, smooth(0.25, 0.8, u));
  const skull = [{ f: head, p: [[-0.045, 0, 0.0], [0.008, 0, 0.012], [0.045, 0, 0.0]], r: [[0.078, 0.072], [0.088, 0.08], [0.062, 0.058]], paint: face, fur: { n: (u, q) => q[0] < 0.01 ? 900 : 0, l: 0.034, lift: 0.12 } }, { f: head, p: [[0.045, 0, -0.016], [0.088, 0, -0.024], [0.118, 0, -0.026]], r: [[0.046, 0.041], [0.036, 0.0325], [0.0285, 0.026]], paint: face },
    ...[1, -1].map(e => ({ f: head, p: [[0.03, e * 0.045, -0.024], [-0.02, e * 0.068, -0.034]], r: [0.034, 0.03], paint: face, fur: { n: 2000, l: 0.034, lift: 0.2 } })), ...[1, -1].map(e => ({ f: head, s: [1, 0, 0], p: [[-0.018, e * 0.056, 0.058], [-0.022, e * 0.07, 0.082]], r: [[0.017, 0.032], [0.0155, 0.033]], paint: (u, q, n) => mixC(fur, muz, 0.8 * smooth(0.35, 0.8, v3.dot(n, frameM(head).t)) * smooth(0.022, 0.012, Math.hypot(Math.abs(q[1]) - 0.07, q[2] - 0.084))) }))];
  if (sleep) return { head, parts: [
    { p: [[0.13, 0.012, 0.112], [0.05, 0, 0.128], [-0.06, 0, 0.138], [-0.17, 0, 0.112]], r: [[0.1, 0.092], [0.142, 0.122], [0.158, 0.132], [0.112, 0.1]], paint: coat, fur: { n: 1100, l: 0.046, lift: 0.13 } },
    ...[1, -1].flatMap(e => [{ p: [[0.09, e * 0.098, 0.08], [0.16, e * 0.142, 0.045], [0.25, e * 0.118, 0.034], [0.282, e * 0.106, 0.03]], r: [0.056, 0.045, 0.038, 0.034], paint: leg }, { p: [[-0.13, e * 0.09, 0.09], [-0.06, e * 0.152, 0.06], [-0.02, e * 0.158, 0.034]], r: [0.082, 0.052, 0.036], paint: leg }]), ...skull] };
  const legs = [1, -1].flatMap(e => {
    const m = 1 - s, [f1, l1] = still ? [0, 0] : stride(ph, e > 0 ? 0 : Math.PI, 0.052 * m, 0.036 * m), [f2, l2] = still ? [0, 0] : stride(ph, e > 0 ? Math.PI + 0.4 : 0.4, 0.052 * m, 0.032 * m), sh = at(0.235, -0.03);
    const F = limb([[0.088, 0.2], [0.07, 0.118], [0.09, 0.042], [0.092, 0.034], [0.118, 0.026]], e * 0.078, e * 0.004, f1, l1, l1 * 14, -1), H = limb([[-0.142, 0.2], [-0.095, 0.122], [-0.145, 0.046], [-0.14, 0.034], [-0.104, 0.024]], e * 0.08, e * 0.008, f2, l2, l2 * 9, 1);
    const FS = [[sh[0], e * 0.106, sh[2]], [0.088, e * 0.146, 0.212], [0.132, e * 0.118, 0.148], [0.14, e * 0.114, 0.142], [0.154, e * 0.106, 0.13]], HS = [[-0.03, e * 0.09, 0.1], [0.052, e * 0.136, 0.088], [0.118, e * 0.142, 0.048], [0.13, e * 0.142, 0.05], [0.14, e * 0.144, 0.078]], mixP = (A, B) => A.map((p, k) => p.map((v, q) => lerp(v, B[k][q], s)));
    return [{ p: mixP(F, FS), r: [0.064, 0.05, 0.042, 0.04, 0.034], paint: leg, fur: { n: u => u < 0.4 ? 900 : 0, l: 0.038, lift: 0.1 } }, { p: mixP(H, HS), r: [0.086, 0.064, 0.044, 0.04, L(0.034, 0.036)], paint: leg, fur: { n: u => u < 0.25 ? 900 : 0, l: 0.038, lift: 0.1 } }];
  });
  return { head, legs, parts: [{ p: [at(0.27, 0.012), at(0.2, L(0.03, 0.008)), at(0.09, L(0.012, 0.0)), at(-0.03, 0.012), at(-0.115, 0.0)], r: [[0.09, 0.09], [0.116, 0.118], [L(0.136, 0.142), L(0.128, 0.132)], [0.13, L(0.122, 0.12)], [0.088, 0.088]], paint: (u, q, n) => mixC(coat(u, q, n), lite, 0.85 * smooth(0.35, 0.8, n[0]) * smooth(0.15, 0.4, u) * s), fur: { n: 1100, l: 0.046, lift: 0.13 } },
    { p: [at(0.25, 0.02), hd.map((v, k) => lerp(at(0.3, 0.03)[k], v, 0.7))], r: [[0.088, 0.086], [0.078, 0.074]], paint: coat, fur: { n: 1100, l: 0.044, lift: 0.14 } }, { p: [at(-0.165, L(0.02, 0.03)), at(-0.198, L(0.008, 0.03))], r: [0.034, 0.03], paint: () => dk }, ...legs, ...skull] };
}
const bearSkin = (pose, low, until) => skinFor("bear" + (pose === "sleep" ? pose : low), () => growSkin(bearParts(pose, 0, low, true), { h: finer(0.0165), k: 0.012, bumps: [1, -1].map(e => ({ p: [0.075, e * 0.04, 0.018], q: 0.018, h: -0.005 })), seed: 7 }), until);
function makeBear(S2, pose, ph, s, blink) {
  const sleep = pose === "sleep", muz = BEAR_MUZZLE, now = bearParts(pose, ph, s), K = bearSkin(pose, Math.round(s)), f = now.head; poseSkin(S2, K, now.parts);
  S2.at(f.x, f.y || 0, f.z, () => {
    const n = K.hit([0.1, 0, -0.016], [1, 0, 0.25]), ink = [36, 27, 28], line = [70, 48, 42]; S2.ball(n[0] - 0.004, 0, n[2], 0.0135, 0.0205, 0.0135, ink, 12, 8); S2.ball(n[0] + 0.0055, 0.004, n[2] + 0.007, 0.004, 0.0065, 0.0032, [142, 130, 132], 7, 5);
    const lip = K.hit([0.1, 0, -0.034], [1, 0, -0.1]); S2.tube([[n[0] - 0.003, 0, n[2] - 0.01], lip], 0.002, line, 4); for (const e of [-1, 1]) { const a = K.hit([0.09, 0, -0.036], [0.7, e, -0.25]), b = K.hit([0.07, 0, -0.032], [0.1, e, -0.15]); S2.tube([lip, a, b], [0.002, 0.0024, 0.0012], line, 4); }
    eyesIn(S2, K, [0.055, 0, 0.018], [0.85, 0.78, 0.12], 0.0118, { iris: [70, 44, 30], shut: blink || sleep });
  }, { ry: f.ry, rz: f.rz || 0 });
  if (sleep) return;
  // claws, and the pads under the feet once it sits
  now.legs.forEach((l, k) => {
    const t = l.p[4], q = l.p[3], r = l.r[4], way = v3.unit(v3.sub(t, q)), up = s > 0.5 && k % 2 ? [-1, 0, 0.1] : [0, 0, 1];
    for (const e of [-0.6, 0, 0.6]) { const b = [0, 1, 2].map(o => t[o] + way[o] * r * 0.86 + (o === 1 ? e * r : 0) - up[o] * r * 0.1), tip = [0, 1, 2].map(o => b[o] + way[o] * 0.017 - up[o] * 0.008); S2.tube([b, tip], [0.0048, 0.0012], [58, 46, 42], 5); }
    if (s > 0.8 && k % 2) { const y = t[1], z = t[2] - 0.022; S2.ball(t[0] + r * 0.9, y, z, 0.005, 0.02, 0.018, muz, 9, 6); for (const e of [-1, 0, 1]) S2.ball(t[0] + r * 0.93, y + e * 0.0155, z + 0.03 - Math.abs(e) * 0.006, 0.005, 0.007, 0.007, muz, 7, 5); }
  });
}
function rabbitParts(pose, hop) {
  const fur = [178, 146, 116], dk = [134, 106, 84], pale = [252, 247, 238], sleep = pose === "sleep", st = hop * 0.03, head = sleep ? { x: 0.074, z: 0.06, ry: 0.12 } : { x: 0.082 + st, z: 0.121 + st, ry: 0.1 - hop * 0.05 };
  const face = (u, q, n) => mixC(mixC(mixC(fur, dk, 0.45 * smooth(0.5, 1, n[2])), pale, 0.9 * smooth(-0.012, -0.02, q[2]) * smooth(0.0, 0.02, q[0])), pale, 0.55 * smooth(0.017, 0.012, Math.hypot(q[0] - 0.021, Math.abs(q[1]) - 0.032, q[2] - 0.008))), leg = u => mixC(fur, pale, 0.55 * smooth(0.55, 0.95, u));
  const coat = (u, q, n) => mixC(mixC(fur, dk, 0.55 * smooth(0.4, 1, n[2]) + 0.12 * hash(Math.round(q[0] * 90), Math.round(q[2] * 90))), pale, 0.92 * smooth(-0.55, -0.85, n[2])), wool = { n: 7000, l: 0.017, lift: 0.15 };
  const skull = [{ f: head, p: [[-0.02, 0, 0.0], [0.006, 0, 0.002], [0.034, 0, -0.01]], r: [[0.034, 0.034], [0.037, 0.037], [0.0215, 0.0225]], paint: face }, ...[1, -1].map(s => ({ f: head, p: [[0.026, s * 0.012, -0.016], [0.004, s * 0.021, -0.017]], r: [0.0155, 0.021], paint: face }))], tail = z => ({ p: [[-0.112, 0, z], [-0.124, 0, z + 0.01]], r: [0.0185, 0.0165], paint: () => pale, fur: { n: 26000, l: 0.014, lift: 0.6, both: true } });
  if (sleep) return { head, parts: [{ p: [[0.055, 0, 0.05], [0.0, 0, 0.056], [-0.055, 0, 0.062], [-0.092, 0, 0.044]], r: [[0.04, 0.042], [0.053, 0.05], [0.061, 0.057], [0.036, 0.034]], paint: coat, fur: wool }, ...[1, -1].flatMap(s => [{ p: [[-0.05, s * 0.032, 0.05], [-0.012, s * 0.053, 0.032], [0.01, s * 0.054, 0.012]], r: [0.036, 0.022, 0.0115], paint: leg }, { p: [[0.06, s * 0.024, 0.03], [0.1, s * 0.023, 0.0105]], r: [0.016, 0.0105], paint: leg }]), tail(0.048), ...skull] };
  return { head, parts: [
    { p: [[0.054 + st * 0.7, 0, 0.083 + st], [0.03 + st * 0.4, 0, 0.074 + st], [-0.02, 0, 0.076 + st * 0.7], [-0.068 - st * 0.3, 0, 0.07], [-0.1 - st * 0.5, 0, 0.05]], r: [[0.031, 0.034], [0.041, 0.044], [0.05, 0.052], [0.055, 0.056], [0.034, 0.034]], paint: coat, fur: wool }, { p: [[0.052 + st, 0, 0.082 + st], [0.07 + st, 0, 0.106 + st]], r: [[0.032, 0.033], [0.028, 0.028]], paint: (u, q, n) => mixC(coat(u, q, n), pale, 0.8 * smooth(0.3, 0.8, n[0] - 0.4 * n[2])), fur: { n: 9000, l: 0.018, lift: 0.18, way: -1 } },
    ...[1, -1].flatMap(s => [{ p: [[-0.06 - st, s * 0.03, 0.06], [-0.012 - st * 1.4, s * 0.046, 0.044], [-0.062 - st * 2, s * 0.045, 0.016], [0.004 - st * 2.6, s * 0.047, 0.0105 - hop * 0.008]], r: [0.041, 0.028, 0.0125, 0.0105], paint: leg }, { p: [[0.038 + st, s * 0.02, 0.066 + st], [0.032 + st * 1.4, s * 0.023, 0.034 + st * 0.8], [0.05 + st * 1.8, s * 0.021, 0.0105 + st * 0.5], [0.066 + st * 1.8, s * 0.021, 0.0095 + st * 0.5]], r: [0.02, 0.0135, 0.0095, 0.009], paint: leg }]), tail(0.062), ...skull] };
}
const rabbitSkin = (pose, until) => skinFor("rabbit" + pose, () => growSkin(rabbitParts(pose, 0), { h: finer(0.0074), k: 0.0055, bumps: [1, -1].map(s => ({ p: [0.022, s * 0.034, 0.008], q: 0.01, h: -0.003 })), seed: 9 }), until);
function makeRabbit(S2, pose, hop, blink) {
  const fur = [178, 146, 116], dk = [134, 106, 84], pink = [240, 184, 176], sleep = pose === "sleep", now = rabbitParts(pose, hop), K = rabbitSkin(pose), f = now.head; poseSkin(S2, K, now.parts);
  S2.at(f.x, 0, f.z, () => {
    const n = K.hit([0.03, 0, -0.007], [1, 0, 0.05]), back = sleep ? 1 : hop * 0.75, m = K.hit([0.03, 0, -0.018], [1, 0, -0.1]); S2.ball(n[0], 0, n[2], 0.0036, 0.0064, 0.0042, pink, 8, 6); S2.tube([[n[0] + 0.0005, 0, n[2] - 0.003], m], 0.001, [150, 104, 96], 4);
    for (const s of [-1, 1]) {
      earLeaf(S2, [-0.012, s * 0.0135, 0.025], [lerp(-0.03, -0.112, back), s * lerp(0.036, 0.034, back), lerp(0.136, 0.062, back)], 0.0205, [lerp(1, 0.35, back), s * lerp(0.45, 1.1, back), 0.25], u => mixC(fur, dk, 0.35 + 0.6 * smooth(0.75, 1, u)), u => mixC(pink, [250, 222, 212], u), { shape: u => Math.pow(Math.sin(Math.PI * Math.min(1, 0.14 + 0.86 * u)), 0.7) * (0.72 + 0.35 * u), cup: 0.75, bend: -0.05 });
      for (const k of [-1, 0, 1]) S2.tube([[n[0] - 0.006, s * 0.012, n[2] - 0.006], [n[0] - 0.009, s * 0.04, n[2] - 0.006 + k * 0.007]], [0.0006, 0.0003], [250, 246, 238], 4);
    }
    eyesIn(S2, K, [0.018, 0, 0.008], [0.3, 1, 0.12], 0.0086, { iris: [64, 40, 30], shut: blink || sleep });
  }, { ry: f.ry });
}
// open is how far the wings are lifted: 0 flat, 1 together overhead
function makeButterfly(S2, col, open) {
  const edge = [44, 34, 42], a = open * 1.35 - 0.15;
  for (const s of [-1, 1]) for (const [ox, len, wid, sweep, k] of [[0.008, 0.075, 0.034, 0.55, 1], [-0.012, 0.052, 0.03, -0.75, 0.88]]) {
    const n = 5, m = 6, pt = (i, j, d) => { const u = i / n, v = j / m * 2 - 1, w = wid * Math.pow(Math.sin(Math.PI * (0.1 + u * 0.82)), 0.75) * (0.55 + 0.6 * u), r = u * len, x = ox + Math.sin(sweep) * r + v * w * Math.cos(sweep) , y = Math.cos(sweep) * r - v * w * Math.sin(sweep) * 0.6; return [x, s * Math.max(0.002, y) * Math.cos(a), Math.max(0, y) * Math.sin(a) + 0.004 + d]; };
    const cf = (i, j) => { const v = Math.abs(j / m * 2 - 1), u = i / n; return u > 0.92 || v > 0.92 ? edge : u > 0.55 && u < 0.7 && v < 0.4 ? [255, 250, 236] : shadeC(mixC(col, [255, 255, 255], 0.3 * (1 - u)), k); };
    for (const up of [1, -1]) S2.net(n, m, (i, j) => pt(i, j, up * 0.0006), cf, (i, j) => { const p = pt(i, j, 0); return [p[0], p[1] + up * s * Math.sin(a), p[2] - up * Math.cos(a)]; }, false, false);
  }
  S2.tube([[-0.034, 0, 0.002], [-0.01, 0, 0.005], [0.014, 0, 0.007], [0.026, 0, 0.008]], [0.003, 0.0052, 0.0062, 0.0055], edge, 7); for (const s of [-1, 1]) S2.tube([[0.03, s * 0.002, 0.01], [0.046, s * 0.011, 0.022]], [0.0011, 0.0016], edge, 4);
}

// ---------- people ----------
// A small rounded figure facing +x. Joints are given as points: arms and legs are [[elbow, hand], ...] for the left (+y)
// and right (-y) side; look holds the colours and what they wear.
function makePerson(S2, { hip = [0, 0, 0.17], chest = [0, 0, 0.3], head = [0.012, 0, 0.43], arms, legs, tilt = 0, turn = 0, look }) {
  const { coat, pants, skin = [242, 204, 168], hair = [40, 32, 34], shoe = [240, 238, 234], hat, scarf, mitts } = look;
  const arm = (s, k) => { const [el, ha] = arms[k], sh = [chest[0], s * 0.055, chest[2] - 0.004], d = v3.unit(v3.sub(ha, el)); S2.tube([sh, el, ha], [0.03, 0.026, 0.022], u => u > 0.93 ? shadeC(coat, 0.84) : coat, 9); S2.ball(ha[0] + d[0] * 0.017, ha[1] + d[1] * 0.017, ha[2] + d[2] * 0.017, 0.019, 0.019, 0.019, mitts || skin, 9, 6); };
  [1, -1].forEach(arm);
  S2.tube([hip, [lerp(hip[0], chest[0], 0.5) - 0.003, 0, lerp(hip[2], chest[2], 0.5)], chest], [[0.07, 0.057], [0.073, 0.061], [0.058, 0.05]], coat, 14); S2.lathe(hip[0], hip[1], [[0.071, hip[2] - 0.026], [0.075, hip[2] - 0.014], [0.071, hip[2] + 0.002]], shadeC(coat, 0.84), 14, { sx: 0.84 });
  [1, -1].forEach((s, k) => {
    const [kn, ft] = legs[k]; S2.tube([[hip[0], s * 0.034, hip[2] - 0.012], kn, [ft[0], ft[1], ft[2] + 0.018]], [0.037, 0.031, 0.025], pants, 9); S2.tube([[ft[0] - 0.008, ft[1], ft[2] + 0.012], [ft[0] + 0.034, ft[1], ft[2] + 0.01]], [[0.022, 0.017], [0.02, 0.013]], shoe, 9); S2.tube([[ft[0] - 0.01, ft[1], ft[2] + 0.002], [ft[0] + 0.036, ft[1], ft[2] + 0.002]], [[0.023, 0.005], [0.021, 0.005]], [70, 66, 70], 7);
  });
  if (scarf) { S2.lathe(chest[0], 0, [[0.03, chest[2] + 0.018], [0.05, chest[2] + 0.024], [0.052, chest[2] + 0.044], [0.032, chest[2] + 0.052]], scarf, 12); S2.tube([[chest[0] - 0.03, 0.03, chest[2] + 0.03], [chest[0] - 0.075, 0.045, chest[2] + 0.005], [chest[0] - 0.115, 0.05, chest[2] + 0.018]], [[0.016, 0.007], [0.017, 0.007], [0.018, 0.006]], shadeC(scarf, 0.92), 6); }
  S2.at(...head, () => {
    S2.tube([[-0.006, 0, -0.105], [0, 0, -0.06]], 0.025, shadeC(skin, 0.9), 8); S2.ball(0, 0, 0, 0.09, 0.094, 0.09, skin, 18, 13); for (const s of [-1, 1]) { S2.ball(-0.004, s * 0.093, -0.008, 0.016, 0.01, 0.02, shadeC(skin, 0.95), 8, 6); S2.ball(0.074, s * 0.048, -0.03, 0.01, 0.017, 0.01, [246, 176, 154], 8, 5); }
    eyes(S2, 0.081, 0.034, 0.0, 0.0095, false); S2.ball(0.091, 0, -0.018, 0.009, 0.009, 0.008, shadeC(skin, 0.96), 7, 5); S2.tube([[0.081, -0.019, -0.04], [0.0845, 0, -0.047], [0.081, 0.019, -0.04]], 0.0032, [168, 84, 74], 5);
    // hair: a cap that reaches down to the nape and stops above the brow, with a swept fringe
    const lim = a => lerp(1.02, 1.98, smooth(0.62, 1.35, Math.abs(((a + 9.4248) % 6.2832) - 3.1416))), n = 18; if (hair) { S2.net(8, n, (i, j) => { const b = j / n * 6.2832, a = i / 8 * lim(b), r = i === 8 ? 0.093 : 0.104; return [Math.sin(a) * Math.cos(b) * r - 0.004, Math.sin(a) * Math.sin(b) * r * 1.03, Math.cos(a) * r + 0.004]; }, (i, j) => shadeC(hair, 1 + 0.35 * (hash(j, 2) - 0.4)), () => [0, 0, 0]);
      if (!hat) { for (let q = 0; q < 5; q++) { const y = -0.05 + q * 0.026; S2.tube([[0.052, y - 0.016, 0.084], [0.086, y, 0.066], [0.093 - y * y * 5, y + 0.013, 0.042]], [[0.02, 0.012], [0.017, 0.01], [0.003, 0.003]], shadeC(hair, 1.2 + 0.15 * (q % 2)), 7); } S2.tube([[-0.03, 0.01, 0.1], [-0.045, 0.02, 0.122]], [0.012, 0.002], hair, 6); } }
    if (hat === "beanie") { const c = look.hatC; S2.lathe(-0.004, 0, [[0.107, 0.03], [0.112, 0.036], [0.112, 0.056], [0.104, 0.062]], [246, 246, 246], 16); S2.lathe(-0.004, 0, [[0.105, 0.056], [0.1, 0.082], [0.076, 0.112], [0.035, 0.13], [0.001, 0.134]], (i, j) => j % 2 ? c : shadeC(c, 0.9), 16); S2.ball(-0.004, 0, 0.145, 0.026, 0.026, 0.026, [250, 250, 250], 9, 7); }
    if (hat === "santa") { const c = look.hatC; S2.tube([[-0.004, 0, 0.056], [-0.012, 0, 0.096], [-0.045, 0.004, 0.145], [-0.1, 0.012, 0.166], [-0.152, 0.02, 0.142], [-0.18, 0.026, 0.098]], [[0.101, 0.099], [0.093, 0.09], [0.066, 0.062], [0.043, 0.04], [0.027, 0.025], [0.014, 0.014]], (u, v) => shadeC(c, 0.9 + 0.12 * v), 14, { ends: false }); S2.ball(-0.186, 0.028, 0.08, 0.029, 0.029, 0.029, [252, 252, 252], 10, 7); for (let q = 0; q < 16; q++) { const a = q / 16 * 6.2832; S2.ball(-0.004 + Math.cos(a) * 0.1, Math.sin(a) * 0.102, 0.06 + 0.003 * Math.sin(q * 2.4), 0.021, 0.022, 0.0185, [250, 250, 250], 7, 5); } }
    // a full white beard in curls, the moustache parted over it
    if (look.beard) { const w = look.beard; S2.ball(0.1, 0, -0.014, 0.017, 0.017, 0.015, [246, 160, 138], 9, 7); for (const s of [-1, 1]) S2.ball(0.077, s * 0.046, -0.018, 0.017, 0.021, 0.015, [244, 164, 142], 9, 6); for (const [r, z, x, n, q] of [[0.08, -0.05, 0.01, 9, 0.028], [0.074, -0.074, 0.02, 7, 0.033], [0.05, -0.108, 0.036, 5, 0.03], [0.02, -0.136, 0.05, 2, 0.024]]) for (let k = 0; k < n; k++) { const a = lerp(-1.45, 1.45, n > 1 ? k / (n - 1) : 0.5); S2.ball(x + Math.cos(a) * r, Math.sin(a) * r * 1.08, z + 0.004 * Math.sin(k * 2.1), q, q, q * 1.1, shadeC(w, 0.95 + 0.05 * hash(k, z * 99)), 8, 6); } for (const s of [-1, 1]) S2.tube([[0.1, s * 0.004, -0.037], [0.1, s * 0.03, -0.045], [0.084, s * 0.06, -0.036]], [0.012, 0.0125, 0.004], [255, 255, 255], 7); for (const s of [-1, 1]) S2.tube([[0.086, s * 0.02, 0.024], [0.082, s * 0.046, 0.026]], 0.0062, [255, 255, 255], 5); }
    if (hat === "straw") { const c = [236, 208, 134]; S2.lathe(-0.004, 0, [[0.172, 0.034], [0.166, 0.044], [0.104, 0.054], [0.1, 0.066]], (i, j) => shadeC(c, 0.93 + 0.1 * (j % 2)), 20); S2.lathe(-0.004, 0, [[0.1, 0.05], [0.172, 0.034]], shadeC(c, 0.78), 20); S2.lathe(-0.004, 0, [[0.103, 0.053], [0.102, 0.076]], [200, 72, 60], 20); S2.lathe(-0.004, 0, [[0.1, 0.074], [0.092, 0.108], [0.066, 0.126], [0.001, 0.132]], c, 20); }
  }, { ry: tilt, rz: turn });
}
// Me, the same person who looks up at the tree on The Mind: full dark hair falling over the forehead, an easy brown
// hoodie with its hood resting behind the neck, dark trousers and pale shoes. Unlike the others I am built to a grown
// person's proportions, with a sculpted face.
const ME = { coat: [134, 88, 58], rib: [98, 63, 42], hood: [148, 99, 67], pants: [46, 47, 58], skin: [240, 190, 150], hair: [36, 30, 32], brow: [38, 29, 31], shoe: [212, 207, 200], cord: [226, 206, 178] };
// the skull at a height: how far it reaches forward, back and to the side of its middle line
const SKULL = [[-0.08, 0.036, -0.012, 0.014], [-0.074, 0.049, 0.002, 0.026], [-0.062, 0.0555, 0.014, 0.036], [-0.046, 0.0575, 0.03, 0.0445], [-0.028, 0.0575, 0.048, 0.051], [-0.008, 0.058, 0.061, 0.0555], [0.012, 0.0615, 0.0665, 0.0575], [0.03, 0.061, 0.068, 0.0575]];
function skull(z) {
  const top = SKULL.length - 1; if (z >= 0.03) { const k = Math.sqrt(Math.max(0, 1 - ((z - 0.03) / 0.055) ** 2)); return SKULL[top].slice(1).map(v => v * k); }
  let i = 0; while (i < top - 1 && z > SKULL[i + 1][0]) i++; const t = clamp((z - SKULL[i][0]) / (SKULL[i + 1][0] - SKULL[i][0]), 0, 1); return [1, 2, 3].map(e => lerp(SKULL[i][e], SKULL[i + 1][e], t));
}
// a spot on the head at height z, b round from the front, grown outward by g; the face has its nose, sockets and lips
function headAt(z, b, g = 0) {
  const [f, k, w] = skull(z), c = Math.cos(b), s = Math.sin(b), y = Math.sign(s) * Math.pow(Math.abs(s), 0.88) * (w + g); let x = c * ((c > 0 ? f : k) + g) - 0.006;
  if (c > 0 && !g) { const bump = (h, y0, z0, sy, sz) => h * Math.exp(-(((Math.abs(y) - y0) / sy) ** 2) - ((z - z0) / sz) ** 2);
    x += (0.0165 * smooth(0.014, -0.021, z) * smooth(-0.036, -0.026, z)) * Math.exp(-((y / lerp(0.0065, 0.0105, smooth(0.0, -0.024, z))) ** 2)) - bump(0.0055, 0.023, -0.001, 0.012, 0.009) + bump(0.0032, 0, -0.0445, 0.013, 0.0055) + bump(0.0035, 0, -0.068, 0.014, 0.009) + bump(0.002, 0.03, -0.022, 0.012, 0.012); }
  return [x, y, z];
}
// a smooth line through rows of numbers, k steps between each two
const curvy = (p, k) => { const n = p.length - 1, out = []; for (let q = 0; q < n; q++) for (let s = 0; s < k; s++) { const t = s / k, [a, b, c, d] = [-1, 0, 1, 2].map(o => p[clamp(q + o, 0, n)]); out.push(b.map((v, e) => 0.5 * (2 * v + (c[e] - a[e]) * t + (2 * a[e] - 5 * v + 4 * c[e] - d[e]) * t * t + (3 * v - a[e] - 3 * c[e] + d[e]) * t * t * t))); } out.push(p[n]); return out; };
// the face at a spot seen from the front
const faceX = (y, z) => headAt(z, Math.asin(Math.pow(clamp(Math.abs(y) / skull(z)[2], 0, 1), 1 / 0.88)) * Math.sign(y || 1))[0];
function makeMyHead(S2) {
  const { skin, hair, brow } = ME, n = GL.on ? Math.round(38 * DETAIL()) : 18, m = GL.on ? Math.round(26 * DETAIL()) : 13, bend = j => { const b = j / n * 6.283185; return b - 0.42 * Math.sin(b); }, zAt = i => { const u = i / m; return u < 0.75 ? lerp(-0.08, 0.03, u / 0.75) : 0.03 + 0.055 * Math.sin((u - 0.75) / 0.25 * Math.PI / 2); };
  S2.tube([[-0.026, 0, -0.14], [-0.02, 0, -0.1], [-0.012, 0, -0.045]], [[0.034, 0.034], [0.0305, 0.031], [0.032, 0.034]], shadeC(skin, 0.86), 14, { ends: false });
  S2.net(m, n, (i, j) => headAt(zAt(i), bend(j)), (i, j) => {
    const [x, y, z] = headAt(zAt(i), bend(j)), near = (y0, z0, r) => x > 0.01 ? Math.exp(-(((Math.abs(y) - y0) / r) ** 2) - ((z - z0) / r) ** 2) : 0;
    return mixC(shadeC(skin, lerp(0.86, 1, smooth(-0.08, -0.05, z))), [222, 138, 114], 0.26 * near(0.034, -0.022, 0.014) + 0.22 * near(0, -0.022, 0.01) + 0.4 * near(0, -0.046, 0.0095));
  }, () => [-0.006, 0, 0]);
  for (const s of [-1, 1]) {
    // ear, eye, the lid over it, and a strong brow
    S2.ball(-0.01, s * 0.0585, -0.012, 0.0125, 0.0065, 0.0195, shadeC(skin, 0.96), 10, 8); S2.ball(-0.0075, s * 0.0635, -0.011, 0.0065, 0.0028, 0.012, shadeC(skin, 0.78), 8, 6);
    const y = s * 0.0232, x = faceX(y, -0.001); S2.ball(x - 0.0045, y, -0.0015, 0.0068, 0.0098, 0.0056, [250, 246, 242], 10, 7); S2.ball(x + 0.0004, y + s * 0.0008, -0.0014, 0.0033, 0.0053, 0.0056, [46, 31, 28], 10, 7); S2.ball(x + 0.0034, y + s * 0.0008 + 0.0017, 0.0011, 0.0011, 0.0012, 0.0012, [255, 255, 255], 5, 4);
    const over = (ys, zs, out, r, c, k = 5) => S2.tube(ys.map((v, q) => [faceX(s * v, zs[q]) + out, s * v, zs[q]]), r, c, k);
    over([0.0125, 0.018, 0.026, 0.0345], [0.0005, 0.0048, 0.0052, 0.0005], 0.0022, [0.0011, 0.0021, 0.0023, 0.0011], brow); over([0.0095, 0.018, 0.028, 0.0385], [0.0125, 0.0165, 0.018, 0.0128], 0.0014, [[0.0017, 0.0026], [0.0022, 0.0034], [0.002, 0.003], [0.001, 0.0012]], brow, 6);
  }
  S2.tube([-0.0165, -0.009, 0, 0.009, 0.0165].map((y, q) => [faceX(y, -0.045) + 0.0001, y, [-0.0425, -0.0452, -0.046, -0.0452, -0.0425][q]]), [0.0008, 0.0012, 0.0013, 0.0012, 0.0008], [138, 80, 66], 5);
  // close-cut hair at the sides and back: round the temple, over the ear and down to the nape
  const T = [[0, 0.045], [0.75, 0.043], [1.08, 0.026], [1.3, -0.004], [1.52, -0.004], [1.62, 0.008], [1.85, 0.006], [2.1, -0.036], [2.6, -0.052], [3.1416, -0.056]], line = b => { const a = Math.abs(((b + 9.424778) % 6.283185) - 3.141593); let i = 0; while (i < T.length - 2 && a > T[i + 1][0]) i++; return lerp(T[i][1], T[i + 1][1], clamp((a - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1)); }, h = 12, w = Math.round(44 * DETAIL());
  S2.net(h, w, (i, j) => { const b = j / w * 6.283185, z1 = line(b), z0 = Math.max(0.03, z1), v = i / h; return headAt(v < 0.5 ? 0.03 + 0.055 * Math.cos(v * 2 * Math.acos((z0 - 0.03) / 0.055)) : lerp(z0, z1, v * 2 - 1), b, i === h ? 0.0004 : 0.0065); }, (i, j) => shadeC(hair, 0.92 + 0.3 * hash(j, 6)), () => [-0.006, 0, 0]);
  // the full top: locks combed forward from the crown, piled up and falling to one side over the forehead
  S2.ball(-0.012, 0, 0.048, 0.07, 0.063, 0.0515, shadeC(hair, 1.2), 18, 12);
  const lock = (p, r, k) => { const c = curvy(p.map((v, q) => [...v, ...r[q]]), GL.on ? 3 : 1); S2.tube(c.map(v => v.slice(0, 3)), c.map(v => [Math.max(0.0008, v[3]), Math.max(0.0008, v[4])]), u => shadeC(hair, lerp(0.95, 1.7, Math.sin(Math.PI * clamp(u * 1.15, 0, 1))) * k), 8); };
  for (const [y0, y1, y2, zt, zf, w, k] of [[-0.036, -0.05, -0.056, 0.081, 0.046, 0.0115, 0.95], [-0.026, -0.039, -0.045, 0.092, 0.043, 0.014, 1.12], [-0.014, -0.023, -0.026, 0.099, 0.034, 0.0155, 0.92], [-0.002, -0.005, -0.003, 0.103, 0.03, 0.0165, 1.1], [0.01, 0.013, 0.02, 0.102, 0.022, 0.0165, 0.9], [0.022, 0.029, 0.038, 0.096, 0.027, 0.0155, 1.14], [0.033, 0.043, 0.0515, 0.086, 0.022, 0.0135, 0.95]])
    lock([[-0.058, y0 * 0.8, zt - 0.02], [-0.022, y0, zt], [0.024, lerp(y0, y1, 0.7), zt + 0.003], [0.057 - y1 * y1 * 6, y1, lerp(zt, zf, 0.36)], [0.0645 - y2 * y2 * 7.5, lerp(y1, y2, 0.6), lerp(zt, zf, 0.76)], [0.0595 - y2 * y2 * 8, y2, zf]], [[0.006, 0.005], [w, 0.0095], [w, 0.0105], [w * 0.95, 0.009], [w * 0.55, 0.0055], [0.001, 0.001]], k);
  // over the sides and down the back, lying close (the plain painter leaves these out, and the fingers, to keep up)
  if (GL.on) for (let q = 0; q < 13; q++) { const b = 1.3 + q / 12 * 3.683, c = Math.cos(b), s = Math.sin(b), z = lerp(0.02, -0.016, smooth(0.2, -0.7, c)) + 0.008 * hash(q, 14); lock([[-0.034 + c * 0.016, s * 0.02, 0.087], [-0.02 + c * 0.045, s * 0.045, 0.076], [-0.013 + c * 0.0635, s * 0.0585, 0.05], [-0.008 + c * 0.067, s * 0.0615, z]], [[0.008, 0.006], [0.0145, 0.0085], [0.0145, 0.007], [0.002, 0.0012]], 0.8 + 0.3 * hash(q, 15)); }
}
// the arms, reaching for the keys; l and r are how far each hand is pressed down
function makeMyArms(S2, l, r) {
  for (const [s, d] of [[1, l], [-1, r]]) {
    const z = -d * 0.007;
    // a sleeve in two lengths, x, y, z and width, that meet in a round elbow
    for (const L of [[[-0.004, 0.072, 0.428, 0.034], [-0.006, 0.102, 0.406, 0.037], [-0.018, 0.122, 0.37, 0.0355], [-0.026, 0.13, 0.333, 0.0325]], [[-0.026, 0.13, 0.333, 0.0325], [0.012, 0.122, 0.332, 0.0325], [0.055, 0.104, 0.342, 0.0295], [0.094, 0.085, 0.354 + z * 0.4, 0.027]]]) {
      const A = curvy(L.map(([x, y, h, w]) => [x, y * s, h, w]), GL.on ? 3 : 1); S2.tube(A.map(p => p.slice(0, 3)), A.map(p => p[3]), (u, v) => shadeC(ME.coat, (1 + 0.05 * v) * (0.98 + 0.03 * Math.sin(u * 14))), 12);
    }
    S2.ball(-0.026, s * 0.13, 0.333, 0.0325, 0.0325, 0.0325, shadeC(ME.coat, 0.99), 14, 10);
    S2.tube([[0.09, s * 0.0855, 0.353 + z * 0.4], [0.118, s * 0.0765, 0.357 + z * 0.6]], [0.0245, 0.0215], ME.rib, 11);
    S2.tube([[0.112, s * 0.078, 0.3565 + z * 0.6], [0.141, s * 0.07, 0.357 + z]], [[0.0135, 0.0105], [0.015, 0.0095]], ME.skin, 9); S2.ball(0.155,s * 0.0675, 0.3555 + z, 0.0195, 0.0175, 0.0095, ME.skin, 11, 8);
    if (GL.on) for (let q = 0; q < 4; q++) { const y = 0.0675+ (q - 1.5) * 0.0092, L = [0.026, 0.031, 0.029, 0.022][q]; S2.tube([[0.165, s * y, 0.3565 + z], [0.169 + L * 0.55, s * (y + (q - 1.5) * 0.0012), 0.3585 + z], [0.166 + L,s * (y + (q - 1.5) * 0.0018), 0.3435 + z * (q % 2 ? 1 : 0.4)]], [0.0049, 0.0046, 0.0038], shadeC(ME.skin, 0.98), 6); }
    S2.tube([[0.148, s * 0.054, 0.353 + z], [0.166, s * 0.043, 0.35 + z], [0.179, s * 0.0405, 0.3445 + z]], [0.0055, 0.0052, 0.004], ME.skin, 6);
  }
}
// everything else of me, measured from the chair: my middle is at x = -0.2, the seat at 0.22
function makeMe(S2) {
  const { coat, rib, hood, pants, shoe, cord } = ME;
  for (const s of [-1, 1]) {
    S2.tube([[-0.215, s * 0.042, 0.242], [-0.13, s * 0.05, 0.25], [-0.04, s * 0.055, 0.25], [0.008, s * 0.056, 0.236], [0.026, s * 0.056, 0.2], [0.028, s * 0.057, 0.13], [0.022, s * 0.058, 0.052]], [[0.043, 0.036], [0.042, 0.036], [0.037, 0.034], [0.034, 0.034], [0.032, 0.032], [0.028, 0.029], [0.0265, 0.0275]], (u, v) => shadeC(pants, 1 + 0.12 * Math.sin(u * 30) * smooth(0.45, 0.6, u)), 12);
    // a pale shoe: upper, toe cap, laces and a white sole
    S2.tube([[0.002, s * 0.058, 0.03], [0.034, s * 0.059, 0.031], [0.07, s * 0.061, 0.022], [0.09, s * 0.062, 0.018]], [[0.021, 0.022], [0.0225, 0.022], [0.0225, 0.0145], [0.017, 0.01]], shoe, 11); S2.tube([[-0.006, s * 0.058, 0.007], [0.04, s * 0.0595, 0.007], [0.092, s * 0.062, 0.007]], [[0.0225, 0.0075], [0.0245, 0.0075], [0.021, 0.0075]], [250, 249, 246], 9); for (let q = 0; q < 3; q++) S2.tube([[0.046 + q * 0.01, s * 0.059 - 0.009, 0.0455 - q * 0.0045], [0.046 + q * 0.01, s * 0.059 + 0.009, 0.0455 - q * 0.0045]], 0.0018, [250, 249, 246], 4);
  }
  // the hoodie: loose at the waist, creased where it folds, sloping up from the shoulders to the neck
  const B = [[0.214, -0.212, 0.078, 0.064], [0.236, -0.212, 0.086, 0.072], [0.274, -0.212, 0.087, 0.073], [0.32, -0.208, 0.084, 0.069], [0.366, -0.202, 0.086, 0.066], [0.404, -0.196, 0.09, 0.063], [0.43, -0.193, 0.086, 0.057], [0.448, -0.191, 0.066, 0.049], [0.464, -0.19, 0.044, 0.04]], n = Math.round(26 * DETAIL()), k = GL.on ? 2 : 1, m = (B.length - 1) * k;
  const row = i => { const q = Math.min(B.length - 2, Math.floor(i / k)), t = i / k - q; return B[q].map((v, e) => lerp(v, B[q + 1][e], t)); }, at = (i, j) => { const [z, x, w, d] = row(i), b = j / n * 6.283185, g = 1 + 0.03 * Math.sin(z * 190 + Math.cos(b) * 2.2 + Math.sin(b * 2)) * smooth(0.37, 0.25, z); return [x + Math.cos(b) * d * g, Math.sin(b) * w * g, z]; };
  S2.net(m, n, at, (i, j) => { const [z] = row(i), b = j / n * 6.283185; return shadeC(coat, 0.98 + 0.07 * Math.sin(z * 190 + Math.cos(b) * 2.2 + Math.sin(b * 2)) * smooth(0.37, 0.25, z)); }, i => [row(i)[1], 0, row(i)[0]]);
  S2.lathe(-0.212, 0, [[0.077, 0.203], [0.0835, 0.207], [0.0845, 0.224], [0.078, 0.23]], (i, j) => shadeC(rib, j % 2 ? 1.08 : 0.94), 30, { sx: 0.86 });
  // pocket, cords, and the hood: a collar round the neck that swells into a soft fold down the back
  S2.net(3, 6, (i, j) => { const u = j / 6 * 2 - 1, v = i / 3, y = u * lerp(0.058, 0.036, v * v), z = lerp(0.236, 0.292, v); return [-0.212 + 0.0755 * Math.sqrt(Math.max(0, 1 - (y / 0.09) ** 2)) + 0.002, y, z]; }, shadeC(coat, 0.9), () => [-0.21, 0, 0.26], false, false);
  S2.tube(Array.from({ length: 13 }, (_, q) => { const a = 0.42 + q / 12 * 5.443, c = Math.cos(a); return [-0.192 + c * 0.047, Math.sin(a) * 0.05, 0.4665 - c * 0.012]; }), Array.from({ length: 13 }, (_, q) => { const e = Math.sin(q / 12 * Math.PI); return [0.011 + 0.012 * e, 0.012 + 0.015 * e]; }), (u, v) => shadeC(hood, 1 + 0.05 * v), 11);
  S2.net(8, 14, (i, j) => { const a = i / 8 * Math.PI, b = j / 14 * 6.283185, t = Math.cos(a), w = Math.sin(a) * lerp(0.066, 0.05, smooth(0.3, -1, t)); return [-0.249 + Math.sin(a) * Math.cos(b) * 0.031 - 0.007 * t, Math.sin(b) * w, 0.433 + t * 0.047]; }, (i, j) => shadeC(hood, 0.97 + 0.05 * Math.sin(i * 1.7)), () => [-0.249, 0, 0.433]);
  for (const s of [-1, 1]) { const top = [-0.143, s * 0.021, 0.454]; S2.tube([top, [-0.1345, s * 0.0235, 0.43], [-0.1295, s * 0.0245, 0.392], [-0.1305, s * 0.0235 + 0.003, s > 0 ? 0.358 : 0.366]], 0.0027, cord, 5); S2.ball(-0.1305, s * 0.0235 + 0.003, s > 0 ? 0.356 : 0.364, 0.0038, 0.0038, 0.006, cord, 6, 5); }
  S2.at(-0.168, 0, 0.573, () => makeMyHead(S2), { ry: 0.12 });
}
// me at my desk: everything but the arms, which type
const SEAT = 0.19, LAPTOP = -0.06; // how far the chair is pulled in, and the laptop toward me, so I needn't stretch
function makeDesk(S2, night) {
  const wood = [184, 130, 82], dk = [126, 84, 54], metal = [70, 70, 80];
  // rug with a border and fringe
  S2.box(-0.58, 0.8, -0.53, 0.53, -0.03, 0.008, [150, 54, 44]); S2.box(-0.54, 0.76, -0.49, 0.49, 0, 0.011, [226, 196, 150]); S2.box(-0.52, 0.74, -0.47, 0.47, 0, 0.0135, [186, 76, 58]); for (let q = 0; q < 18; q++) for (const x of [-0.6, 0.8]) S2.box(x, x + 0.022, -0.51 + q * 0.0595, -0.49 + q * 0.0595, -0.02, 0.006, [236, 218, 184]); for (const x of [-0.36, 0.62]) for (let q = -2; q <= 2; q++) S2.poly([[x - 0.03, q * 0.16, 0.0145], [x, q * 0.16 - 0.045, 0.0145], [x + 0.03, q * 0.16, 0.0145], [x, q * 0.16 + 0.045, 0.0145]], [236, 204, 150]);
  // chair with a rounded back and a cushion
  S2.at(SEAT, 0, 0, () => { S2.box(-0.37, -0.11, -0.14, 0.14, 0.17, 0.195, dk, 0.008); S2.ball(-0.23, 0, 0.198, 0.12, 0.125, 0.022, [88, 118, 134], 14, 7); for (const [x, y] of [[-0.35, -0.12], [-0.35, 0.12], [-0.13, -0.12], [-0.13, 0.12]]) S2.tube([[x, y, 0], [x * 0.97, y * 0.94, 0.175]], [0.012, 0.016], dk, 7); for (const y of [-0.12, 0.12]) S2.tube([[-0.355, y, 0.18], [-0.385, y, 0.43]], 0.013, dk, 7); for (const z of [0.29, 0.35, 0.415]) S2.tube([[-0.37 - z * 0.03, -0.12, z], [-0.392 - z * 0.03, 0, z + 0.004], [-0.37 - z * 0.03, 0.12, z]], [[0.008, 0.02]], shadeC(dk, 1.12), 7); });
  // desk with a drawer
  S2.box(0.1, 0.62, -0.44, 0.44, 0.292, 0.32, wood, 0.007); for (const q of [-0.22, 0, 0.22]) S2.box(0.104, 0.616, q - 0.0015, q + 0.0015, 0.3195, 0.3207, shadeC(wood, 0.72)); for (const [x, y] of [[0.14, -0.4], [0.14, 0.4], [0.58, -0.4], [0.58, 0.4]]) S2.tube([[x, y * 1.02, 0], [x, y, 0.295]], [0.013, 0.021], dk, 8); S2.box(0.15, 0.59, 0.2, 0.4, 0.22, 0.293, shadeC(wood, 0.86), 0.006); S2.box(0.588, 0.596, 0.215, 0.385, 0.232, 0.283, shadeC(wood, 0.98), 0.003); S2.ball(0.602, 0.3, 0.257, 0.009, 0.009, 0.009, GOLD, 7, 5);
  // the laptop: a thin body, keys, and a lid leaning back
  S2.at(LAPTOP, 0, 0, () => { S2.box(0.2, 0.42, -0.165, 0.165, 0.32, 0.332, [186, 188, 198], 0.004); for (let r = 0; r < 4; r++) for (let q = 0; q < 10; q++) S2.box(0.285 + r * 0.03, 0.309 + r * 0.03, -0.142 + q * 0.0286, -0.118 + q * 0.0286, 0.331, 0.3345, [58, 60, 70]); S2.box(0.215, 0.272, -0.045, 0.045, 0.3315, 0.333, [164, 166, 178]);
  S2.at(0.42, 0, 0.333, () => { S2.box(-0.004, 0.007, -0.165, 0.165, 0, 0.215, [196, 198, 208], 0.004); S2.lit(() => S2.poly([[-0.0048, 0.153, 0.012], [-0.0048, -0.153, 0.012], [-0.0048, -0.153, 0.204], [-0.0048, 0.153, 0.204]], night ? [46, 64, 102] : [34, 44, 68]), night ? 0.9 : 0.35); S2.ball(0.007, 0, 0.11, 0.003, 0.016, 0.016, [248, 250, 252], 10, 6); }, { ry: 0.2 }); });
  // a mug, a plant in its pot, books and a lamp
  S2.lathe(0.46, 0.3, [[0.024, 0.32], [0.027, 0.325], [0.027, 0.376], [0.022, 0.376], [0.021, 0.366], [0, 0.365]], i => i >= 4 ? [92, 58, 40] : [232, 104, 60], 14); S2.tube([[0.483, 0.308, 0.364], [0.503, 0.315, 0.358], [0.503, 0.315, 0.338], [0.483, 0.308, 0.333]], 0.0045, [232, 104, 60], 6);
  S2.lathe(0.5, -0.33, [[0.028, 0.32], [0.038, 0.372], [0.041, 0.374], [0.041, 0.386], [0.034, 0.386], [0, 0.38]], [202, 124, 84], 12); for (let q = 0; q < 11; q++) { const a = q * 2.4, r = 0.026 + 0.03 * hash(q, 61), z = 0.425 + 0.05 * hash(q, 62); S2.tube([[0.5, -0.33, 0.38], [0.5 + Math.cos(a) * r * 0.6, -0.33 + Math.sin(a) * r * 0.6, z], [0.5 + Math.cos(a) * r * 1.7, -0.33 + Math.sin(a) * r * 1.7, z + 0.008]], [[0.004, 0.003], [0.017, 0.004], [0.002, 0.001]], shadeC([92, 154, 86], 0.85 + 0.35 * hash(q, 63)), 6); }
  for (const [z, w, c, r] of [[0.32, 0.075, [64, 92, 132], 0.1], [0.343, 0.068, [214, 172, 84], -0.12], [0.364, 0.062, [172, 66, 60], 0.05]]) S2.at(0.5, 0.17 + 0.0, z, () => { S2.box(-w * 0.72, w * 0.72, -w * 0.5, w * 0.5, 0.002, 0.018, [244, 238, 224]); S2.box(-w * 0.75, w * 0.75, -w * 0.53, w * 0.54, 0, 0.0035, c); S2.box(-w * 0.75, w * 0.75, -w * 0.53, w * 0.54, 0.0175, 0.021, c); }, { rz: r });
  S2.lathe(0.28, -0.36, [[0.04, 0.32], [0.038, 0.33], [0.006, 0.333]], metal, 12); S2.tube([[0.28, -0.36, 0.33], [0.31, -0.375, 0.43], [0.27, -0.33, 0.51]], 0.0065, metal, 6); S2.at(0.265, -0.318, 0.512, () => { S2.lathe(0, 0, [[0.038, -0.045], [0.03, -0.012], [0.012, 0.006], [0, 0.007]], [214, 84, 56], 12); S2.lathe(0, 0, [[0.001, -0.022], [0.036, -0.044]], [250, 220, 160], 12); S2.lit(() => S2.ball(0, 0, -0.034, 0.014, 0.014, 0.014, [255, 232, 176], 8, 6), night ? 1 : 0.3); }, { ry: -0.35, rx: 0.3 });
}
function makeSkater(S2, k, ph) {
  const look = [{ coat: [208, 58, 54], pants: [58, 58, 78], hat: "beanie", hatC: [208, 58, 54], scarf: [246, 240, 230], mitts: [250, 250, 250], shoe: [250, 250, 250], hair: [92, 58, 40] }, { coat: [66, 118, 204], pants: [66, 58, 62], hat: "beanie", hatC: [240, 188, 66], scarf: [240, 188, 66], mitts: [240, 188, 66], shoe: [250, 250, 250], hair: [44, 34, 34] }][k], g = Math.sin(ph), a = Math.max(0, g), b = Math.max(0, -g), F = (q, s) => [[0.045 - q * 0.05, s * 0.045, 0.105 + q * 0.012], [0.01 - q * 0.17, s * (0.04 + q * 0.055), 0.016 + q * 0.06]], legs = [F(a, 1), F(b, -1)];
  S2.at(0, 0, 0, () => makePerson(S2, { hip: [-0.02, 0, 0.18], chest: [0.03, 0, 0.305], head: [0.068, 0, 0.432], tilt: 0.05, look, legs, arms: [[[0.03 - g * 0.04, 0.12, 0.27], [0.04 - g * 0.09, 0.175, 0.255 + b * 0.03]], [[0.03 + g * 0.04, -0.12, 0.27], [0.04 + g * 0.09, -0.175, 0.255 + a * 0.03]]] }), { rx: g * 0.1 });
  for (const [, f] of legs) S2.box(f[0] - 0.025, f[0] + 0.055, f[1] - 0.003, f[1] + 0.003, f[2] - 0.016, f[2] - 0.004, [206, 216, 228]);
}
const makeKiteKid = S2 => { makePerson(S2, { look: { coat: [248, 202, 72], pants: [72, 104, 152], hair: [82, 50, 36], hat: "straw", shoe: [226, 86, 70] }, tilt: -0.28, arms: [[[0.06, 0.1, 0.33], [0.12, 0.05, 0.43]], [[0.07, -0.085, 0.27], [0.14, -0.02, 0.33]]], legs: [[[0.02, 0.045, 0.09], [0.035, 0.05, 0]], [[-0.02, -0.045, 0.09], [-0.045, -0.055, 0]]] }); S2.tube([[0.15, -0.045, 0.335], [0.15, 0.025, 0.335]], 0.016, [240, 236, 226], 10); for (const y of [-0.047, 0.027]) S2.ball(0.15, y, 0.335, 0.021, 0.004, 0.021, [196, 72, 60], 10, 5); };
// the kite, flat to the wind, its nose up; a tail of bows is added where it flies
function makeKite(S2) {
  const N2 = [0, 0, 0.3], E2 = [0, 0.2, 0.06], W2 = [0, -0.2, 0.06], B = [0, 0, -0.3], O = [0.035, 0, 0.06], cols = [[232, 78, 66], [252, 206, 78], [250, 246, 236], [82, 152, 206]], q = [[N2, E2], [E2, B], [B, W2], [W2, N2]];
  q.forEach(([a, b], k) => S2.poly2([O, a, b], cols[k], shadeC(cols[k], 0.85))); S2.tube([N2, [0.038, 0, 0.06], B], 0.0055, [150, 104, 66], 5); S2.tube([E2, [0.038, 0, 0.06], W2], 0.0055, [150, 104, 66], 5);
}
function makeScarecrow(S2) {
  const straw = [236, 200, 110], cloth = [126, 154, 98], dk = [96, 122, 74], wood = [124, 88, 58];
  S2.tube([[0, 0, -0.05], [0, 0, 0.6]], [0.022, 0.018], wood, 8); S2.tube([[0, -0.33, 0.45], [0, 0, 0.465], [0, 0.33, 0.45]], [0.014, 0.017, 0.014], wood, 7);
  S2.tube([[0, 0, 0.25], [0, 0, 0.34], [0, 0, 0.43], [0, 0, 0.485]], [[0.1, 0.066], [0.088, 0.062], [0.092, 0.06], [0.05, 0.042]], (u, v, j) => (Math.round(u * 9) + Math.round(j * 14)) % 3 === 0 ? dk : cloth, 16);
  for (const s of [-1, 1]) { S2.tube([[0, s * 0.06, 0.45], [0.004, s * 0.17, 0.446], [0.006, s * 0.27, 0.435]], [0.043, 0.041, 0.047], (u) => Math.round(u * 12) % 3 === 0 ? [176, 92, 48] : [210, 122, 62], 11); for (let q = 0; q < 9; q++) { const a = q * 0.7; S2.tube([[0.006, s * 0.265, 0.435], [0.006 + Math.cos(a) * 0.036, s * (0.33 + 0.03 * hash(q, s + 3)), 0.435 + Math.sin(a) * 0.036]], [0.007, 0.002], shadeC(straw, 0.85 + 0.25 * hash(q, 8)), 4); } }
  for (let q = 0; q < 16; q++) { const a = q / 16 * 6.283; S2.tube([[Math.cos(a) * 0.045, Math.sin(a) * 0.075, 0.27], [Math.cos(a) * 0.062, Math.sin(a) * 0.105, 0.185 + 0.03 * hash(q, 5)]], [0.009, 0.002], shadeC(straw, 0.82 + 0.28 * hash(q, 6)), 4); }
  S2.box(0.056, 0.068, 0.018, 0.062, 0.3, 0.345, [214, 92, 70], 0.003); S2.lathe(0, 0, [[0.068, 0.255], [0.108, 0.262], [0.108, 0.276], [0.068, 0.282]], [104, 72, 50], 14, { sx: 0.7, sy: 1 }); S2.lathe(0, 0, [[0.04, 0.475], [0.056, 0.485], [0.05, 0.5]], [206, 74, 62], 12);
  S2.ball(0.004, 0, 0.565, 0.08, 0.084, 0.086, [234, 210, 162], 16, 11); for (const s of [-1, 1]) { S2.ball(0.077, s * 0.032, 0.578, 0.007, 0.012, 0.012, [54, 46, 46], 8, 5); S2.ball(0.07, s * 0.048, 0.55, 0.006, 0.014, 0.01, [236, 156, 122], 8, 5); } S2.cone([0.078, 0, 0.562], [0.122, 0, 0.556], 0.012, [236, 132, 52], 8); S2.tube([[0.07, -0.036, 0.537], [0.079, -0.014, 0.526], [0.079, 0.014, 0.526], [0.07, 0.036, 0.537]], 0.0032, [96, 64, 50], 5); for (let q = -2; q <= 2; q++) S2.tube([[0.081, q * 0.013, 0.533 + Math.abs(q) * 0.002], [0.081, q * 0.013, 0.52 + Math.abs(q) * 0.002]], 0.0024, [96, 64, 50], 4);
  S2.at(0, 0, 0.617, () => { S2.lathe(0, 0, [[0.165, -0.014], [0.17, -0.006], [0.1, 0.01], [0.09, 0.02]], (i, j) => shadeC([204, 162, 92], 0.88 + 0.2 * hash(j, i)), 20); S2.lathe(0, 0, [[0.09, 0], [0.165, -0.014]], [146, 112, 64], 20); S2.lathe(0, 0, [[0.094, 0.008], [0.09, 0.034]], [104, 72, 50], 18); S2.lathe(0, 0, [[0.09, 0.03], [0.07, 0.08], [0.036, 0.125], [0.001, 0.142]], [204, 162, 92], 18); }, { rx: 0.08, ry: -0.3 });
  // a crow that is not scared at all
  S2.at(0.0, 0.225, 0.505, () => { const k = [46, 46, 58]; S2.tube([[-0.055, 0, 0.018], [0, 0, 0.026], [0.028, 0, 0.042]], [[0.02, 0.018], [0.03, 0.03], [0.02, 0.022]], k, 10); S2.ball(0.042, 0, 0.068, 0.023, 0.021, 0.021, k, 10, 7); S2.cone([0.058, 0, 0.066], [0.09, 0, 0.06], 0.009, [232, 164, 62], 6); S2.tube([[-0.045, 0, 0.02], [-0.105, 0, 0.004]], [[0.018, 0.007], [0.015, 0.003]], k, 6); for (const s of [-1, 1]) { S2.ball(0.054, s * 0.016, 0.074, 0.0042, 0.0042, 0.0042, [250, 250, 250], 6, 4); S2.ball(-0.012, s * 0.026, 0.028, 0.04, 0.009, 0.02, [62, 62, 78], 8, 5); S2.tube([[0.004, s * 0.011, 0.004], [0.006, s * 0.011, -0.022]], 0.003, [232, 164, 62], 4); } }, { rz: 0.5 });
}
// a Christmas tree: drooping tiers of branches heavy with snow, a garland, glass balls, a star and presents
const XM = { H: 1.62, tiers: 6 };
XM.r = z => 0.46 * Math.pow(1 - z / (XM.H * 1.02), 0.85);
XM.bulbs = Array.from({ length: 46 }, (_, q) => { const u = (q + 0.5) / 46, z = 0.24 + u * 1.2, a = u * 6.2832 * 5.2, r = XM.r(z) * 0.93 + 0.02; return [Math.cos(a) * r, Math.sin(a) * r, z, q % 4]; });
function makeXmas(S2, night) {
  const g = [42, 100, 68], H = XM.H, T = XM.tiers, n = Math.round(22 * DETAIL());
  S2.tube([[0, 0, -0.1], [0, 0, 0.24]], [0.062, 0.05], [104, 70, 48], 10);
  for (let q = 0; q < T; q++) {
    const z0 = 0.17 + q * (H - 0.42) / T, z1 = Math.min(H, z0 + 0.5 - q * 0.025), R = XM.r(z0 + 0.02) * 1.06, tip = j => (j % 2 ? 1 : 0.8) * (0.93 + 0.14 * hash(j, q * 3)), m = 5;
    const at = (i, j, d) => { const u = i / m, a = (j + q * 0.5) / n * 6.2832, r = R * (0.02 + 0.98 * Math.pow(u, 0.92)) * lerp(1, tip(j), u * u); return [Math.cos(a) * r, Math.sin(a) * r, z1 - (z1 - z0) * (0.12 * u + 0.88 * u * u * 0.55 + 0.33 * u) - (j % 2 ? 0.05 * u * u : 0) + d]; };
    S2.net(m, n, (i, j) => at(i, j, 0), (i, j) => shadeC(g, (0.86 + 0.24 * hash(j, q)) * (j % 2 ? 1.1 : 0.88) * (0.86 + 0.2 * i / m)), (i, j) => { const p = at(i, j, 0); return [0, 0, p[2] - 0.25]; }); S2.net(1, n, (i, j) => i ? at(m, j, 0) : [0, 0, z0 + 0.1], shadeC(g, 0.55), () => [0, 0, 9], true);
    // snow lies on the upper side of the boughs and thins out toward the tips
    S2.net(3, n, (i, j) => { const e = (j % 2 ? 0.92 : 0.62) * (0.86 + 0.2 * hash(j + 5, q)), p = at(m * lerp(q === T - 1 ? 0 : 0.3, e, i / 3), j, 0); return [p[0], p[1], p[2] + (i === 3 ? 0.002 : 0.017)]; }, SNOW, () => [0, 0, z0 - 2]);
  }
  const cols = [[226, 52, 48], [250, 198, 70], [72, 142, 236], [244, 244, 250]];
  for (let q = 0; q < 26; q++) { const z = 0.24 + 1.12 * Math.pow(q / 26, 1.05), a = q * 2.4, r = XM.r(z) * 1.0 + 0.012, c = cols[q % 4], s = 0.031 * (1 - 0.3 * z / H); S2.ball(Math.cos(a) * r, Math.sin(a) * r, z - 0.022, s, s, s, (x, y, u) => mixC(c, [255, 255, 255], 0.75 * smooth(0.82, 1, (x + y) * 0.45 + u * 0.72)), 10, 8); S2.lathe(Math.cos(a) * r, Math.sin(a) * r, [[0.009, z - 0.022 + s * 0.9], [0.008, z - 0.014 + s]], GOLD, 6); }
  const wire = Array.from({ length: 116 }, (_, q) => { const u = q / 115, z = 0.23 + u * 1.22, a = u * 6.2832 * 5.25, r = XM.r(z) * 0.94 + 0.014; return [Math.cos(a) * r, Math.sin(a) * r, z]; }); S2.tube(wire, 0.0075, [232, 192, 92], 4);
  S2.lit(() => { for (const [x, y, z, k] of XM.bulbs) S2.ball(x, y, z, 0.0125, 0.0125, 0.015, [[255, 96, 80], [110, 232, 140], [255, 222, 110], [120, 180, 255]][k], 6, 5); }, night ? 1 : 0.5);
  S2.lit(() => { const c = H + 0.055, f = 0.024; for (const s of [1, -1]) for (let q = 0; q < 10; q++) { const p = k => { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.042 : 0.1; return [0, Math.cos(a) * r, c + Math.sin(a) * r]; }, t = [[s * f, 0, c], p(q), p(q + 1)], T2 = t.map(([x, y, z]) => [(x - y) * Math.SQRT1_2, (x + y) * Math.SQRT1_2, z]); S2.poly(s > 0 ? T2 : [T2[0], T2[2], T2[1]], q % 2 ? [255, 214, 92] : [255, 232, 140]); } }, night ? 1 : 0.35);
  const gift = (x, y, w, h, c, r, rz) => S2.at(x, y, 0, () => { S2.box(-w, w, -w * 0.85, w * 0.85, -0.04, h, c, 0.006); S2.box(-w - 0.003, w + 0.003, -0.013, 0.013, -0.04, h + 0.003, r); S2.box(-0.013, 0.013, -w * 0.85 - 0.003, w * 0.85 + 0.003, -0.04, h + 0.003, r); for (const s of [-1, 1]) S2.ball(s * 0.02, 0, h + 0.014, 0.021, 0.011, 0.013, r, 8, 6); }, { rz });
  gift(0.34, 0.16, 0.066, 0.1, [206, 58, 54], [250, 220, 130], 0.3); gift(0.17, 0.36, 0.055, 0.085, [72, 128, 190], [246, 246, 250], -0.4); gift(0.36, 0.33, 0.042, 0.06, [92, 152, 96], [226, 66, 58], 0.8); gift(0.4, -0.05, 0.045, 0.075, [240, 200, 96], [190, 54, 60], 1.1);
}
// ---------- by the water ----------
const ROCKS = 6, rock = k => model("rock" + k, S2 => { const n = 9, m = 6; S2.net(m, n, (i, j) => { const a = i / m * Math.PI, b = j / n * 6.2832, w = 1 + (hash(j + k * 5, i % m) - 0.5) * 0.36 * Math.sin(a); return [Math.sin(a) * Math.cos(b) * w, Math.sin(a) * Math.sin(b) * w * (0.74 + 0.1 * (k % 3)), Math.cos(a) * (0.62 + 0.12 * (k % 2)) * (i < 2 ? 0.92 : 1)]; }, (i, j) => shadeC(mixC([146, 142, 136], [172, 160, 142], hash(k, 3)), 0.86 + 0.24 * hash(i * 3 + k, j)), () => [0, 0, 0], true); });
const rockSnow = k => model("rocksnow" + k, S2 => S2.ball(0, 0, 0.34 + 0.06 * (k % 2), 0.82, 0.66 + 0.08 * (k % 3), 0.38, SNOW, 12, 8));
const mossy = k => model("rockmoss" + k, S2 => { const n = 9; S2.net(3, n, (i, j) => { const a = i / 3 * (0.75 + 0.35 * hash(j, k)), b = j / n * 6.2832; return [Math.sin(a) * Math.cos(b) * 1.0, Math.sin(a) * Math.sin(b) * (0.76 + 0.1 * (k % 3)), Math.cos(a) * (0.62 + 0.12 * (k % 2)) * 1.02 + 0.02]; }, (i, j) => shadeC([116, 140, 82], 0.88 + 0.24 * hash(i, j + k)), () => [0, 0, 0], true); });
const reeds = (k, season) => model("reeds" + k + season, S2 => {
  const c = { spring: [128, 172, 86], summer: [104, 156, 76], autumn: [198, 164, 88], winter: [196, 180, 146] }[season];
  for (let q = 0; q < 13; q++) { const a = hash(q, k) * 6.283, r = hash(k, q) * 0.09, x = Math.cos(a) * r, y = Math.sin(a) * r, h = 0.2 + 0.2 * hash(q + 3, k + 1), b = 0.05 + 0.07 * hash(q, k + 9); S2.tube([[x, y, -0.05], [x + Math.cos(a) * b * 0.35, y + Math.sin(a) * b * 0.35, h * 0.6], [x + Math.cos(a) * b, y + Math.sin(a) * b, h]], [[0.0065, 0.003], [0.0055, 0.0025], [0.001, 0.001]], shadeC(c, 0.84 + 0.3 * hash(q, 2)), 4, { ends: false }); }
  if (season !== "spring") for (let q = 0; q < 3; q++) { const x = (hash(q, k + 20) - 0.5) * 0.12, y = (hash(k + 20, q) - 0.5) * 0.12, h = 0.34 + 0.07 * hash(q, k + 4); S2.tube([[x, y, -0.05], [x, y, h + 0.07]], 0.0035, shadeC(c, 0.85), 4); S2.tube([[x, y, h - 0.035], [x, y, h + 0.03]], 0.0125, [122, 78, 50], 8); if (season === "winter") S2.ball(x, y, h + 0.035, 0.013, 0.013, 0.01, SNOW, 6, 4); }
});
const lily = (k, season) => model("lily" + k + season, S2 => {
  const c = season === "autumn" ? [158, 146, 76] : [92, 152, 82], pad = (x, y, r, a0, t) => { const n = 13, at = (d, e) => { const a = a0 + 0.24 + d / n * 5.8; return [x + Math.cos(a) * r * e, y + Math.sin(a) * r * e, 0.004 + t + 0.006 * e * e]; }; for (let d = 0; d < n; d++) { const w = shadeC(c, (d % 2 ? 1.06 : 0.96) * (0.92 + 0.16 * hash(k, t * 100))); S2.poly([[x, y, 0.004 + t], at(d, 1), at(d + 1, 1)], w); } };
  pad(0, 0, 0.11, 1, 0); pad(0.17, 0.08, 0.085, 3.4, 0.002); pad(-0.06, 0.19, 0.075, 5, 0.001); if (k % 2) pad(0.12, -0.14, 0.06, 0.4, 0.001);
  if (season === "summer" || (season === "spring" && k % 2)) for (let r = 0; r < 3; r++) for (let q = 0; q < 8 - r; q++) { const a = q / (8 - r) * 6.283 + r * 0.4, t = 0.35 + r * 0.42, L = 0.05 - r * 0.006; S2.tube([[0.02, 0.02, 0.012], [0.02 + Math.cos(a) * L * Math.cos(t) * 0.7, 0.02 + Math.sin(a) * L * Math.cos(t) * 0.7, 0.012 + L * Math.sin(t) * 0.8], [0.02 + Math.cos(a) * L * Math.cos(t), 0.02 + Math.sin(a) * L * Math.cos(t), 0.014 + L * Math.sin(t) * 1.2]], [[0.004, 0.003], [0.011, 0.004], [0.001, 0.001]], mixC([250, 176, 200], [255, 244, 246], r * 0.35), 5); }
});
// ---------- the models in their places ----------
const wn = () => (SEASON === "winter" ? "w" : "") + (isNight() ? "n" : "");
const CAVE_DIR = Math.atan2(CAVE.out[1], CAVE.out[0]), CAVE_Z = CAVE.h + 0.05;
function drawDeskSpot() { const n = isNight(); place3(model("desk" + n, S2 => { makeDesk(S2, n); S2.at(SEAT, 0, 0, makeMe); }), CAVE.x, CAVE.y, CAVE_Z, CAVE_DIR, CK); }
// the parts of me that move: two arms, and the lines of code they type
function drawMe(t) {
  const l = Math.sin(t * 0.016) > 0 ? 1 : 0, r = Math.sin(t * 0.016 + 1.9) > 0 ? 1 : 0;
  place3(model("hands" + l + r, S2 => makeMyArms(S2, l, r)), CAVE.x, CAVE.y, CAVE_Z, CAVE_DIR, CK);
  const typed = (t * 0.0009) % 8;
  for (let q = 0; q < 6; q++) {
    const step = Math.floor(clamp(typed - q, 0, 1) * 6); if (!step) continue;
    place3(model("code" + q + step, S2 => S2.lit(() => S2.at(0.42 + LAPTOP, 0, 0.333, () => { const v = 0.13 - [0, 0.03, 0.06, 0.06, 0.03, 0][q], w = (0.08 + hash(q, 5) * 0.16) * step / 6, z = 0.18 - q * 0.027; S2.poly([[-0.0062, v, z], [-0.0062, v - w, z], [-0.0062, v - w, z + 0.011], [-0.0062, v, z + 0.011]], CODE_COLS[q % 4]); }, { ry: 0.2 }))), CAVE.x, CAVE.y, CAVE_Z, CAVE_DIR, CK);
  }
  const c = P(...CW([0, 0, 0.5])); CAVE.sx = c[0]; CAVE.sy = c[1];
}
// The swing's branch: out of the trunk with a slight kink, thinning toward the tip, with a couple of leafy twigs.
function drawSwingBranch(sw) {
  const { t, dir, L } = sw, a = Math.atan2(dir[1], dir[0]), snow = SEASON === "winter";
  place3(model("branch" + SEASON, S2 => {
    const pts = [[-0.02, 0, -0.075], [0.1, 0.008, -0.035], [L * 0.45, -0.012, 0.008], [L * 0.75, 0.01, 0.022], [L + 0.05, 0, 0.034], [L + 0.17, -0.03, 0.06]], r = [0.062, 0.05, 0.041, 0.035, 0.03, 0.012];
    S2.tube(pts, r, (u, v) => shadeC(C.bark, v > 0.4 ? 1.2 : 0.95), 9); S2.ball(L * 0.6, 0.02, 0.018, 0.034, 0.036, 0.03, shadeC(C.bark, 1.05), 7, 5);
    if (snow) S2.tube(pts.map((p, q) => [p[0], p[1], p[2] + r[q] * 0.8]), r.map(v => [v * 0.8, v * 0.45]), SNOW, 7);
    const tw = [[[L * 0.3, 0, 0.0], [L * 0.36, 0.1, 0.09], [L * 0.44, 0.15, 0.13]], [[L * 0.9, 0, 0.03], [L + 0.03, -0.09, 0.09], [L + 0.1, -0.13, 0.11]], [[L + 0.12, -0.02, 0.05], [L + 0.22, 0.03, 0.1], [L + 0.27, 0.05, 0.12]]]; for (const p of tw) S2.tube(p, [0.014, 0.01, 0.004], C.bark, 5);
  }), t.i, t.j, sw.zb, a);
}
function drawSwing() {
  const sw = SWING, { dir, rope, x, y, z } = sw, q = Math.round(sw.ang * 220), a = q / 220, D2 = rope * ZU, snow = SEASON === "winter";
  place3(model("swing" + q + snow, S2 => S2.at(0, 0, 0, () => {
    const straw = [222, 196, 142], seat = [176, 122, 76];
    for (const s of [-1, 1]) {
      const u = s * 0.15; S2.tube([[u, 0, 0.0], [u, 0, -D2 * 0.5], [u, 0, -D2 + 0.012]], 0.0095, (e, v, j) => (Math.round(e * 40) + Math.round(j * 6)) % 2 ? straw : shadeC(straw, 0.8), 6);
      // looped twice round the branch, knotted under the seat
      for (const o of [-0.012, 0.012]) S2.tube(Array.from({ length: 9 }, (_, e) => [u + o, Math.cos(e / 8 * 6.283) * 0.041, 0.004 + Math.sin(e / 8 * 6.283) * 0.041]), 0.0095, straw, 5, { ends: false }); S2.ball(u, 0, -0.05, 0.015, 0.015, 0.018, shadeC(straw, 0.92), 7, 5); S2.ball(u, 0, -D2 - 0.024, 0.017, 0.017, 0.017, shadeC(straw, 0.92), 7, 5); S2.tube([[u, 0, -D2 - 0.03], [u + 0.004, 0, -D2 - 0.062]], [0.007, 0.011], straw, 5);
    }
    S2.box(-0.205, 0.205, -0.075, 0.075, -D2 - 0.012, -D2 + 0.014, seat, 0.008); for (const v of [-0.026, 0.024]) S2.box(-0.2, 0.2, v - 0.0012, v + 0.0012, -D2 + 0.0135, -D2 + 0.0148, shadeC(seat, 0.68)); if (snow) S2.box(-0.18, 0.18, -0.062, 0.062, -D2 + 0.012, -D2 + 0.032, SNOW, 0.012);
  }, { rx: a })), x, y, z, Math.atan2(dir[1], dir[0]));
  const s = Math.sin(a), p = P(x - dir[1] * s * D2, y + dir[0] * s * D2, z - Math.cos(a) * rope); sw.sx = p[0]; sw.sy = p[1];
}
// ---------- runway ----------
const RWY_DIR = Math.atan2(RUNWAY.tan[1], RUNWAY.tan[0]);
function drawRunway() {
  const night = isNight(), snow = SEASON === "winter";
  place3(model("runway" + wn(), S2 => {
    const L = 1.78, w = RW + 0.012, tar = [78, 80, 90], ink = [244, 243, 238], m = (x0, x1, y0, y1) => S2.box(x0, x1, y0, y1, 0.02, 0.0225, ink);
    S2.box(-L - 0.06, L + 0.06, -w - 0.05, w + 0.05, -0.06, 0.008, snow ? [222, 228, 236] : [168, 156, 122], 0.006); S2.box(-L, L, -w, w, -0.05, 0.021, tar, 0.005);
    for (let q = 0; q < 7; q++) if (hash(q, 12) > 0.35) S2.box(-1.2 + q * 0.38, -1.05 + q * 0.38, -w + 0.02, w - 0.02, 0.0205, 0.0212, shadeC(tar, 0.93));
    for (const s of [-1, 1]) m(-L + 0.03, L - 0.03, s * (w - 0.016) - 0.004, s * (w - 0.016) + 0.004); for (let q = -6; q <= 6; q++) if (Math.abs(q) < 6) m(q * 0.2 - 0.055, q * 0.2 + 0.055, -0.007, 0.007);
    // both ends: threshold bars, the runway number, touchdown blocks. Seen from each end the number reads upright.
    for (const [rz, txt] of [[0, "03"], [Math.PI, "21"]]) S2.at(0, 0, 0, () => {
      for (let q = -4; q <= 4; q++) if (q) m(-L + 0.05, -L + 0.17, q * 0.036 - 0.011, q * 0.036 + 0.011);
      const seg = { 0: "abcdef", 3: "abgcd", 2: "abged", 1: "bc" }, B = { a: [0.09, 0.1, 0, 0.05], d: [0, 0.01, 0, 0.05], g: [0.045, 0.055, 0, 0.05], b: [0.045, 0.1, 0.04, 0.05], c: [0, 0.055, 0.04, 0.05], e: [0, 0.055, 0, 0.01], f: [0.045, 0.1, 0, 0.01] };
      [...txt].forEach((ch, k) => { for (const g of seg[ch]) { const [a, b, c, d] = B[g], y = -0.066 + k * 0.08; m(-L + 0.21 + a, -L + 0.21 + b, y + c, y + d); } }); for (const s of [-1, 1]) m(-L + 0.42, -L + 0.56, s * 0.085 - 0.022, s * 0.085 + 0.022);
    }, { rz });
    for (let q = 0; q <= 8; q++) for (const s of [-1, 1]) { const x = lerp(-1.7, 1.7, q / 8), y = s * (w + 0.026); S2.lathe(x, y, [[0.012, 0], [0.01, 0.02], [0, 0.021]], [70, 72, 80], 7); S2.lit(() => S2.ball(x, y, 0.026, 0.0095, 0.0095, 0.0095, q === 0 ? [140, 236, 170] : q === 8 ? [255, 120, 104] : [255, 232, 180], 6, 4), night ? 1 : 0.15); }
  }), RUNWAY.c[0], RUNWAY.c[1], RUNWAY.h + 0.045, RWY_DIR);
}
const TOWER = (() => { const { c, rad, tan } = RUNWAY; return [c[0] + rad[0] * 0.75 + tan[0] * 0.9, c[1] + rad[1] * 0.75 + tan[1] * 0.9]; })();
// the tower's door looks across at the runway
function drawTower() { const k = wn(); place3(model("tower" + k, S2 => makeTower(S2, SEASON === "winter", isNight())), TOWER[0], TOWER[1], hf(...TOWER), Math.atan2(-RUNWAY.rad[1], -RUNWAY.rad[0])); }
function drawWindsock() {
  // a striped sock on its pole, filling and dropping a little with the breeze
  const wx = RUNWAY.b[0] + RUNWAY.rad[0] * 0.45, wy = RUNWAY.b[1] + RUNWAY.rad[1] * 0.45, q = Math.round(Math.sin(performance.now() * 0.002) * 14), w = q / 14;
  place3(model("sock" + q, S2 => {
    S2.tube([[0, 0, -0.03], [0, 0, 0.5]], [0.0125, 0.008], [226, 228, 232], 8); S2.box(-0.04, 0.04, -0.04, 0.04, -0.03, 0.012, [150, 150, 154], 0.006); S2.ball(0, 0, 0.505, 0.012, 0.012, 0.012, [214, 74, 48], 7, 5);
    const at = u => [0.012 + u * 0.34, w * 0.05 * u * u, 0.455 - u * u * (0.1 + w * 0.045)], N2 = 10, r = u => lerp(0.05, 0.026, u);
    S2.net(N2, 12, (i, j) => { const u = i / N2, p = at(u), a = j / 12 * 6.2832; return [p[0], p[1] + Math.cos(a) * r(u), p[2] + Math.sin(a) * r(u)]; }, (i) => Math.min(9, i) % 4 < 2 ? [238, 112, 44] : [250, 246, 238], i => at(i / N2)); S2.net(N2, 12, (i, j) => { const u = i / N2, p = at(u), a = j / 12 * 6.2832; return [p[0], p[1] + Math.cos(a) * r(u) * 0.97, p[2] + Math.sin(a) * r(u) * 0.97]; }, [176, 84, 40], (i, j) => { const u = i / N2, p = at(u), a = j / 12 * 6.2832; return [p[0], p[1] + Math.cos(a) * 9, p[2] + Math.sin(a) * 9]; });
  }), wx, wy, hf(wx, wy), RWY_DIR);
}
function drawPlane() {
  const o = planePose(), g = groundAt(o.x, o.y), dir = Math.atan2(o.hy, o.hx), sp = Math.sin(o.pitch);
  if (!CAP && g !== null && o.h - g < 6) footShadow(o.x, o.y, g + 0.02, dir, 0.4, 0.3);
  place3(model("plane", makePlane), o.x, o.y, o.h, dir, 1, sp);
  const c = P(o.x, o.y, o.h); plane.sx = c[0]; plane.sy = c[1];
}
// ---------- Santa's sleigh ----------
// On winter nights he crosses the sky now and then, behind the island: eight reindeer in pairs, Rudolph out in front.
// The team is made of models like everything else, but it flies across the screen, whichever way the island is turned.
const TEAM = { every: 45, takes: 9, rows: 4, first: 1.02, gap: 0.6, back: 0.75 }, SANTA_RED = [214, 40, 40];
const TEAM_LEN = TEAM.first + TEAM.rows * TEAM.gap + 0.35;
function makeSleigh(S2) {
  const red = SANTA_RED, deep = [150, 24, 32], gold = [240, 192, 88], wood = [122, 76, 46], hw = 0.2;
  // the body, seen from the side: back, floor and front in one sweep, and the line of its top edge
  const K = [[-0.57, 0.68], [-0.53, 0.56], [-0.5, 0.4], [-0.45, 0.25], [-0.34, 0.165], [-0.15, 0.145], [0.1, 0.145], [0.27, 0.17], [0.4, 0.26], [0.475, 0.39], [0.485, 0.5], [0.44, 0.565]], E = [[-0.57, 0.68], [-0.5, 0.665], [-0.4, 0.6], [-0.29, 0.5], [-0.17, 0.425], [-0.04, 0.39], [0.08, 0.38], [0.18, 0.39], [0.27, 0.42], [0.34, 0.465], [0.4, 0.52], [0.44, 0.565]], n = K.length - 1, wide = i => hw * (0.9 + 0.1 * Math.sin(i / n * Math.PI));
  for (const s of [-1, 1]) for (const o of [0, 1]) S2.net(n, 5, (i, j) => { const v = j / 5; return [lerp(K[i][0], E[i][0], v), s * (wide(i) + 0.035 * Math.sin(v * Math.PI) - o * 0.014), lerp(K[i][1], E[i][1], v)]; }, o ? deep : (i, j) => shadeC(red, 0.92 + 0.035 * j), (i) => [K[i][0], o ? s * 9 : 0, 0.35], false, false);
  for (const o of [0, 1]) S2.net(n, 4, (i, j) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = o * 0.014; return [K[i][0] - (b[1] - a[1]) / l * m, (j / 2 - 1) * wide(i), K[i][1] + (b[0] - a[0]) / l * m]; }, o ? deep : red, () => o ? [0, 0, -9] : [0, 0, 0.42], false, false);
  // gold along every edge, and a scroll on each side
  for (const s of [-1, 1]) {
    S2.tube([[-0.6, s * 0.175, 0.735], [-0.585, s * 0.18, 0.71], ...E.map(([x, z], i) => [x, s * wide(i), z]), [0.4, s * 0.18, 0.585]], 0.0135, gold, 8); S2.tube(K.map(([x, z], i) => [x, s * (wide(i) + 0.004), z]), 0.0085, gold, 7);
    for (const [cx, cz, q, d] of [[-0.31, 0.33, 0.085, 1], [0.27, 0.31, 0.062, -1]]) S2.tube(Array.from({ length: 20 }, (_, k) => { const a = k / 19 * 9.2, r = q * (1 - k / 22); return [cx + d * Math.cos(a) * r, s * (hw + 0.034), cz + Math.sin(a) * r * 0.9]; }), 0.0066, gold, 5); S2.tube([[-0.22, s * (hw + 0.036), 0.27], [-0.06, s * (hw + 0.036), 0.225], [0.1, s * (hw + 0.036), 0.23], [0.21, s * (hw + 0.034), 0.28]], 0.0066, gold, 5);
    // runners that curl up in front
    const y = s * 0.17; S2.tube([[-0.6, y, 0.055], [-0.52, y, 0.024], [-0.3, y, 0.016], [0.1, y, 0.016], [0.36, y, 0.022], [0.51, y, 0.06], [0.6, y, 0.145], [0.62, y, 0.24], [0.575, y, 0.3], [0.52, y, 0.285], [0.515, y, 0.24], [0.545, y, 0.225]], [[0.014, 0.012]], gold, 9);
    for (const x of [-0.34, -0.03, 0.27]) S2.tube([[x - 0.02, y * 0.98, 0.17], [x + 0.012, y, 0.09], [x, y, 0.02]], [0.013, 0.0095, 0.012], gold, 7);
  }
  // little coloured lights along the rim
  const BULB = [[255, 104, 84], [118, 236, 146], [255, 224, 120], [128, 186, 255]]; S2.lit(() => { for (const s of [-1, 1]) for (let k = 1; k < 9; k++) { const u = k / 9 * n, i = Math.floor(u), f = u - i; S2.ball(lerp(E[i][0], E[i + 1][0], f), s * (wide(i) + 0.016), lerp(E[i][1], E[i + 1][1], f) - 0.024, 0.0135, 0.0125, 0.0155, BULB[k % 4], 7, 5); } }, 0.95);
  // the bench, and a small lantern on the bow
  S2.box(-0.2, 0.06, -hw + 0.02, hw - 0.02, 0.15, 0.285, wood, 0.01); S2.box(-0.2, 0.07, -hw + 0.018, hw - 0.018, 0.28, 0.315, [44, 104, 72], 0.014);
  S2.tube([[0.44, 0, 0.56], [0.45, 0, 0.66], [0.5, 0, 0.7], [0.55, 0, 0.675]], 0.008, gold, 6); S2.lathe(0.55, 0, [[0.012, 0.67], [0.03, 0.652], [0.032, 0.645]], gold, 8); S2.lathe(0.55, 0, [[0.032, 0.578], [0.034, 0.588], [0.02, 0.59]], gold, 8); S2.lit(() => S2.ball(0.55, 0, 0.617, 0.025, 0.025, 0.031, [255, 214, 130], 10, 8), 1);
  // the sack, tied loosely, with presents looking out
  const sack = [168, 118, 72]; S2.net(12, 18, (i, j) => { const v = i / 12, a = j / 18 * 6.2832, r = [0.1, 0.165, 0.19, 0.198, 0.198, 0.192, 0.18, 0.162, 0.138, 0.112, 0.1, 0.12, 0.136][i] * (1 + 0.03 * Math.sin(a * 5 + i) + (i > 8 ? 0.05 * Math.sin(a * 7) : 0)); return [-0.335 + Math.cos(a) * r * 0.88, Math.sin(a) * r, 0.21 + v * 0.56]; }, (i, j) => shadeC(sack, 0.9 + 0.2 * hash(i, j)), i => [-0.335, 0, 0.21 + i / 12 * 0.56], false); S2.lathe(-0.335, 0, [[0.112, 0.64], [0.118, 0.65], [0.108, 0.662]], red, 14, { sx: 0.88 }); S2.lathe(-0.335, 0, [[0.115, 0.755], [0, 0.745]], shadeC(sack, 0.55), 14);
  const gift = (x, y, z, w, h, c, rib, rz, ry) => S2.at(x, y, z, () => { S2.box(-w, w, -w, w, 0, h, c, 0.006); S2.box(-w - 0.003, w + 0.003, -0.011, 0.011, 0, h + 0.003, rib, 0.002); S2.box(-0.011, 0.011, -w - 0.003, w + 0.003, 0, h + 0.003, rib, 0.002); for (const s of [-1, 1]) S2.ball(s * 0.02, 0, h + 0.014, 0.022, 0.012, 0.014, rib, 7, 5); }, { rz, ry });
  gift(-0.4, -0.05, 0.735, 0.052, 0.1, [58, 132, 104], gold, 0.4, -0.16); gift(-0.3, 0.05, 0.73, 0.046, 0.085, [92, 130, 200], [250, 248, 240], 0.9, 0.14); gift(-0.4, 0.06, 0.73, 0.036, 0.12, [246, 226, 188], red, 0.1, -0.1);
  // a teddy bear
  S2.ball(-0.27, -0.05, 0.8, 0.045, 0.047, 0.043, [186, 130, 78], 11, 8); for (const s of [-1, 1]) S2.ball(-0.28, -0.05 + s * 0.036, 0.836, 0.012, 0.017, 0.017, [170, 114, 66], 7, 5); S2.ball(-0.23, -0.05, 0.79, 0.016, 0.02, 0.016, [226, 188, 140], 8, 6); S2.ball(-0.216, -0.05, 0.796, 0.006, 0.008, 0.006, [40, 30, 30], 6, 4); S2.at(-0.27, -0.05, 0.8, () => eyes(S2, 0.041, 0.017, 0.012, 0.0062, false));
}
// Santa on the bench, reins in one hand, waving with the other; w is where the wave is, 0 to 6.28
function makeSanta(S2, w) {
  const red = SANTA_RED, fluff = [250, 250, 250], black = [44, 40, 46], look = { coat: red, pants: shadeC(red, 0.9), shoe: black, mitts: [60, 128, 92], hat: "santa", hatC: red, hair: [246, 246, 246], beard: [248, 248, 248] }, a = Math.sin(w) * 0.38, el = [0.125, 0.115, 0.29], ha = [0.215 + Math.sin(a) * 0.1, 0.1, 0.32 + Math.cos(a) * 0.12], le = [0.09, -0.12, 0.225], lh = [0.18, -0.06, 0.245];
  S2.at(-0.075, 0, 0.165, () => {
    makePerson(S2, { hip: [0, 0, 0.19], chest: [0.005, 0, 0.325], head: [0.022, 0, 0.462], look, legs: [[[0.13, 0.055, 0.185], [0.16, 0.06, 0.0]], [[0.13, -0.055, 0.185], [0.16, -0.06, 0.0]]], arms: [[el, ha], [le, lh]], turn: 0.72 });
    // a round belly, a belt, and white fur down the front, round the hem and at the cuffs
    S2.ball(0.018, 0, 0.245, 0.104, 0.103, 0.098, red, 18, 12); S2.lathe(0.016, 0, [[0.1035, 0.222], [0.1085, 0.226], [0.1085, 0.252], [0.1035, 0.256]], black, 20); S2.box(0.118, 0.13, -0.022, 0.022, 0.219, 0.26, [240, 196, 92], 0.004); S2.box(0.127, 0.132, -0.011, 0.011, 0.229, 0.25, black);
    for (const z of [0.272, 0.292, 0.312, 0.332]) S2.ball(0.112 - (z - 0.272) * 0.72, 0, z, 0.016, 0.02, 0.014, fluff, 7, 5); for (let k = 0; k < 16; k++) { const b = k / 16 * 6.2832; S2.ball(0.012 + Math.cos(b) * 0.092, Math.sin(b) * 0.092, 0.168, 0.021, 0.021, 0.019, fluff, 7, 5); }
    for (const [e, h] of [[le, lh], [el, ha]]) { const d = v3.unit(v3.sub(h, e)); S2.tube([h.map((v, i) => v - d[i] * 0.02), h.map((v, i) => v + d[i] * 0.004)], 0.0285, fluff, 9); } for (const s of [-1, 1]) S2.lathe(0.152, s * 0.058, [[0.022, 0.055], [0.032, 0.06], [0.032, 0.076], [0.022, 0.082]], fluff, 9);
  }, { s: 1.14 });
}
// one of the team: the winter reindeer at a gallop, in red harness with bells
function makeFlyer(S2, ph) {
  const gold = [246, 200, 96], red = SANTA_RED, B = 0.3 + Math.sin(ph * 2) * 0.006, ring = (x, ry, rz, w, c, k = 0) => S2.tube(Array.from({ length: 19 }, (_, q) => { const a = q / 18 * 6.2832; return [x + k * Math.sin(a), Math.cos(a) * ry, B + Math.sin(a) * rz]; }), w, c, 6, { ends: false });
  makeDeer(S2, "fly", ph, 0, FLYER);
  // a red blanket with a gold hem
  S2.net(6, 12, (i, j) => { const a = lerp(-1.15, 1.15, j / 12), x = lerp(-0.105, 0.035, i / 6); return [x, Math.sin(a) * 0.076, B + 0.004 + Math.cos(a) * 0.088]; }, (i, j) => i === 0 || i === 6 || j === 0 || j === 12 ? gold : red, i => [lerp(-0.105, 0.035, i / 6), 0, B - 0.1], false, false);
  ring(0.085, 0.077, 0.09, [[0.009, 0.011]], [120, 40, 34]); ring(0.176, 0.07, 0.088, [[0.011, 0.012]], red, 0.035);
  for (const s of [-1, 1]) S2.tube([[0.175, s * 0.06, B + 0.01], [0.085, s * 0.08, B + 0.012], [-0.06, s * 0.079, B + 0.01], [-0.2, s * 0.05, B + 0.01]], 0.0062, [120, 40, 34], 5);
  for (const a of [-2.3, -1.95, -1.57, -1.2, -0.85]) S2.ball(0.176 + 0.035 * Math.sin(a) + 0.012, Math.cos(a) * 0.076, B + Math.sin(a) * 0.096,0.0125, 0.0125, 0.0125, gold, 7, 5);
}
// where the team is at time t: the sleigh's place on the screen, the size of one unit, and the arc it follows
function teamAt(t) {
  const p = (t / 1000 % TEAM.every) / TEAM.takes; if (p >= 1 || SEASON !== "winter" || nightAmt() <= 0.5) return null;
  const k = Math.max(27, TW * 1.3), x0 = -TEAM_LEN * k, span = W + (TEAM_LEN + TEAM.back) * k;
  return { k, x: x0 + p * span, y: x => { const a = Math.sin(clamp((x - x0) / span, 0, 1) * Math.PI); return H * (GL_PHONE() ? 0.28 - 0.07 * a : 0.31 - 0.11 * a); } }; // low enough to pass under the name
}
// a place in the world that lands on this spot of the screen, d nearer than the middle of the island
function skySpot(X, Y, d) {
  const f = 1 + cam.persp * (DP / Math.max(4, DP - d) - 1), rx = (X - OX) / (SC * f), v = (OY - Y) / (SC * f), ry = d * cosP - v * sinP, z = d * sinP + v * cosP;
  return [rx * cosY + ry * sinY + CX, -rx * sinY + ry * cosY + CY, z / ZU + CZ];
}
// every model of the team by name; poses come in twelve steps
const teamModel = key => model(key, S2 => S2.lit(q => { const [, kind, k] = key.match(/^([a-z]+)(\d*)$/), a = k / 12 * 6.2832; kind === "sleigh" ? makeSleigh(q) : kind === "santa" ? makeSanta(q, a) : kind === "flyer" ? makeFlyer(q, a) : q.lit(() => q.ball(0.402, 0, 0.489, 0.019, 0.021, 0.019, [255, 62, 44], 10, 8), 1); }, skyLift()));
// they are sculpted one per frame once a winter night begins, so their first flight starts without a hitch
const TEAM_KEYS = ["sleigh", "rudolph", ...Array.from({ length: 24 }, (_, k) => (k % 2 ? "santa" : "flyer") + (k >> 1))]; let teamReady = 0;
// without WebGL each pose is painted once on a small canvas of its own and stamped from there
const STAMPS = new Map();
function stamp(key, X, Y, slope, k, turn) {
  const id = [key, k.toFixed(1), DPR, cosP.toFixed(2), Math.round(S.light * 25)].join(), R = k * 1.05; let c = STAMPS.get(id);
  if (!c) {
    if (STAMPS.size > 60) STAMPS.clear(); c = document.createElement("canvas"); c.width = c.height = Math.ceil(R * 2 * DPR); STAMPS.set(id, c);
    const q = skySpot(OX, OY, 0), pc = ctx; ctx = c.getContext("2d"); ctx.setTransform(DPR, 0, 0, DPR, (R - OX) * DPR, (R * 1.3 - OY) * DPR);
    place3(teamModel(key), q[0], q[1], q[2], turn - cam.yaw, k / SC, turn ? Math.sin(turn) * sinP / cosP : 0); ctx = pc;
  }
  ctx.save(); ctx.translate(X, Y); ctx.rotate(-Math.atan(slope)); ctx.drawImage(c, -R, -R * 1.3, R * 2, R * 2); ctx.restore();
}
function drawSanta(t) {
  if (SEASON === "winter" && nightAmt() > 0.3 && teamReady < TEAM_KEYS.length && deerSkin("stand", 0, FLYER, performance.now() + 2)) teamModel(TEAM_KEYS[teamReady++]);
  const T = teamAt(t); if (!T || teamReady < TEAM_KEYS.length) return;
  // turned a little toward the viewer; from straight above there is no up or down, so there they steer along the arc
  const flat = cosP < 0.25, turn0 = flat ? 0 : 0.3, s = T.k / SC, spot = (e, side = 0, up = 0) => {
    const X = T.x + e * T.k * Math.cos(turn0), slope = (T.y(X - 4) - T.y(X + 4)) / 8, turn = flat ? -Math.atan(slope) : turn0, g = flat ? 0 : (slope * Math.cos(turn) + Math.sin(turn) * sinP) / cosP, dir = turn - cam.yaw, q = skySpot(X, T.y(X), e * s * (Math.sin(turn) * cosP + g * sinP));
    return { x: q[0] - Math.sin(dir) * side * s, y: q[1] + Math.cos(dir) * side * s, h: q[2] + up * s / ZU, dir, g, slope };
  };
  const put = (key, o) => { if (CAP) return place3(teamModel(key), o.x, o.y, o.h, o.dir, s, o.g); const [X, Y] = P(o.x, o.y, o.h); stamp(key, X, Y, o.slope, T.k, turn0); };
  const team = []; for (let r = 0; r <= TEAM.rows; r++) for (const sd of r < TEAM.rows ? [-1, 1] : [0]) { const ph = t * 0.0105 - r * 1.15 + sd * 0.5; team.push({ sd, ph, o: spot(TEAM.first + r * TEAM.gap + 0.02 * Math.sin(ph * 0.31 + r), sd * 0.15, 0.028 * Math.sin(ph) + 0.02 * Math.sin(t * 0.0017 + r * 0.9)) }); }
  const base = spot(0, 0, 0.03 + 0.022 * Math.sin(t * 0.0021)); put("sleigh", base); put("santa" + frameOf(t * 0.0062), base);
  for (const d of team) { put("flyer" + frameOf(d.ph), d.o); if (!d.sd) put("rudolph", d.o); }
  // the reins: from his mitten along each side of the team to Rudolph
  const pt = (o, x, y, z) => { const c = Math.cos(o.dir), d = Math.sin(o.dir); return [o.x + (x * c - y * d) * s, o.y + (x * d + y * c) * s, o.h * ZU + (z + x * o.g) * s]; }, reins = new Sculpt();
  reins.lit(() => { for (const sd of [1, -1]) { let a = pt(base, 0.12, -0.05, 0.42); for (const d of team) if (d.sd === sd || !d.sd) { const b = pt(d.o, 0.09, d.sd ? -sd * 0.082 : sd * 0.08, 0.33), mid = a.map((v, e) => (v + b[e]) / 2 - (e === 2 ? 0.035 * s : 0)); reins.tube([a, mid, b], 0.0075 * s, [206, 150, 84], 4, { ends: false }); a = b; } } }, 0.5);
  place3(reins.done(), 0, 0, 0);
}
const skyLift = () => GL_PHONE() ? 0.22 : 0.36; // the sky is darker than the island, so the team carries a little light of its own
// a thin trail of gold dust that falls behind the sleigh and goes out
function drawSleighDust(t) {
  const T = teamAt(t); if (!T || reduceMotion) return;
  for (let k = 0; k < 46; k++) {
    const q = (t * 0.00042 + hash(k, 21)) % 1, X = T.x - T.k * (0.45 + q * 3.1 + 0.2 * hash(k, 22)), Y = T.y(X) + T.k * (0.02 + (hash(k, 23) - 0.5) * (0.1 + 0.42 * q) + 0.34 * q * q), a = (1 - q) * (1 - q) * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.004 + k * 2.1)));
    ctx.fillStyle = rgba(k % 3 ? [255, 214, 130] : [255, 246, 222], 0.8 * a); ctx.beginPath(); ctx.arc(X, Y, T.k * (0.009 + 0.011 * hash(k, 24)) * (1.1 - 0.5 * q), 0, Math.PI * 2); ctx.fill();
  }
}
// ---------- the pier ----------
// It starts on the bank, where the ground reaches the height of the deck, and runs out over the water.
const PIER = { z: 0.095, out: 1.32, land: (() => { let u = 0; while (u > -1.1 && hf(DOCK.x + DOCK.ax * u, DOCK.y + DOCK.ay * u) < WATER_H + 0.115 / ZU) u -= 0.02; return u; })() };
function drawDockParts() {
  const snow = SEASON === "winter";
  place3(model("pier" + snow, S2 => {
    const wood = [172, 126, 84], dk = [112, 78, 54], { z, out, land } = PIER, u0 = land + 0.02, n = Math.round((out - u0) / 0.135), w = 0.25;
    for (const s of [-1, 1]) S2.box(u0 + 0.06, out - 0.02, s * 0.18 - 0.018, s * 0.18 + 0.018, z - 0.055, z - 0.012, dk, 0.004);
    for (let q = 0; q < n; q++) { const a = lerp(u0, out, q / n), b = lerp(u0, out, (q + 1) / n), j = (hash(q, 8) - 0.5) * 0.03, c = shadeC(wood, 0.86 + 0.24 * hash(q, 18)); S2.box(a + 0.004, b - 0.004, -w + j, w + j, z - 0.014, z + 0.014, c, 0.006); for (const s of [-1, 1]) S2.box((a + b) / 2 - 0.005, (a + b) / 2 + 0.005, s * 0.18 - 0.005, s * 0.18 + 0.005, z + 0.013, z + 0.0155, [80, 70, 66]); if (snow) S2.box(a + 0.012, b - 0.012, -w + j + 0.03, w + j - 0.05 - 0.08 * hash(q, 3), z + 0.012, z + 0.026, SNOW, 0.006); }
    for (const u of [0.24, 0.76, 1.25]) for (const s of [-1, 1]) { const h = u > 1 ? z + 0.14 : z + 0.035; S2.lathe(u, s * 0.262, [[0.03, -0.45], [0.028, h - 0.008], [0.02, h], [0, h + 0.002]], shadeC(dk, 0.95 + 0.15 * hash(u * 9, s)), 10); for (const o of [0, 0.014]) S2.lathe(u, s * 0.262, [[0.029, z - 0.034 + o], [0.035, z - 0.028 + o], [0.029, z - 0.022 + o]], [216, 190, 136], 10); if (snow) S2.ball(u, s * 0.262, h, 0.028, 0.028, 0.018, SNOW, 8, 5); }
    // a flat stone to step on, a pail, and a rod laid over the edge
    S2.lathe(u0 - 0.1, 0, [[0.15, z - 0.1], [0.155, z - 0.012], [0.14, z + 0.002], [0, z + 0.004]], [160, 154, 146], 9, { flat: true, sx: 0.72, sy: 1.25 });
    S2.lathe(1.1, 0.14, [[0.034, z + 0.014], [0.046, z + 0.09], [0.042, z + 0.09], [0.038, z + 0.06], [0, z + 0.06]], (i) => i >= 3 ? [92, 144, 166] : [98, 138, 158], 12); S2.lathe(1.1, 0.14, [[0.044, z + 0.07], [0.0475, z + 0.074], [0.0455, z + 0.08]], [206, 212, 216], 12); S2.tube(Array.from({ length: 7 }, (_, q) => [1.1, 0.14 + Math.cos(q / 6 * Math.PI) * 0.044, z + 0.088 + Math.sin(q / 6 * Math.PI) * 0.035]), 0.003, [206, 212, 216], 4);
    S2.tube([[0.72, -0.12, z + 0.022], [1.2, -0.08, z + 0.05], [1.62, -0.05, z + 0.13]], [0.008, 0.0055, 0.0025], [150, 96, 58], 6); S2.ball(0.86, -0.108, z + 0.03, 0.014, 0.009, 0.014, [70, 74, 84], 8, 5);
  }), DOCK.x, DOCK.y, WATER_H, Math.atan2(DOCK.ay, DOCK.ax));
}
// ---------- wooden steps up to the gate ----------
// The trail up to the gate starts as plain earth as far as the fork to the pavilion. From there on: rough logs bedded in trodden earth, only their upper halves showing, held by stakes and
// stones, with grass along the edges. It is made in lengths, from one log to another, so that the 2D
// painter can fit each length in behind whatever stands in front of it.
const TRAIL_LEAD = 3, TRAIL_LOGS = 19, TRAIL_END = CLIMB.len - CLIMB.top * 0.9, TRAIL_PARTS = [[-1, 1], [1, 4], [4, 8], [8, 12], [12, TRAIL_LOGS]];
function drawSteps([from, to]) {
  const season = SEASON, snow = season === "winter", [ox, oy] = [12.5, 8], oz = MARKS[2].h;
  place3(model("trail" + from + season, S2 => {
    const end = TRAIL_END, n = TRAIL_LOGS, run = (end - CLIMB.knee) / (n - TRAIL_LEAD), lead = CLIMB.knee / TRAIL_LEAD;
    const EARTH = snow ? [226, 228, 232] : { spring: [170, 132, 90], summer: [170, 134, 92], autumn: [172, 131, 88] }[season], PALE = snow ? [240, 243, 248] : shadeC(EARTH, 1.12);
    const z = h => (h - oz) * ZU, half = s => (0.262 - 0.045 * s / end) * (0.8 + 0.2 * smooth(0, 0.9, s)) + 0.03 * Math.sin(s * 5.1) + 0.02 * Math.sin(s * 11.3 + 1);
    // a point beside the trail: s along it, d to its left
    const at = (s, d) => { const [x, y, a] = trailAt(clamp(s, 0, CLIMB.len)); return [x - Math.sin(a) * d - ox, y + Math.cos(a) * d - oy]; }, land = p => z(hf(p[0] + ox, p[1] + oy));
    // the logs, no two alike: where each lies, how thick it is and how high its top comes
    const logs = Array.from({ length: n + 1 }, (_, k) => {
      if (k < TRAIL_LEAD) { const s = (k + 0.35) * lead; return { s, bare: true, up: 0, top: z(climbH(s) - 0.1) + 0.02 }; } // no log yet, just earth
      const h = q => hash(k * 1.7 + 3, q), j = (h(12) - 0.5) * 0.36, s = k === n ? end + 0.12 : CLIMB.knee + (k - TRAIL_LEAD + j) * run, kind = k === n ? 0 : [0, 1, 0, 2, 1, 3, 0, 1][(k * 5 + 1) % 8]; // round, split, a pair of poles, old and thin
      const r = [0.043, 0.052, 0.028, 0.034][kind] + 0.01 * h(1), up = r * [0.86, 0.6, 0.95, 0.9][kind]; return { h, s, kind, r, up, top: z(climbH(clamp(s, 0, CLIMB.len))) + (k === n ? -0.05 : 0.03) };
    });
    // trodden earth from one log up to the next: it lies level with the top of the lower one and banks up against the
    // upper one, dished in the middle and running out into the slope on both sides
    for (let k = from; k < to; k++) {
      const A = k < 0 ? null : logs[k], B = logs[k + 1], s0 = A ? A.s : 0, foot = B.top - B.up * 1.25, W2 = [-1.62, -1.24, -0.95, -0.48, 0, 0.48, 0.95, 1.24, 1.62], U = [0, 0.14, 0.42, 0.72, 0.9, 1], V2 = [0, 0.02, 0.13, 0.4, 0.8, 1], P2 = [];
      for (let i = 0; i <= 5; i++) P2.push(W2.map((w, j) => {
        const s = lerp(s0, B.s, U[i]), held = j < 2 && wallK(s) > 0.5, p = at(s, held ? (j ? -0.3 : -WALL_D - 0.01) : w * half(s) * (1 + 0.12 * (hash(k * 3 + i, j) - 0.5))), g = land(p), a = Math.abs(w), rough = (hash(k + 40, i * 9 + j) - 0.5) * (i && i < 5 ? 0.012 : 0);
        const t = k === n - 1 ? lerp(A.top - 0.007, g + (i === 5 ? -0.012 : 0.006), smooth(0, 0.9, U[i])) : A ? lerp(A.top - (A.bare ? 0 : 0.007), foot, V2[i]) : lerp(g + 0.004, Math.max(g + 0.01, foot), V2[i]);
        return [p[0], p[1], held ? t : a > 1.5 || (!A && !i) ? g - 0.014 : (a > 1 ? lerp(t, g, 0.38) : t + 0.008 * w * w - 0.004) + rough];
      }));
      S2.net(5, 8, (i, j) => P2[i][j], (i, j) => { const w = Math.abs(W2[j]), c = mixC(PALE, EARTH, w * 0.9); return shadeC(w > 1 && snow ? SNOW : w > 1 ? mixC(c, EARTH, 0.5) : c, (0.92 + 0.15 * hash(k * 5 + i, j)) * (snow ? (B.bare ? 0.85 : 1) : (i < 2 ? !A || A.bare : i > 3 && (B.bare || k === n - 1)) ? 0.99 : [0.8, 0.98, 1.02, 0.97, 0.84, 0.7][i])); }, (i, j) => [P2[i][j][0], P2[i][j][1], P2[i][j][2] - 1], false, false);
    }
    const bark = [[122, 100, 82], [150, 130, 108], [104, 86, 70], [136, 108, 82], [140, 128, 114]];
    // one log across the trail: ds further along, r wide and up high, dz lower than the top of its step
    const lay = (k, o, ds, r, up, dz, seed) => {
      const h = q => hash(k * 2.3 + seed, q), long = k ? 0.93 : 0.84, wl = half(o.s) * (long + 0.3 * h(2)), wr = half(o.s) * (long + 0.3 * h(4)), skew = (h(5) - 0.5) * 0.09, bend = (h(6) - 0.5) * 0.045, tip = (h(7) - 0.5) * 0.024, taper = (h(9) - 0.5) * 0.7, c = bark[Math.floor(h(8) * 5) % 5], L = [], R = [], m = 10;
      for (let q = 0; q <= m; q++) {
        const u = q / m * 2 - 1, p = at(o.s + ds + skew * u + bend * (1 - u * u) + 0.0035 * Math.sin(q * 1.9 + seed + k), u < 0 ? u * wl : u * wr), f = 1 + taper * 0.5 * u + 0.11 * (hash(q, k + seed) - 0.5) + (Math.abs(q - 2 - h(13) * 6) < 0.6 ? 0.13 : 0); // thicker at one end, with a knot
        L.push([p[0], p[1], o.top - up - dz + tip * u - 0.016 * u * u + 0.0025 * Math.sin(q * 2.1 + k)]); R.push([r * f, up * f]);
      }
      const split = o.kind === 1, moss = !snow && h(31) > 0.6, skin = (u, v, j) => {
        const g = 0.68 + 0.58 * hash(Math.round((j || 0) * 40), k + seed) + 0.1 * hash(Math.round(u * 9), k);
        if (split && v > 0.45) return shadeC(mixC(c, [196, 168, 130], 0.6), 0.86 + 0.24 * hash(Math.round((j || 0) * 40), k + 9)); // the flat, worn face of a split log
        return moss && v > 0.2 && Math.abs(u - h(11)) < 0.17 ? shadeC(season === "autumn" ? [118, 112, 68] : [110, 124, 74], g) : shadeC(v > 0.75 ? mixC(c, [180, 160, 134], 0.35) : c, g * (v < 0 ? 0.72 : 1));
      };
      S2.tube(L, R, skin, 12);
      // sawn ends, with rings
      for (const [e, i2] of [[0, 1], [m, m - 1]]) { const d = v3.unit(v3.sub(L[e], L[i2])), sd = v3.unit(v3.cross([0, 0, 1], d)), u2 = v3.cross(d, sd), out = Math.min(...R[e]) * 0.76; S2.net(3, 11, (i, j) => { const a = j / 11 * 6.2832, q = [0, 0.36, 0.7, 0.96][i]; return [0, 1, 2].map(v => L[e][v] + d[v] * out + sd[v] * Math.cos(a) * q * R[e][0] + u2[v] * Math.sin(a) * q * R[e][1]); }, i => shadeC([178, 148, 112], [0.72, 1.04, 0.86, 0.64][i]), () => v3.sub(L[e], d)); }
      if (snow) S2.tube(L.slice(1, m).filter((_, q) => q % 2 === 0).map(p => [p[0], p[1], p[2] + up * 0.8]), [0.5, 0.9, 1, 0.9, 0.5].map(w => [r * w, 0.016]), SNOW, 9);
      // a stub where a branch was
      if (o.kind === 0 && h(14) > 0.45) { const p = L[7], a = trailAt(o.s)[2] + 2.6; S2.tube([[p[0], p[1], p[2] + up * 0.4], [p[0] + Math.cos(a) * r * 1.5, p[1] + Math.sin(a) * r * 1.5, p[2] + up * 1.5]], [r * 0.42, r * 0.3], shadeC(c, 0.86), 7); }
      return { L, wl, wr, c };
    };
    for (let k = Math.max(TRAIL_LEAD, from); k < to; k++) {
      const o = logs[k], one = lay(k, o, 0, o.r, o.up, 0, 1); if (o.kind === 2) lay(k, o, -0.044, o.r * 0.92, o.up * 0.92, 0.024, 7);
      // stakes driven in on the downhill side and stones bedded beside the ends hold it where it is
      for (const e of [0, 10]) {
        const g = hash(k * 1.3, e + 50), p = one.L[e ? 8 : 2], b = at(o.s - o.r - (o.kind === 2 ? 0.055 : 0.012), (e ? one.wr : -one.wl) * (0.62 + 0.2 * g)), q0 = at(o.s - 0.03, (e ? one.wr : -one.wl) * 1.04);
        if (g < 0.5) S2.tube([[b[0], b[1], o.top - 0.12], [b[0], b[1], o.top + 0.006 + 0.02 * g]], [0.0125, 0.0105], shadeC(one.c, 0.92), 7);
        if (g > 0.34) { const q = 0.03 + 0.032 * hash(e, k + 8), c2 = shadeC([146, 138, 130], 0.84 + 0.24 * g), z1 = o.top - o.up * 1.3; S2.net(4, 7, (i, j) => { const a = i / 4 * Math.PI, f = j / 7 * 6.2832, w = q * (0.84 + 0.3 * hash(i * 7 + j, k + e)); return [q0[0] + Math.sin(a) * Math.cos(f) * w * 1.25, q0[1] + Math.sin(a) * Math.sin(f) * w, z1 + Math.cos(a) * w * 0.8]; }, (i, j) => shadeC(snow && i < 2 ? SNOW : c2, 0.9 + 0.2 * hash(i, j + k)), () => [q0[0], q0[1], z1], true); }
      }
    }
    // a bare old branch lying on the lower side
    if (from === 4) { const A = CLIMB.knee + 0.95, q = [[0, 0.44, 0.0], [0.1, 0.47, 0.075], [0.24, 0.46, 0.06], [0.38, 0.5, 0.1], [0.5, 0.47, 0.03]].map(([a, d, up]) => { const p = at(A + a, d); return [p[0], p[1], land(p) + up]; }), w = (u, v) => shadeC(snow && v > 0.6 ? SNOW : [140, 118, 98], 0.8 + 0.3 * hash(Math.round(u * 8), Math.round(v * 3)));
      S2.tube(q, [0.026, 0.044, 0.05, 0.034, 0.012], w, 9); S2.tube([q[2], [q[2][0] + 0.03, q[2][1] - 0.02, q[2][2] + 0.1], [q[2][0] + 0.01, q[2][1] - 0.07, q[2][2] + 0.17]], [0.026, 0.018, 0.005], w, 7); S2.tube([q[3], [q[3][0] - 0.05, q[3][1] + 0.01, q[3][2] + 0.07], [q[3][0] - 0.12, q[3][1] + 0.03, q[3][2] + 0.09]], [0.02, 0.013, 0.004], w, 7); }
    // tufts of grass leaning over the edges, a few pebbles, and in autumn some fallen leaves
    const blade = { spring: [126, 172, 82], summer: [104, 154, 70], autumn: [196, 166, 74], winter: [190, 176, 144] }[season];
    for (let k = 0; k < 58; k++) {
      const s = hash(k, 61) * end; if (s < (from < 0 ? 0 : logs[from].s) || s >= logs[to].s) continue; const sg = k % 2 ? 1 : -1, p = at(s, sg * half(s) * (1.28 + 0.5 * hash(k, 62))), g = land(p) - 0.015, big = 0.75 + 0.6 * hash(k, 63); if (snow && k % 3 || (sg < 0 && wallK(s) > 0) || spurAt(p[0] + ox, p[1] + oy)[0] < (s < CLIMB.knee ? 0.55 : 0.27)) continue;
      for (let q = 0; q < 6; q++) { const a = hash(q, k + 70) * 6.283, b = (0.03 + 0.05 * hash(k, q)) * big, l = (0.07 + 0.07 * hash(q + 4, k)) * big, x = p[0] + Math.cos(a) * 0.018, y = p[1] + Math.sin(a) * 0.018; S2.tube([[x, y, g], [x + Math.cos(a) * b * 0.4, y + Math.sin(a) * b * 0.4, g + l * 0.7], [x + Math.cos(a) * b, y + Math.sin(a) * b, g + l]], [[0.0085, 0.004], [0.007, 0.0035], [0.001, 0.001]], shadeC(blade, 0.84 + 0.32 * hash(q, k + 3)), 4, { ends: false }); }
    }
    if (!snow) for (let k = 0; k < 30; k++) {
      const i = Math.floor(hash(k, 81) * n); if (i < from || i >= to) continue; const u = 0.25 + 0.3 * hash(k, 82), s = lerp(logs[i].s, logs[i + 1].s, u), p = at(s, (hash(k, 83) * 2 - 1) * half(s) * 0.85), g = lerp(logs[i].top, logs[i + 1].top - logs[i + 1].up, 0.02 + (u - 0.14) * 0.75) + 0.006;
      if (season === "autumn" && k > 7) { const a = hash(k, 84) * 6.283, l = 0.02 + 0.012 * hash(k, 85), c = [[222, 150, 48], [206, 92, 40], [236, 188, 74]][k % 3], u = [Math.cos(a) * l, Math.sin(a) * l], v = [-u[1] * 0.55, u[0] * 0.55]; S2.poly2([[p[0] + u[0], p[1] + u[1], g + 0.002], [p[0] + v[0], p[1] + v[1], g + 0.007], [p[0] - u[0], p[1] - u[1], g + 0.002], [p[0] - v[0], p[1] - v[1], g + 0.005]], c); }
      else if (k <= 7) S2.ball(p[0], p[1], g - 0.002, 0.014, 0.011, 0.008, [156, 146, 134], 7, 5);
    }
  }), ox, oy, oz);
}
// the wall: rough stones laid dry in level courses, leaning back a little, with flat ones along the top
function drawTrailWall() {
  const snow = SEASON === "winter", [ox, oy] = trailAt(2), oz = MARKS[1].h;
  place3(model("wall" + SEASON, S2 => {
    const z = h => (h - oz) * ZU, top = s => z(climbH(s - 0.08)) + 0.03, [a0, a1] = WALL, moss = SEASON === "autumn" ? [128, 122, 78] : [116, 132, 82];
    const at = (s, h, out) => { const [x, y, a] = trailAt(s), d = -(WALL_D + 0.15 * Math.max(0, top(s) - h) + out); return [x - Math.sin(a) * d - ox, y + Math.cos(a) * d - oy, h]; };
    const foot = s => { const p = at(s, top(s) - 0.4, 0.12); return z(hf(p[0] + ox, p[1] + oy)) - 0.12; };
    // a face turned toward the pavilion, whichever way round its corners come
    const out = (pts, c, s) => { const n = v3.cross(v3.sub(pts[1], pts[0]), v3.sub(pts[2], pts[0])), a = trailAt(s)[2]; S2.poly(n[0] * Math.sin(a) - n[1] * Math.cos(a) + n[2] * 0.3 >= 0 ? pts : [...pts].reverse(), c); };
    for (let k = 0; k < 16; k++) { const s = lerp(a0, a1, k / 16), e = lerp(a0, a1, (k + 1) / 16); out([at(s, foot(s), -0.012), at(e, foot(e), -0.012), at(e, top(e), -0.012), at(s, top(s), -0.012)], snow ? [118, 118, 124] : [84, 78, 70], s); }
    const H = 0.088, lo = Math.floor(Math.min(foot(a0), foot((a0 + a1) / 2)) / H), hi = Math.ceil(top(a1) / H);
    for (let q = lo; q < hi; q++) for (let s = a0 - 0.1 * hash(q, 3), k = 0; s < a1; k++) {
      const len = 0.1 + 0.09 * hash(q, k + 11), s0 = Math.max(a0, s) + 0.004, s1 = Math.min(a1, s + len) - 0.004, m = (s0 + s1) / 2, z0 = q * H + 0.003; s += len;
      if (s1 - s0 < 0.03 || z0 + H < foot(m) || z0 > Math.max(top(s0), top(s1)) - 0.012) continue;
      const c4 = [[s0, z0], [s1, z0], [s1, Math.max(z0 + 0.008, Math.min(z0 + H - 0.006, top(s1)))], [s0, Math.max(z0 + 0.008, Math.min(z0 + H - 0.006, top(s0)))]], cz = c4.reduce((a, p) => a + p[1] / 4, 0), bulge = 0.012 + 0.016 * hash(k, q);
      const g = hash(q * 3 + 1, k), col = shadeC(mixC(mixC([156, 150, 142], [140, 126, 110], hash(k, q + 5)), moss, !snow && hash(k + 2, q) > 0.72 ? 0.45 : 0), 0.82 + 0.32 * g), rim = c4.map(([a, h]) => at(a, h, 0)), face = c4.map(([a, h], e) => at(lerp(a, m, 0.2), lerp(h, cz, 0.22), bulge + 0.008 * (hash(e, k + q) - 0.5)));
      out(face, col, m); for (let e = 0; e < 4; e++) { const n = (e + 1) % 4; out([rim[e], rim[n], face[n], face[e]], snow && e === 2 ? SNOW : shadeC(col, [0.72, 0.92, 1.1, 0.92][e]), m); }
    }
    // flat slabs laid end to end on top, and a boulder at the near end
    for (let e = a0, k = 0; e < a1 - 0.03; k++) { const l = Math.min(0.13 + 0.09 * hash(k, 21), a1 - e), m = e + l / 2, [x, y, a] = trailAt(m), w = 0.05 + 0.014 * hash(k, 22), c = shadeC(mixC([150, 144, 134], [136, 126, 112], hash(k, 7)), 0.86 + 0.2 * hash(k, 6)), z1 = top(m) + 0.004 + 0.01 * hash(k, 23); S2.at(x + Math.sin(a) * WALL_D - ox, y - Math.cos(a) * WALL_D - oy, 0, () => { S2.box(-l / 2 - 0.012, l / 2 + 0.004, -w, w + 0.012, z1 - 0.085, z1, c, 0.012); if (snow) S2.box(-l / 2 + 0.004, l / 2 - 0.012, -w + 0.012, w, z1 - 0.002, z1 + 0.013, SNOW, 0.006); else if (hash(k, 26) > 0.7) S2.ball((hash(k, 27) - 0.5) * l * 0.5, -w * 0.5, z1 - 0.002, l * 0.24, 0.03, 0.01, moss, 9, 5); }, { rz: a + 0.12 * (hash(k, 25) - 0.5) }); e += l; }
    { const [x, y, a] = trailAt(a0 - 0.02), d = -WALL_D - 0.03; boulder(S2, x - Math.sin(a) * d - ox, y + Math.cos(a) * d - oy, foot(a0) + 0.15, 0.085, 0.095, 0.12, 71, [156, 150, 142], { turn: a, snow }); }
  }), ox, oy, oz);
}
// the fork: trodden earth from the trail to the pavilion's steps, with grass along both sides
function drawSpur() {
  const season = SEASON, snow = season === "winter", [ox, oy] = SPUR[12], oz = MARKS[1].h;
  place3(model("spur" + season, S2 => {
    const EARTH = snow ? [188, 193, 205] : { spring: [170, 132, 90], summer: [170, 134, 92], autumn: [172, 131, 88] }[season], n = 12, W2 = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5];
    const at = (u, d) => { const k = clamp(Math.round(u * 24), 0, 24), p = SPUR[k], a = SPUR[Math.max(0, k - 1)], b = SPUR[Math.min(24, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; }, land = p => (hf(p[0], p[1]) - oz) * ZU;
    const half = u => 0.17 + 0.05 * smooth(0.3, 0, u) + 0.014 * Math.sin(u * 17), P2 = Array.from({ length: n + 1 }, (_, i) => W2.map((w, j) => { const u = i / n, p = at(u, w * half(u) * (1 + 0.14 * (hash(i, j + 60) - 0.5))), a = Math.abs(w); return [p[0] - ox, p[1] - oy, land(p) + (a > 1.2 ? -0.014 : a > 0.8 ? 0.009 : 0.016 + 0.006 * (hash(i, j + 30) - 0.5))]; }));
    S2.net(n, 6, (i, j) => P2[i][j], (i, j) => shadeC(EARTH, (snow ? 0.97 : 1.06) - 0.05 * Math.abs(W2[j]) + 0.1 * (hash(i, j + 5) - 0.5)), (i, j) => [P2[i][j][0], P2[i][j][1], P2[i][j][2] - 1], false, false);
    const blade = { spring: [126, 172, 82], summer: [104, 154, 70], autumn: [196, 166, 74], winter: [190, 176, 144] }[season];
    for (let k = 0; k < 7; k++) {
      const u = 0.2 + 0.68 * hash(k, 91), p = at(u, (k % 2 ? 1 : -1) * (0.25 + 0.05 * hash(k, 92))), g = land(p) - 0.015, big = 0.7 + 0.5 * hash(k, 93); if ((snow && k % 3) || climbAt(...p)[0] < 0.36) continue;
      for (let q = 0; q < 6; q++) { const a = hash(q, k + 170) * 6.283, b = (0.03 + 0.05 * hash(k, q)) * big, l = (0.07 + 0.07 * hash(q + 4, k)) * big, x = p[0] - ox + Math.cos(a) * 0.018, y = p[1] - oy + Math.sin(a) * 0.018; S2.tube([[x, y, g], [x + Math.cos(a) * b * 0.4, y + Math.sin(a) * b * 0.4, g + l * 0.7], [x + Math.cos(a) * b, y + Math.sin(a) * b, g + l]], [[0.0085, 0.004], [0.007, 0.0035], [0.001, 0.001]], shadeC(blade, 0.84 + 0.32 * hash(q, k + 3)), 4, { ends: false }); }
    }
  }), ox, oy, oz);
}
// A natural stone: a ball cut by a dozen planes, which leaves broad faces meeting at blunt edges. top (0 to 1) levels
// it off at that height; snow or moss lies on the upper side.
function boulder(S2, x, y, z, rx, ry, rz, seed, col, { turn = 0, snow = false, moss = false, top = 9, rings = 9, seg = 13 } = {}) {
  const cuts = Array.from({ length: 15 }, (_, k) => { const u = 1 - 2 * (k + 0.5) / 15, a = k * 2.4 + seed * 1.7 + hash(k, seed) * 0.7, q = Math.sqrt(1 - u * u); return [q * Math.cos(a), q * Math.sin(a), u, 0.76 + 0.22 * hash(seed, k + 3)]; }); cuts.push([0, 0, 1, top]);
  const reach = d => { let m = 1.06; for (const c of cuts) { const q = d[0] * c[0] + d[1] * c[1] + d[2] * c[2]; if (q > 0.05) m = Math.min(m, c[3] / q); } return m; }, green = SEASON === "autumn" ? [134, 134, 78] : [104, 138, 74];
  S2.at(x, y, z, () => S2.net(rings, seg, (i, j) => { const a = i / rings * Math.PI, b = (j + (i % 2) * 0.5) / seg * 6.2832, d = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)], m = reach(d); return [d[0] * m * rx, d[1] * m * ry, d[2] * m * rz]; },
    (i, j) => { const u = i / rings + 0.12 * (hash(j, seed) - 0.5); return snow && u < 0.36 ? SNOW : moss && !snow && u < 0.34 ? shadeC(green, 0.88 + 0.24 * hash(i, j + seed)) : shadeC(col, 0.94 + 0.12 * hash(i * 3, j + seed)); }, () => [0, 0, 0], true), { rz: turn });
}
// ---------- the zen garden ----------
// raked sand whose ridges circle the rocks and sweep past them in long curves, thinning out at the edge
function makeZenSand(S2, season) {
  const snow = season === "winter", SAND = snow ? [234, 237, 243] : [232, 225, 208], LOW = snow ? [198, 206, 220] : [196, 186, 164], rocks = ZEN_ROCKS.map(([x, y, q]) => [x - ZEN.cx, y - ZEN.cy, q]), nx = 80, ny = 84;
  // a square net bent into the outline of the patch, and how far up a ridge a spot is, 0 to 1
  const spot = (i, j) => { const u = i / nx * 2 - 1, v = j / ny * 2 - 1, x = u * Math.sqrt(1 - v * v / 2), y = v * Math.sqrt(1 - u * u / 2), q = zenR(Math.atan2(y, x)); return [x * q, y * q, Math.hypot(x, y)]; };
  const ridge = (x, y, m) => { let e = 9; for (const [rx, ry, q] of rocks) e = Math.min(e, Math.hypot(x - rx, y - ry) - q); const u = e < 0.31 ? e / 0.078 : (y + 0.16 * Math.sin(x * 2.1 + 0.5) + 0.1 * x) / 0.078; return lerp(0.6, 0.5 + 0.5 * Math.cos(u * 6.2832), smooth(1, 0.93, m)); };
  S2.net(nx, ny, (i, j) => { const [x, y, m] = spot(i, j); return [x, y, 0.016 + 0.011 * ridge(x, y, m)]; }, (i, j) => { const [x, y, m] = spot(i, j); return shadeC(mixC(LOW, SAND, smooth(0, 0.75, ridge(x, y, m))), 0.97 + 0.06 * hash(i, j)); }, (i, j) => { const [x, y] = spot(i, j); return [x, y, -1]; }, false, false);
}
// everything that stands in the sand or along its edge
function makeZen(S2, season) {
  const snow = season === "winter", g = season === "autumn" ? [138, 136, 76] : [104, 142, 74], rocks = ZEN_ROCKS.map(([x, y, q, h]) => [x - ZEN.cx, y - ZEN.cy, q, h]), edge = (a, o = 0) => { const q = zenR(a) + o; return [Math.cos(a) * q, Math.sin(a) * q]; };
  // moss creeps in around the sand, wide in some places and thin in others
  const n = 72, wide = a => 0.05 + 0.075 * smooth(-0.5, 1, Math.sin(a * 2 + 1.1) + 0.5 * Math.sin(a * 5 + 2)), row = [[-0.45, 0.012], [-0.1, 0.03], [0.4, 0.036], [1, -0.03]];
  S2.net(3, n, (i, j) => { const a = j / n * 6.2832, w = wide(a) * (1 + 0.35 * (hash(i, j) - 0.5)); return [...edge(a, row[i][0] * w), row[i][1] + (i % 3 ? 0.014 * hash(j, i + 4) : 0)]; }, (i, j) => shadeC(snow ? SNOW : g, (snow ? 0.96 : 0.82) + (snow ? 0.05 : 0.3) * hash(i * 5, j)), (i, j) => { const [x, y] = edge(j / n * 6.2832); return [x, y, -1]; });
  // each rock stands on its own island of moss with a smaller one at its foot
  rocks.forEach(([x, y, q, h], k) => {
    const c = [[126, 122, 120], [140, 132, 122], [116, 116, 122]][k], R = j => q * (1.24 + 0.1 * Math.sin(j / 20 * 6.2832 * 2 + k * 2) + 0.05 * hash(j % 20, k));
    S2.net(3, 20, (i, j) => { const a = j / 20 * 6.2832, m = R(j) * [1, 0.9, 0.55, 0.01][i]; return [x + Math.cos(a) * m, y + Math.sin(a) * m, [0.012, 0.036, 0.05, 0.052][i]]; }, (i, j) => shadeC(snow ? SNOW : g, (snow ? 0.96 : 0.84) + (snow ? 0.05 : 0.28) * hash(i, j + k)), () => [x, y, -1]);
    boulder(S2, x, y, 0.02 + h * ZU * 0.3, q * 0.92, q * 0.8, h * ZU * 1.12, k + 5, c, { turn: k * 1.3 + 0.4, snow, rings: 12, seg: 18 }); boulder(S2, x + q * 0.74, y + q * 0.5 * (k % 2 ? -1 : 1), 0.034, q * 0.4, q * 0.34, q * 0.36, k + 15, shadeC(c, 1.08), { turn: k, snow });
  });
  // stones half sunk in the moss, in twos and threes
  for (const [a, o, q, k] of [[0.16, 0.05, 0.1, 0], [0.31, 0.03, 0.058, 1], [1.12, 0.05, 0.075, 2], [1.22, 0.0, 0.042, 3], [2.5, 0.05, 0.085, 4], [3.9, 0.06, 0.11, 5], [4.07, 0.03, 0.06, 6], [5.35, 0.05, 0.08, 7]]) { const [x, y] = edge(a, o); boulder(S2, x, y, q * 0.3, q * 1.15, q * 0.9, q * 0.95, k + 90, shadeC(mixC([146, 142, 136], [134, 122, 108], hash(k, 91)), 0.9 + 0.2 * hash(k, 92)), { turn: a + 1.4, snow, moss: k % 3 === 1 }); }
  // shrubs clipped into low domes: azaleas in flower in spring, deep green in summer, turning red and gold in autumn
  const leaves = { spring: [[112, 164, 82]], summer: [[70, 124, 62], [84, 138, 66]], autumn: [[196, 58, 38], [226, 126, 44], [168, 44, 38], [230, 172, 58]], winter: [[88, 108, 80]] }[season], bloom = [[240, 130, 172], [250, 196, 216], [226, 92, 140]];
  for (const [a, o, q, k] of [[0.52, 0.12, 0.125, 0], [0.7, 0.1, 0.09, 1], [5.72, 0.1, 0.115, 2], [5.55, 0.15, 0.085, 3], [4.55, 0.11, 0.13, 4], [4.72, 0.13, 0.09, 5], [2.05, 0.1, 0.1, 6]]) {
    const [x, y] = edge(a, o), leaf = leaves[k % leaves.length], next = leaves[(k + 1) % leaves.length], top = [x, y, 0.01], n = Math.round(q * 1050);
    S2.net(5, 12, (i, j) => { const b = i / 5 * 1.75, c = j / 12 * 6.2832; return [x + Math.sin(b) * Math.cos(c) * q * 0.9, y + Math.sin(b) * Math.sin(c) * q * 0.9, 0.01 + Math.cos(b) * q * 0.74]; }, shadeC(leaf, 0.62), () => [x, y, 0]);
    // small leaves all over it, lying close like tiles
    for (let e = 0; e < n; e++) {
      const u = 1 - 1.02 * (e + 0.5) / n, c = e * 2.39996 + k, w = Math.sqrt(1 - u * u), d = [w * Math.cos(c), w * Math.sin(c), u], h = hash(e, k + 60), turn = hash(e, k + 61) * 6.2832, flower = season === "spring" && h > 0.66, l = (flower ? 0.017 : 0.026) * (0.85 + 0.4 * hash(e, k + 62));
      const sd = v3.unit(v3.cross(Math.abs(d[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], d)), up = v3.cross(d, sd), at = (p, o, z) => top.map((v, i) => { const r2 = q * (i === 2 ? 0.8 : 0.96); return v + d[i] * (r2 + z) + (sd[i] * (Math.cos(turn) * p - Math.sin(turn) * o) + up[i] * (Math.sin(turn) * p + Math.cos(turn) * o)); });
      const col = flower ? bloom[e % 3] : snow && u > 0.3 + 0.35 * h ? SNOW : shadeC(mixC(leaf, next, 0.5 * hash(e, k + 63)), 0.82 + 0.34 * h); S2.poly2([at(-l, 0, 0), at(0, -l * 0.55, 0.008), at(l, 0, 0.014), at(0, l * 0.55, 0.008)], col);
    }
  }
  // the rake, left leaning on the big stone at the edge
  { const [x, y] = edge(0.16, 0.05), A = [x - 0.33, y + 0.25, 0.04], B = [x + 0.07, y - 0.04, 0.17], bam = [206, 176, 112], d = Math.atan2(B[1] - A[1], B[0] - A[0]); S2.tube([A, B], 0.0095, (u, v) => shadeC(bam, 0.86 + 0.2 * hash(Math.round(u * 12), 2) + 0.1 * v), 8);
    S2.at(A[0], A[1], 0, () => { S2.box(-0.014, 0.012, -0.095, 0.095, 0.03, 0.052, [150, 108, 70], 0.004); for (let q = 0; q < 7; q++) S2.box(-0.01, 0.004, -0.09 + q * 0.0285, -0.077 + q * 0.0285, 0.012, 0.034, [168, 124, 82], 0.002); }, { rz: d }); }
}
// ---------- the little pond by the desk ----------
function makeMini(S2, season) {
  const snow = season === "winter", ring = (q, k, n) => { const a = k / n * 6.2832, w = MINI.r * q * (1 + 0.1 * Math.sin(a * 3 + 0.7) + 0.05 * Math.cos(a * 5)); return [Math.cos(a) * w, Math.sin(a) * w * 0.85]; };
  const EARTH = snow ? [222, 226, 234] : { spring: [128, 134, 88], summer: [122, 132, 82], autumn: [156, 132, 86] }[season], DEEP = snow ? [150, 188, 214] : [34, 84, 112], EDGE = snow ? [196, 220, 234] : [92, 158, 166];
  S2.net(2, 28, (i, j) => { const p = ring([1.6, 1.12, 0.86][i], j, 28); return [...p, i ? [0, 0.012, 0][i] : (hf(MINI.x + p[0], MINI.y + p[1]) - MINI.h) * ZU - 0.03]; }, (i, j) => { const p = ring(1.6, j, 28); return i ? shadeC(EARTH, 0.9 + 0.2 * hash(i, j)) : GRID(MINI.x + p[0], MINI.y + p[1])?.t.col || EARTH; }, () => [0, 0, -1]); // the outer edge takes the colour of the ground
  S2.net(4, 28, (i, j) => [...ring([0.9, 0.74, 0.5, 0.25, 0.001][i], j, 28), 0.009], i => mixC(EDGE, DEEP, [0, 0.4, 0.8, 1, 1][i]), () => [0, 0, -1]);
  // stones of all sizes set shoulder to shoulder, a few pebbles behind them
  const n = 15; for (let k = 0; k < n; k++) { const [x, y] = ring(0.93 + 0.05 * hash(k, 41), k + 0.3 * hash(k, 44), n), q = 0.052 + 0.03 * hash(k, 42); boulder(S2, x, y, q * 0.22, q * 1.15, q * 0.9, q * (0.62 + 0.4 * hash(k, 43)), k + 50, shadeC(mixC([150, 146, 140], [138, 124, 108], hash(k, 46)), 0.88 + 0.24 * hash(k, 45)), { turn: k / n * 6.2832 + 1.57, snow, moss: hash(k, 47) > 0.62, rings: 7, seg: 11 }); }
  if (!snow) for (let k = 0; k < 9; k++) { const [x, y] = ring(1.12 + 0.06 * hash(k, 48), k * 1.7, 15), q = 0.014 + 0.012 * hash(k, 49); boulder(S2, x, y, 0.006, q, q, q * 0.7, k + 80, [168, 160, 148], { rings: 5, seg: 7 }); }
}
function drawMini3() {
  place3(model("mini" + SEASON, S2 => makeMini(S2, SEASON)), MINI.x, MINI.y, MINI.h); if (SEASON !== "winter") place3(lily(1, SEASON), MINI.x - 0.1, MINI.y + 0.06, MINI.h + 0.022, 0.6, 0.5);
  place3(reeds(2, SEASON), MINI.x - 0.33, MINI.y - 0.2, MINI.h, 1, 0.42);
}
// ---------- the snowman ----------
function makeSnowman(S2) {
  const ink = [40, 40, 46], red = [204, 52, 48], twig = [104, 74, 52], lump = (z, q, seed) => S2.net(14, 22, (i, j) => { const a = i / 14 * Math.PI, b = j / 22 * 6.2832, m = q * (1 + 0.018 * Math.sin(b * 3 + seed) * Math.sin(a * 2) + 0.012 * Math.sin(b * 5 + a * 4 + seed)); return [Math.sin(a) * Math.cos(b) * m, Math.sin(a) * Math.sin(b) * m, z + Math.cos(a) * m * 0.96]; }, (i, j) => shadeC([246, 248, 252], 0.985 + 0.03 * hash(i, j + seed)), () => [0, 0, z]);
  S2.lathe(0, 0, [[0.29, -0.02], [0.25, 0.014], [0.15, 0.03], [0, 0.03]], [242, 245, 250], 20); lump(0.185, 0.225, 1); lump(0.475, 0.168, 4); lump(0.708, 0.124, 7);
  const coal = (z, q, b, r2, s) => boulder(S2, Math.cos(b) * q, Math.sin(b) * q, z, r2, r2, r2, s, ink, { rings: 6, seg: 8 });
  for (const s of [-1, 1]) coal(0.738, 0.117, s * 0.38, 0.0175, 3 + s); for (let k = -2; k <= 2; k++) coal(0.664 + 0.0055 * k * k, 0.117, k * 0.2, 0.0105, k + 9); for (const [z, q, s] of [[0.4, 0.152, 1], [0.478, 0.169, 2], [0.548, 0.155, 3]]) coal(z, q, 0, 0.0185, s + 20);
  S2.tube([[0.105, 0, 0.706], [0.16, 0.003, 0.704], [0.215, 0.009, 0.697], [0.262, 0.014, 0.686]], [0.022, 0.0175, 0.011, 0.003], u => shadeC([238, 128, 42], 0.86 + 0.22 * hash(Math.round(u * 9), 4)), 10);
  // twigs for arms, forked at the ends
  for (const s of [-1, 1]) { const E = [0.03, s * 0.36, 0.63]; S2.tube([[0, s * 0.13, 0.5], [0.012, s * 0.24, 0.545], [0.02, s * 0.3, 0.6], E], [0.0145, 0.0125, 0.011, 0.009], twig, 7); for (const [y, z, x] of [[0.05, 0.075, 0.01], [0.085, 0.02, 0.05], [0.0, 0.07, -0.04]]) S2.tube([E, [E[0] + x * 0.6, E[1] + s * y * 0.5, E[2] + z * 0.6], [E[0] + x, E[1] + s * y, E[2] + z]], [0.0085, 0.0065, 0.003], twig, 6); S2.tube([[0.012, s * 0.24, 0.545], [0.05, s * 0.27, 0.6]], [0.008, 0.003], twig, 6); }
  // a knitted scarf, wound once, both ends hanging, striped and fringed
  const knit = q => shadeC(q % 4 === 3 ? [244, 240, 232] : red, 0.94 + 0.1 * hash(q, 8)); S2.tube(Array.from({ length: 25 }, (_, k) => { const a = k / 24 * 6.2832; return [Math.cos(a) * 0.121, Math.sin(a) * 0.121, 0.603 + 0.01 * Math.sin(a * 2)]; }), [[0.021, 0.03]], u => knit(Math.round(u * 24)), 10, { ends: false });
  for (const [y0, y1, l] of [[0.05, 0.075, 0.2], [0.085, 0.13, 0.15]]) { const p = u => { const z = 0.6 - l * u, q = z > 0.475 ? 0.135 + 0.045 * Math.sin((0.6 - z) / 0.125 * 1.57) : 0.18; return [Math.sqrt(Math.max(0, q * q - lerp(y0, y1, u) ** 2)) + 0.012, lerp(y0, y1, u), z]; }; for (let k = 0; k < 9; k++) { const a = p(k / 9), b = p((k + 1) / 9), w = 0.028; S2.poly2([[a[0], a[1] - w, a[2]], [b[0], b[1] - w, b[2]], [b[0], b[1] + w, b[2]], [a[0], a[1] + w, a[2]]].reverse(), knit(k)); } const e = p(1); for (let k = 0; k < 5; k++) S2.tube([[e[0], e[1] - 0.024 + k * 0.012, e[2]], [e[0] + 0.002, e[1] - 0.026 + k * 0.013, e[2] - 0.026]], 0.0035, red, 5); }
  // the hat, a little to one side, snow on the brim and holly in the band
  S2.at(-0.008, 0.004, 0.806, () => { S2.lathe(0, 0, [[0.088, 0.0], [0.138, 0.004], [0.147, 0.012], [0.137, 0.017], [0.093, 0.013], [0.088, 0.06], [0.092, 0.15], [0.095, 0.168], [0.088, 0.174], [0, 0.17]], ink, 26); S2.lathe(0, 0, [[0.0905, 0.014], [0.0925, 0.018], [0.0915, 0.046], [0.089, 0.05]], red, 26); S2.lathe(0, 0, [[0.09, 0.172], [0.072, 0.185], [0, 0.19]], SNOW, 20); for (let k = 0; k < 7; k++) { const a = 2.2 + k * 0.5; S2.ball(Math.cos(a) * 0.118, Math.sin(a) * 0.118, 0.018, 0.026, 0.026, 0.009, SNOW, 8, 5); }
    for (const s of [-1, 1]) S2.poly2([[0.094, -0.045, 0.03], [0.1, -0.045 + s * 0.018, 0.045], [0.1, -0.045 + s * 0.045, 0.043 + s * 0.012], [0.098, -0.045 + s * 0.022, 0.027]], [58, 116, 66]); for (const [y, z] of [[-0.05, 0.036], [-0.04, 0.04], [-0.043, 0.028]]) S2.ball(0.1, y, z, 0.0075, 0.0075, 0.0075, [226, 58, 50], 7, 5); }, { rx: 0.1, ry: -0.06 });
}
// ---------- small things on the ground: toadstools, flowers and fallen leaves ----------
function makeToadstool(S2, red, k) {
  const cap = red ? [208, 48, 40] : [176, 124, 76], stem = [240, 232, 212], lean = 0.012 * (k - 1), H = 0.1 + 0.012 * k; S2.lathe(0, 0, [[0.024, -0.02], [0.021, 0.012], [0.0145, 0.035], [0.0135, H]], stem, 8); S2.lathe(0, 0, [[0.026, H * 0.6], [0.0135, H * 0.72]], shadeC(stem, 0.94), 8);
  const R = 0.056, prof = [[0.014, H - 0.002], [R * 0.94, H - 0.008], [R, H], [R * 0.93, H + 0.018], [R * 0.7, H + 0.035], [0, H + 0.05]]; S2.at(lean, 0, 0, () => { S2.lathe(0, 0, prof, i => i < 2 ? shadeC(stem, 0.86) : shadeC(cap, 0.92 + 0.03 * i), 10);
    if (red) for (let q = 0; q < 8; q++) { const u = q < 3 ? 0.4 : 0.82, a = q * 2.1 + k, z = H + (q < 3 ? 0.0425 : 0.027), r2 = 0.0085 - 0.002 * hash(q, k), c = [Math.cos(a) * R * u, Math.sin(a) * R * u, z]; const m = v3.unit([Math.cos(a) * u, Math.sin(a) * u, 1.05 - u * 0.45]), e = v3.unit(v3.cross([0, 0, 1], m)), g = v3.cross(m, e); S2.poly(Array.from({ length: 6 }, (_, w) => { const b = w * 1.0472; return c.map((v, i) => v + m[i] * 0.0025 + (e[i] * Math.cos(b) + g[i] * Math.sin(b)) * r2); }), [250, 246, 238]); } }, { ry: 0.08 * (k - 1) });
}
function makePosy(S2, col, k) {
  for (let q = 0; q < 3; q++) {
    const a = k + q * 2.1, x = Math.cos(a) * 0.062, y = Math.sin(a) * 0.062, h = 0.085 + 0.04 * hash(q, k), t = [x * 1.25, y * 1.25, h], g = shadeC([96, 148, 72], 0.9 + 0.2 * hash(k, q)); S2.tube([[x, y, -0.02], [x * 1.05, y * 1.05, h * 0.55], t], 0.0042, g, 4, { ends: false });
    for (const s of [-1, 1]) { const b = a + s * 1.2; S2.poly2([[x, y, 0], [x + Math.cos(b) * 0.022, y + Math.sin(b) * 0.022, 0.03], [x + Math.cos(b) * 0.045, y + Math.sin(b) * 0.045, 0.045], [x + Math.cos(b + 0.5) * 0.022, y + Math.sin(b + 0.5) * 0.022, 0.024]], g); }
    const n = 6, R = 0.033 + 0.006 * hash(k + 4, q), c2 = shadeC(col, 0.86); for (let e = 0; e < n; e++) { const b = e / n * 6.2832 + q, w = 0.42, p = (r2, d, z) => [t[0] + Math.cos(b + d) * r2, t[1] + Math.sin(b + d) * r2, t[2] + z]; S2.poly2([p(0.004, 0, 0), p(R * 0.72, -w, 0.009), p(R, 0, 0.013), p(R * 0.72, w, 0.009)], e % 2 ? col : shadeC(col, 0.95), c2); }
    S2.lathe(t[0], t[1], [[0.0115, t[2] + 0.002], [0, t[2] + 0.014]], [252, 210, 96], 6);
  }
}
// maples drop five-pointed leaves, ginkgos fans, the rest plain pointed ones; all a little curled, k is which way
const LEAF_CUT = { maple: [[0, 1], [0.32, 0.5], [0.72, 0.92], [1.12, 0.46], [1.75, 0.74], [2.3, 0.36], [2.85, 0.34]], ginkgo: [[0, 0.72], [0.2, 0.98], [0.62, 1], [1.02, 0.86], [1.35, 0.42], [2.6, 0.16]], plain: [[0, 1], [0.32, 0.7], [0.75, 0.5], [1.4, 0.4], [2.2, 0.48], [2.8, 0.66]] };
function makeFallenLeaf(S2, kind, col, k) {
  const half = LEAF_CUT[kind] || LEAF_CUT.plain, R = 0.082, pt = (a, q) => { const x = Math.cos(a) * q * R, y = Math.sin(a) * q * R; return [x, y, 0.004 + (k === 2 ? 2.6 : 1.5) * x * x + (k ? 3.2 : 1.2) * y * y]; }, rim = [...half.map(([a, q]) => pt(a, q)), pt(Math.PI, 0.22), ...half.slice(1).reverse().map(([a, q]) => pt(-a, q))];
  rim.forEach((p, q) => S2.poly2([[0, 0, 0.004], p, rim[(q + 1) % rim.length]], shadeC(col, q < rim.length / 2 ? 1.05 : 0.93), shadeC(col, 0.8)));
  S2.poly2([[-R * 0.2, -0.0025, 0.005], [-R * 0.75, -0.002, 0.014], [-R * 0.75, 0.002, 0.014], [-R * 0.2, 0.0025, 0.005]], shadeC(col, 0.66));
}
function drawLitter() {
  // lying flat on a slope: how steep the ground is each way
  const tilt = (x, y) => [(meshH(x + 0.05, y) - meshH(x - 0.05, y)) * 10 * ZU, (meshH(x, y + 0.05) - meshH(x, y - 0.05)) * 10 * ZU].map(v => clamp(v, -1.5, 1.5));
  if (SEASON === "autumn") {
    FALLEN.forEach((f, q) => { const c = f.b[5] || LEAF_FALL_COLS[((f.a * 10) | 0) % 4], k = q % 3, kind = f.k || "maple", [gx, gy] = tilt(f.x, f.y), a = f.a * 3.7, C = Math.cos(a), D = Math.sin(a); place3(model("leaf" + kind + c.map(Math.round) + k, S2 => makeFallenLeaf(S2, kind, c, k)), f.x, f.y, meshH(f.x, f.y), a, 0.85 + 0.35 * hash(q, 5), gx * C + gy * D, gy * C - gx * D); });
    MUSHROOMS.forEach((m, q) => place3(model("toadstool" + m.red + q % 3, S2 => makeToadstool(S2, m.red, q % 3)), m.x, m.y, meshH(m.x, m.y), q, m.s * 0.92));
  }
  if (SEASON === "spring") FLOWERS.forEach((f, q) => { const k = q % 3; place3(model("posy" + f.col + k, S2 => makePosy(S2, f.col, k)), f.x, f.y, meshH(f.x, f.y), f.a, 1.25); });
}
// ---------- stones, reeds and lilies around the pond ----------
const POND_EDGE = (() => {
  const rocks = [], tufts = [], pads = [], e = RIBBON[RIBBON.length - 1];
  const clear = (x, y, r) => Math.hypot(x - DOCK.x, y - DOCK.y) > 0.42 + r && Math.hypot(x - DOCK.x + DOCK.ax * 0.4, y - DOCK.y + DOCK.ay * 0.4) > 0.42 + r && !MARKS.some(m => Math.abs(m.i + 0.5 - x) < 0.53 + r && Math.abs(m.j + 0.5 - y) < 0.53 + r) && Math.hypot(x - SWING.x, y - SWING.y) > 0.36 + r && !trees.some(t => !t.gone && Math.hypot(t.i - x, t.j - y) < 0.12 + r) && spurAt(x, y)[0] > 0.24 + r;
  for (let k = 0; k < SHORE.length; k++) {
    const [x, y] = SHORE[k], dx = x - LAKE.cx, dy = y - LAKE.cy, l = Math.hypot(dx, dy), g = Math.sin(k * 0.31 + 0.8) + 0.6 * Math.sin(k * 0.83 + 2), big = hash(k, 71);
    if (Math.hypot(x - e.x, y - e.y) < 0.42 || g < -0.25) continue;
    const r = g > 0.5 && big > 0.45 ? 0.1 + 0.09 * hash(k, 72) : 0.045 + 0.05 * hash(k, 73), o = 0.03 + (hash(k, 74) - 0.35) * 0.1, px = x + dx / l * o, py = y + dy / l * o;
    if (!clear(px, py, r) || rocks.some(q => Math.hypot(q.x - px, q.y - py) < (q.r + r) * 0.72)) continue;
    rocks.push({ x: px, y: py, h: WATER_H + r * 0.1, r, a: hash(k, 75) * 6.28, k: (hash(k, 76) * ROCKS) | 0, moss: hash(k, 77) > 0.55 });
  }
  // boulders either side of the falls, for the water to break against
  { const n = RIBBON[RIBBON.length - 4], tx = e.x - n.x, ty = e.y - n.y, tl = Math.hypot(tx, ty) || 1, f = [tx / tl, ty / tl]; for (const [u, v, r] of [[-0.06, 0.34, 0.17], [0.13, 0.44, 0.1], [-0.08, -0.33, 0.15], [0.12, -0.38, 0.11], [0.26, -0.24, 0.06], [0.27, 0.27, 0.07]]) rocks.push({ x: e.x + f[0] * u - f[1] * v, y: e.y + f[1] * u + f[0] * v, h: WATER_H + r * 0.15, r, a: u * 20 + v, k: Math.abs(Math.round(v * 50)) % ROCKS, moss: r > 0.12 }); }
  for (const k of [2, 4, 21, 23, 33, 35, 49, 111, 113]) { const [x, y] = SHORE[k], dx = x - LAKE.cx, dy = y - LAKE.cy, l = Math.hypot(dx, dy), o = 0.05 + 0.08 * hash(k, 81), px = x + dx / l * o, py = y + dy / l * o; if (clear(px, py, 0.05)) tufts.push({ x: px, y: py, h: hf(px, py), k: k % 5, a: k, s: 0.85 + 0.4 * hash(k, 82) }); }
  for (const [a, r, k] of [[0.02, 0.76, 0], [1.5, 0.74, 1], [2.25, 0.8, 2], [5.35, 0.72, 3]]) pads.push({ x: LAKE.cx + Math.cos(a) * LAKE.rx * r, y: LAKE.cy + Math.sin(a) * LAKE.ry * r, a: a * 3, k });
  return { rocks, tufts, pads };
})();
function drawRock(q) { place3(rock(q.k), q.x, q.y, q.h, q.a, q.r); if (SEASON === "winter") place3(rockSnow(q.k), q.x, q.y, q.h, q.a, q.r); else if (q.moss) place3(mossy(q.k), q.x, q.y, q.h, q.a, q.r); }
const drawReeds = q => place3(reeds(q.k, SEASON), q.x, q.y, q.h, q.a, q.s);
const drawLily = q => place3(lily(q.k, SEASON), q.x, q.y, WATER_H + 0.012, q.a, 1.15);
// Where the falls hit the pond: drops thrown up and out in small arcs, over a patch of drifting spray.
function drawSplash(t) {
  if (SEASON === "winter") return;
  const e = RIBBON[RIBBON.length - 1], u = BASE_S * cam.zoom, n = W < 640 ? 30 : 56, c = lit([246, 251, 253]), T = reduceMotion ? 4000 : t;
  if (!GL.on) for (let k = 0; k < 7; k++) { const q = (T * 0.00022 + k / 7) % 1, a = k * 2.4, [x, y] = P(e.x + Math.cos(a) * q * 0.35, e.y + Math.sin(a) * q * 0.35, WATER_H + 0.1 + q * 0.7), r = u * (0.16 + q * 0.26), g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(c, 0.4 * Math.sin(q * Math.PI))); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  for (let k = 0; k < n; k++) {
    const per = 620 + hash(k, 91) * 520, s = T / per + hash(k, 92) * 9, q = s % 1, m = Math.floor(s) % 97, a = hash(k, m + 1) * 6.2832, far = 0.12 + 0.42 * hash(m, k + 2), up = 0.6 + 0.95 * hash(k + 3, m), [x, y] = P(e.x + Math.cos(a) * (0.08 + far * q), e.y + Math.sin(a) * (0.08 + far * q), WATER_H + 0.03 + (q - q * q) * up * 1.7);
    ctx.fillStyle = rgba(c, 0.85 * Math.min(1, q * 8) * (1 - q * q)); ctx.beginPath(); ctx.arc(x, y, Math.max(0.55, u * (0.005 + 0.008 * hash(k, 93)) * (1 - 0.4 * q)), 0, Math.PI * 2); ctx.fill();
  }
}
// ---------- animals and people on the move ----------
const frameOf = (ph, n = 12) => ((Math.round(ph / 6.2832 * n) % n) + n) % n;
function stand(a, m, s, lift = 0, tilt = 1) { const h = hf(a.x, a.y), [gx, gy] = tilt ? slopeAt(a.x, a.y, a.dir) : [0, 0]; m.once = true; place3(m, a.x, a.y, h + lift / ZU, a.dir, s, gx * tilt, gy * tilt); const [x, y, f] = P(a.x, a.y, h); a.sx = x; a.sy = y - BASE_S * cam.zoom * f * (0.17 * s + lift) * cosP; }
const asleep = a => (a.sleep || 0) > 0.5;
// every few seconds, each in its own time
const blinks = a => !reduceMotion && (performance.now() / 1000 + (a.blinkAt ??= Math.random() * 5)) % 4.7 < 0.13;
const foxPose = f => asleep(f) && f.hop <= 0 ? "sleep" : f.state !== "sit" ? "run" : "sit";
const foxModel = (pose, k, w, b) => model("fox" + pose + k + w + b, S2 => makeFox(S2, pose, k / 12 * 6.2832, w, b));
function drawFox(f) {
  const pose = foxPose(f), run = pose === "run";
  stand(f, foxModel(pose, run ? frameOf(f.phase) : 0, SEASON === "winter", pose === "sit" && blinks(f)), pose === "sleep" ? 1.22 : 1.18, pose === "sleep" ? 0 : Math.sin(Math.min(1, f.hop) * Math.PI) * 0.42 + (run ? Math.abs(Math.sin(f.phase)) * 0.03 : 0), 0.8);
}
// FLYER is the coat of Santa's team, sleek under the harness
const FLYER = { key: "s", sleek: true, fur: [166, 116, 78], furD: [116, 80, 58] }, REINDEER = { key: "r", scale: 1.02 }, DOE = { key: "d", scale: 1.03, antlers: false, fur: [186, 122, 76], furD: [138, 86, 54] }, FAWN = { key: "f", scale: 0.68, antlers: false, spots: true, fur: [198, 132, 82], furD: [152, 98, 62] };
const deerModel = (o, pose, k, g, b) => model("deer" + o.key + pose + k + "," + g + b, S2 => makeDeer(S2, pose, k / 12 * 6.2832, smooth(0, 1, g / 8), o, b));
function drawDeer(r, o) {
  const pose = asleep(r) ? "sleep" : r.state === "walk" ? "walk" : "stand", g = pose === "sleep" ? 0 : Math.round(r.sitting * 8);
  stand(r, deerModel(o, pose, pose === "walk" ? frameOf(r.phase * 1.4) : 0, g, pose === "stand" && g === 8 && blinks(r)), o.scale, 0, 0.7);
}
const bearModel = (pose, k, s, b) => model("bear" + pose + k + "," + s + b, S2 => makeBear(S2, pose, k / 12 * 6.2832, smooth(0, 1, s / 8), b));
function drawBear(b) { const pose = asleep(b) ? "sleep" : "up", s = pose === "sleep" ? 8 : Math.round(b.sitting * 8); stand(b, bearModel(pose, b.state === "walk" && pose === "up" ? frameOf(b.phase) : 0, s, pose === "up" && s === 8 && blinks(b)), 1.38, 0, 0.7 - 0.45 * b.sitting); }
const rabbitModel = (pose, k, b) => model("rabbit" + pose + k + b, S2 => makeRabbit(S2, pose, k / 6, b));
function drawRabbit(r) { const pose = asleep(r) ? "sleep" : "up", hop = r.state === "walk" && pose === "up" ? Math.abs(Math.sin(r.phase * 1.6)) : 0; stand(r, rabbitModel(pose, Math.round(hop * 6), pose === "up" && !hop && blinks(r)), 1.3, hop * 0.11, 0.8); }
// everyone out on the grass this season: [who, how to draw them, length and width of the shade under them]. An animal
// steps out once its skin has been grown.
function creatures() {
  const out = [], add = (a, skin, draw, l, w) => { if (skin(a.seen === SEASON ? Infinity : 0)) { a.seen = SEASON; out.push([a, draw, l, w]); } }, deer = (a, o, l, w) => add(a, u => deerSkin(asleep(a) ? "sleep" : "stand", Math.round(smooth(0, 1, a.sitting)), o, u), () => drawDeer(a, o), l, w);
  for (const f of foxes) add(f, u => foxSkin(foxPose(f), SEASON === "winter", u), () => drawFox(f), 0.2, 0.09);
  if (SEASON === "autumn") for (const b of bears) add(b, u => bearSkin(asleep(b) ? "sleep" : "up", Math.round(smooth(0, 1, b.sitting)), u), () => drawBear(b), 0.36, 0.22);
  if (SEASON === "spring") for (const r of rabbits) add(r, u => rabbitSkin(asleep(r) ? "sleep" : "up", u), () => drawRabbit(r), 0.12, 0.08);
  if (SEASON === "summer") { deer(doe, DOE, 0.26, 0.09); deer(fawn, FAWN, 0.17, 0.06); }
  if (SEASON === "winter") for (const r of reindeer) deer(r, REINDEER, 0.26, 0.09);
  return out;
}
// Growing skins and bending them into every step of a walk happens a few milliseconds a frame, what is on show first,
// so the island never stalls for it.
const WARM = { season: "", jobs: [] };
function warmAnimals() {
  if (WARM.season !== SEASON) {
    const w = SEASON === "winter", night = isNight(), steps = Array.from({ length: 12 }, (_, k) => k), late = [], jobs = WARM.jobs = [], skin = (a, fn) => (a === night ? jobs : late).push(fn), pose = fn => steps.forEach(k => late.push(() => fn(k)));
    // last season's poses go; the skins stay, so those animals are quick to bring back
    for (const [key, m] of MODELS) if (m.once) { if (m.vao && GL.on) { GL.g.deleteVertexArray(m.vao); GL.g.deleteBuffer(m.buf); } MODELS.delete(key); }
    WARM.season = SEASON; skin(false, u => foxSkin("sit", w, u)); skin(true, u => foxSkin("sleep", w, u));
    const herd = o => { skin(false, u => deerSkin("stand", 0, o, u)); skin(true, u => deerSkin("sleep", 0, o, u)); skin(false, u => deerSkin("stand", 1, o, u)); };
    if (SEASON === "autumn") { skin(false, u => bearSkin("up", 0, u)); skin(true, u => bearSkin("sleep", 0, u)); skin(false, u => bearSkin("up", 1, u)); }
    if (SEASON === "spring") { skin(false, u => rabbitSkin("up", u)); skin(true, u => rabbitSkin("sleep", u)); }
    if (SEASON === "summer") { herd(DOE); herd(FAWN); }
    if (w) herd(REINDEER);
    late.unshift(u => foxSkin("run", w, u));
    if (GL.on) { pose(k => foxModel("run", k, w, false)); if (SEASON === "autumn") pose(k => bearModel("up", k, 0, false)); if (SEASON === "summer") { pose(k => deerModel(DOE, "walk", k, 0, false)); pose(k => deerModel(FAWN, "walk", k, 0, false)); } if (w) pose(k => deerModel(REINDEER, "walk", k, 0, false)); }
    jobs.push(...late);
  }
  for (const until = performance.now() + 4; WARM.jobs.length && performance.now() < until;) if (WARM.jobs[0](until)) WARM.jobs.shift();
}
const shadeUnder = ([a, , l, w]) => { const [gx, gy] = slopeAt(a.x, a.y, a.dir); footShadow(a.x, a.y, hf(a.x, a.y) + 0.02, a.dir, l, w, gx, gy); };
// a couple of z's drifting up from someone asleep
function drawZs(a) {
  const [x, y] = P(a.x, a.y, hf(a.x, a.y)), u = TW * cam.zoom * 0.2, t = performance.now() / 1000; ctx.save(); ctx.font = `600 ${Math.max(8, u * 0.42)}px system-ui, sans-serif`; ctx.textAlign = "center";
  for (let k = 0; k < 2; k++) { const q = (t * 0.35 + (a.phase || 0) * 0.37 + k * 0.5) % 1; ctx.fillStyle = `rgba(232,238,255,${(0.75 * Math.sin(q * Math.PI)).toFixed(3)})`; ctx.fillText("z", x + u * (0.45 + q * 0.35), y - u * (0.95 + q * 1.1)); }
  ctx.restore();
}
function drawButterfly(b) { const q = Math.round((0.5 + 0.5 * Math.sin(b.ph)) * 7), k = b.k; place3(model("fly" + k + q, S2 => makeButterfly(S2, b.col, q / 7)), b.x, b.y, b.z, b.dir || 0, 1.75, 0.25); }
function drawSkater(sk, t) {
  const [x, y] = skaterPos(sk, t), [nx, ny] = skaterPos(sk, t + 60), k = SKATERS.indexOf(sk), q = frameOf(t * 0.004 + sk.off, 16), dir = Math.atan2(ny - y, nx - x);
  if (!CAP) footShadow(x, y, WATER_H + 0.01, dir, 0.12, 0.1); place3(model("skater" + k + "," + q, S2 => makeSkater(S2, k, q / 16 * 6.2832)), x, y, WATER_H + 0.015, dir, 0.98);
}
// summer: a child flying a kite, looking up at it
const kiteAt = t => [KITE.x - 2.7 + Math.sin(t * 0.0006) * 0.5, KITE.y + 1.9 + Math.cos(t * 0.0005) * 0.4, KITE.h + 6.4 + Math.sin(t * 0.0011) * 0.5], KITE_DIR = Math.atan2(1.9, -2.7);
const drawKiteKid = () => place3(model("kitekid", makeKiteKid), KITE.x, KITE.y, KITE.h, KITE_DIR, 1.25);
function drawKite3(t) { const [x, y, z] = kiteAt(t), q = Math.round(Math.sin(t * 0.0013) * 10); place3(model("kite" + q, S2 => S2.at(0, 0, 0, () => makeKite(S2), { ry: 0.55, rx: q * 0.025 })), x, y, z, 0.35, 1.5); }
// its string, and a tail of little bows
function drawKiteString(t) {
  const [kx, ky, kz] = kiteAt(t), c = Math.cos(KITE_DIR), d = Math.sin(KITE_DIR), hand = [KITE.x + c * 0.188, KITE.y + d * 0.188, KITE.h + 0.419 / ZU], pt = q => { const s = 4 * q * (1 - q); return P(lerp(hand[0], kx, q), lerp(hand[1], ky, q), lerp(hand[2], kz, q) - s * 0.7); };
  ctx.strokeStyle = rgba(lit([252, 252, 250]), 0.75); ctx.lineWidth = Math.max(0.8, BASE_S * cam.zoom * 0.007); ctx.lineCap = "round"; ctx.beginPath(); for (let q = 0; q <= 14; q++) { const p = pt(q / 14); q ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
  const tail = q => P(kx + c * (0.18 + q * 0.09) - d * Math.sin(t * 0.004 - q * 0.9) * 0.05 * q, ky + d * (0.18 + q * 0.09) + c * Math.sin(t * 0.004 - q * 0.9) * 0.05 * q, kz - 0.55 - q * 0.24), u = BASE_S * cam.zoom, cols = [[232, 78, 66], [252, 206, 78], [82, 152, 206]];
  ctx.strokeStyle = rgb(lit([240, 236, 226])); ctx.beginPath(); for (let q = 0; q <= 6; q += 0.5) { const p = tail(q); q ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
  for (let q = 1; q <= 6; q++) { const [x, y] = tail(q), r = u * 0.045; ctx.fillStyle = rgb(lit(cols[q % 3])); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s * r, y - r * 0.6); ctx.lineTo(x + s * r, y + r * 0.6); ctx.closePath(); ctx.fill(); } }
}
const drawScarecrow = sc => place3(model("scarecrow", makeScarecrow), sc.x, sc.y, sc.h, 0.85, 1.12);
const drawXmasTree = t => place3(model("xmas" + isNight(), S2 => makeXmas(S2, isNight())), t.i, t.j, t.h);
// after dark the tree's lights take turns to glow a little
function drawTwinkle(t) {
  if (!isNight()) return; const now = performance.now(), u = BASE_S * cam.zoom; ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let q = 0; q < XM.bulbs.length; q += 2) { const [bx, by, bz, k] = XM.bulbs[q]; if (bx * V[0] + by * V[1] < 0.02) continue; const [x, y] = P(t.i + bx, t.j + by, t.h + bz / ZU); glow(x, y, u * 0.06, [[255, 96, 80], [110, 232, 140], [255, 222, 110], [120, 180, 255]][k], 0.34 * (0.5 + 0.5 * Math.sin(now * 0.002 + q * 1.7))); }
  const s = P(t.i, t.j, t.h + (XM.H + 0.055) / ZU); glow(s[0], s[1], u * 0.17, [255, 220, 120], 0.3); ctx.restore();
}
function drawMark(m) {
  const { i, j, h } = m, x = i + 0.5, y = j + 0.5, snow = SEASON === "winter", night = isNight(), k = wn();
  if (m.kind === "cabin") { place3(model("cabin" + k, S2 => makeCabin(S2, snow, night)), x, y, h); m.glowW = [[x + 0.02, y + 0.4, h + 0.68], [x + 0.02, y - 0.4, h + 0.68], [x + 0.5, y + 0.1, h + 0.64]]; m.topW = [x, y, h + 2.2]; }
  else if (m.kind === "pavilion") { place3(model("pagoda" + k, S2 => makePagoda(S2, snow, night)), x, y, h, -Math.PI / 2); m.glowW = [[x, y, h + 0.82]]; m.topW = [x, y, h + 2.85]; }
  else if (m.kind === "torii") {
    place3(model("torii" + snow, S2 => makeTorii(S2, snow)), x, y, h); place3(model("toro" + k, S2 => makeToro(S2, snow, night)), x, y - 0.42, h, 0, 0.5); m.glowW = [[x, y - 0.42, h + 0.54]]; m.topW = [x, y, h + 1.85];
  } else { place3(model("toro" + k, S2 => makeToro(S2, snow, night)), x, y, h, 0, 0.98); place3(model("postbox" + snow, S2 => makePostbox(S2, snow)), x + 0.47, y - 0.2, h, 0.62, 1.02); m.glowW = [[x, y, h + 1.08]]; m.topW = [x, y, h + 2.05]; }
}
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
      g.useProgram(prog); for (const [nm, unit] of Object.entries({ uShadow: 0, uAO: 1, uGround: 2, uNoise: 3, uFlow: 4, uRefl: 5, uDepth: 6, uEmis: 7, uTex: 7, uTopH: 7, uShadowV: 8, uPlant: 9 })) if (u[nm]) g.uniform1i(u[nm], unit);
      GL.p[name] = { prog, u };
    }
  } catch (e) { console.warn("Koi Valley: WebGL off", e); return; }
  GL.g = g; GL.cv = c; GL.on = true;
  GL.ubo = g.createBuffer(); GL.frame = new Float32Array(4 * (15 + 8 + 8 + 4)); g.bindBuffer(g.UNIFORM_BUFFER, GL.ubo); g.bufferData(g.UNIFORM_BUFFER, GL.frame.byteLength, g.DYNAMIC_DRAW); g.bindBufferBase(g.UNIFORM_BUFFER, 0, GL.ubo);
  c.setAttribute("aria-hidden", "true"); Object.assign(c.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none" });
  cv.parentNode.insertBefore(c, cv);
  // the old canvas stays on top as the invisible sheet that takes taps and drags
  cv.style.position = "relative"; cv.style.opacity = "0";
  c.addEventListener("webglcontextlost", e => { e.preventDefault(); GL.on = false; for (const [key, m] of MODELS) if (m.once) MODELS.delete(key); SKINS.clear(); WARM.season = ""; c.remove(); cv.style.opacity = ""; resize(); });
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
  // leaf outline in 4 steps per side, a tuft of three blades, a square
  const leafT = []; for (let k = 0; k <= 4; k++) { const s = -1 + k * 0.5, q = (1 - s * s) / 2; leafT.push(s, q, s, -q); }
  GL.leafT = glBuf(new Float32Array(leafT));
  const tuft = []; for (const q of [-1, 0, 1]) tuft.push(-1, 0, q, 1, 0, q, 0, 1 - Math.abs(q) * 0.15, q); GL.tuftT = glBuf(new Float32Array(tuft));
  GL.boxT = glBuf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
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
    for (let k = 0; k < (few ? 12 : 20); k++) v.push(e.x + (hash(k, 23) - 0.5) * 0.42, e.y + (hash(k, 25) - 0.5) * 0.42, WATER_H + 0.1 + hash(k, 22) * 0.15, k / (few ? 12 : 20), 0.3 + hash(k, 27) * 0.2, 0.3 + hash(k, 28) * 0.22, 2, 0.16 + hash(k, 29) * 0.08);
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
    if (hidden(t)) continue;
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
  put(0.07, () => { TRAIL_PARTS.forEach(drawSteps); drawTrailWall(); drawSpur(); }); put(0.2, drawRunway); put(0.1, drawTower);
  put(0.14, drawDeskSpot); put(0.18, drawMiniPond); put(0.06, drawDockParts);
  put(0.03, () => { POND_EDGE.rocks.forEach(drawRock); POND_EDGE.tufts.forEach(drawReeds); if (SEASON !== "winter") POND_EDGE.pads.forEach(drawLily); });
  put(0.12, drawZen);
  if (SEASON === "winter") { if (XMAS) put(0.08, () => drawXmasTree(XMAS)); if (SNOWMAN) put(0.05, () => snowman3(SNOWMAN)); }
  if (SEASON === "summer" && KITE && !isNight()) put(0.08, drawKiteKid); if (SEASON === "autumn" && SCARECROW) put(0.08, () => drawScarecrow(SCARECROW));
  if (SEASON === "autumn") for (const p of PUMPKINS) put(0.08, () => pumpkin3(p));
  put(0.05, drawLitter);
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
  glPlantBuild();
  GL.season = SEASON; GL.night = S.light < 0.7; GL.lightV = -1; GL.reflKey = "";
  glBake();
}
// ground with nothing built on it; pad keeps a wider berth
function openGround(x, y, pad = 0) {
  if (!insideIsland(x, y, 0.975) || lakeD(x, y) < 1.18 || runwayD(x, y) < 0.3 + pad || zenOut(x, y) < 0.13 + pad || riverInfo(x, y)[0] < 0.32 + pad * 0.3) return false;
  return !(MARKS.some(m => Math.abs(m.i + 0.5 - x) < 0.6 + pad && Math.abs(m.j + 0.55 - y) < 0.66 + pad) || Math.hypot(x - CAVE.x, y - CAVE.y) < 0.85 + pad || Math.hypot(x - MINI.x, y - MINI.y) < 0.5 + pad || Math.hypot(x - TOWER[0], y - TOWER[1]) < 0.26 + pad || pathD(x, y) < 0.36 + pad * 0.6 || (Math.hypot(x - DOCK.x + DOCK.ax * 0.45, y - DOCK.y + DOCK.ay * 0.45) < 0.36 + pad));
}
// where grass grows: open meadow, thicker in patches, clear of paths, buildings and steep rock
let GRASS_SPOTS = null;
function glGrass() {
  if (!GRASS_SPOTS) {
    GRASS_SPOTS = []; const n = GL_PHONE() ? 5200 : 15000;
    for (let k = 0; k < n; k++) {
      const x = ICX + (hash(k * 1.37, 2.1) * 2 - 1) * 9.8, y = ICY + (hash(k * 0.73, 7.9) * 2 - 1) * 9.8;
      if (!openGround(x, y)) continue;
      const m = GRID(x, y); if (!m || m.t.n[2] < 0.72 || m.h > 4.9) continue;
      const patch = Math.sin(x * 1.9 + 0.7) * Math.cos(y * 2.3) + 0.6 * Math.sin(x * 4.1 - y * 3.3); if (hash(k, 3.3) > 0.42 + patch * 0.4 - smooth(3.4, 4.9, m.h) * 0.4) continue;
      GRASS_SPOTS.push([x, y, m.h - 0.01, 0.6 + hash(k, 5.5) * 0.65, m.t, hash(k, 8.1)]);
    }
  }
  const out = [], win = SEASON === "winter", tip = { spring: [150, 196, 92], summer: [112, 170, 70], autumn: [214, 176, 84], winter: [198, 184, 150] }[SEASON];
  for (const [x, y, h, s, t, q] of GRASS_SPOTS) { if (win && q > 0.1) continue; const c = win ? tip : mix(t.col, tip, 0.25 + q * 0.3); out.push(x, y, h, s * (win ? 0.75 : 1), ...c.map(v => v * (0.92 + q * 0.16)), 255); }
  return out;
}
// ---------- ferns, vines and ivy ----------
// Eight little pictures, each 256 x 512 with the root at the bottom: two fern fronds, a length of vine, the end of a
// vine, a patch of ivy, a broad leaf, a spray of bamboo grass and a bare winter twig. Red is how light a spot is,
// green marks stems, blue marks veins and leaf edges; the season's colour comes from the plant itself.
const FERN = 0, FERN2 = 1, VINE = 2, VINE_END = 3, IVY = 4, BROAD = 5, SASA = 6, TWIG = 7;
function plantPicture() {
  const c = document.createElement("canvas"); c.width = c.height = 1024; const x = c.getContext("2d"), T = 6.28319;
  const ink = (l, stem = 0, vein = 0) => `rgb(${clamp(l / 1.25, 0, 1) * 255 | 0},${stem * 255 | 0},${vein * 255 | 0})`;
  const cell = (k, fn) => { x.save(); x.beginPath(); x.rect(k % 4 * 256 + 2, (k >> 2) * 512, 252, 512); x.clip(); x.translate(k % 4 * 256 + 128, (k >> 2) * 512 + 512); x.scale(1, -1); x.lineCap = x.lineJoin = "round"; fn(); x.restore(); };
  const line = (pts, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); pts.forEach((p, k) => k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); };
  // a pointed leaflet from px, py, turned by a
  const blade = (px, py, a, l, w, light, mid = true) => { x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = ink(light); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.35, w, l, 0); x.quadraticCurveTo(l * 0.35, -w, 0, 0); x.fill(); x.fillStyle = ink(light * 0.84); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.35, -w, l, 0); x.fill(); if (mid) line([[0, 0], [l * 0.8, 0]], Math.max(1.2, w * 0.12), ink(light * 1.15, 0, 0.5)); x.restore(); };
  // an ivy leaf with five points
  const ivy = (px, py, a, r, light) => {
    x.save(); x.translate(px, py); x.rotate(a); const pts = [[-0.12, 0.3], [0.2, 0.92], [0.5, 0.5], [1.02, 0.6], [0.98, 0.26], [1.5, 0]], half = s => { x.beginPath(); x.moveTo(0, 0); let q = [0, 0]; for (const [u, v] of pts) { const p = [u * r, v * r * s]; x.quadraticCurveTo((q[0] + p[0]) / 2 + r * 0.02, (q[1] + p[1]) / 2 + s * r * 0.05, p[0], p[1]); q = p; } x.closePath(); x.fill(); };
    x.fillStyle = ink(light); half(1); x.fillStyle = ink(light * 0.86); half(-1); for (const [u, v] of [[1.2, 0], [0.8, 0.46], [0.8, -0.46], [0.2, 0.66], [0.2, -0.66]]) line([[0, 0], [u * r, v * r]], Math.max(1, r * 0.055), ink(light * 1.2, 0, 0.7)); x.restore();
  };
  for (const [k, n, wide, peak] of [[FERN, 19, 112, 0.3], [FERN2, 24, 82, 0.42]]) cell(k, () => {
    const mid = u => [Math.sin(u * 3.1 + k) * 7, 8 + u * 490];
    for (let q = 0; q < n; q++) for (const s of [-1, 1]) {
      const u = 0.09 + 0.89 * q / n, [mx, my] = mid(u), l = wide * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0.02, 1), Math.log(0.5) / Math.log(peak))), 0.7) * (0.94 + 0.12 * hash(q, s + k)) + 5, a = lerp(0.12, 0.85, u * u), light = 0.86 + 0.2 * hash(q * 3, s + 5) + 0.08 * u, m = Math.max(3, Math.round(l / 9));
      // each side branch is itself a small feather
      for (let e = 0; e < m; e++) { const v = (e + 0.6) / m, d = l * v, bx = mx + s * Math.cos(a) * d, by = my + Math.sin(a) * d - l * 0.06 * v * v, bl = (k === FERN ? 15 : 11) * Math.pow(1 - v, 0.55) * (0.5 + 0.5 * l / wide) + 3; for (const w of [-1, 1]) blade(bx, by, (s > 0 ? a : Math.PI - a) + w * s * 1.02, bl, bl * 0.42, light * (w > 0 ? 1.06 : 0.92) * (0.92 + 0.14 * v), false); }
      blade(mx + s * Math.cos(a) * l * 0.9, my + Math.sin(a) * l * 0.9, s > 0 ? a : Math.PI - a, l * 0.16 + 4, 3.5, light, false);
      line([[mx, my], [mx + s * Math.cos(a) * l * 0.93, my + Math.sin(a) * l * 0.93]], 2.2, ink(light * 1.1, 0, 0.35));
    }
    blade(...mid(0.96), Math.PI / 2, 16, 5, 1, false); line(Array.from({ length: 24 }, (_, q) => mid(q / 24)), 4.5, ink(1, 0.65));
  });
  const vine = (end, bare) => {
    const mid = u => [Math.sin(u * T) * 16 * (1 - 0.5 * end * u), u * (end ? 470 : 514) - 1], n = bare ? 9 : end ? 15 : 13;
    line(Array.from({ length: 33 }, (_, q) => mid(q / 32)), bare ? 7 : 5.5, ink(0.9, 1));
    for (let q = 0; q < n; q++) {
      const u = (q + 0.5) / n, s = q % 2 ? 1 : -1, [mx, my] = mid(u), thin = end ? 1 - 0.55 * u : 1, r = (33 + 21 * hash(q, end + 2)) * thin, d = (18 + 44 * hash(q, end + 7)) * thin, dy = 6 + 22 * hash(q, 9);
      if (bare) { const l = 30 + 50 * hash(q, 4); line([[mx, my], [mx + s * l * 0.6, my + l * 0.35], [mx + s * l, my + l * 0.95]], 3.6, ink(0.95, 0.9)); line([[mx + s * l * 0.6, my + l * 0.35], [mx + s * l * 1.05, my + l * 0.3]], 2.8, ink(0.95, 0.9)); continue; }
      line([[mx, my], [mx + s * d, my + dy]], 2.4, ink(0.9, 0.8)); ivy(mx + s * d * 0.8, my + dy * 0.8, Math.PI / 2 - s * (0.35 + 0.75 * hash(q, 13)), r, 0.78 + 0.34 * hash(q, 17));
      if (q % 4 === 0) ivy(mx - s * 6, my, Math.PI / 2 + s * 0.5, r * 0.6, 1 + 0.1 * hash(q, 19));
    }
    if (end) ivy(...mid(0.96), Math.PI / 2, 13, 1.12);
  };
  cell(VINE, () => vine(0, false)); cell(VINE_END, () => vine(1, false)); cell(TWIG, () => vine(0, true));
  // back leaves first and dark, front ones light, so the patch has thickness of its own
  cell(IVY, () => { for (let q = 0; q < 74; q++) { const f = q / 74, a = hash(q, 31) * T, d = Math.sqrt(hash(q, 32)) * (1 - 0.18 * f), r = 27 + 13 * hash(q, 33); ivy(Math.cos(a) * d * 84, 250 + Math.sin(a) * d * 200, Math.PI / 2 + (hash(q, 34) - 0.5) * 2.2 + Math.cos(a) * -0.4, r, 0.5 + 0.52 * f + 0.12 * hash(q, 35)); } });
  cell(BROAD, () => {
    const side = s => { x.beginPath(); x.moveTo(0, 70); x.bezierCurveTo(s * 128, 96, s * 142, 300, 0, 500); x.closePath(); x.fill(); };
    line([[0, 0], [0, 90]], 11, ink(1, 0.35)); x.fillStyle = ink(1); side(1); x.fillStyle = ink(0.88); side(-1);
    for (const s of [-1, 1]) for (let q = 0; q < 6; q++) { x.strokeStyle = ink(q % 2 ? 0.8 : 0.84); x.lineWidth = 4; const w = 14 + q * 15; x.beginPath(); x.moveTo(s * 3, 88 + q * 6); x.bezierCurveTo(s * w, 130 + q * 8, s * w * 1.1, 330 - q * 14, s * w * 0.18, 478 - q * 26); x.stroke(); }
    x.strokeStyle = ink(1.1, 0, 0.85); x.lineWidth = 7; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, 72); x.bezierCurveTo(s * 124, 98, s * 138, 300, 0, 497); x.stroke(); } line([[0, 80], [0, 480]], 6, ink(1.15, 0, 0.5));
  });
  cell(SASA, () => {
    line([[0, 0], [3, 180], [-4, 330]], 6, ink(1, 0.7));
    for (const [px, py, a, l] of [[0, 120, 0.35, 118], [1, 165, 2.75, 122], [2, 215, 0.6, 124], [0, 250, 2.45, 124], [-2, 290, 0.95, 150], [-3, 310, 2.05, 160], [-4, 325, 1.5, 180]]) { const li = 0.88 + 0.22 * hash(l, a * 9); blade(px, py, a, l, 23, li); x.save(); x.translate(px, py); x.rotate(a); x.strokeStyle = ink(1.1, 0, 1); x.lineWidth = 4; x.beginPath(); x.moveTo(6, 2); x.quadraticCurveTo(l * 0.35, 21, l - 2, 0); x.quadraticCurveTo(l * 0.35, -21, 6, -2); x.stroke(); x.restore(); }
  });
  return c;
}
const PLANT_COL = {
  spring: { fern: [[134, 192, 84], [112, 176, 78], [158, 206, 100]], vine: [[112, 172, 80], [138, 190, 92], [94, 154, 74]], broad: [[142, 192, 96], [120, 178, 88]], sasa: [[126, 178, 84], [108, 164, 78]] },
  summer: { fern: [[66, 138, 66], [82, 154, 70], [54, 120, 60]], vine: [[56, 122, 62], [74, 140, 68], [48, 106, 58]], broad: [[72, 146, 92], [92, 160, 90]], sasa: [[78, 146, 72], [66, 130, 66]] },
  autumn: { fern: [[156, 122, 54], [142, 92, 44], [112, 122, 58], [126, 128, 62], [172, 126, 58]], vine: [[118, 126, 58], [178, 132, 54], [176, 84, 42], [152, 48, 40]], broad: [[166, 146, 66], [134, 138, 68]], sasa: [[116, 134, 66], [136, 142, 72]] },
  winter: { fern: [[168, 156, 124], [132, 142, 112]], vine: [[86, 112, 90], [102, 122, 98]], broad: [], sasa: [[118, 142, 104], [104, 130, 98]] },
};
// the plants as strips of quads, three points across: position, place in the picture, normal and sway, colour and shade
class PlantBuilder {
  constructor() { this.n = 0; this.m = 0; this.cap = 0; this.grow(12000); this.idx = []; }
  grow(v) { const b = new ArrayBuffer(v * 24), u = new Uint8Array(b); if (this.u) u.set(this.u.subarray(0, this.n * 24)); this.cap = v; this.f = new Float32Array(b); this.u = u; this.i8 = new Int8Array(b); this.u16 = new Uint16Array(b); }
  // rows: { p: [x, y, h], s: sideways, n: normal, w: half width, c: colour, a: shade 0-1, y: sway 0-1 }; fold lifts or drops the edges
  strip(rows, pic, { fold = 0, v0 = 0, v1 = 1, flip = 1 } = {}) {
    const base = this.n, L = rows.length; if (base + L * 3 > this.cap) this.grow(this.cap * 2);
    rows.forEach((r, k) => { for (let e = -1; e <= 1; e++) {
      const o = this.n++, q = o * 6, b = o * 24, d = e * r.w, v = lerp(v0, v1, k / (L - 1)), nn = v3.unit([r.n[0] + r.s[0] * e * 0.35, r.n[1] + r.s[1] * e * 0.35, r.n[2] + r.s[2] * e * 0.35]), z = e ? fold * r.w : 0;
      this.f[q] = r.p[0] + r.s[0] * d + r.n[0] * z; this.f[q + 1] = r.p[1] + r.s[1] * d + r.n[1] * z; this.f[q + 2] = r.p[2] + (r.s[2] * d + r.n[2] * z) / ZU;
      this.u16[o * 12 + 6] = (pic % 4 + 0.5 + e * flip * 0.49) / 4 * 65535; this.u16[o * 12 + 7] = ((pic >> 2) + 1 - lerp(0.002, 0.998, v)) / 2 * 65535;
      for (let m = 0; m < 3; m++) { this.i8[b + 16 + m] = nn[m] * 127; this.u[b + 20 + m] = clamp(r.c[m], 0, 255); } this.i8[b + 19] = clamp(r.y || 0, 0, 1) * 127; this.u[b + 23] = clamp(r.a ?? 1, 0, 1) * 255;
    } if (k) for (const e of [0, 1]) { const a = base + (k - 1) * 3 + e; this.idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } });
  }
  // a frond or leaf that rises from the ground and arches over
  frond(x, y, h, dir, l, w, up, down, pic, col, { fold = -0.18, n = 5, sway = 1, snow = 0, dark = 0.25 } = {}) {
    const c = Math.cos(dir), d = Math.sin(dir), s = [-d, c, 0], rows = []; let r = 0, z = 0;
    for (let k = 0; k <= n; k++) { const u = k / n, e = lerp(up, down, Math.pow(u, 0.8)), ce = Math.cos(e), se = Math.sin(e); if (k) { r += ce * l / n; z += se * l / n; }
      const m = v3.unit([-se * c * 0.75, -se * d * 0.75, Math.max(0.25, ce) + 0.35]); rows.push({ p: [x + c * r, y + d * r, h + z / ZU], s, n: m, w, c: snow ? mix(col, SNOW, snow * smooth(0.1, 0.45, u)) : shadeC(col, 0.86 + 0.24 * u), a: lerp(dark, 1, smooth(0, 0.6, u)), y: u * u * 0.5 * sway }); }
    this.strip(rows, pic, { fold });
  }
}
// a climbing or hanging stem along points of the island; near its end the picture tapers off
function vineAlong(B, pts, w, colAt, { hang = 0, bare = false, shade = () => 1, lift = 0 } = {}) {
  let len = 0; const D = pts.map((p, k) => k ? len += Math.hypot(p.p[0] - pts[k - 1].p[0], p.p[1] - pts[k - 1].p[1], (p.p[2] - pts[k - 1].p[2]) * ZU) : 0), tiles = Math.max(1, Math.round(len / (w * 3.6)));
  const at = d => { let k = 1; while (k < pts.length - 1 && D[k] < d) k++; const a = pts[k - 1], b = pts[k], u = clamp((d - D[k - 1]) / (D[k] - D[k - 1] || 1), 0, 1), L = f => [0, 1, 2].map(e => lerp(a[f][e], b[f][e], u)); return { p: L("p"), s: v3.unit(L("s")), n: v3.unit(L("n")) }; };
  for (let t = 0; t < tiles; t++) {
    const rows = []; for (let k = 0; k <= 3; k++) { const u = (t + k / 3) / tiles, q = at(u * len); rows.push({ ...q, p: q.p.map((v, e) => v + q.n[e] * lift / (e === 2 ? ZU : 1)), w: w * (t === tiles - 1 ? 1 : 1.06), c: colAt(u, t), a: shade(u), y: hang * u * u }); }
    B.strip(rows, bare ? TWIG : t === tiles - 1 ? VINE_END : VINE, { flip: t % 2 ? -1 : 1, fold: 0.12 });
  }
}
let FOLIAGE = null; // the season's plants, kept so that nightfall doesn't plant them again
function growPlants() {
  const B = new PlantBuilder(), K = PLANT_COL[SEASON], snow = SEASON === "winter", many = GL_PHONE() ? 0.6 : 1, T = 6.28319;
  const pick = (list, a, b) => shadeC(list[(hash(a, b) * list.length) | 0], 0.92 + 0.16 * hash(b, a + 3)), noise = (x, y) => Math.sin(x * 1.3 + 0.4) * Math.cos(y * 1.1 - 0.9) + 0.55 * Math.sin(x * 2.9 - y * 2.3);
  // the colour along a vine: mostly one shade, turning toward the next toward its tip
  const leafCol = (hue, k, white = 0) => { const L = K.vine, n = L.length, f = hue * (n - 1); return (u, t = 0) => { const g = clamp(f + (u - 0.4) * 1.3 + (hash(t, k) - 0.5) * 0.9, 0, n - 1), i = Math.min(n - 2, Math.floor(g)); return shadeC(mix(mix(L[i], L[i + 1], g - i), SNOW, white * (1 - u * 0.7)), 0.9 + 0.2 * hash(k, t + 5)); }; };
  const wood = trees.filter(t => !hidden(t)), spots = [];
  // room for one more: clear of the others, the swing and the season's props, and nothing that peeks over the cabin's roof
  const free = (x, y, r) => Math.hypot(x - MARKS[0].i + 0.45, y - MARKS[0].j + 0.7) > 0.75 && !spots.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2] + r) && Math.hypot(x - SWING.x, y - SWING.y) > 0.5 && !(SNOWMAN && Math.hypot(x - SNOWMAN.x, y - SNOWMAN.y) < 0.55) && !(snow && XMAS && Math.hypot(x - XMAS.i, y - XMAS.j) < 0.75) && !PUMPKINS.some(p => Math.hypot(x - p.x, y - p.y) < 0.35);
  const fern = (x, y, h, s, k) => {
    const n = Math.round((7 + 4 * hash(k, 1)) * (many < 1 ? 0.75 : 1)), col = pick(K.fern, k, 2), pic = hash(k, 3) > 0.45 ? FERN : FERN2, a0 = hash(k, 4) * T;
    for (let q = 0; q < n; q++) { const inner = q % 3 === 2, a = a0 + q * 2.39996 + (hash(q, k) - 0.5) * 0.5, l = s * (inner ? 0.78 : 1) * (0.82 + 0.34 * hash(k, q + 6)); if (snow && q % 2) continue;
      B.frond(x + Math.cos(a) * 0.015, y + Math.sin(a) * 0.015, h - 0.02, a, l, l * (pic === FERN ? 0.23 : 0.18), inner ? 1.35 : 1.0 + 0.2 * hash(q, k + 8), inner ? 0.1 : -0.55 - 0.3 * hash(q, k + 9), pic, shadeC(col, 0.9 + 0.2 * hash(q, k + 1)), { snow: snow ? 0.55 : 0 }); }
  };
  // ferns under the trees, thicker where the wood is, and a few by the falls
  for (let k = 0, got = 0; k < 2600 && got < 210 * many; k++) {
    const x = ICX + (hash(k * 1.13, 41) * 2 - 1) * 9.4, y = ICY + (hash(k * 0.91, 43) * 2 - 1) * 9.4; if (!openGround(x, y, 0.16)) continue;
    let near = 9, sh = 0; for (const t of wood) { const d = Math.hypot(t.i - x, t.j - y); if (d < near) near = d; if (d < 1.1) sh += 1.1 - d; }
    const wet = smooth(1.1, 0.4, riverInfo(x, y)[0]); if (near < 0.13 || hash(k, 45) > sh * 0.42 + wet * 0.5 + noise(x, y) * 0.18) continue;
    const m = GRID(x, y); if (!m || m.t.n[2] < 0.6 || m.h > 4.8) continue; const s = 0.19 + 0.18 * hash(k, 47); if (!free(x, y, s * 0.4) || (snow && hash(k, 48) > 0.45)) continue;
    spots.push([x, y, s * 0.4]); got++;
    if (hash(k, 49) > 0.76) { const n = 3 + (hash(k, 50) * 3 | 0), col = pick(K.sasa, k, 5); for (let q = 0; q < n; q++) { const a = hash(q, k) * T, d = 0.06 + 0.07 * hash(q, k + 1); B.frond(x + Math.cos(a) * d, y + Math.sin(a) * d, m.h - 0.02, a, s * 0.95, s * 0.27, 1.45, 0.75, SASA, col, { n: 3, fold: 0.1, sway: 0.7 }); } }
    else fern(x, y, m.h, s, k);
  }
  // broad leaves along the pond and the stream
  if (K.broad.length) for (let k = 0, got = 0; k < 900 && got < 26 * many; k++) {
    const a = hash(k, 61) * T, r = 1.1 + 0.14 * hash(k, 62), x = LAKE.cx + Math.cos(a) * LAKE.rx * r, y = LAKE.cy + Math.sin(a) * LAKE.ry * r, m = GRID(x, y);
    if (!m || m.h < WATER_H + 0.03 || m.t.n[2] < 0.55 || Math.hypot(x - DOCK.x, y - DOCK.y) < 0.62 || pathD(x, y) < 0.5 || MARKS.some(q => Math.hypot(q.i + 0.5 - x, q.j + 0.5 - y) < 1.25) || riverInfo(x, y)[0] < 0.3 || !free(x, y, 0.13) || wood.some(t => Math.hypot(t.i - x, t.j - y) < 0.2) || noise(x * 1.7, y * 1.7) < 0) continue;
    spots.push([x, y, 0.13]); got++; const s = 0.15 + 0.09 * hash(k, 63), col = pick(K.broad, k, 64), n = 6 + (hash(k, 65) * 4 | 0);
    for (let q = 0; q < n; q++) { const d = q * 2.39996 + k, l = s * (0.75 + 0.4 * hash(q, k)); B.frond(x, y, m.h - 0.01, d, l, l * 0.3, q < 3 ? 1.35 : 0.95, q < 3 ? 0.35 : -0.3, BROAD, shadeC(col, 0.9 + 0.2 * hash(k, q)), { n: 4, fold: 0.3, sway: 0.5 }); }
  }
  // a vine winding up some of the trunks, out of a skirt of ivy at the foot
  wood.forEach((t, k) => {
    if (!["maple", "ginkgo"].includes(t.kind) || t.swing || hash(t.i * 3.7, t.j * 1.9) > 0.45) return;
    const maple = t.kind === "maple", top = (maple ? 0.36 : 0.42) * t.s * 2.78, w0 = (maple ? 0.07 : 0.055) * t.s * 1.02, foot = Math.min(t.h, meshH(t.i, t.j)), reach = 0.75 + 0.25 * hash(k, 71), turns = (1.3 + 0.8 * hash(k, 73)) * (k % 2 ? 1 : -1), hue = hash(k, 72), pts = [];
    for (let q = 0; q <= 18; q++) { const u = q / 18, a = k + u * turns * T, c = Math.cos(a), d = Math.sin(a), v = u * reach, r = w0 * 0.62 * (1 - 0.4 * v) + 0.014; pts.push({ p: [t.i + t.lean * t.s * 1.4 * v + c * r, t.j + t.lean * t.s * 0.6 * v + d * r, foot + v * top - 0.02], s: [-d * 0.45, c * 0.45, -0.9 * Math.sign(turns)], n: [c, d, 0.2] }); }
    vineAlong(B, pts, 0.05 + 0.015 * hash(k, 74), leafCol(hue, k), { bare: snow && k % 2 === 0, shade: u => lerp(0.6, 1, smooth(0, 0.3, u)) });
    if (!snow) for (let q = 0; q < 4; q++) { const a = k + q * 1.6, c = Math.cos(a), d = Math.sin(a), l = 0.13 + 0.07 * hash(q, k); B.strip([0, 0.5, 1].map(v => ({ p: [t.i + c * lerp(0.2, w0 * 0.5 + 0.012, smooth(0, 0.7, v)), t.j + d * lerp(0.2, w0 * 0.5 + 0.012, smooth(0, 0.7, v)), meshH(t.i + c * 0.1, t.j + d * 0.1) + (0.012 + l * v * v) / ZU], s: [-d, c, 0], n: v3.unit([c, d, 0.9]), w: l * 0.6, c: shadeC(leafCol(hue, k)(0.1, q), 0.92), a: 0.75, y: 0 })), IVY, { fold: -0.15, flip: q % 2 ? 1 : -1 }); }
  });
  // ivy on the mountain's bare rock: each plant roots in one spot and lets a few stems find their way down the slope
  const down = (x, y, want, turn, k) => {
    const pts = []; let len = 0;
    while (len < want) { const q = GRID(x, y); if (!q || q.h < WATER_H + 0.12 || pathD(x, y) < 0.45 || riverInfo(x, y)[0] < 0.3) break; const nn = q.t.n, g = Math.hypot(nn[0], nn[1]) || 1, st = 0.09 / Math.hypot(1, g / Math.max(0.15, nn[2])), wob = turn * (1 - len / want) + Math.sin(len * 8 + k) * 0.35; pts.push({ p: [x, y, q.h], s: [-nn[1] / g, nn[0] / g, 0], n: nn }); x += (nn[0] / g - nn[1] / g * wob) * st; y += (nn[1] / g + nn[0] / g * wob) * st; len += 0.09; }
    return pts.length > 3 ? pts : null;
  };
  for (let k = 0, got = 0; k < 1500 && got < (snow ? 11 : 26) * many; k++) {
    const a = hash(k, 81) * T, r = 1.9 + 2.2 * hash(k, 82), x = 8.7 + Math.cos(a) * r, y = 8.5 + Math.sin(a) * r, m = GRID(x, y);
    if (!m || m.h < 2.2 || m.h > 4.9 || m.t.n[2] > 0.74 || riverInfo(x, y)[0] < 0.42 || Math.hypot(x - CAVE.x, y - CAVE.y) < 1.5 || pathD(x, y) < 0.62 || !free(x, y, 0.32)) continue;
    got++; spots.push([x, y, 0.32]); const hue = hash(k, 84) * 0.4, gn = Math.hypot(m.t.n[0], m.t.n[1]) || 1, n = 4 + (hash(k, 83) * 3 | 0), big = 0.7 + 0.5 * hash(k, 86);
    for (let q = 0; q < n; q++) { const f = q / (n - 1) - 0.5, off = f * 0.34 * big, pts = down(x - m.t.n[1] / gn * off, y + m.t.n[0] / gn * off, (0.85 - Math.abs(f) * 0.7) * big * (0.55 + 0.75 * hash(q, k)), f * 0.9, k + q * 2); if (pts) vineAlong(B, pts, 0.075 + 0.03 * hash(k, q), leafCol(hue, k + q, snow ? 0.55 : 0), { lift: 0.02 + q * 0.004, bare: false }); }
    if (snow) continue;
    for (let q = 0; q < 5; q++) { const off = (q / 4 - 0.5) * 0.36 * big, pts = down(x - m.t.n[1] / gn * off + (hash(q, k) - 0.5) * 0.08, y + m.t.n[0] / gn * off + (hash(k, q + 9) - 0.5) * 0.08, (0.3 + 0.16 * hash(q, k + 4)) * big, 0, k); if (pts) B.strip(pts.map(p => ({ ...p, p: [p.p[0] + p.n[0] * 0.03, p.p[1] + p.n[1] * 0.03, p.p[2] + 0.03], w: 0.12 * big, c: leafCol(hue, k)(0.1, q), a: 0.9 })), IVY, { fold: -0.12, flip: q % 2 ? 1 : -1 }); }
    if (hash(k, 87) > 0.4) fern(x, y, m.h, 0.17 + 0.07 * hash(k, 88), k + 900);
  }
  // and over the rim: curtains that hang past the edge of the island, with bare stretches between them
  const RN = Math.round(330 * many), rim = u => { const q = u * NS, i = Math.floor(q), f = q - i, a = verts[rimIds[i % NS]], b = verts[rimIds[(i + 1) % NS]]; return [lerp(a.x, b.x, f), lerp(a.y, b.y, f), lerp(a.h, b.h, f)]; };
  for (let k = 0; k < RN; k++) {
    const u = (k + hash(k, 91) * 0.9) / RN, g = Math.sin(u * T * 5 + 1.1) + 0.7 * Math.sin(u * T * 11 + 0.4) + 0.35 * Math.sin(u * T * 23), [x, y, h] = rim(u); if (g < 0.05 + 0.5 * hash(k, 92)) continue;
    const o = v3.unit([x - ICX, y - ICY, 0]), tw = (hash(k, 98) - 0.5) * 1.7, s = [-o[1] * Math.cos(tw) + o[0] * Math.sin(tw), o[0] * Math.cos(tw) + o[1] * Math.sin(tw), 0], l = (0.22 + 1.5 * hash(k, 94) ** 2.2) * (0.45 + 0.6 * clamp(g, 0, 1.6)), out = 0.02 + 0.09 * hash(k, 95), pts = [], hue = clamp(0.32 + 0.28 * Math.sin(u * T * 3 + 0.8) + 0.24 * (hash(k, 93) - 0.5), 0, 0.68), leaf = leafCol(hue, k, snow ? 0.5 : 0);
    pts.push({ p: [x - o[0] * 0.12, y - o[1] * 0.12, h + 0.05], s, n: v3.unit([o[0] * 0.3, o[1] * 0.3, 1]) }, { p: [x + o[0] * out * 0.5, y + o[1] * out * 0.5, h + 0.02], s, n: v3.unit([o[0], o[1], 0.9]) });
    for (let q = 1; q <= 6; q++) { const v = q / 6, w = Math.sin(v * 4 + k) * 0.03; pts.push({ p: [x + o[0] * (out + 0.02 * Math.sin(v * 5 + k)) + s[0] * w, y + o[1] * (out + 0.02 * Math.sin(v * 5 + k)) + s[1] * w, h - v * l / ZU], s, n: v3.unit([o[0], o[1], 0.28]) }); }
    vineAlong(B, pts, 0.075 + 0.05 * hash(k, 96), leaf, { hang: 0.8, bare: snow && k % 3 > 0, shade: v => 1 - 0.25 * v });
    // ivy and ferns lap over the lip where the curtains start
    if (k % 3 === 0 && !snow) { const c2 = leaf(0.1, 1), L = 0.26; B.strip([0, 0.33, 0.66, 1].map(v => ({ p: [x + o[0] * lerp(-0.14, 0.035, smooth(0, 0.6, v)), y + o[1] * lerp(-0.14, 0.035, smooth(0, 0.6, v)), h + (0.035 - L * Math.max(0, v - 0.4)) / ZU], s: [-o[1], o[0], 0], n: v3.unit([o[0] * v, o[1] * v, 1.05 - v]), w: 0.12, c: c2, a: 1, y: 0 })), IVY, { v0: 1, v1: 0, fold: -0.1 }); }
    if (k % 7 === 2 && openGround(x - o[0] * 0.2, y - o[1] * 0.2, 0.1)) fern(x - o[0] * 0.16, y - o[1] * 0.16, meshH(x - o[0] * 0.16, y - o[1] * 0.16), 0.2 + 0.08 * hash(k, 97), k + 400);
  }
  return { season: SEASON, B };
}
function glPlantBuild() {
  const g = GL.g; if (FOLIAGE?.season === SEASON) return;
  if (!GL.plantTex) {
    const t = GL.plantTex = g.createTexture(), any = g.getExtension("EXT_texture_filter_anisotropic"); g.activeTexture(g.TEXTURE9); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, plantPicture()); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAX_LEVEL, 5); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); if (any) g.texParameterf(g.TEXTURE_2D, any.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    GL.plantB = g.createBuffer(); GL.plantI = g.createBuffer(); GL.smooth = g.getParameter(g.SAMPLES) > 1;
  }
  FOLIAGE = growPlants(); const { B } = FOLIAGE, F = g.FLOAT, U = g.UNSIGNED_BYTE;
  g.bindVertexArray(null); g.bindBuffer(g.ARRAY_BUFFER, GL.plantB); g.bufferData(g.ARRAY_BUFFER, B.u.subarray(0, B.n * 24), g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, GL.plantI); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint32Array(B.idx), g.STATIC_DRAW);
  if (!GL.plant) GL.plant = glVao([[0, GL.plantB, 3, F, 0, 24, 0], [1, GL.plantB, 2, g.UNSIGNED_SHORT, 1, 24, 12], [2, GL.plantB, 4, g.BYTE, 1, 24, 16], [3, GL.plantB, 4, U, 1, 24, 20]], GL.plantI);
  GL.plantN = B.idx.length; FOLIAGE.verts = B.n; FOLIAGE.B = null;
}
function glPlantDepth(top) { const g = GL.g, p = GL.p.depthPlant; g.useProgram(p.prog); g.uniform1f(p.u.uTop, top); g.bindVertexArray(GL.plant); g.drawElements(g.TRIANGLES, GL.plantN, g.UNSIGNED_INT, 0); }
function glPlants(pass, mirror) {
  const g = GL.g, { prog, u } = GL.p.plant, soft = GL.smooth && !pass && !mirror; g.useProgram(prog); g.uniform1f(u.uPass, pass); g.uniform1f(u.uMirror, mirror ? 1 : 0); g.uniform1f(u.uHard, soft ? 0 : 1);
  g.uniform4f(u.uRim, 1.1, 1.12, 1.0, SEASON === "winter" ? 0.85 : 0.35); if (soft) g.enable(g.SAMPLE_ALPHA_TO_COVERAGE);
  g.bindVertexArray(GL.plant); g.drawElements(g.TRIANGLES, GL.plantN, g.UNSIGNED_INT, 0); if (soft) g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);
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
const snowman3 = sm => place3(model("snowman", makeSnowman), sm.x, sm.y, meshH(sm.x, sm.y), Math.PI / 4);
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
  g.useProgram(u.depthLeaf.prog); g.uniform1f(u.depthLeaf.u.uTop, 1); g.uniform3f(u.depthLeaf.u.uR, 1, 0, 0); g.uniform3f(u.depthLeaf.u.uU, 0, 1, 0); g.bindVertexArray(GL.leaf); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 10, GL.leafN); glPlantDepth(1);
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
  g.useProgram(p.depthLeaf.prog); g.uniform1f(p.depthLeaf.u.uTop, 0); g.uniform3f(p.depthLeaf.u.uR, ...r); g.uniform3f(p.depthLeaf.u.uU, ...u); g.bindVertexArray(GL.leaf); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 10, GL.leafN); glPlantDepth(0);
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
// a model's own mesh, sent to the graphics chip the first time it is seen; an animal's is only ever drawn from there
function modelVao(m) {
  const M = new MeshBuilder(m.n / 3); M.n = m.n;
  for (let k = 0; k < m.n; k++) { M.f.set(m.P.subarray(k * 3, k * 3 + 3), k * 7); for (let e = 0; e < 3; e++) M.i8[k * 28 + 12 + e] = m.N[k * 3 + e] * 127; M.u.set(m.C.subarray(k * 4, k * 4 + 4), k * 28 + 16); }
  m.vao = meshVao(m.buf = glBuf(M.bytes())); if (m.once) m.P = m.N = m.C = null; return m.vao;
}
// ground, buildings and leaves, for the picture, the mirror image and the glow picture alike
function glSolids(pass, mirror) {
  const g = GL.g, p = GL.p; g.enable(g.CULL_FACE); g.cullFace(g.BACK); g.frontFace(mirror ? g.CCW : g.CW);
  g.useProgram(p.mesh.prog); g.uniform1f(p.mesh.u.uPass, pass); g.uniform1f(p.mesh.u.uMirror, mirror ? 1 : 0); g.bindVertexArray(GL.mesh);
  if (mirror) { g.drawArrays(g.TRIANGLES, 0, GL.topN); g.drawArrays(g.TRIANGLES, GL.landN, GL.meshN - GL.landN); } else g.drawArrays(g.TRIANGLES, 0, GL.meshN);
  if (GL.dynN) { g.bindVertexArray(GL.dyn); g.drawArrays(g.TRIANGLES, 0, GL.dynN); }
  if (!mirror && GL.moving.length) {
    for (const [m, x, y, h, bias, c, d, gx, gy, size] of GL.moving) { g.uniform4f(p.mesh.u.uAt, x, y, h, bias); g.uniform4f(p.mesh.u.uTurn, c, d, gx, gy); g.uniform1f(p.mesh.u.uSize, size); g.bindVertexArray(m.vao || modelVao(m)); g.drawArrays(g.TRIANGLES, 0, m.n); }
    g.uniform1f(p.mesh.u.uSize, 0);
  }
  g.disable(g.CULL_FACE); g.useProgram(p.leaf.prog); g.uniform1f(p.leaf.u.uPass, pass); g.uniform1f(p.leaf.u.uMirror, mirror ? 1 : 0); LEAF_ON();
  glPlants(pass, mirror);
}
function glSmallTargets() {
  const g = GL.g, w = Math.max(8, Math.round(W * 0.6)), h = Math.max(8, Math.round(H * 0.6)), key = w + "x" + h; if (GL.tKey === key) return; GL.tKey = key; GL.reflKey = "";
  for (const f of [GL.reflF, GL.lowF, GL.aF, GL.bF, GL.auF]) if (f) { if (f.rb) g.deleteRenderbuffer(f.rb); g.deleteFramebuffer(f); } for (const t of [GL.refl, GL.lowC, GL.lowD, GL.a, GL.b, GL.au]) if (t) g.deleteTexture(t);
  GL.rw = w; GL.rh = h; GL.refl = glTex(5, w, h, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, null); GL.reflF = glTarget(GL.refl, null, [w, h]);
  const lw = GL.lw = Math.max(8, Math.round(W / 2)), lh = GL.lh = Math.max(8, Math.round(H / 2));
  GL.lowC = glTex(7, lw, lh, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, null); GL.lowD = glTex(6, lw, lh, g.DEPTH_COMPONENT24, g.DEPTH_COMPONENT, g.UNSIGNED_INT, null, { near: true }); GL.lowF = glTarget(GL.lowC, GL.lowD);
  GL.a = glTex(7, lw, lh, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, null); GL.aF = glTarget(GL.a); GL.b = glTex(7, lw, lh, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, null); GL.bF = glTarget(GL.b);
  GL.au = glTex(7, lw, lh >> 1, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, null); GL.auF = glTarget(GL.au);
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
  const D = GL.dynM; GL.moving = []; D.n = 0; D.bias = 0.1; D.kind = 0; INK.reset(); INKON = true; const pc = ctx; ctx = INK.ctx;
  CAP = D; if (GL.deskSeen = !occluded(...CW([0, 0, 0.6]))) { D.bias = 0.14; drawMe(t); } D.bias = 0.3; drawPlane(); D.bias = 0.12; drawSwing(); drawWindsock();
  D.bias = cosP < 0.25 ? 30 : -20; drawSanta(t); // far behind the island, or over it when seen from above
  D.bias = 0.1; for (const c of creatures()) c[1]();
  if (SEASON === "spring" && S.light > 0.6) butterflies.forEach(drawButterfly);
  if (SEASON === "summer" && KITE && !isNight()) drawKite3(t);
  if (SEASON === "winter" && S.light > 0.55) for (const sk of SKATERS) drawSkater(sk, t);
  if (SEASON === "summer" && S.light < 0.62) for (const l of LANTERNS) drawPondLantern(l, t);
  CAP = null;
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
  const aurora = auroraAmt();
  if (aurora > 0.01) { g.disable(g.DEPTH_TEST); g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, null); g.bindFramebuffer(g.FRAMEBUFFER, GL.auF); g.viewport(0, 0, GL.lw, GL.lh >> 1); g.useProgram(p.aurora.prog); g.uniform1f(p.aurora.u.uPink, auroraPink(t)); glFull(); g.bindTexture(g.TEXTURE_2D, GL.au); }
  // the picture itself: solids front, then sky where nothing covers it, then everything see-through
  g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, GL.cv.width, GL.cv.height); g.enable(g.DEPTH_TEST); g.depthMask(true); g.clear(g.DEPTH_BUFFER_BIT);
  glSolids(0, false);
  g.useProgram(p.grass.prog); g.bindVertexArray(GL.grass); g.drawArraysInstanced(g.TRIANGLES, 0, 9, GL.grassN);
  g.depthMask(false); g.useProgram(p.sky.prog); g.uniform1f(p.sky.u.uAurora, aurora); glFull();
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  const ink = (a, b) => { if (b > a) { g.useProgram(p.ink.prog); g.bindVertexArray(GL.ink); g.drawArrays(g.TRIANGLES, a, b - a); } };
  ink(0, cuts[0]);
  g.useProgram(p.cloud.prog); { const s = sunSpot(); g.uniform3f(p.cloud.u.uDir, s ? (s[0] - W / 2) / W : -0.4, s ? (s[1] - H * 0.3) / H : -0.6, 0); } glFull();
  { const ice = SEASON === "winter", n3 = v => v.map(q => q / 255), deep = n3(lit(mix(ice ? [146, 186, 210] : [34, 92, 122], S.top, 0.2))), shal = n3(lit(mix(ice ? [206, 226, 236] : [86, 152, 162], S.bot, 0.22)));
    g.useProgram(p.water.prog); g.uniform4f(p.water.u.uDeep, ...deep, ice ? 0.93 : 0.92); g.uniform4f(p.water.u.uShallow, ...shal, ice ? 0.93 : 0.6); g.uniform1f(p.water.u.uLayer, 0); g.bindVertexArray(GL.pond); g.drawArrays(g.TRIANGLE_FAN, 0, GL.pondN);
    ink(cuts[0], cuts[1]);
    const waves = pondWaves(t), at = new Float32Array(waves.length * 4), len = new Float32Array(waves.length);
    waves.forEach((r, k) => { at.set([r.x, r.y, r.R, r.A], k * 4); len[k] = r.L; });
    g.useProgram(p.water.prog); g.uniform1i(p.water.u.uRings, waves.length); if (waves.length) { g.uniform4fv(p.water.u["uRing[0]"], at); g.uniform1fv(p.water.u["uRingL[0]"], len); }
    g.uniform1f(p.water.u.uLayer, 1); g.bindVertexArray(GL.pond); g.drawArrays(g.TRIANGLE_FAN, 0, GL.pondN); }
  g.useProgram(p.river.prog); g.bindVertexArray(GL.river); g.drawArrays(g.TRIANGLES, 0, GL.riverN);
  ink(cuts[1], cuts[2]);
  { const h = hourNow, dawn = Math.max(Math.exp(-(((h - 6.4) / 1.3) ** 2)), 0.7 * Math.exp(-(((h - 18.9) / 1.2) ** 2))); g.useProgram(p.mist.prog); g.uniform3f(p.mist.u.uAmt, 0.42 + 0.3 * dawn, 0.05 + 0.24 * dawn + 0.14 * GLOW.bloom + (rainOn ? 0.15 : 0), SEASON === "winter" ? 0 : 0.6 + 0.55 * clamp(S.light, 0, 1)); g.bindVertexArray(GL.mist); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, GL.mistN); }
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
  for (const c of creatures()) { const a = c[0]; add(a.x, a.y, hf(a.x, a.y), () => shadeUnder(c), "flat", 0.07); if (asleep(a)) walk(a, () => drawZs(a)); }
  { const e = RIBBON[RIBBON.length - 1]; add(e.x, e.y, WATER_H, () => drawSplash(t), "up", 0.55); }
  if (SEASON === "spring") for (const pt of POND_PETALS) add(LAKE.cx, LAKE.cy, WATER_H, () => drawPondPetal(pt, t), "flat", 0.04);
  if (SEASON === "summer") {
    if (S.light < 0.62) for (const l of LANTERNS) add(LAKE.cx, LAKE.cy, WATER_H, () => drawLanternGlow(l, t), "flat", 0.05);
    if (KITE && !isNight()) add(KITE.x, KITE.y, KITE.h, () => drawKiteString(t));
  }
  if (winter) {
    if (S.light > 0.55) for (const sk of SKATERS) { const [x, y] = skaterPos(sk, t); add(x, y, WATER_H, () => footShadow(x, y, WATER_H, 0, 0.12, 0.1), "flat", 0.05); }
    if (XMAS) add(XMAS.i, XMAS.j, XMAS.h, () => drawTwinkle(XMAS), "up", 0.6);
    const m = MARKS[0]; add(m.i + 0.5, V[1] > 0 ? m.j + 0.98 : m.j + 0.02, m.h + 0.98, drawEaveLights, "up", 0.35);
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
  const u = TW * cam.zoom; if (Math.sin(t * 0.004) > 0.2) spot(TOWER[0], TOWER[1], hf(...TOWER) + 1.005 / ZU, u * 0.22, [255, 70, 50], 0.8 * night);
  for (let q = 0; q <= 8; q++) for (const sd of [-1, 1]) spot(lerp(RUNWAY.a[0], RUNWAY.b[0], q / 8) + RUNWAY.rad[0] * RW * 1.15 * sd, lerp(RUNWAY.a[1], RUNWAY.b[1], q / 8) + RUNWAY.rad[1] * RW * 1.15 * sd, RUNWAY.h + 0.08, 5.5 * GLOW_K * Math.sqrt(cam.zoom), [255, 200, 120], 0.85 * night);
}

// ---------- tags (HTML buttons over the scene) ----------
const tagsEl = document.getElementById("tags");
const TAGS = [...MARKS.map(m => ({ key: m.key, label: m.label, m })), { key: "projects", label: "Projects", pond: true }, { key: "pond", label: "The Pond", mini: true }, { key: "mind", label: "The Mind", mind: true }, { key: "forest", label: "The Forest", grove: true }, { key: "swing", label: "The Swing", swing: true }, { key: "fall", label: "The Waterfall", fall: true }];
// The Waterfall is entered from the water coming down the mountain: FALL is its lip, and any of the steep part opens it
const FALL = { x: RIVER_PATH[0][0], y: RIVER_PATH[0][1], h: RIVER_TOP };
const goFall = () => { // a season picked by hand and a scrubbed hour go along
  const q = []; if (SEASON !== seasonFromDate()) q.push("season=" + SEASON); if (!live) q.push("hour=" + hourNow.toFixed(2));
  location.href = "/waterfall" + (q.length ? "?" + q.join("&") : "");
};
function waterfallAt(x, y) {
  if (camFocus.on || occluded(FALL.x, FALL.y, FALL.h + 0.3)) return false;
  for (let k = 0; k <= 8; k++) { // down the first half of the stream
    const [a, b] = k < 4 ? [RIVER_PATH[0], RIVER_PATH[1]] : [RIVER_PATH[1], RIVER_PATH[2]], u = (k % 4) / 4, wx = lerp(a[0], b[0], u), wy = lerp(a[1], b[1], u), [sx, sy, f] = P(wx, wy, hf(wx, wy));
    if (Math.hypot(sx - x, sy - y) < TW * 0.32 * f * cam.zoom) return true;
  }
  return false;
}
for (const t of TAGS) {
  const b = document.createElement("button"); b.className = "tag-btn"; b.textContent = t.label; b.type = "button";
  // The Pond is its own page with its own root layout, so a full page load
  b.addEventListener("click", e => { e.stopPropagation(); if (t.mini) goPond(); else if (t.mind) location.href = mindLink(); else if (t.grove) goForest(); else if (t.swing) goSwing(); else if (t.fall) goFall(); else openPlace(t.key); });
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
      // over the little pond
      [x, y] = P(MINI.x, MINI.y, MINI.h + 0.9);
      hidden = occluded(MINI.x, MINI.y, MINI.h + 0.2);
    } else if (t.mind) {
      // over my head at the desk
      [x, y] = P(...CW([0, 0, 1.34]));
      hidden = occluded(...CW([0, 0, 0.6]));
    } else if (t.grove) {
      // above the thick grove in the wood on the right
      [x, y] = P(GROVE.x, GROVE.y, GROVE.h + 3.3);
      hidden = occluded(GROVE.x, GROVE.y, GROVE.h + 1);
    } else if (t.swing) {
      // just above the branch the swing hangs from, so it points straight at the swing
      [x, y] = P(SWING.x, SWING.y, SWING.t.h + SWING.t.s * 2.78 * 0.62);
      hidden = occluded(SWING.x, SWING.y, SWING.z);
    } else if (t.fall) {
      // on the water just under the lip, low enough to clear The Pond's label on a phone
      [x, y] = P(FALL.x, FALL.y, FALL.h - 0.9);
      hidden = occluded(FALL.x, FALL.y, FALL.h + 0.3);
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
  // a label just over the window's edge comes back in; one well past it (zoomed or slid away) is let go smoothly
  const back = over => over <= 0 ? 0 : over < 32 ? over : Math.max(0, 64 - over);
  for (let pass = 0; pass < 8; pass++) {
    for (let a = 0; a < shown.length; a++) for (let b = a + 1; b < shown.length; b++) {
      const A = shown[a], B = shown[b], [L, R] = A.x + A.dx <= B.x + B.dx ? [A, B] : [B, A];
      const over = (L.x + L.dx + L.w / 2 + 6) - (R.x + R.dx - R.w / 2);
      if (over > 0 && Math.abs(A.y - B.y) < (A.h + B.h) / 2) { L.dx -= over / 2; R.dx += over / 2; }
    }
    for (const t of shown) { const c = t.x + t.dx; t.dx += back(t.w / 2 + 6 - c) - back(c + t.w / 2 + 6 - W); }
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
  cv.style.cursor = (f || m || inPond(wi, wj, 0.95) || planeAt(x, y) || caveAt(x, y) || miniAt(x, y) || waterfallAt(x, y)) ? "pointer" : camFocus.on ? "default" : "grab";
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
    addRipple(wi, wj, 0.95, 4.8);
    for (let k = 0; k < 4; k++) food.push({ x: wi + (Math.random() - 0.5) * 0.35, y: wj + (Math.random() - 0.5) * 0.35, t: 0 });
    return;
  }
  if (waterfallAt(x, y)) return goFall();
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
  NEWLAND = false; const ok = okSpot(x, y); NEWLAND = true; return ok;
}
function okSpot(x, y) {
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
const FLOWERS = scatter(90, 0.3).filter(f => pathD(f.x, f.y) > 0.36).map(f => ({ ...f, col: FLOWER_COLS[(f.s * FLOWER_COLS.length) | 0] }));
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
const butterflies = Array.from({ length: 10 }, (_, k) => { const f = FLOWERS[(k * 7) % Math.max(1, FLOWERS.length)] || { x: 9, y: 12, h: 2 }; return { x: f.x, y: f.y, z: f.h + 0.5, t: null, ph: k, k: k % 4, col: BUTTERFLY_COLS[k % 4] }; });
function stepButterflies(dt) {
  for (const b of butterflies) {
    if (!b.t || Math.hypot(b.t.x - b.x, b.t.y - b.y) < 0.15) b.t = FLOWERS[(Math.random() * FLOWERS.length) | 0] || b.t;
    if (!b.t) continue;
    const dx = b.t.x - b.x, dy = b.t.y - b.y, d = Math.hypot(dx, dy) || 1;
    b.ph += dt * 14; b.x += (dx / d * 0.45 + Math.sin(b.ph * 0.17) * 0.3) * dt; b.y += (dy / d * 0.45 + Math.cos(b.ph * 0.13) * 0.3) * dt;
    b.dir = Math.atan2(dy / d * 0.45 + Math.cos(b.ph * 0.13) * 0.3, dx / d * 0.45 + Math.sin(b.ph * 0.17) * 0.3); b.z = lerp(b.z, (groundAt(b.x, b.y) ?? b.t.h) + 0.45 + Math.sin(b.ph * 0.2) * 0.2, dt * 2);
  }
}
// autumn: fallen leaves under the trees and across the meadow, pumpkins by the buildings
const FALLEN = [];
for (const t of trees) if (t.blobs.length && t.kind !== "bush") for (let q = 0; q < 7; q++) { const a = r2() * 6.28, r = 0.15 + r2() * 0.6, x = t.i + Math.cos(a) * r, y = t.j + Math.sin(a) * r; if (insideIsland(x, y, 0.95) && lakeD(x, y) > 1.3) FALLEN.push({ x, y, h: hf(x, y), k: t.kind, a: r2() * 6.28, b: t.blobs[q % t.blobs.length] }); }
for (const f of scatter(60, 0.2)) FALLEN.push({ ...f, b: [0, 0, 0, null] });
for (let k = FALLEN.length - 1; k >= 0; k--) if (pathD(FALLEN[k].x, FALLEN[k].y) < 0.3) FALLEN.splice(k, 1);
const LEAF_FALL_COLS = [[214, 84, 32], [232, 140, 44], [186, 54, 30], [240, 182, 58]];
function drawFallen(f) {
  const [x, y] = P(f.x, f.y, f.h + 0.015), u = TW * cam.zoom * 0.06;
  ctx.fillStyle = rgb(lit(f.b[5] || LEAF_FALL_COLS[((f.a * 10) | 0) % 4], 0.92));
  ctx.beginPath(); ctx.ellipse(x, y, u, u * 0.3, Math.sin(f.a) * 0.5, 0, Math.PI * 2); ctx.fill();
}
const PUMPKIN_SPOTS = [[16.14, 11.12, 1.1], [16.2, 11.9, 0.8], [16.02, 12.1, 0.9], [6.25, 14.75, 1], [6.05, 14.35, 0.8], [14.2, 6.95, 0.9]];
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
    NEWLAND = false; const inside = insideIsland(x, y, 0.9); NEWLAND = true;
    if (inside && lakeD(x, y) > 1.35 && hf(x, y) > WATER_H + 0.2 && !trees.some(t => Math.hypot(t.i - x, t.j - y) < 0.5) && runwayD(x, y) > 0.6) {
      for (const t of trees) if (Math.hypot(t.i - x - 0.35, t.j - y - 0.35) < 0.62 || Math.hypot(t.i - x, t.j - y) < 0.6 || Math.hypot(t.i - x + 0.72, t.j - y + 0.83) < 0.2) t.yule = true; // in winter these make room for it
      return { i: x, j: y, h: hf(x, y) };
    }
  }
  return null;
})();
const LIGHT_COLS = [[255, 70, 60], [80, 220, 120], [255, 210, 80], [90, 160, 255]];
// (the bulbs themselves are part of the cabin; here they take turns to glow a little after dark)
function drawEaveLights() {
  if (!isNight()) return; const m = MARKS[0], now = performance.now(), u = BASE_S * cam.zoom, side = V[1] > 0 ? 1 : -1;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let q = 0; q <= 16; q += 2) { const [x, y] = P(m.i + 0.5 + lerp(-0.5, 0.55, q / 16), m.j + 0.5 + side * 0.492, m.h + 0.575 / ZU); glow(x, y, u * 0.06, LIGHT_COLS[(q / 2) % 4], 0.3 * (0.5 + 0.5 * Math.sin(now * 0.002 + q * 1.7))); }
  ctx.restore();
}
const SKATERS = [{ off: 0, coat: [200, 50, 50], hat: [240, 240, 240] }, { off: Math.PI * 0.9, coat: [60, 110, 200], hat: [230, 180, 60] }];
function skaterPos(sk, t) { const a = t * 0.00032 + sk.off; return [LAKE.cx + Math.cos(a) * LAKE.rx * 0.42, LAKE.cy + Math.sin(2 * a) * LAKE.ry * 0.28]; }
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
    if (XMAS) items.push([depthKey(XMAS.i, XMAS.j, XMAS.h) + bias, () => { drawXmasTree(XMAS); drawTwinkle(XMAS); }]);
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
  // northern lights on winter nights: upright rays side by side along three winding lines
  const au = GL.on ? 0 : auroraAmt(); // (the WebGL sky draws its own)
  if (au > 0.02) {
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const n = Math.ceil(W / 6), w = 6;
    const g = ctx.createLinearGradient(0, 0, 0, -1); const pink = auroraPink(t);
    for (const [q, c, r, a] of [[0, [220, 110, 160], [255, 170, 130], 0], [0.05, [120, 230, 150], [255, 150, 140], 0.3], [0.13, [60, 250, 150], [255, 90, 150], 0.5], [0.4, [50, 180, 190], [215, 75, 210], 0.2], [0.7, [140, 90, 230], [120, 80, 240], 0.09], [1, [140, 90, 230], [120, 80, 240], 0]]) g.addColorStop(q, rgba(lerp3(c, r, pink), a));
    ctx.fillStyle = g;
    for (let b = 0; b < 3; b++) for (let k = 0; k <= n; k++) {
      const x = k * w / H, q = x * 2.1 + b * 2.4 + t * 0.00003, bend = Math.sin(q) + 0.5 * Math.sin(q * 2.3 + 1 + t * 0.00005), base = H * (0.2 + 0.07 * b + 0.045 * bend);
      const ray = 0.5 + 0.28 * Math.sin(x * 23 + b * 5 + bend * 3 + t * 0.0003) + 0.22 * Math.sin(x * 51 + b * 2 - t * 0.0002), far = clamp(0.5 + 0.6 * Math.sin(x * 1.7 + b * 1.9 + t * 0.00004), 0, 1), a = au * ray * far * (0.62 - 0.14 * b); if (a < 0.02) continue;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(k * w, base); ctx.scale(1, H * (0.13 + 0.1 * ray)); ctx.fillRect(0, -1, w, 1); ctx.restore();
    }
    ctx.restore();
  }
  // shooting stars
  for (const sh of shooting) {
    const p = sh.t / 0.9, x = (sh.x + Math.cos(sh.a) * p * 0.25) * W, y = (sh.y + Math.sin(sh.a) * p * 0.25) * H, L = 60 * (1 - Math.abs(p - 0.5));
    const g = ctx.createLinearGradient(x, y, x - Math.cos(sh.a) * L, y - Math.sin(sh.a) * L); g.addColorStop(0, `rgba(255,255,240,${0.9 * night})`); g.addColorStop(1, "rgba(255,255,240,0)");
    ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(sh.a) * L, y - Math.sin(sh.a) * L); ctx.stroke();
  }
  drawSleighDust(t);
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
  const blockers = [...trees.map(t => [t.i, t.j]), ...MARKS.map(m => [m.i + 0.5, m.j + 0.5]), [XMAS.x, XMAS.y], [DOCK.x, DOCK.y]];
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
const CHIMNEY = (() => { const m = MARKS[0]; return { x: m.i + 0.78, y: m.j + 0.35, z0: m.h + 1.35, z1: m.h + 2.28 }; })();
const smoke = [];
function stepSmoke(dt) {
  if (Math.random() < dt * 2.2 && smoke.length < 20) smoke.push({ x: CHIMNEY.x, y: CHIMNEY.y, z: CHIMNEY.z1, t: 0, dx: (Math.random() - 0.5) * 0.1 });
  for (let k = smoke.length - 1; k >= 0; k--) { const p = smoke[k]; p.t += dt; p.z += dt * 0.45; p.x += dt * (0.12 + p.dx); p.y -= dt * 0.05; if (p.t > 4.5) smoke.splice(k, 1); }
}
function drawChimney() { for (const p of smoke) { const [x, y] = P(p.x, p.y, p.z), r = TW * cam.zoom * (0.06 + p.t * 0.05); ctx.fillStyle = rgba(lit([230, 232, 236]), 0.45 * (1 - p.t / 4.5)); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); } }
// one puff of smoke with a soft edge
function drawPuff(p) {
  const [x, y] = P(p.x, p.y, p.z), r = TW * cam.zoom * (0.09 + p.t * 0.075), c = lit([236, 238, 242]), g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, 0.6 * Math.min(1, p.t * 3) * (1 - p.t / 4.5))); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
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
// summer nights: paper lanterns set adrift. They circle in two rings at an even spacing, so they never bump into each
// other, and swing wide of the pier and the lily pads.
const LANTERNS = Array.from({ length: 9 }, (_, k) => ({ k, a: r2() * 6.28, r: r2(), sp: r2() }));
const lanternSize = () => smooth(0.62, 0.54, S.light); // they fade in as dusk falls
function lanternAt(l, t) {
  const outer = l.k < 6, a = (outer ? l.k / 6 : l.k / 3) * 6.2832 + t * (outer ? 0.00002 : -0.000026) + (l.r - 0.5) * 0.3, r = (outer ? 0.56 : 0.24) + 0.045 * Math.sin(t * 0.00013 + l.a);
  let x = LAKE.cx + Math.cos(a) * r * LAKE.rx, y = LAKE.cy + Math.sin(a) * r * LAKE.ry;
  const keep = (px, py, d) => { const ex = x - px, ey = y - py, q = Math.hypot(ex, ey) || 1; if (q < d) { const m = (d - q) * (d - q) / d + q; x = px + ex / q * Math.max(m, d * 0.8); y = py + ey / q * Math.max(m, d * 0.8); } };
  keep(DOCK.x + DOCK.ax * 0.95, DOCK.y + DOCK.ay * 0.95, 0.62); for (const q of POND_EDGE.pads) keep(q.x, q.y, 0.52);
  return [x, y, WATER_H + (0.012 + 0.008 * Math.sin(t * 0.0011 + l.a)) / ZU];
}
// a wooden float, a frame of thin sticks and paper walls, brightest low down where the candle stands
function makePondLantern(S2, k) {
  const n = k === 2 ? 6 : 4, rot = Math.PI / n, WOOD = [126, 82, 52], DARK = [84, 54, 38], hot = [[244, 194, 104], [240, 178, 116], [242, 204, 132]][k], cool = [[216, 122, 50], [208, 100, 64], [212, 144, 72]][k], H = k === 1 ? 0.2 : 0.17, z0 = 0.026, R = n === 4 ? 0.092 : 0.082, R1 = R * 1.1, at = u => lerp(R, R1, u), o = { flat: true, rot };
  for (const s of [-1, 1]) { S2.box(-0.1, 0.1, s * 0.056 - 0.012, s * 0.056 + 0.012, -0.014, 0.008, shadeC(WOOD, 1.1), 0.003); S2.box(s * 0.056 - 0.011, s * 0.056 + 0.011, -0.096, 0.096, 0.007, 0.02, shadeC(WOOD, 1.25), 0.003); }
  S2.lathe(0, 0, [[R + 0.018, 0.018], [R + 0.018, 0.03], [0, 0.03]], shadeC(WOOD, 1.12), n, o);
  // paper: rows of light, the middle ones warmest
  const N = 7; for (let q = 0; q < N; q++) { const u = q / N, v = (q + 1) / N, m = (u + v) / 2, f = smooth(0.1, 1, Math.abs(m - 0.24) * 1.3), c = mixC(hot, cool, f), prof = [[at(u), z0 + u * H], [at(v), z0 + v * H]]; S2.lit(() => { S2.lathe(0, 0, prof, c, n, o); for (let j = 0; j < n; j++) { const e = (g, i) => { const a = rot + g / n * 6.283185, r = prof[i][0] - 0.004; return [Math.cos(a) * r, Math.sin(a) * r, prof[i][1]]; }; S2.poly([e(j + 1, 0), e(j, 0), e(j, 1), e(j + 1, 1)], mixC(c, hot, 0.4)); } }, 0.9 - 0.25 * f); }
  for (let q = 0; q < n; q++) {
    const c = Math.cos(rot + q / n * 6.283185), d = Math.sin(rot + q / n * 6.283185), c2 = Math.cos(rot + (q + 1) / n * 6.283185), d2 = Math.sin(rot + (q + 1) / n * 6.283185), P3 = (e, f, u, out = 0.002) => [lerp(c, c2, f) * (at(u) + out) , lerp(d, d2, f) * (at(u) + out), z0 + u * H];
    S2.bar([c * (R + 0.002), d * (R + 0.002), 0.024], [c * (R1 + 0.003), d * (R1 + 0.003), z0 + H + 0.008], 0.0095, DARK, 0.008);
    for (const [u, w] of [[0.01, 0.009], [1, 0.0095]]) S2.bar(P3(0, 0, u), P3(0, 1, u), w, DARK); S2.lit(() => S2.bar(P3(0, 0, 0.62), P3(0, 1, 0.62), 0.0032, [190, 112, 58]), 0.55);
    // a red maple leaf brushed on every other wall
    if (n === 4 && q % 2 === k % 2) { const cx = (c + c2) / 2, cy = (d + d2) / 2, l = Math.hypot(c2 - c, d2 - d), sx = (c2 - c) / l, sy = (d2 - d) / l, half = LEAF_CUT.maple, pts = [...half, ...half.slice(1).reverse().map(([a, r]) => [-a, r])].map(([a, r]) => { const h = Math.sin(a) * r * 0.034, v = 0.4 * H + Math.cos(a) * r * 0.034, m = at(v / H) + 0.0035; return [cx * m + sx * h, cy * m + sy * h, z0 + v]; }), mid = [cx * (at(0.4) + 0.0035), cy * (at(0.4) + 0.0035), z0 + 0.4 * H]; S2.lit(() => pts.forEach((p, e) => S2.poly2([mid, p, pts[(e + 1) % pts.length]], [190, 48, 30])), 0.8); }
  }
  S2.lathe(0, 0, [[0.02, 0.028], [0.018, 0.075], [0, 0.076]], [250, 240, 220], 8); S2.lit(() => S2.ball(0, 0, 0.1, 0.011, 0.011, 0.024, [255, 236, 150], 8, 6));
}
function drawPondLantern(l, t) {
  const s = lanternSize(); if (s < 0.02) return; const [x, y, h] = lanternAt(l, t), k = l.k % 3;
  place3(model("pondlantern" + k, S2 => makePondLantern(S2, k)), x, y, h, l.a + t * 0.00004 * (l.k % 2 ? 1 : -1), s * (0.8 + 0.18 * l.sp), 0.035 * Math.sin(t * 0.0009 + l.a * 2), 0.035 * Math.cos(t * 0.0007 + l.a));
}
// its light on the water: a small warm pool, and the lantern's own image stretched below it
function drawLanternGlow(l, t) {
  const s = lanternSize(); if (s < 0.02) return; const [x, y] = lanternAt(l, t), [sx, sy, f] = P(x, y, WATER_H), u = SC * f * s, a = 0.93 + 0.07 * Math.sin(t * 0.0021 + l.a * 5);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(sx, sy, u * 0.32, [255, 160, 76], 0.24 * a);
  ctx.translate(sx + Math.sin(t * 0.0008 + l.a) * u * 0.008, sy + u * 0.13 * cosP); ctx.scale(0.4, 0.35 + 0.95 * cosP); glow(0, 0, u * 0.2, [255, 178, 92], 0.6 * a); ctx.restore();
}
const KITE = SNOWMAN ? { ...SNOWMAN } : null; // summer: the same open patch, so nothing hides the child
// autumn: a scarecrow and mushrooms
const SCARECROW = SNOWMAN ? { ...SNOWMAN } : null; // same open patch the snowman uses in winter
const MUSHROOMS = [];
for (const t of trees) if (t.h < 4.5 && r2() < 0.25) for (let q = 0; q < 3; q++) { const a = r2() * 6.28, r = 0.2 + r2() * 0.25, x = t.i + Math.cos(a) * r, y = t.j + Math.sin(a) * r; if (!t.gone && insideIsland(x, y, 0.95) && lakeD(x, y) > 1.3 && pathD(x, y) > 0.35) MUSHROOMS.push({ x, y, h: hf(x, y), s: 0.7 + r2() * 0.6, red: r2() < 0.6 }); }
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
    if (S.light < 0.62) for (const l of LANTERNS) { const [x, y] = lanternAt(l, t); items.push([depthKey(x, y, WATER_H) + 0.4, () => { drawLanternGlow(l, t); drawPondLantern(l, t); }]); }
    if (S.light > 0.55 && KITE) items.push([depthKey(KITE.x, KITE.y, KITE.h) + bias, () => { drawKiteKid(); drawKite3(t); drawKiteString(t); }]);
  }
  if (SEASON === "autumn") {
    if (SCARECROW) items.push([depthKey(SCARECROW.x, SCARECROW.y, SCARECROW.h) + bias, () => drawScarecrow(SCARECROW), SCARECROW]);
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
  warmAnimals(); placeTags();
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
