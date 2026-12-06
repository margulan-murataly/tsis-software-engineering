/* =========================================================
   Margulan Murataly — personal site
   ========================================================= */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover)").matches;
  const root = document.documentElement;
  const css = (v) => getComputedStyle(root).getPropertyValue(v).trim();

  /* ---------- Always start at the top ---------- */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  scrollTo(0, 0);
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").length < 2) return;
    const target = document.querySelector(a.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  });

  /* ---------- Theme ---------- */
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;
  const toggleTheme = () => {
    root.dataset.theme = root.dataset.theme === "night" ? "paper" : "night";
    localStorage.setItem("theme", root.dataset.theme);
    field.recolor();
    portrait.draw();
  };
  $("#themeToggle").addEventListener("click", toggleTheme);

  /* ---------- Toast ---------- */
  let toastT;
  const toast = (msg) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("is-on"), 2200);
  };

  /* ---------- Language (EN / KK / RU) ---------- */
  const LANGS = ["en", "kk", "ru"];
  const savedLang = localStorage.getItem("lang");
  let lang = LANGS.includes(savedLang) ? savedLang : "en";
  const t = (k) => (window.I18N[lang] && window.I18N[lang][k]) ?? window.I18N.en[k] ?? k;

  const applyLang = () => {
    root.lang = lang;
    document.title = t("meta.title");
    $$("[data-i18n]").forEach((el) => {
      const v = t(el.dataset.i18n);
      if (el.hasAttribute("data-scramble")) {
        el._scr = (el._scr || 0) + 1; // cancel any running scramble
        el.dataset.text = v;
        el.textContent = v;
      } else el.innerHTML = v;
    });
    $$("[data-i18n-desc]").forEach((el) => (el.dataset.desc = t(el.dataset.i18nDesc)));
    $$("[data-i18n-placeholder]").forEach((el) => (el.placeholder = t(el.dataset.i18nPlaceholder)));
    $$(".lang__btn").forEach((b) => b.classList.toggle("is-active", b.dataset.lang === lang));
    splitAbout();
    if (!cmd.hidden) render();
    sizeTimeline();
    onScroll();
  };

  /* Flags for the cartoon pop */
  const FLAGS = {
    en: `<svg viewBox="0 0 60 30"><clipPath id="ukS"><path d="M0,0 v30 h60 v-30 z"/></clipPath><clipPath id="ukT"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath><g clip-path="url(#ukS)"><path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#ukT)" stroke="#C8102E" stroke-width="4"/><path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></g></svg>`,
    ru: `<svg viewBox="0 0 9 6"><rect width="9" height="2" fill="#fff"/><rect y="2" width="9" height="2" fill="#0039A6"/><rect y="4" width="9" height="2" fill="#D52B1E"/></svg>`,
    kk: (() => {
      let rays = "";
      for (let i = 0; i < 32; i++) rays += `<polygon points="300,48 305.5,76 294.5,76" transform="rotate(${(i * 360) / 32} 300 128)"/>`;
      let orn = "";
      for (let i = 0; i < 6; i++) orn += `<use href="#horn" x="14" y="${16 + i * 46}" width="52" height="32"/>`;
      return `<svg viewBox="0 0 600 300"><rect width="600" height="300" fill="#00AFCA"/>
        <g fill="#FEC50C" stroke="#FEC50C" color="#FEC50C">${orn}${rays}<circle cx="300" cy="128" r="44"/>
        <path d="M300 214 C268 196 226 190 176 200 C222 208 252 218 270 232 C238 226 210 228 192 238 C236 240 268 246 300 254 C332 246 364 240 408 238 C390 228 362 226 330 232 C348 218 378 208 424 200 C374 190 332 196 300 214Z"/></g></svg>`;
    })(),
  };

  let switching = false;
  const setLang = (next) => {
    if (next === lang || switching || !LANGS.includes(next)) return;
    localStorage.setItem("lang", next);
    if (reduce) { lang = next; applyLang(); return; }
    switching = true;
    const pop = $("#flagPop");
    $("#flagCard").innerHTML = FLAGS[next];
    pop.classList.remove("is-on");
    void pop.offsetWidth; // restart the animation
    pop.classList.add("is-on");
    // swap the text while the flag covers the screen centre
    setTimeout(() => {
      lang = next;
      applyLang();
      $$(".sec-head h2[data-scramble]").forEach((h) => {
        const r = h.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) scramble(h, 600);
      });
    }, 620);
    setTimeout(() => { pop.classList.remove("is-on"); switching = false; }, 1650);
  };
  $$(".lang__btn").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));

  /* ---------- Text scramble ---------- */
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz#%&*+=<>/ӘҒҚҢӨҰҮІ";
  const scramble = (el, duration = 1000) => {
    if (reduce) return;
    const final = el.dataset.text || (el.dataset.text = el.textContent);
    const id = (el._scr = (el._scr || 0) + 1);
    const start = performance.now();
    const tick = (now) => {
      if (el._scr !== id) return;
      const p = Math.min((now - start) / duration, 1);
      const reveal = Math.floor(p * final.length);
      let out = "";
      for (let i = 0; i < final.length; i++) {
        if (i < reveal || final[i] === " ") out += final[i];
        else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* ---------- Preloader ---------- */
  const count = $("#count");
  const t0 = performance.now();
  const LOAD = reduce ? 200 : 1500;
  const load = (now) => {
    const p = Math.min((now - t0) / LOAD, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    count.textContent = String(Math.round(eased * 100)).padStart(3, "0");
    if (p < 1) return requestAnimationFrame(load);
    setTimeout(() => {
      document.body.classList.remove("is-loading");
      document.body.classList.add("is-loaded");
      $$(".hero__name [data-scramble]").forEach((el, i) => setTimeout(() => scramble(el, 1200), i * 180));
    }, 150);
  };
  requestAnimationFrame(load);

  /* ---------- Clock (Almaty) & progress ---------- */
  const clock = $("#clock");
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Almaty", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const tickClock = () => (clock.textContent = fmt.format(new Date()));
  tickClock();
  setInterval(tickClock, 1000);
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Cursor ---------- */
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, active: false };
  const cursor = $("#cursor");
  const cpos = { x: mouse.x, y: mouse.y };
  addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; });
  if (fine) {
    const loop = () => {
      cpos.x += (mouse.x - cpos.x) * 0.22;
      cpos.y += (mouse.y - cpos.y) * 0.22;
      cursor.style.transform = `translate(${cpos.x}px, ${cpos.y}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("pointerover", (e) => {
      cursor.classList.toggle("is-hover", !!e.target.closest("a, button, .cell, .stop"));
    });
  }

  /* ---------- Magnetic elements ---------- */
  if (fine && !reduce) {
    $$("[data-magnetic]").forEach((el) => {
      el.style.transition = "transform .5s cubic-bezier(.16,1,.3,1)";
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.3}px, ${dy * 0.3}px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      const h = en.target.querySelector("[data-scramble]");
      if (h) scramble(h, 700);
      io.unobserve(en.target);
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(el);
  });
  // Section headers that aren't .reveal (timeline)
  const io2 = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { scramble($("[data-scramble]", en.target), 700); io2.unobserve(en.target); }
  }), { threshold: 0.5 });
  io2.observe($(".sec-head--abs"));

  /* ---------- About: words light up while scrolling ---------- */
  const about = $("#aboutText");
  let words = [];
  function splitAbout() {
    about.innerHTML = about.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span> `).join("");
    words = $$(".w", about);
  }
  splitAbout();

  /* ---------- Skill level dots ---------- */
  $$(".cell").forEach((c) => {
    const lvl = +c.dataset.level || 0;
    $(".cell__lvl", c).innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${i < lvl ? "f" : ""}"></i>`).join("");
  });

  /* ---------- Project hover preview ---------- */
  const preview = $("#preview");
  const pInner = $(".preview__inner", preview);
  const ppos = { x: 0, y: 0 };
  if (fine) {
    $$(".project").forEach((p, i) => {
      p.addEventListener("pointerenter", () => {
        pInner.style.background = `radial-gradient(circle at 30% 20%, ${p.dataset.color}, #0c0b09 130%)`;
        $(".preview__num", pInner).textContent = String(i + 1).padStart(2, "0");
        $(".preview__desc", pInner).textContent = p.dataset.desc || "";
        preview.classList.add("is-on");
      });
      p.addEventListener("pointerleave", () => preview.classList.remove("is-on"));
    });
    const follow = () => {
      ppos.x += (mouse.x + 40 - ppos.x) * 0.12;
      ppos.y += (mouse.y - ppos.y) * 0.12;
      preview.style.transform = `translate(${ppos.x + 160}px, ${ppos.y}px)`;
      requestAnimationFrame(follow);
    };
    follow();
  }

  /* ---------- Horizontal timeline ---------- */
  const tl = $("#path");
  const track = $("#track");
  const tlBar = $("#tlProgress");
  const isWide = () => innerWidth > 860;
  function sizeTimeline() {
    if (!isWide()) { tl.style.height = ""; return; }
    const dist = track.scrollWidth - innerWidth;
    tl.style.height = `${dist + innerHeight}px`;
  }

  /* ---------- Scroll handler ---------- */
  const progress = $("#progress");
  const index = $(".index");
  const navLinks = $$(".index a");
  const sections = navLinks.map((a) => $(a.getAttribute("href")));
  function onScroll() {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.textContent = String(Math.round((y / max) * 100)).padStart(3, "0");
    index.classList.toggle("is-visible", y > innerHeight * 0.7);

    // active section
    let active = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.45) active = i; });
    navLinks.forEach((a, i) => a.classList.toggle("is-active", i === active && y > innerHeight * 0.7));
    if (isWide() && sections[active].id === "path") index.classList.remove("is-visible");

    // about words
    const r = about.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3), 0), 1);
    const lit = Math.floor(p * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < lit));

    // timeline
    if (isWide()) {
      const tr = tl.getBoundingClientRect();
      const dist = track.scrollWidth - innerWidth;
      const tp = Math.min(Math.max(-tr.top / (tr.height - innerHeight), 0), 1);
      track.style.transform = `translateX(${-tp * dist}px)`;
      tlBar.style.transform = `scaleX(${tp})`;
    }

    field.visible = y < innerHeight * 1.1;
  }

  /* ---------- Hero flow field ---------- */
  const field = (() => {
    const cv = $("#field");
    const ctx = cv.getContext("2d");
    let w, h, dpr, parts = [], bg, fg, accent, t = 0;
    const api = { visible: true };

    const hexToRgb = (hex) => {
      const m = hex.replace("#", "").match(/.{2}/g);
      return m ? m.map((x) => parseInt(x, 16)) : [0, 0, 0];
    };
    api.recolor = () => {
      bg = hexToRgb(css("--bg"));
      fg = css("--fg");
      accent = css("--accent");
      ctx.fillStyle = `rgb(${bg})`;
      ctx.fillRect(0, 0, w, h);
    };

    const spawn = (p = {}) => {
      p.x = Math.random() * w; p.y = Math.random() * h;
      p.life = 80 + Math.random() * 200;
      p.hot = Math.random() < 0.06;
      return p;
    };

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(Math.floor((w * h) / 2200), 900);
      parts = Array.from({ length: n }, () => spawn());
      api.recolor();
    };

    // Angle field: layered sines + a spiral "ram's horn" vortex around the cursor
    const angle = (x, y) => {
      let a = Math.sin(x * 0.0018 + t * 0.6) + Math.cos(y * 0.0023 - t * 0.4) + Math.sin((x + y) * 0.001 + t * 0.3);
      a *= Math.PI;
      if (mouse.active) {
        const rect = cv.getBoundingClientRect();
        const dx = x - (mouse.x - rect.left), dy = y - (mouse.y - rect.top);
        const d2 = dx * dx + dy * dy;
        const R = 260;
        if (d2 < R * R) {
          const k = 1 - Math.sqrt(d2) / R;
          const swirl = Math.atan2(dy, dx) + Math.PI / 2 + 0.35;
          a = a * (1 - k) + swirl * k;
        }
      }
      return a;
    };

    const frame = () => {
      if (api.visible) {
        t += 0.004;
        ctx.fillStyle = `rgba(${bg},0.07)`;
        ctx.fillRect(0, 0, w, h);
        ctx.lineWidth = 1;
        for (const p of parts) {
          const a = angle(p.x, p.y);
          const nx = p.x + Math.cos(a) * 1.6;
          const ny = p.y + Math.sin(a) * 1.6;
          ctx.strokeStyle = p.hot ? accent : fg;
          ctx.globalAlpha = p.hot ? 0.9 : 0.28;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
          p.x = nx; p.y = ny;
          if (--p.life < 0 || p.x < 0 || p.x > w || p.y < 0 || p.y > h) spawn(p);
        }
        ctx.globalAlpha = 1;
      }
      if (!reduce) requestAnimationFrame(frame);
    };

    resize();
    addEventListener("resize", resize);
    if (reduce) { for (let i = 0; i < 120; i++) frame(); } else frame();
    return api;
  })();

  /* ---------- Portrait: halftone "noise" figure ---------- */
  const portrait = (() => {
    const cv = $("#portraitCanvas");
    if (!cv) return { draw() {} };
    const ctx = cv.getContext("2d");
    let w, h, off = { x: 0, y: 0 };
    const lum = (x, y) => {
      // head + shoulders silhouette in normalised coords
      const hx = (x - 0.5 - off.x * 0.04) / 0.2, hy = (y - 0.36 - off.y * 0.03) / 0.25;
      const head = 1 - Math.sqrt(hx * hx + hy * hy);
      const sx = (x - 0.5 - off.x * 0.02) / 0.48, sy = (y - 1.05) / 0.38;
      const body = 1 - Math.sqrt(sx * sx + sy * sy);
      return Math.max(0, Math.max(head, body) * 2.2);
    };
    const api = {
      draw() {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        w = cv.clientWidth; h = cv.clientHeight;
        cv.width = w * dpr; cv.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        const step = 9;
        const fg = css("--fg"), accent = css("--accent");
        for (let y = step / 2; y < h; y += step) {
          for (let x = step / 2; x < w; x += step) {
            const l = Math.min(lum(x / w, y / h), 1);
            const n = Math.random() * 0.25;
            const r = (l * 0.85 + n * l) * step * 0.5;
            if (r < 0.4) continue;
            ctx.fillStyle = Math.random() < 0.03 ? accent : fg;
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
          }
        }
      },
    };
    api.draw();
    addEventListener("resize", api.draw);
    if (fine && !reduce) {
      let pending = false;
      $("#portrait").addEventListener("pointermove", (e) => {
        const r = cv.getBoundingClientRect();
        off.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
        off.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
        if (!pending) { pending = true; requestAnimationFrame(() => { api.draw(); pending = false; }); }
      });
    }
    return api;
  })();

  /* ---------- Copy email ---------- */
  const copyEmail = async () => {
    const email = $("#copyEmail").dataset.email;
    try { await navigator.clipboard.writeText(email); toast(t("toast.copied")); }
    catch { location.href = `mailto:${email}`; }
  };
  $("#copyEmail").addEventListener("click", copyEmail);

  /* ---------- Command palette ---------- */
  const cmd = $("#cmd"), cmdInput = $("#cmdInput"), cmdList = $("#cmdList");
  const go = (id) => () => $(id).scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  const commands = () => [
    { label: `${t("cmd.go")} ${t("about.title")}`, hint: "01", run: go("#about") },
    { label: `${t("cmd.go")} ${t("work.title")}`, hint: "02", run: go("#work") },
    { label: `${t("cmd.go")} ${t("stack.title")}`, hint: "03", run: go("#stack") },
    { label: `${t("cmd.go")} ${t("path.title")}`, hint: "04", run: go("#path") },
    { label: `${t("cmd.go")} ${t("contact.title")}`, hint: "05", run: go("#contact") },
    { label: "English", hint: t("cmd.lang.h"), run: () => setLang("en") },
    { label: "Қазақша", hint: t("cmd.lang.h"), run: () => setLang("kk") },
    { label: "Русский", hint: t("cmd.lang.h"), run: () => setLang("ru") },
    { label: t("cmd.theme"), hint: t("cmd.theme.h"), run: toggleTheme },
    { label: t("cmd.copy"), hint: t("cmd.copy.h"), run: copyEmail },
    { label: t("cmd.top"), hint: "↑", run: go("#top") },
    { label: t("cmd.steppe"), hint: t("cmd.steppe.h"), run: () => toggleSteppe() },
  ];
  let filtered = [], sel = 0;
  function render() {
    const q = cmdInput.value.toLowerCase();
    filtered = commands().filter((c) => c.label.toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(filtered.length - 1, 0));
    cmdList.innerHTML = filtered.length
      ? filtered.map((c, i) => `<li class="${i === sel ? "sel" : ""}" data-i="${i}">${c.label}<small>${c.hint}</small></li>`).join("")
      : `<li>${t("cmd.none")}<small>${t("cmd.none.h")}</small></li>`;
  }
  const openCmd = () => { cmd.hidden = false; cmdInput.value = ""; sel = 0; render(); cmdInput.focus(); };
  const closeCmd = () => { cmd.hidden = true; };
  const runSel = () => { const c = filtered[sel]; if (c) { closeCmd(); c.run(); } };
  $("#cmdOpen").addEventListener("click", openCmd);
  cmd.addEventListener("click", (e) => { if (e.target === cmd) closeCmd(); });
  cmdInput.addEventListener("input", () => { sel = 0; render(); });
  cmdList.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) { sel = +li.dataset.i; runSel(); } });
  cmdList.addEventListener("pointermove", (e) => {
    const li = e.target.closest("li[data-i]");
    if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; render(); }
  });

  /* ---------- Easter egg: Konami code ---------- */
  const toggleSteppe = () => {
    const on = document.body.classList.toggle("steppe");
    toast(on ? t("toast.steppe") : t("toast.earth"));
  };
  const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let kIdx = 0;

  addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); cmd.hidden ? openCmd() : closeCmd(); return; }
    if (!cmd.hidden) {
      if (e.key === "Escape") closeCmd();
      else if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(filtered.length, 1); render(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + filtered.length) % Math.max(filtered.length, 1); render(); }
      else if (e.key === "Enter") runSel();
      return;
    }
    if (e.key === "/" ) { e.preventDefault(); openCmd(); return; }
    kIdx = e.key === konami[kIdx] ? kIdx + 1 : (e.key === konami[0] ? 1 : 0);
    if (kIdx === konami.length) { kIdx = 0; toggleSteppe(); }
  });

  /* ---------- Init ---------- */
  applyLang();
  sizeTimeline();
  addEventListener("resize", () => { sizeTimeline(); onScroll(); });
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("load", () => { scrollTo(0, 0); sizeTimeline(); onScroll(); });
  onScroll();

  console.log("%cMargulan Murataly", "font: italic 32px serif; color: #ff5a1f");
  console.log("Curious? Press ⌘K / Ctrl+K on the page. Or try the Konami code.");
})();
