# AGENTS.md — instructions for AI coding assistants

## Scope

Personal portfolio website for the TSIS course (KBTU).
In scope: `personal-website/index.html` (public one-page site) and `personal-website/private.html` (professor page).
Out of scope: back end, database, CMS, analytics, user accounts.

## Commands

- Run: `cd personal-website && python3 -m http.server 8000`
- Encrypt the professor profile: `PRIVATE_PASSWORD='...' node tools/encrypt-private.mjs` (from `personal-website/`)
- Check JS syntax: `node --check personal-website/script.js`
- Manual test: open the site at 390 px, 768 px and 1440 px widths; switch EN/KK/RU;
  log in to `private.html` with a wrong and a right password.

## Conventions

- Plain HTML/CSS/JS only. Do not add frameworks, npm packages or a build step.
- Every visible text lives in `i18n.js` under a key in all three languages (en, kk, ru);
  in HTML use `data-i18n="key"`. Never hard-code text in only one language.
- Kazakh and Russian texts are reviewed by the author; do not rewrite them without asking.
- Colours, fonts and spacing come from CSS variables in `style.css`.
- After changing a CSS or JS file, bump its `?v=` number in the HTML.
- Commits: one change per commit, "Area: what changed" under 72 characters.

## Content rules

- Truth only: no invented projects, skills, grades or achievements.
- Projects must link to real repositories of the author.
- No other person's name or photo without their consent.

## Security and privacy

- Never commit `personal-website/private-src/` (plain profile, photos, password).
- Never print or commit the professor password; publish only `private-data.js`.
- No secrets, tokens or API keys in the repository.

## Acceptance criteria

A change is done when:

- The page opens at the top with no console errors.
- No horizontal scroll at 390 px; text does not overlap at any width.
- All three languages show the change; no key is missing in kk or ru.
- Keyboard users can reach and use the new element; images have alt text.
- Professor login still works (right password opens, wrong password shows an error).
- The acceptance criteria AC-01 to AC-16 in the requirements document still pass.
