# Hamish Marshall Dawson — AI & Software Engineer

> Final-year MEng Software Engineering student at Heriot-Watt, University Prize winner (highest grade in my year) and AI/ML Engineer Intern at STMicroelectronics. I build perception-to-control robotics, publish human-robot interaction research and run quantised local AI pipelines on constrained hardware.

## Overview

- **Status:** Final-year MEng Software Engineering · Heriot-Watt · graduating June 2027
- **Seeking:** Graduate AI/ML and software engineering roles · from summer 2027
- **Degree:** MEng Software Engineering · Final year (Heriot-Watt University)
- **Location:** Edinburgh, UK (55.9533°N 3.1883°W)
- **Research:** AI trust × input latency (Teleoperated robotics) — First-author paper published at British HCI 2026. ([DOI](https://doi.org/10.14236/ewic/BRITCHI26.44))
- **Website:** https://hamishmarshalldawson.com/
- **CV (PDF):** https://hamishmarshalldawson.com/cv.pdf
- **Email:** hamishmarshalldawson@gmail.com
- **GitHub:** https://github.com/Hamish-MarshallDawson
- **LinkedIn:** https://www.linkedin.com/in/hamish-marshall-dawson/

## Key Highlights

- **Fault detection:** 23% → 98% across 25 classes
- **First-author paper:** British HCI 2026
- **Dissertation:** 89/100
- **University Prize:** Top grade in my year
- **Degree:** On track for a First
- **Code for Good:** JPMorganChase · Oct 2026
- **HackTheBurgh:** Team lead · Nov 2026
- **User study:** 12 participants
- **EPSRC showcase:** Funding continued
- **Team lead:** 8 engineers shipped
- **Local pipeline:** Under 4GB of VRAM
- **H100 runtime:** 10 h → 35 min (17×)
- **Racing team:** 15+ partnerships
- **Class rep:** Rep of the Year
- **LocalMind:** Wakes on request
- **Judo:** Brown belt
- **Garioch Judo:** 4 years volunteering
- **Photography:** 10+ years
- **PC builds:** 5+ and counting

## Work Experience

### AI and Machine Learning Engineer Intern — STMicroelectronics
*May 2026 – December 2026 · Edinburgh*

- Raised fault-detection accuracy from 23% to 98% across 25 fault classes with an agentic vision-language-model pipeline that names unseen faults and routes known ones into existing classes, using CLIP routing and LoRA adapters.
- Cut runtime on 10,000 images from 10 hours to 35 minutes (17×) by profiling each stage on an H100 and batching images by adapter, then deployed the service on Azure.
- Extended GitHub Copilot adoption from 8 senior engineers to the head of validation in France and their managers, setting AGENTS.md and SKILLS.md conventions and drafting company-wide AI policy.
- Compared LoRA, RAG, quantisation and few-shot prompting across local VLMs and LLMs, and extended the pipeline to cluster unknown faults as well as name them.
- Built a data visualisation tool for a non-software team after meeting their senior engineers to pin down what they needed.

### Research Intern — Human-Robot Interaction — Heriot-Watt University
*Jun 2025 – Aug 2025 · Edinburgh · Supervised by Dr Theodoros Georgiou & Dr Marta Romeo*

- Ran a within-subjects study across five latency levels and two maze configurations, and wrote it up as a first-author paper (British HCI 2026, DOI 10.14236/ewic/BRITCHI26.44).
- Made the delay injection controlled and repeatable, validated across variable latency and network conditions, to de-risk real-world deployment of the TIAGo.
- Presented the work at the EPSRC Executive Showcase, ACM/IEEE HRI 2026 in Edinburgh and the UK Robotics Expo; the funding it won pays for further intern placements.

## Featured Projects

### TensorRoom
*Collaborative · 2026 – ongoing* | Categories: ml
URL: https://github.com/Hamish-MarshallDawson/TensorRoom

Photograph a room, name the pieces you want to change and see them redrawn, with everything else left exactly as it was. It all runs on a local GPU.

- 31 GB of models in 16 GB of VRAM: FP8/NF4 quantisation, GPU time-sharing
- Renders in 17–26 s behind a FastAPI worker, used from a phone
- Anyone shown in a photo is refused before anything is stored

Redesign a real room by describing it. Diffusion, segmentation, and language models wired into one pipeline that edits the space you point it at. 31 GB of models (Qwen-Image-2.1, Grounding DINO, SAM) fit in 16 GB of VRAM through FP8/NF4 quantisation and GPU time-sharing, and renders take 17–26 s behind a FastAPI worker.

**Stack:** Local models, Segmentation, RAG, LLM, Image diffusion, LoRA

### Lothian Bus Display
*Open source · C++ · Completed 2026* | Categories: performance, robotics
URL: https://github.com/Hamish-MarshallDawson/Lothian-Api-Bus-Display

Live Edinburgh bus times on a 3.5-inch touchscreen, run by my own C++ on a Raspberry Pi 5. Tap a bus to follow it on a map, or tap a route to hide it.

- C++17 with my own graphics layer: anti-aliased text and fonts baked at build time
- Into or out of city, worked out from the operator's own timetables
- RGB565 frame buffer, alpha blending; PNG snapshots test screens with no hardware

A bus board for Edinburgh: live Lothian departures on a 3.5-inch touchscreen, from a Raspberry Pi 5 running C++17. I replaced the vendor's paint library with my own graphics layer: a canvas over an RGB565 frame buffer, anti-aliased text from fonts baked at build time, rounded shapes and alpha blending. Departures, timetables and live bus positions come from the Lothian open data API. Tap a departure to follow the bus on an OpenStreetMap map, with its lateness worked out from where it is against the timetable. A snapshot mode renders any screen to PNG from test data, so the screens were built and tested without the hardware.

**Stack:** C++17, Raspberry Pi 5, SPI display, Novus API, OpenStreetMap, Embedded

### LocalMind
*Personal · 2026 – ongoing* | Categories: ml, performance
URL: https://github.com/Hamish-MarshallDawson/LocalMind

A private assistant on my own PC that I can message from my phone. It wakes the GPU when I need it, searches my own documents and tailors a LaTeX CV to a job advert.

- Qwen3-VL 8B on a 16 GB RTX 5080, context sized from free VRAM
- Front end on Proxmox behind Tailscale; Wake-on-LAN boots the GPU
- The PC switches itself off after ten idle minutes

A private vision-language assistant (Qwen3-VL 8B on a 16 GB RTX 5080) that lives on my own PC and answers from my phone. The front end runs on Proxmox behind Tailscale and wakes the GPU workstation with Wake-on-LAN when I message it, then lets it switch itself off again. It's a tool-using agent: RAG over my own documents, web search, voice in and out, and it can tailor a LaTeX CV to a job advert and compile it. Models, documents and chats stay on the machine.

**Stack:** VLM, Tool-using agent, RAG, Voice, Tailscale, Wake-on-LAN

### Gyminit
*Personal · 2026* | Categories: performance
URL: https://gyminit.hamishmdawson.workers.dev

A free, ad-free gym tracker for my friends that installs on a phone and logs a workout even with no signal. Signed out, nothing leaves the device.

- Data lives on the phone; sign in with an emailed code to back it up
- Offline-first PWA on React, TypeScript and Cloudflare Workers
- 260+ unit tests, plus end-to-end checks at phone sizes

A free, ad-free gym tracker I built for a small group of friends. It installs on a phone like an app and logs strength and cardio quickly, even with no signal. I designed it offline-first, so your data lives on the phone; signing in with an emailed code adds an optional cloud backup. I also used it to practise multi-agent orchestration, directing a team of AI coding agents through the build.

**Stack:** React, TypeScript, PWA, Offline-first, Supabase, Cloudflare Workers

### Poseidon
*HackTheBurgh · Team lead · Nov 2026* | Categories: ml
URL: https://github.com/Hamish-MarshallDawson/Poseidon

Watches live ship tracking and flags ships that go quiet while others in the same area keep reporting. A flag is a prompt to review, not an accusation.

- Team lead of four, from brief to working demo in 24 hours
- One evening replayed: 2,326 gaps, 654 candidates, 1,097 coverage gaps
- Won MLH Best Use of ElevenLabs; finalist for G-Research, HRT, Metaview

Live ship tracking that flags ships going quiet while other ships in the same area keep reporting. It merges AISStream's worldwide feed with Digitraffic's Finnish one, so a ship heard twice is stored once, and gives an analyst a short list of candidates, a risk order for each ship with its reasons, a replay and a shared team workspace. A flag is a prompt to review, not an accusation. It won MLH Best Use of ElevenLabs and was a finalist in the G-Research, Hudson River Trading and Metaview challenges. A route model trained on Danish Maritime Authority AIS estimates up to 24 hours ahead with 80% and 95% circles, and the go-dark ranking is weak and labelled so. I led the team of four at HackTheBurgh; each of us directed a coding agent in one repository.

**Stack:** React, MapLibre, Python, TimescaleDB, LightGBM

### 50+ Network impact platform
*Code for Good · JPMorganChase · Oct 2026* | Categories: ml
URL: https://github.com/glasgow26/Team-2
Charity: [West Lothian 50+ Network](https://westlothian50plusnetwork.co.uk/)

A feedback and impact platform for a charity that supports people aged 50 and over. Members answer a short survey online, on paper or in a recorded conversation.

- 46 unit, integration and acceptance test suites; Docker Compose on AWS EC2
- Two databases, AES-256-GCM, HMAC phone look-ups, no figure from under 5 people
- AI form transcription; WCAG 2.2 checks on 11 survey screens, 20+ staff routes

A feedback and impact platform for the West Lothian 50+ Network, built in under 24 hours from brief to demo. Our team of five had never met before the hackathon, and I was lead front-end developer. We built it to the charity's own brief.

**Stack:** Next.js 16, React 19, TypeScript, PostgreSQL + Drizzle, OpenRouter AI

## More from the Project Vault

### Language based control for Robotic Arm Object Swapping
*Dissertation · 89/100* | Categories: research, robotics, ml

A robotic arm that takes a spoken instruction and carries it out, multi-step commands included. OpenCV handles perception, a visual-action model drives manipulation, and an LLM with speech recognition sits on top. The whole pipeline runs locally, under 4GB of VRAM.

**Stack:** VLA, LLM, ASR, OpenCV, Model training

### Trust in Teleoperation Robotics Study
*HRI research · British HCI 2026* | Categories: robotics, research, performance

Research internship on how input latency changes an operator's trust in a teleoperated robot. I designed and ran a 12-participant study, built the Linux and ROS simulation environment used to test a TIAGo dual-arm robot under controlled delay, and presented at the EPSRC Executive Showcase. It was a within-subjects study across five latency levels and two maze configurations, and the first-author paper is published at British HCI 2026 (DOI 10.14236/ewic/BRITCHI26.44). The work secured continuation funding.

**Stack:** ROS1/2, User study, Experimental design, Publication

### Iteration Inc
*Team lead · 2024–2025* | Categories: ml
URL: https://iteration-inc.vercel.app/

A deployed serverless smart care-home platform. I led a team of 8 engineers through build and release, and owned authentication, device settings and the energy-saving recommendations, with accessible design for older users as the priority. Carer and resident user studies shaped the UX.

**Stack:** Serverless, Authentication, Accessibility, Full-stack

### Minecraft Companion Agent
*Conversational agents coursework* | Categories: ml, performance
URL: https://github.com/CordlessGnu/F21caGames2

A group-built in-game helper for Minecraft that runs entirely on the local machine. It watches what the player is doing, answers questions, and warns them about danger before it reaches them — no cloud calls anywhere in the loop. My part was the low-latency text-to-speech that lets it talk back in real time.

**Stack:** LLM, VLM, Whisper, Local models, TTS

### Bonin' Loot
*Games programming coursework* | Categories: performance
URL: https://hamishmad.itch.io/bonin-loot

A game built in C# and Unity for the Games Programming coursework: procedurally generated levels, hundreds of item combinations and three boss fights. Published on itch.io and playable in the browser.

**Stack:** C#, Unity, Procedural generation

## Education

### MEng Software Engineering — Heriot-Watt University
*Sept 2022 – Jun 2027 · Edinburgh*

- On track for First Class Honours.
- University Prize winner, Summer 2026 — the highest grade across all courses in my year.
- Year 4 Honours Dissertation, 89/100: a local perception-to-control pipeline in under 4 GB of VRAM that lets a robotic arm swap objects on spoken command, joining OpenCV, a visual-action model, an LLM and speech recognition.
- Coursework highlights: low-latency text-to-speech for real-time use in Minecraft, a predictive crop-planting model from soil data, and particle swarm optimisation with neural networks.

## Hackathons

### HackTheBurgh XIII (University of Edinburgh CompSoc)
*Sat 7 – Sun 8 Nov 2026 · Edinburgh · 24 hours*

- Poseidon: live ship tracking that flags ships going quiet while other ships in the same area keep reporting, so an analyst gets a short list to check. A flag is a prompt to review, not an accusation.
- I led a team of four, each of us directing a coding agent in one repository. A pinned GitHub issue was the agents' message board, where each claimed its folders so no two edited the same files at once.
- Two live AIS feeds merged so a ship heard twice is stored once, every ship drawn on one GPU layer, and a replay of the stored history at up to 300× speed.
- Replayed over one evening's log of 1.65 million messages, the gap detector found 2,326 silences across 24,615 ships: 654 looked deliberate and 1,097 were coverage gaps.
- We trained route and go-dark models and published the results, weak ones included: the go-dark ranking scored an AUC of 0.59 at 1 hour and 0.63 at 6.
- It won MLH Best Use of ElevenLabs, and we were finalists in the G-Research, Hudson River Trading and Metaview challenges.

Links: [See the project](https://hamishmarshalldawson.com/#vault) · [hacktheburgh.com](https://hacktheburgh.com/) · [Repo](https://github.com/Hamish-MarshallDawson/Poseidon)

### Code for Good (JPMorganChase)
*Fri 23 – Sat 24 Oct 2026 · Glasgow · 24 hours*

- A working feedback and impact platform for West Lothian 50+ Network, a charity that has to show its funders that walking groups and coffee mornings make older members less lonely. Shipped in 24 hours and deployed on AWS.
- I led the front end and the overnight build to the 9am deadline: eleven parallel coding agents working against Figma and Playwright, each with a scoped brief, and nothing merged until lint, type checks, tests and a person had passed it.
- Privacy by design: names and phone numbers encrypted (AES-256-GCM, with HMAC phone look-ups) in a separate database from anything members told us, and no figure shown that rests on fewer than five people.
- Backed by 46 unit, integration and acceptance test suites and a live Docker Compose deployment on AWS EC2, it had the technical judges praising the engineering and our JPMC supervisors calling it "incredibly polished".
- A team of five who met that morning. I stayed up for the whole thing, powered through, and had a great time.

Links: [See the project](https://hamishmarshalldawson.com/#vault) · [Visit charity](https://westlothian50plusnetwork.co.uk/) · [Repo](https://github.com/glasgow26/Team-2)

## Technical Toolkit

- **Languages:** Python, TypeScript, JavaScript, C++ (C++17), C, C#, Java, SQL
- **AI / ML:** PyTorch, scikit-learn, Pandas, Hugging Face, OpenCV, Ollama, Unsloth, LoRA, RAG, Quantisation, Bayesian optimisation, CLIP, Qwen3-VL, Grounding DINO, SAM, Whisper, LightGBM, QLoRA, FP8 / NF4 quantisation
- **Systems & tools:** Linux, Git, Docker, PostgreSQL, ROS1/ROS2, Proxmox, Tailscale, Vercel, Unity, FastAPI, React / Next.js, TimescaleDB, AWS EC2, Azure (H100), Cloudflare Workers, GitHub Actions CI/CD
- **Agents & workflow:** Claude Code, Codex, Herdr, Multi-agent orchestration, MCP servers, Playwright, Obsidian

## Leadership & Off-Duty

- **Student Representative** (School of Mathematical & Computer Sciences, Sept 2023 – present · Class Rep of the Year): Rebuilt how course feedback reaches academic staff, turning recurring complaints into agreed changes and improving course delivery across the school. Recognised with Class Rep of the Month and Class Rep of the Year, nominated again for 2025–2026. I have also presented to hundreds of younger computing students on placements and the graduate job market.
- **Branding and Media Manager** (Heriot-Watt Racing — Formula Student, Sept 2023 – Sept 2025 · 15+ partnerships): Two seasons translating what a multi-disciplinary engineering team's car could actually do into something sponsors would back — over 15 external partnerships secured. Restructured the software department's recruitment pipeline and documented handovers so the function ran on after I stepped down.
- **Volunteer Judo Coach** (Garioch Judo on Campus, Four years): Coached judo as a volunteer at Garioch Judo on Campus.
- **at the gym** (5x a week): Five sessions a week since I started university, and the habit has never really broken. Most of the people I know now I met through it. The confidence it built ended up mattering more outside the gym than in it — these days I get more out of helping friends hit their goals than my own.
- **building PCs** (5+ builds): Five-plus builds over the last few years, the most recent one my own and finally finished. Picking the parts is half the fun; the other half is what happens after. Right now that means falling back into Destiny 2 harder than I'd like to admit.
- **taking photos and videos** (10+ Years of experience): Recently picked up a Sony A7C II and have barely put it down since. Mostly Edinburgh — the city itself, and the people I end up wandering around it with.

## Machine-Readable & Agent Endpoints

| Resource | URL | Format |
| --- | --- | --- |
| Portfolio JSON | https://hamishmarshalldawson.com/api/portfolio.json | application/json |
| Projects JSON | https://hamishmarshalldawson.com/api/projects.json | application/json |
| OpenAPI 3.1 Spec | https://hamishmarshalldawson.com/api/openapi.json | application/openapi+json |
| API Catalog (RFC 9727) | https://hamishmarshalldawson.com/.well-known/api-catalog | application/linkset+json |
| MCP Server Card | https://hamishmarshalldawson.com/.well-known/mcp/server-card.json | application/json |
| MCP Endpoint | https://hamishmarshalldawson.com/mcp | Streamable HTTP (JSON-RPC 2.0) |
| Agent Skills Index | https://hamishmarshalldawson.com/.well-known/agent-skills/index.json | application/json |
| ARD AI Catalog | https://hamishmarshalldawson.com/.well-known/ai-catalog.json | application/json |
| Sitemap | https://hamishmarshalldawson.com/sitemap.xml | application/xml |
| API Docs | https://hamishmarshalldawson.com/docs/api/ | text/html |
