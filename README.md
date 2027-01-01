# Petar Nojner — portfolio

A public static portfolio for freelance clients and engineering teams. The site is written in English for an international audience and uses only HTML, CSS and JavaScript.

Live site: https://nokibuzz.github.io/petarnojner/ (terminal view) · https://nokibuzz.github.io/petarnojner/web/ (web view)

## Layout

- `dist/` (site root) is the **terminal view**: the portfolio as a ViperTerm session. `index.html`, `styles.css`,
  `app.js` (prompt, commands, scroll-run blocks, panel, palette, quiz), `fx.js` (snow, matrix, snake, ASCII portrait)
  and `data.js` (projects, quiz, links). Its own images are in `dist/assets/`; shared images come from `dist/web/assets/`.
  A sticky `$ startx · open web view` button, the footer and the `startx` command lead to the web view. vipernox is a
  scripted guide; no AI model runs on the page.
- `dist/web/` is the **web view**: the classic portfolio described below, unchanged apart from paths and a
  `>_ terminal` link in the navigation.
- `dist/upwork/` and `dist/games/` stay at the root so links already shared keep working.
  `dist/life.html` redirects to `web/life.html`, and an old root link with a hash such as `#viperterm` is sent to
  `web/#viperterm`.
- `tools/ascii.py` regenerates `dist/assets/portrait-ascii.js` from `dist/assets/portrait.jpg` (run it from `dist/`).

## Local preview

From this directory:

```sh
python3 -m http.server 4173 --directory dist
```

Open `http://localhost:4173` for the terminal and `http://localhost:4173/web/` for the web view.

## Content notes

- Employment and education details come from `Petar_Nojner_CV_2026_Java_AWS.pdf` supplied for this project.
- The autonomous agriculture engagement was described by Petar and is intentionally presented without a client name, dates or unsupported performance figures.
- The Upwork review is quoted from Petar's connected public Upwork profile. The link leads to that profile.
- Public source and demo links are provided where available. Harness Lab is a local prototype. Company work is summarized without internal links, screenshots or implementation secrets.
- Pitwall Race Companion is the thirteenth case study. Its public demo uses historical snapshots and simulated strategies; the private AI agent and authenticated API version are described from Petar’s supplied account. The preview screenshot comes from the public repository.
- Employment corrections supplied by Petar: Hooloovoo full-stack work runs from 2022 to present, overlapping with Letzz technical leadership in 2025–2026. NetSeT and GNation are separate employers.
- IT and HR workshops cover engineering topics and teamwork, communication and collaboration.
- The portrait was supplied by Petar.

Before publishing, review all copy and confirm which client projects may be named publicly. Replace the contact email if a dedicated business address is preferred.

## Cinematic edition

The opening scene moves from a photographic portrait through an anime interpretation and back to project evidence. It uses scroll-controlled transforms, particles, perspective layers and pointer parallax. Six filterable technology groups cover the CV and additional supplied experience.

The site remains a static HTML/CSS/JavaScript project. Read [DESIGN_NOTES.md](DESIGN_NOTES.md) for the three reviewed GitHub references, implementation scope, generated asset prompts and validation. Reduced motion and the pause button keep all content accessible without continuous animation.

## ViperTerm

ViperTerm is the first featured case study at [#viperterm](https://nokibuzz.github.io/petarnojner/#viperterm): a macOS terminal for the user's own zsh or bash, built with Electron, xterm.js, node-pty and React. Tabs show the state of Claude Code, Codex and other agents. Side panels hold Dev Inbox cards, a Chromium browser that returns to the requested page after a sign-in, environment links built from URL templates, and an activity log. The card links to the public repository (https://github.com/nokibuzz/viperterm) and its releases. It states the limits shown in the repository README: one universal app for Apple Silicon and Intel, ad-hoc signed and not notarized, and Linux x86_64 packages tested in containers only. The test figures in the contribution dialog (157 unit tests and a 146-check scripted run of the app, built from source, on an Intel Mac with zsh; not yet run on Apple Silicon hardware or against a real Company Portal) come from v1.1.0. The card's download link points to the v1.1.0 DMG; update it with each release. The terminal view shows its tabs on the side from 1000 px, as ViperTerm does; `dist/assets/viper-eye.png` is the app icon, and the tab marks are from Simple Icons (CC0). `dist/web/assets/viperterm-promo.gif` is a trailer the app plays and records itself (`VIPERTERM_DEMO=promo`, 840 px, 10 fps, about 73 s, from 1.1.0) with a throwaway HOME: the viper's eye opens out of the dark, the viper strikes with the title, the window zooms in, a scripted stand-in agent needs you and the camera closes in on Vipi's burning eyes, a failing stand-in test passes and the viper celebrates, a stand-in build ends in another tab, all tabs share one screen and one is dragged, a picture opens over the terminal, the load widget (real figures of the recording Mac), `vt matrix`, `vt snow`, the viper's lesson and an end card. The image label says the data is synthetic and the agent a stand-in. On this card the bottom shade and the icon overlay are hidden so the captions stay readable. It shows no username or hostname. `dist/web/assets/viperterm-workspace.png` is the older still demo scene, kept for reference. `dist/web/assets/viperterm-icon.png` is the app icon.

The Viper collection links to ViperTerm, ViperOnCall and ViperCue. The first seven case studies are ViperTerm, ViperOnCall, UniteDesk, Bootscope, ViperCue, Speedx and Dev Inbox. The web view preserves each project’s existing anchor. The terminal view opens the collection with `vt open viper` and the incident desk with `vt open viper-oncall`. The `cases` array in `motion.js` follows the order of the cards.

## Speedx

The sixth case study at [#speedx](https://nokibuzz.github.io/petarnojner/#speedx) uses an interactive example from the [Speedx evaluation fixtures](https://github.com/nokibuzz/speedx/blob/main/evals/development.py). The three steps use synthetic data and run entirely in the browser. The existing numbered links retain their original targets.

## ViperCue

ViperCue is the fifth featured case study: a macOS interview coach for the HR, behavioral and technical interview workshops Petar runs. It has three workflows: an offline practice deck, AI questions anchored to a line of the candidate's CV, and an ASMA feedback recap for facilitators. The card links to the public repository (https://github.com/nokibuzz/vipercue), the 0.10.0 preview release with Intel and Apple Silicon DMGs, and the visual walkthrough. `dist/web/assets/vipercue-cv-practice.png` and `dist/web/assets/vipercue-feedbacker.png` are app captures that use a synthetic CV and synthetic workshop dialogue. The repository's Coach edition (0.10.0) is the version presented here. Its anchor is `#project-1`.

## Dev Inbox

Dev Inbox is the seventh case study, shown as a compact full-width card after Speedx: a TypeScript and Ink terminal app that reads GitLab and Jira over REST or through their MCP servers, plus Argo CD, a calendar link (ICS) and the developer's own tasks, and also shows the state of Claude Code and Codex sessions (v0.4.0). ViperTerm's inbox panel reads its events stream. The card links to the public repository (https://github.com/nokibuzz/dev-inbox) and its ADRs. The terminal image is an HTML/CSS rendering of the demo output; that data is synthetic, and the card says the real servers are not tested yet. Its anchor is `#project-3`.

## Bootscope

Bootscope is the fourth featured case study: a read-only MCP server in Java 21 and Spring AI that lets an AI agent diagnose a running Spring Boot application through Actuator. The card links to the public repository (https://github.com/nokibuzz/bootscope), the eval report (`EVAL.md`), the dev.to write-up and ADR-004. Bootscope is listed in the official MCP Registry as `io.github.nokibuzz/bootscope` and on Glama (https://glama.ai/mcp/servers/nokibuzz/bootscope). `dist/web/assets/bootscope-triage.gif` is a vhs recording of the bundled `faulty-shop` demo; the app, its faults and the planted secrets are synthetic. The figures on the card (13 injected faults, one tool call, 58% lower cost per correct decision than curl, no planted secret in the model's context) come from the v0.1.0 run in `EVAL.md`, with one model and one demo app. Its anchor is `#project-2`.

## Earlier repository studies

Six smaller projects follow the seventeen case studies. They include Insightful, BidApplication, youtube-testing, movie-catalog, single-pass-assembler and Compiler-for-micro-Java. Their cards link to repository README instructions. The SVG thumbnails are conceptual illustrations made for this portfolio; they are not screenshots of running applications.

## Interactive sections

`dist/web/sections.css` and `dist/web/sections.js` add project entrances, scroll-colored lettering, timeline reveals, workshop motion, a six-step engineering walkthrough and a contact topic selector. The selector prepares an email with relevant prompts; it never sends mail automatically. All animation honors the global pause button and the operating system’s reduced-motion preference.

## Publishing

Push to `main`. The GitHub Pages workflow publishes `dist/web/` automatically. The public Pages address is configured as the repository homepage. A custom domain can be attached in GitHub Pages after the domain is registered and its DNS is under Petar’s control.

## Upwork-safe showcase

`dist/upwork/index.html` is a separate selected-work page for links shared on Upwork. It intentionally contains no email, phone number, off-platform contact link or link to the main site, whose contact section is appropriate for non-Upwork traffic. It links back to the Upwork freelancer profile for conversations.

## My life

`dist/web/life.html` is a separate illustrated life story, linked from the main navigation, mobile menu and hero. Nine chronological chapters cover 1996, 2003, 2011, 2013, 2015, 2018, 2020, 2022 and 2023, using dates supplied by Petar. Fatherhood in 2023 was explicitly confirmed. Chapter links support direct URLs such as `life.html#year-2013`.

`life.css` and `life.js` provide the planet formation entrance, symbolic SVG scenes, animated supplied portraits, scroll transitions, particles, active year navigation and progress. The portraits are present-day photographs, labeled as such; the childhood and family scenes are illustrations. No historical photographs or game screenshots are implied. The standalone page has its own motion control and respects the device's reduced-motion preference. Scrolling stays native; clicking a year aligns its chapter in the viewport.

Eight short visual passages now connect the life chapters: a shooting star, turning pages, assembling pixels, code, lift-off, COVID-19 world context, a golden thread and a heartbeat. They are scroll scenes, not additional timeline milestones. The COVID reference describes world events without implying personal illness or a particular work arrangement. Chapter animations have distinct movement, and every passage respects pause and reduced-motion settings.

## Video introduction

`dist/web/introduction.css` and `dist/web/introduction.js` add Petar's supplied [portfolio introduction](https://youtu.be/PLa2YgZjj7Y) between client feedback and the contact section. A locally saved YouTube thumbnail appears first. The YouTube privacy-enhanced player is created only after pressing Play; closing it unloads the player, stops playback and restores focus. The external YouTube link remains available as a fallback. This section is on the main portfolio only.

## LittleChamp

LittleChamp is the fourteenth featured case study: four Android mini-games personalized for Petar's child. The summary and technology tags (Godot, GDScript, Godot Shading Language and Python) come from the project's README at https://github.com/nokibuzz/LittleChamp. The repository is private and the card labels it accordingly. `dist/web/assets/littlechamp-home.png` is the home-screen preview supplied by Petar from the personalized family build. The card is included in the Products filter and has its own contribution dialog.

## Prank Funner

[Prank Funner](https://nokibuzz.github.io/petarnojner/#prank-funner) follows LittleChamp. Both cards appear alongside Reef Riders under Products and Android games. The three screenshots show the Android menu, Retro Screen Crush and Web Rush from the store listing. The source and builds stay private.

Entrance animations play once per page load. Revealed content stays visible at viewport edges to avoid a feedback loop between animated transforms and intersection detection.
