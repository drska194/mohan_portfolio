// ===== Portfolio effects, part 2: boot intro, particle name, 3D carousel, skills network, 3D robot, cursor trail =====
(function () {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canHover = window.matchMedia("(hover: hover)").matches;
    const isMobile = window.innerWidth < 720;

    // ---------- 1. AI boot intro ----------
    const boot = document.getElementById("boot");
    if (boot) {
        let seen = false;
        try { seen = sessionStorage.getItem("bootSeen") === "1"; } catch (e) {}
        if (seen || reduceMotion) {
            boot.remove();
        } else {
            try { sessionStorage.setItem("bootSeen", "1"); } catch (e) {}
            const lines = [
                "> loading neural_network.model ... ok",
                "> loading projects [5] ... ok",
                "> loading skills [30+] ... ok",
                "> connecting AI assistant ... ok",
                "> Mohan.AI ready"
            ];
            const log = boot.querySelector(".boot-log");
            const bar = boot.querySelector(".boot-bar span");
            const pct = boot.querySelector(".boot-pct");
            const total = 2000;
            const start = performance.now();
            let shown = 0;
            function step(now) {
                const p = Math.min((now - start) / total, 1);
                bar.style.width = (p * 100) + "%";
                pct.textContent = Math.round(p * 100) + "%";
                const want = Math.floor(p * lines.length + 0.2);
                while (shown < Math.min(want, lines.length)) {
                    const d = document.createElement("div");
                    d.textContent = lines[shown++];
                    log.appendChild(d);
                }
                if (p < 1) requestAnimationFrame(step);
                else setTimeout(() => { boot.classList.add("done"); setTimeout(() => boot.remove(), 700); }, 250);
            }
            requestAnimationFrame(step);
        }
    }

    // ---------- 2. Particle name ----------
    const h1 = document.querySelector(".hero h1");
    if (h1 && !isMobile && !reduceMotion) {
        const cvs = document.createElement("canvas");
        cvs.className = "name-particles";
        h1.appendChild(cvs);
        h1.classList.add("particle-on");
        const ctx = cvs.getContext("2d");
        let parts = [];
        let mx = -9999, my = -9999;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        function build() {
            const rect = h1.getBoundingClientRect();
            const w = Math.ceil(rect.width) + 40, h = Math.ceil(rect.height) + 40;
            cvs.width = w * dpr; cvs.height = h * dpr;
            cvs.style.width = w + "px"; cvs.style.height = h + "px";
            const off = document.createElement("canvas");
            off.width = w; off.height = h;
            const o = off.getContext("2d");
            const cs = getComputedStyle(h1);
            o.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
            o.textBaseline = "middle";
            o.fillStyle = "#fff";
            const pre = "Hi, I'm ";
            o.fillText(pre, 20, h / 2);
            const preW = o.measureText(pre).width;
            o.fillStyle = "#f00";
            o.fillText("Mohan Rayapati", 20 + preW, h / 2);
            const data = o.getImageData(0, 0, w, h).data;
            const gap = 3;
            const old = parts;
            parts = [];
            for (let y = 0; y < h; y += gap) {
                for (let x = 0; x < w; x += gap) {
                    const i = (y * w + x) * 4;
                    if (data[i + 3] > 128) {
                        const isName = data[i + 1] < 100;
                        const prev = old[parts.length];
                        parts.push({
                            hx: x, hy: y,
                            x: prev ? prev.x : Math.random() * w,
                            y: prev ? prev.y : Math.random() * h,
                            vx: 0, vy: 0, name: isName, nx: x / w
                        });
                    }
                }
            }
        }
        h1.addEventListener("mousemove", (e) => {
            const r = cvs.getBoundingClientRect();
            mx = e.clientX - r.left; my = e.clientY - r.top;
        });
        h1.addEventListener("mouseleave", () => { mx = my = -9999; });
        function draw() {
            requestAnimationFrame(draw);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, cvs.width, cvs.height);
            for (const p of parts) {
                const dx = p.x - mx, dy = p.y - my;
                const d2 = dx * dx + dy * dy;
                if (d2 < 3600) {
                    const f = (3600 - d2) / 3600 * 3;
                    const d = Math.sqrt(d2) || 1;
                    p.vx += dx / d * f; p.vy += dy / d * f;
                }
                p.vx += (p.hx - p.x) * 0.06; p.vy += (p.hy - p.y) * 0.06;
                p.vx *= 0.82; p.vy *= 0.82;
                p.x += p.vx; p.y += p.vy;
                if (p.name) {
                    const t = p.nx;
                    ctx.fillStyle = "rgb(" + Math.round(167 - 133 * t) + "," + Math.round(139 + 72 * t) + "," + Math.round(250 - 12 * t) + ")";
                } else {
                    ctx.fillStyle = "#e5e7eb";
                }
                ctx.fillRect(p.x, p.y, 2.2, 2.2);
            }
        }
        const go = () => { build(); draw(); };
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
        let rt;
        window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 200); });
    }

    // ---------- 3. 3D project carousel ----------
    const projGrid = document.querySelector("#projects .grid");
    if (projGrid && window.innerWidth > 900) {
        const cards = Array.from(projGrid.children);
        const n = cards.length;
        const wrap = document.createElement("div");
        wrap.className = "carousel";
        wrap.innerHTML = '<div class="ring"></div><div class="car-nav"><button class="car-prev" aria-label="Previous project">‹</button><span class="car-dots"></span><button class="car-next" aria-label="Next project">›</button></div>';
        projGrid.replaceWith(wrap);
        const ring = wrap.querySelector(".ring");
        const dots = wrap.querySelector(".car-dots");
        const radius = Math.round(200 / Math.tan(Math.PI / n));
        const slides = cards.map((c, i) => {
            const s = document.createElement("div");
            s.className = "slide";
            s.appendChild(c);
            ring.appendChild(s);
            const dot = document.createElement("button");
            dot.setAttribute("aria-label", "Show project " + (i + 1));
            dot.addEventListener("click", () => { idx = i; update(); resetAuto(); });
            dots.appendChild(dot);
            return s;
        });
        let idx = 0;
        function update() {
            const step = 360 / n;
            ring.style.transform = "translateZ(" + (-radius) + "px) rotateY(" + (-idx * step) + "deg)";
            slides.forEach((s, i) => {
                s.style.transform = "rotateY(" + (i * step) + "deg) translateZ(" + radius + "px)";
                const k = ((i - idx) % n + n) % n;
                s.classList.toggle("front", k === 0);
            });
            Array.from(dots.children).forEach((d, i) => d.classList.toggle("on", ((idx % n) + n) % n === i));
        }
        wrap.querySelector(".car-prev").addEventListener("click", () => { idx--; update(); resetAuto(); });
        wrap.querySelector(".car-next").addEventListener("click", () => { idx++; update(); resetAuto(); });
        let auto;
        function resetAuto() {
            clearInterval(auto);
            if (!reduceMotion) auto = setInterval(() => { idx++; update(); }, 5000);
        }
        wrap.addEventListener("mouseenter", () => clearInterval(auto));
        wrap.addEventListener("mouseleave", resetAuto);
        update();
        resetAuto();
    }

    // ---------- 4. Skills neural network ----------
    const skillsSection = document.getElementById("skills");
    if (skillsSection) {
        const projects = ["AI Trading Bot", "DRSKA Pipeline", "Fades Sales App", "QR Digital Menu", "Temple City App"];
        const skills = [
            ["Python", [0]],
            ["AI & Machine Learning", [0, 1]],
            ["AI Automation", [1, 2]],
            ["Chatbots & AI Agents", [1]],
            ["Data Analysis", [0, 2]],
            ["Business Analysis", [1, 2]],
            ["WhatsApp Integration", [1, 2]],
            ["Google Sheets", [2, 3]],
            ["HTML & CSS", [3]],
            ["Flutter & Dart", [4]],
            ["GetX & REST APIs", [4]],
            ["Git & GitHub", [3, 4]]
        ];
        const W = 900, H = 520, cx = W / 2, cy = H / 2;
        const pPos = projects.map((_, i) => {
            const a = -Math.PI / 2 + i * 2 * Math.PI / projects.length;
            return [cx + Math.cos(a) * 120, cy + Math.sin(a) * 105];
        });
        const sPos = skills.map((_, i) => {
            const a = -Math.PI / 2 + (i + 0.5) * 2 * Math.PI / skills.length;
            return [cx + Math.cos(a) * 300, cy + Math.sin(a) * 210];
        });
        let svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Network showing which skills are used in which projects">';
        skills.forEach(([, ps], si) => ps.forEach((pi) => {
            svg += '<line class="edge" data-s="' + si + '" data-p="' + pi + '" x1="' + sPos[si][0] + '" y1="' + sPos[si][1] + '" x2="' + pPos[pi][0] + '" y2="' + pPos[pi][1] + '"/>';
        }));
        projects.forEach((p, i) => {
            svg += '<g class="node proj" data-p="' + i + '" transform="translate(' + pPos[i][0] + "," + pPos[i][1] + ')"><circle r="9"/><text y="-16">' + p + "</text></g>";
        });
        skills.forEach(([s], i) => {
            const anchor = sPos[i][0] < cx - 20 ? "end" : sPos[i][0] > cx + 20 ? "start" : "middle";
            const tx = anchor === "end" ? -12 : anchor === "start" ? 12 : 0;
            const ty = anchor === "middle" ? (sPos[i][1] < cy ? -14 : 22) : 5;
            svg += '<g class="node skill" data-s="' + i + '" transform="translate(' + sPos[i][0] + "," + sPos[i][1] + ')"><circle r="6"/><text x="' + tx + '" y="' + ty + '" text-anchor="' + anchor + '">' + s + "</text></g>";
        });
        svg += "</svg>";
        const net = document.createElement("div");
        net.className = "skill-net";
        net.innerHTML = '<h3>How my skills connect to my projects</h3><p class="hint">Hover over a skill or project to see the connections.</p>' + svg;
        skillsSection.appendChild(net);
        const root = net.querySelector("svg");
        function light(kind, id) {
            root.classList.add("focus");
            root.querySelectorAll(".edge").forEach((e) => {
                const on = e.dataset[kind] === String(id);
                e.classList.toggle("on", on);
                if (on) {
                    root.querySelector('.proj[data-p="' + e.dataset.p + '"]').classList.add("on");
                    root.querySelector('.skill[data-s="' + e.dataset.s + '"]').classList.add("on");
                }
            });
        }
        function clear() {
            root.classList.remove("focus");
            root.querySelectorAll(".on").forEach((el) => el.classList.remove("on"));
        }
        root.querySelectorAll(".skill").forEach((g) => {
            g.addEventListener("mouseenter", () => { clear(); light("s", g.dataset.s); });
            g.addEventListener("click", () => { clear(); light("s", g.dataset.s); });
        });
        root.querySelectorAll(".proj").forEach((g) => {
            g.addEventListener("mouseenter", () => { clear(); light("p", g.dataset.p); });
            g.addEventListener("click", () => { clear(); light("p", g.dataset.p); });
        });
        root.addEventListener("mouseleave", clear);
    }

    // ---------- 5. 3D AI robot (assistant avatar) ----------
    const askBtn = document.querySelector(".ask-btn");
    if (askBtn && window.THREE) {
        const holder = document.createElement("div");
        holder.className = "robot";
        holder.title = "Chat with Mohan's AI assistant";
        holder.innerHTML = '<canvas></canvas><div class="robot-tip">Hi, I am Mohan&#39;s AI assistant</div>';
        document.querySelector(".ask").prepend(holder);
        holder.addEventListener("click", () => askBtn.click());

        const size = 140;
        const rc = holder.querySelector("canvas");
        const rr = new THREE.WebGLRenderer({ canvas: rc, antialias: true, alpha: true });
        rr.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        rr.setSize(size, size);
        rr.outputEncoding = THREE.sRGBEncoding;
        const rs = new THREE.Scene();
        const rcam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
        rcam.position.set(0, 0.1, 8.4);

        // Calm studio lighting: warm key light, soft fill, cool rim
        rs.add(new THREE.AmbientLight(0xffffff, 0.45));
        const key = new THREE.DirectionalLight(0xfff4e0, 1.2); key.position.set(3, 4, 6); rs.add(key);
        const fill = new THREE.DirectionalLight(0xffffff, 0.35); fill.position.set(-4, 0, 4); rs.add(fill);
        const rim = new THREE.PointLight(0x22d3ee, 0.7); rim.position.set(-3, 2, -3); rs.add(rim);

        const robot = new THREE.Group();
        rs.add(robot);

        // Pearl-white glossy shell with gold details and a dark glass visor
        const pearl = new THREE.MeshPhysicalMaterial({ color: 0xf8f6ff, metalness: 0.05, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 });
        const gold = new THREE.MeshStandardMaterial({ color: 0xe6c36a, metalness: 0.55, roughness: 0.28, emissive: 0x3a2a00, emissiveIntensity: 0.35 });
        const visorMat = new THREE.MeshPhysicalMaterial({ color: 0x06040f, metalness: 0.3, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide });
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffe2a8 });

        const head = new THREE.Mesh(new THREE.SphereGeometry(1.25, 48, 48), pearl);
        head.scale.set(1.15, 1, 1);
        robot.add(head);
        const visor = new THREE.Mesh(new THREE.SphereGeometry(1.27, 48, 24, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.5, 1.0), visorMat);
        visor.scale.set(1.15, 1, 1);
        robot.add(visor);
        const eyeGeo = new THREE.SphereGeometry(0.13, 20, 20);
        const eyeL = new THREE.Mesh(eyeGeo, eyeMat); eyeL.scale.set(1.7, 0.7, 0.5); eyeL.position.set(-0.4, 0.05, 1.24); robot.add(eyeL);
        const eyeR = new THREE.Mesh(eyeGeo, eyeMat); eyeR.scale.set(1.7, 0.7, 0.5); eyeR.position.set(0.4, 0.05, 1.24); robot.add(eyeR);
        const earGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.14, 32);
        const earL = new THREE.Mesh(earGeo, gold); earL.rotation.z = Math.PI / 2; earL.position.set(-1.45, 0, 0); robot.add(earL);
        const earR = earL.clone(); earR.position.x = 1.45; robot.add(earR);
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.07, 16, 48), gold); collar.rotation.x = Math.PI / 2; collar.position.y = -1.12; robot.add(collar);
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), gold); stick.position.set(0, 1.45, 0); robot.add(stick);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 20), eyeMat); bulb.position.set(0, 1.75, 0); robot.add(bulb);

        // Slow golden aura ring behind the head
        const aura = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.018, 8, 96), new THREE.MeshBasicMaterial({ color: 0xe6c36a, transparent: true, opacity: 0.55 }));
        aura.position.z = -0.6;
        rs.add(aura);

        let tx = 0, ty = 0;
        window.addEventListener("mousemove", (e) => {
            const r = rc.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            tx = Math.max(-0.55, Math.min(0.55, dx / 600));
            ty = Math.max(-0.35, Math.min(0.35, dy / 600));
        });
        const rclock = new THREE.Clock();
        function rloop() {
            requestAnimationFrame(rloop);
            const t = rclock.getElapsedTime();
            // Calm, smooth movement
            robot.rotation.y += (tx - robot.rotation.y) * 0.04;
            robot.rotation.x += (ty - robot.rotation.x) * 0.04;
            robot.position.y = Math.sin(t * 1.1) * 0.06;
            const blink = (t % 5.5) < 0.14 ? 0.12 : 1;
            eyeL.scale.y = eyeR.scale.y = 0.7 * blink;
            const breathe = 0.72 + Math.sin(t * 1.4) * 0.08;
            eyeMat.color.setHSL(0.11, 1, breathe);
            aura.rotation.z = t * 0.15;
            aura.material.opacity = 0.4 + Math.sin(t * 1.4) * 0.15;
            rr.render(rs, rcam);
        }
        rloop();
    }

    // ---------- 6. Glowing cursor trail ----------
    if (canHover && !reduceMotion) {
        const tc = document.createElement("canvas");
        tc.className = "cursor-trail";
        document.body.appendChild(tc);
        const tctx = tc.getContext("2d");
        function size() { tc.width = window.innerWidth; tc.height = window.innerHeight; }
        size();
        window.addEventListener("resize", size);
        const dots = [];
        window.addEventListener("mousemove", (e) => {
            dots.push({ x: e.clientX, y: e.clientY, life: 1, hue: Math.random() < 0.5 ? "167,139,250" : "34,211,238" });
            if (dots.length > 60) dots.shift();
        });
        function trail() {
            requestAnimationFrame(trail);
            tctx.clearRect(0, 0, tc.width, tc.height);
            for (let i = dots.length - 1; i >= 0; i--) {
                const d = dots[i];
                d.life -= 0.035;
                if (d.life <= 0) { dots.splice(i, 1); continue; }
                const r = 10 * d.life;
                const g = tctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, r);
                g.addColorStop(0, "rgba(" + d.hue + "," + (0.55 * d.life) + ")");
                g.addColorStop(1, "rgba(" + d.hue + ",0)");
                tctx.fillStyle = g;
                tctx.beginPath();
                tctx.arc(d.x, d.y, r, 0, Math.PI * 2);
                tctx.fill();
            }
        }
        trail();
    }
})();
