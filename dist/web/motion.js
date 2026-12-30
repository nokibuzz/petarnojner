const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let userPaused = false;
const motionOff = () => userPaused || reduceMotion.matches;
const toggle = document.querySelector('.motion-toggle');
function syncMotion() {
  root.classList.toggle('motion-paused', motionOff());
  toggle.setAttribute('aria-pressed', String(motionOff()));
  if (motionOff()) document.querySelector('.reef-preview video')?.pause();
  toggle.disabled = reduceMotion.matches;
  toggle.title = reduceMotion.matches ? 'Reduced motion follows your device preference' : 'Pause or resume decorative animation';
  toggle.innerHTML = motionOff() ? 'Motion paused <span aria-hidden="true">▷</span>' : 'Pause motion <span aria-hidden="true">Ⅱ</span>';
}
toggle.addEventListener('click', () => {userPaused = !userPaused; syncMotion();});
reduceMotion.addEventListener('change', syncMotion);
syncMotion();
// Preserve semantic heading markup while revealing each word.
const heading = document.querySelector('.hero h1');
let wordIndex = 0;
function wrapWords(node) {
  [...node.childNodes].forEach(child => {
    if (child.nodeType === Node.TEXT_NODE) {
      const fragment = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach(part => {
        if (!part.trim()) {fragment.append(document.createTextNode(part));return;}
        const wrap = document.createElement('span'); wrap.className = 'word-wrap';
        const word = document.createElement('span'); word.className = 'word';word.textContent = part;word.style.setProperty('--i',wordIndex++);wrap.append(word);fragment.append(wrap);
      });child.replaceWith(fragment);
    } else if (child.nodeType === Node.ELEMENT_NODE) wrapWords(child);
  });
}
wrapWords(heading);
const reveals = document.querySelectorAll('.intro-band > div, .section-topline, .project-card, .expertise-item, .timeline-item, .experience-heading, .testimonial, .contact-inner');
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (!entry.isIntersecting) return;
  // Entrance transforms change intersection bounds; keep revealed content visible.
  entry.target.classList.add('in-view');
  observer.unobserve(entry.target);
}), {threshold:.07,rootMargin:'0px 0px -20px 0px'});
reveals.forEach((el,i) => {el.classList.add('reveal'); el.style.setProperty('--delay',`${i % 2 * 75}ms`);observer.observe(el);});
root.classList.add('motion-ready');
const ticker = document.querySelector('.ticker-track');
const tickerClone = ticker.cloneNode(true);tickerClone.setAttribute('aria-hidden','true');ticker.after(tickerClone);
addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;document.querySelector('.reading-progress').style.transform=`scaleX(${max>0?scrollY/max:0})`;},{passive:true});
const cases=[
 ['One window for the shell and its agents','A developer’s day runs through the terminal, but the coding agents in it, the reviews waiting for them and the pages to check after a deploy live in other windows. Nothing says which tab needs you.','Designed and built an Electron terminal on xterm.js with WebGL rendering and node-pty. Shell integration loads the user’s own zsh or bash files without editing them and reads command marks, exit codes and the current folder. Tabs show agent state from the foreground process and name what runs in them: the agent and its topic, the running command, or the folder and git branch. Tabs sit in a side list, with an icon for the agent, tool or project type. Agents start in their own tab. Side panels add the Dev Inbox stream, a sandboxed Chromium view that returns to the requested page after a sign-in and can receive pages from tools through $BROWSER (links open in the default browser unless the user picks the panel), environment links built from URL templates and an activity log of every command. A vt shell command is guarded by a per-shell secret. A Links panel holds quick links plus AI docs and agentic-development learning material that can be hidden, a Guide checks shell integration, agents, Dev Inbox and skills live, one key jumps to the tab that needs you and another copies the last command’s output. Files dropped from Finder are typed as escaped paths, so an agent attaches them, and Shift+Enter sends a line feed that Claude Code and Codex read as a new line. Team profiles carry a team’s environments, components and link templates in one versioned file, with a preview of every change, Revert, and no tokens or commands. ViperTerm checks the Dev Inbox version before it relies on it and offers the upgrade. Shell assist adds suggestions from history, syntax colors, typo fixes and menu completion to zsh (and what bash 3.2 can do), loaded after the user’s rc files and skipped where the user already loads the same plugin. Company sign-in in the browser panel uses only what the company set up on the Mac: a small native module asks the Microsoft Enterprise SSO plug-in for the device sign-in headers, the way Firefox does, and sends them only to Microsoft’s sign-in hosts; Kerberos hosts and certificate rules come from the managed Chrome or Edge policy. A refused sign-in is named with its error code and opens in the user’s browser. A focus mode runs a timer with focus music and holds non-urgent notifications. An update button downloads a release, verifies its checksum and signature and swaps the app; a first install starts with a short tour. A first-start offer installs the Speedx agent skills in a visible tab. A gray default theme, a viper theme, a 123-question interview quiz in eight topics and a few fun modes round it off. A team’s test on company laptops shaped earlier releases.','Early public release for macOS under Apache-2.0: one universal app for Apple Silicon and Intel, ad-hoc signed and not notarized. 128 unit tests and a 110-check scripted run of the packaged app pass on an Intel Mac with zsh, 109 with bash (v0.9.1). It has not run on Apple Silicon hardware yet, and the Microsoft SSO plug-in path has not run against a real Company Portal yet.'],
 ['A team workspace across existing tools','Sprint work, code reviews and documentation live in different systems. UniteDesk brings that context into a shared view.','Designed and built the React/TypeScript workspace and Node.js provider integrations. Added Scrum Poker and retrospectives with voting, actions and PDF reports.','The public demo is available with synthetic data. Connected tools and shared sessions are supported by the local server. This is an independent open-source project.'],
 ['Agent diagnosis for Spring Boot','When a Spring Boot service misbehaves, a coding agent either guesses from the source code or reads raw Actuator output: a 400 KB thread dump in its context, and secrets with it.','Designed and built a read-only MCP server in Java 21 with Spring AI: 13 tools, a rule-based triage that ranks findings cause before symptom, server-side secret masking, an audit log and a demo app with 10 switchable faults. Built a paired eval harness that compares the agent with and without the tool, and used its transcripts to cut the calls per diagnosis from 5 to 1.','An open-source project. The demo app, its faults and the planted secrets are synthetic. The eval uses one model and one demo app, and reports its limits and failures in EVAL.md.'],
 ['An interview coach for real workshops','In the interview workshops I run, candidates need realistic practice and mentors need to give short, fair feedback right after each answer. Generic question lists rarely match a candidate’s real experience.','Designed and built the whole product: an Electron app with native Intel and Apple Silicon builds, local whisper.cpp transcription, parallel facilitator and meeting audio, and one provider layer for Codex CLI, Claude and OpenAI. Wrote versioned prompt skills for ASMA feedback and for CV-anchored questions with validated JSON output, plus local analytics and unit tests that run in CI.','Built for practice and training. The screenshots use a synthetic CV and synthetic workshop dialogue. Speech recognition stays on the device. Preview builds are ad-hoc signed and not notarized.'],
 ['From a ticket to a verified change','Agents can follow an outdated service map, change the wrong component or report a test that never ran. Developers then have to reconstruct the work.','I designed a shared skill library, a reversible project installer and an evaluation runner. The runner compares answers with tool events, code changes and test output. The ticket workflow keeps optional debt outside the fix and prepares a follow-up for approval.','This example uses a synthetic refund issue and a local Python project. I tested the workflow with Codex and tried read-only triage in Claude Code. Live company Jira access and Cursor behavior still need testing.'],
 ['A quiet inbox for developers and their agents','A developer’s attention is split across GitLab, Jira, Argo CD, the calendar and now their own coding agents. Every tool has its own notifications, none of them says what matters, and an agent waiting for permission blocks work just like a colleague waiting for a review.','Designed and built a TypeScript and Ink terminal app that reads GitLab and Jira over REST with personal tokens or as an MCP host for their official servers, plus Argo CD (several instances), Jira boards under their own names, a calendar link (ICS) and the developer’s own tasks with priority and due date. It has adapters in code or config only, correlation of related notifications into one card, ordered rules with a reason on every card, deploy follow-through from merge to Argo CD health, Claude Code and Codex hooks, jump to an agent’s terminal, focus blocks, a setup wizard and doctor, OAuth behind a feature flag, and wait and events commands for scripts.','Open source and work in progress. The demo uses synthetic MCP servers with the official tool names; local agents and jobs are real. Argo CD, VictoriaLogs and calendar sources are not tested against company systems yet, and there is no published eval yet. 182 automated tests, including an end-to-end OAuth flow against a local fake server. ViperTerm’s inbox panel reads its events stream.'],
 ['Connected agriculture','A US agriculture project involving smart tractors that navigate fields, recognize obstacles and support remote operation.','Contributed to a system combining autonomous tractor navigation, obstacle recognition, field selection and remote-control operation.','Professional client project in US agriculture. The portfolio illustration explains the domain; technical details can be discussed within client confidentiality boundaries.'],
 ['High-volume betting events','The platform needed event processing with attention to low latency and data integrity.','Designed and implemented a Kafka Streams service using Java, and supported production investigation using Splunk and Grafana.','Production engineering experience at Hooloovoo on the Kindred platform, documented in my CV. Source code and internal operational data are private.'],
 ['Engineering the agent workflow','AI coding tools need an explicit process around task intake, execution, verification and review.','Built an interactive visual prototype exploring workflow graphs, model routing, isolated workers, review and merge policy. Documented a staged path toward implementation.','This is a local simulation and research prototype. It does not autonomously operate repositories or represent a deployed agent fleet.'],
 ['A useful AI concierge','Visitors need plans grounded in available tours, their time window and weather.','Built an Agentplace demo with a server-side TypeScript tool calling Open-Meteo. Designed short plans with sources, expandable details and alternatives.','A public independent demo based on a tour operator’s published schedule. It is not a commissioned tour-operator system.'],
 ['A booking product from scratch','Pet owners need to find a suitable stay, and vendors need availability and reservations represented correctly.','Built web and mobile booking flows with Next.js and React, handled product decisions and marketing, and spoke with potential customers at veterinary conferences.','Founder project from August 2024 to March 2025. The startup is currently paused; public source is linked on the project card.'],
 ['Visibility into engineering delivery','Release work and code reviews can become difficult to track across repositories.','Built a dashboard with merge requests, pipeline status and filters for author, component and release flow.','Internal engineering tool. This portfolio uses a conceptual illustration and excludes private URLs, source and screenshots.'],
 ['Pitwall Race Companion','What changes if a driver pits now, stays out, or moves a stop to a different lap?','Built a race companion with driver selection, historical race exploration and conditional strategy comparison. The private version includes an AI agent and authenticated API integrations.','The linked public demo uses recorded race snapshots and a scenario engine with deterministic explanations. It is separate from the private AI/API version. Scenario results are conditional estimates, not guaranteed outcomes.'],
 ['LittleChamp','I wanted a collection of playful Android mini-games personalized for my child, with simple controls and spoken Serbian feedback for ages 3–5.','Built four mini-games in Godot with GDScript: Boba Bar, Piano Tiles, On the Pitch and Magic Water. Added GPU fluid simulation in Godot Shading Language, sensor-driven drinking, synthesized audio using Python and offline narration.','A personal, non-commercial family project that runs fully offline without ads, accounts or tracking. The preview is an actual home-screen screenshot from the personalized family build. The source repository is private.'],
 ['Prank Funner','The illusion depends on timing. A tap should crack the glass exactly where it lands, and a pretend call should leave time for an answer.','I drew the effects on Canvas, synthesized sound effects in Python and built a simulated call with the device ringtone and two scripted voices. Leaving the app stops the effects. The game needs no access to contacts or the microphone.','I tested version 0.5.0 on an Android emulator, including an upgrade from 0.4.0. All 35 unit tests passed for both builds. The screenshots show the game in action.'],
 ['Reef Riders','How can a player tell where the materials go and what the crew is working toward?','I built five production lines in Three.js. On the second beach, players wash canvas, cut pairs of panels into covers and take four covers to the shop to assemble a lounger. Guests pay for rentals and the proceeds fund the cabana.','The browser game and Android test build share the same campaign. I tested the upgrade from 0.5.1 on an Android emulator and verified a full delivery using materials carried over from the previous version.']
];
const dialog=document.querySelector('.case-dialog');let lastCaseButton;
// Keep existing numbered deep links when a new case has a permanent ID.
let projectNumber=0;
document.querySelectorAll('.project-card').forEach((card,i)=>{
 if(!card.id) card.id=`project-${projectNumber++}`;card.style.scrollMarginTop='35px';
 const button=document.createElement('button');button.className='case-open';button.textContent='My contribution +';button.setAttribute('aria-label',`Read about my contribution to ${card.querySelector('h3').textContent}`);
 card.querySelector('.project-links').prepend(button);
 button.addEventListener('click',()=>{
  lastCaseButton=button;dialog.querySelector('h2').textContent=cases[i][0];
  const content=dialog.querySelector('.case-content');content.replaceChildren();
  ['The problem','My contribution','Evidence & status'].forEach((title,j)=>{const h=document.createElement('h3');h.textContent=title;const p=document.createElement('p');p.textContent=cases[i][j+1];content.append(h,p);});
  card.querySelectorAll('.project-links a').forEach(a=>content.append(a.cloneNode(true),document.createTextNode('   ')));
  dialog.showModal();document.body.style.overflow='hidden';
 });
});
dialog.querySelector('.case-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{document.body.style.overflow='';lastCaseButton?.focus({preventScroll:true});});
// Selecting a project from the toolkit restores the full project list.

document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{
 if(motionOff())return;
 document.querySelectorAll('.project-card:not([hidden])').forEach((card,i)=>card.animate([{opacity:0,translate:'0 25px'},{opacity:1,translate:'0 0'}],{duration:550,delay:Math.min(i*60,240),easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}));
}));
