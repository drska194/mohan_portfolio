// ===== Portfolio effects: typing headline, stats, scroll reveal, 3D tilt cards, 3D photo, assistant =====
(function () {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canHover = window.matchMedia("(hover: hover)").matches;

    // ---------- 1. Typing headline ----------
    const tag = document.querySelector(".hero .tag");
    if (tag) {
        const roles = ["AI Business Development", "Software Engineer", "AI Automation", "Mobile App Developer", "Business Analyst"];
        tag.innerHTML = '<span class="typed"></span><span class="caret">|</span>';
        const out = tag.querySelector(".typed");
        let r = 0, i = 0, deleting = false;
        function tick() {
            const word = roles[r];
            out.textContent = word.slice(0, i);
            if (!deleting && i < word.length) { i++; setTimeout(tick, 70); }
            else if (!deleting) { deleting = true; setTimeout(tick, 1600); }
            else if (i > 0) { i--; setTimeout(tick, 35); }
            else { deleting = false; r = (r + 1) % roles.length; setTimeout(tick, 300); }
        }
        if (reduceMotion) out.textContent = roles.join(" | "); else tick();
    }

    // ---------- 2. Animated stats bar ----------
    const hero = document.querySelector(".hero");
    if (hero) {
        const stats = document.createElement("section");
        stats.className = "stats reveal";
        stats.innerHTML = [
            ["5", "+", "Projects Built"],
            ["4", "", "Professional Roles"],
            ["30", "+", "Technical & Business Skills"],
            ["1", "", "App on Google Play"]
        ].map(([n, s, label]) =>
            '<div class="stat"><div class="num"><span class="count" data-to="' + n + '">0</span>' + s + '</div><div class="label">' + label + "</div></div>"
        ).join("");
        hero.insertAdjacentElement("afterend", stats);
    }
    function runCount(el) {
        const to = parseInt(el.dataset.to, 10);
        const start = performance.now();
        const dur = 1400;
        function step(now) {
            const p = Math.min((now - start) / dur, 1);
            el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    // ---------- 3. Scroll reveal ----------
    document.querySelectorAll(".section, .card, .timeline-item, .edu-item").forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.classList.add("in");
            e.target.querySelectorAll(".count").forEach((c) => { if (!c.dataset.done) { c.dataset.done = 1; runCount(c); } });
            io.unobserve(e.target);
        });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

    // ---------- 4. 3D tilt cards ----------
    function addTilt(el, max) {
        if (!canHover || reduceMotion) return;
        el.classList.add("tilt");
        el.addEventListener("mousemove", (e) => {
            const r = el.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            el.style.transform = "perspective(800px) rotateX(" + (-y * max) + "deg) rotateY(" + (x * max) + "deg) translateY(-4px)";
            el.style.setProperty("--gx", (x + 0.5) * 100 + "%");
            el.style.setProperty("--gy", (y + 0.5) * 100 + "%");
        });
        el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    }
    document.querySelectorAll(".card").forEach((c) => addTilt(c, 10));

    // ---------- 5. 3D photo frame ----------
    const photo = document.querySelector(".hero-photo");
    if (photo) {
        photo.classList.add("frame3d");
        addTilt(photo, 14);
    }

    // ---------- 6. "Ask about Mohan" assistant ----------
    const KB = [
        { k: ["project", "built", "build", "portfolio", "work on"], a: "Mohan has built 5 main projects: an AI Trading Bot with risk controls (MetaTrader 5 demo), the DRSKA AI Automation Pipeline, the Fades Sales App (daily sales reports, barber performance, gift cards), a QR Digital Menu for a cafe, and the Temple City Flutter app on Google Play." },
        { k: ["experience", "job", "role", "worked", "career", "company"], a: "Mohan is AI Business Development Manager at Fades Hair Studio, London (Jul 2026 to now). Before that: AI Business Development Intern with Springpod and The University of Law, SDE Intern at Bluestock Fintech, and Software Engineer (Mobile & Web Applications) at Techland IT Solutions, Hyderabad." },
        { k: ["fades", "barber", "business development", "ai business"], a: "At Fades Hair Studio, Mohan finds where AI can improve the business, selects and integrates AI tools (Booksy, Loyverse POS, WhatsApp), builds automation like the DRSKA pipeline and the sales app, runs competitor and SWOT analysis, and supports the expansion to a new site in Stanmore." },
        { k: ["skill", "know", "tech", "stack", "language"], a: "Key skills: AI business development, business analysis (competitor, SWOT, 5 Whys), AI and machine learning fundamentals, AI chatbots and automation, Python, SQL, Excel, Flutter and Dart, GetX, REST APIs, HTML, CSS and Git." },
        { k: ["flutter", "mobile", "app", "android", "ios", "dart"], a: "Mohan builds cross-platform mobile apps for Android and iOS with Flutter and Dart, using GetX for state management, routing and dependency injection, REST APIs, and Material Design. He has published the Temple City app on Google Play." },
        { k: ["trading", "bot", "forex", "metatrader"], a: "The ICC Gold Trading Bot is a Python app that trades gold on a MetaTrader 5 demo account using the ICC strategy across 4H, 1H and 15M charts. It has strict risk rules (1% risk per trade, 2:1 minimum reward-to-risk, daily limits, a news filter and a demo-only guard), a backtesting engine, automated tests and a Flask dashboard." },
        { k: ["sales", "report", "performance", "till", "commission", "loyverse", "hair consultation", "hairstyle"], a: "The Fades Sales App is a live system Mohan built for Fades Hair Studio on Cloudflare Workers. It has a till for the front desk, a PIN-protected manager dashboard, an automatic daily register, barber performance, a commission calculator, expenses and profit tracking, PDF reports, loyalty offers, Loyverse POS sync, and an AI Hair Consultation that creates hairstyle previews with Cloudflare Workers AI." },
        { k: ["drska", "automation", "pipeline"], a: "DRSKA is Mohan's AI automation pipeline, with Claude AI as its decision engine. It posts daily social media content, sends client messages from Booksy bookings, replies to Google reviews and delivers the daily sales report." },
        { k: ["study", "education", "degree", "university", "msc", "btech", "college"], a: "Mohan is studying an MSc in Artificial Intelligence for Business at The University of Law, London (2026 to 2028). He holds a B.Tech in Computer Science and Engineering (AI) and a Diploma in Mechanical Engineering." },
        { k: ["contact", "email", "phone", "reach", "hire", "linkedin"], a: "You can reach Mohan at rayapatimohan244@gmail.com or +44 7344 720750, or on LinkedIn. He is open to business development, AI and automation, software engineering and data roles." },
        { k: ["cv", "resume"], a: "You can view or download Mohan's CV from the buttons at the top of this page." },
        { k: ["available", "looking", "open to", "internship", "graduate"], a: "Mohan is open to business development, AI and automation, software engineering and data roles, including internships, graduate roles, part-time and freelance work." },
        { k: ["hi", "hello", "hey"], a: "Hi! I can tell you about Mohan's projects, experience, skills, education or how to contact him." }
    ];
    function answer(q) {
        const t = " " + q.toLowerCase() + " ";
        let best = null, score = 0;
        KB.forEach((item) => {
            const s = item.k.reduce((n, w) => n + (t.includes(w) ? w.length : 0), 0);
            if (s > score) { score = s; best = item; }
        });
        return best ? best.a : "I'm not sure about that one. Try asking about Mohan's projects, experience, skills, education or contact details.";
    }

    const bot = document.createElement("div");
    bot.className = "ask";
    bot.innerHTML =
        '<button class="ask-btn" aria-label="Ask about Mohan">💬 Ask about Mohan</button>' +
        '<div class="ask-panel" hidden>' +
        '<div class="ask-head"><span>Ask about Mohan</span><button class="ask-close" aria-label="Close">×</button></div>' +
        '<div class="ask-log"></div>' +
        '<div class="ask-chips"><button>Projects</button><button>Experience</button><button>Skills</button><button>Contact</button></div>' +
        '<form class="ask-form"><input type="text" placeholder="Ask a question..." aria-label="Your question"><button type="submit">Send</button></form>' +
        "</div>";
    document.body.appendChild(bot);
    const panel = bot.querySelector(".ask-panel");
    const log = bot.querySelector(".ask-log");
    const input = bot.querySelector("input");
    function say(text, who) {
        const m = document.createElement("div");
        m.className = "msg " + who;
        m.textContent = text;
        log.appendChild(m);
        log.scrollTop = log.scrollHeight;
    }
    function ask(q) {
        if (!q.trim()) return;
        say(q, "me");
        setTimeout(() => say(answer(q), "bot"), 350);
    }
    bot.querySelector(".ask-btn").addEventListener("click", () => {
        panel.hidden = !panel.hidden;
        if (!panel.hidden && !log.children.length) say("Hi! Ask me anything about Mohan's projects, experience, skills or education.", "bot");
        if (!panel.hidden) input.focus();
    });
    bot.querySelector(".ask-close").addEventListener("click", () => { panel.hidden = true; });
    bot.querySelectorAll(".ask-chips button").forEach((b) => b.addEventListener("click", () => ask(b.textContent)));
    bot.querySelector(".ask-form").addEventListener("submit", (e) => { e.preventDefault(); ask(input.value); input.value = ""; });
})();
