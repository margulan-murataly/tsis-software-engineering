/* =========================================================
   Professor-only page. The personal data lives in private-data.js
   as AES-256-GCM ciphertext; it is decrypted here, in the browser,
   only with the right password. Nothing readable is published.
   ========================================================= */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;

  const UI = {
    en: {
      title: "For professors", bar: "Restricted area", lock: "private",
      text: "This page is for professors. Enter the password you were given.",
      ph: "Password", enter: "Enter →", checking: "Checking…",
      err: "Wrong password. Try again.", unsupported: "This browser can't decrypt the page. Please open it over https in a modern browser.",
      back: "← Back to site", logout: "Log out", cap: "Fig. 2 — The author, for real this time", nophoto: "Photo coming soon",
      tab: "For professors — Margulan Murataly",
    },
    kk: {
      title: "Оқытушыларға", bar: "Жабық бөлім", lock: "жабық",
      text: "Бұл бет оқытушыларға арналған. Сізге берілген құпиясөзді енгізіңіз.",
      ph: "Құпиясөз", enter: "Кіру →", checking: "Тексерілуде…",
      err: "Құпиясөз қате. Қайталап көріңіз.", unsupported: "Бұл браузер бетін аша алмайды. Оны https арқылы заманауи браузерде ашыңыз.",
      back: "← Сайтқа оралу", logout: "Шығу", cap: "2-сурет — Автор, бұл жолы шынында", nophoto: "Фото жақында",
      tab: "Оқытушыларға — Margulan Murataly",
    },
    ru: {
      title: "Для преподавателей", bar: "Закрытый раздел", lock: "закрыто",
      text: "Эта страница для преподавателей. Введите выданный вам пароль.",
      ph: "Пароль", enter: "Войти →", checking: "Проверяем…",
      err: "Неверный пароль. Попробуйте ещё раз.", unsupported: "Этот браузер не может расшифровать страницу. Откройте её по https в современном браузере.",
      back: "← Вернуться на сайт", logout: "Выйти", cap: "Рис. 2 — Автор, на этот раз по-настоящему", nophoto: "Фото скоро будет",
      tab: "Для преподавателей — Margulan Murataly",
    },
  };

  /* ---------- Theme & language (shared with the main site) ---------- */
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) root.dataset.theme = savedTheme;
  $("#themeToggle").addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "night" ? "paper" : "night";
    localStorage.setItem("theme", root.dataset.theme);
  });

  let lang = ["en", "kk", "ru"].includes(localStorage.getItem("lang")) ? localStorage.getItem("lang") : "en";
  let profile = null; // decrypted data, kept in memory only
  const u = (k) => UI[lang][k];

  const applyLang = () => {
    root.lang = lang;
    document.title = u("tab");
    $$("[data-p]").forEach((el) => (el.textContent = u(el.dataset.p)));
    $$("[data-pp]").forEach((el) => (el.placeholder = u(el.dataset.pp)));
    $$(".lang__btn").forEach((b) => b.classList.toggle("is-active", b.dataset.lang === lang));
    if (!$("#err").hidden) $("#err").textContent = u("err");
    if (profile) render();
  };
  $$(".lang__btn").forEach((b) =>
    b.addEventListener("click", () => {
      lang = b.dataset.lang;
      localStorage.setItem("lang", lang);
      applyLang();
    })
  );

  /* ---------- Decryption ---------- */
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const unlock = async (password) => {
    const P = window.PRIVATE;
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: unb64(P.salt), iterations: P.iter, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]
    );
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(P.iv) }, key, unb64(P.data));
    return JSON.parse(new TextDecoder().decode(plain));
  };

  /* ---------- Render ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const render = () => {
    const d = profile[lang] || profile.en;
    const photo = profile.photo
      ? `<img src="${profile.photo}" alt="Margulan Murataly">`
      : `<div class="pv__placeholder">${esc(u("nophoto"))}</div>`;
    $("#profile").innerHTML = `
      <header class="sec-head">
        <span class="sec-num">06</span>
        <h2>${esc(d.hello)}</h2>
        <button class="pv__logout" id="logout">${esc(u("logout"))}</button>
      </header>
      <div class="pv__grid">
        <figure class="pv__photo">
          <div class="pv__frame">${photo}</div>
          <figcaption>${esc(u("cap"))}</figcaption>
        </figure>
        <div class="pv__body">
          <p class="pv__intro">${esc(d.intro)}</p>
          <dl class="facts">${d.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
          <h3>${esc(d.honestTitle)}</h3>
          <p class="pv__txt">${esc(d.honest)}</p>
          <h3>${esc(d.memoryTitle)}</h3>
          <p class="pv__memory">${esc(d.memory)}</p>
          <a href="index.html" class="gate__back">${esc(u("back"))}</a>
        </div>
      </div>`;
    $("#logout").addEventListener("click", logout);
  };

  const logout = () => {
    profile = null;
    $("#profile").hidden = true;
    $("#profile").innerHTML = "";
    $("#gate").hidden = false;
    $("#pw").value = "";
    $("#pw").focus();
    scrollTo(0, 0);
  };

  /* ---------- Login ---------- */
  const err = $("#err");
  const showError = (msg) => {
    err.textContent = msg;
    err.hidden = false;
    const g = $("#gate");
    g.classList.remove("shake");
    void g.offsetWidth;
    g.classList.add("shake");
  };

  $("#gateForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!window.crypto || !crypto.subtle || !window.PRIVATE) return showError(u("unsupported"));
    const btn = $("#enter");
    btn.disabled = true;
    btn.textContent = u("checking");
    try {
      profile = await unlock($("#pw").value);
      err.hidden = true;
      $("#gate").hidden = true;
      $("#profile").hidden = false;
      render();
      scrollTo(0, 0);
    } catch {
      showError(u("err"));
      $("#pw").value = "";
      $("#pw").focus();
    } finally {
      btn.disabled = false;
      btn.textContent = u("enter");
    }
  });

  // Leaving the page (link, back button, closing the tab) logs out, so the
  // back/forward cache can't bring the decrypted profile back.
  addEventListener("pagehide", () => { if (profile) logout(); });

  applyLang();
  $("#pw").focus();
})();
