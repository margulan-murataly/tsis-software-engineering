# TSIS — Software Engineering: personal website

Personal portfolio of Margulan Murataly (KBTU, Software Engineering).
Static site in plain HTML, CSS and JavaScript: no framework, no build step.

## Features

- Canvas flow-field hero, scroll effects, pinned horizontal timeline
- English, Kazakh and Russian with an animated flag switch
- Night / paper themes, command palette (`⌘K` / `Ctrl+K`)
- Password-protected page for professors (AES-256-GCM, decrypted in the browser)
- Responsive; respects `prefers-reduced-motion`

## Run locally

```sh
cd personal-website
python3 -m http.server 8000   # then open http://localhost:8000
```

## Update the professor page

```sh
cd personal-website
PRIVATE_PASSWORD='...' node tools/encrypt-private.mjs
```

Then bump `?v=` on `private-data.js` in `private.html`.

## Structure

```
personal-website/
  index.html, style.css, script.js                         public site
  i18n.js                                                  all texts, en / kk / ru
  private.html, private.css, private.js, private-data.js   professor page
  flags/                                                   SVG flags
  tools/encrypt-private.mjs                                offline encryption script
```

See [AGENTS.md](AGENTS.md) for scope, conventions and acceptance criteria.

Built with the help of Claude Code (AI coding assistant).
