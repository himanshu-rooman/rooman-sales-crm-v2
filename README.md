# Rooman Sales CRM — landing page

Static site (HTML, CSS, JS). No build step. GSAP 3.12.5 + ScrollTrigger + ScrollToPlugin are vendored in `vendor/`.

## Run locally

    cd rooman-sales-crm
    python3 -m http.server 8765
    # open http://127.0.0.1:8765/

## Layout

- `index.html` — all sections: hero, problem, workflow, features, intelligence, who it's for, FAQ, CTA, footer
- `css/style.css` — design tokens and site styles. `css/app.css` — the CRM mock-up look (fixed design size, scaled to fit)
- `js/mocks.js` (CRM mock-ups, fictional data), `core.js` (helpers), `hero.js`, `problem.js`, `workflow.js`, `features.js`, `intel.js`, `teams.js` (scroll-gated 3-second sequence), `main.js` (nav, FAQ, boot)

All names, e-mails and phone numbers in the demos are fictional. Login goes to https://crm.rooman.net/.
