# Cargo Ship Crane Operator: the real prompt history

These are the actual instructions we gave Astra 6.3 (Persistent mode, OpenAI Codex harness), in order. Text is verbatim except where marked ⟦edit: …⟧, which covers local file paths, API-key locations, our cost-tracking rules, private compute details and internal notes. Astra's own replies, code and screenshots are not shown here. The result of all these turns is this repository: the history runs up to the mobile turn (turn 8), which produced the build that is live at cargocraneoperator.com.

**Before turn 1, design work.** Jared's AI assistant brainstormed crane-game directions with Jared. The first idea was a tower crane on a building site. Jared pivoted it to a ship-to-shore container crane at the Port of Oakland, with swing control as the core mechanic. The assistant then built a packing mockup and a playable 2D swing-control prototype, "Berth 58: Swing Shift" (five rounds, arrow keys, an analytic pendulum). Jared played it and approved the feel. It became `refs/prototype/index.html`, which the brief tells Astra to port exactly. A few concept frames went into `refs/concepts/` as mood references. ⟦edit: the concept frames are not included in this repository⟧

**One build, one long session.** Every turn went to the same Codex session. "The client" is Jared. "The client's reviewer" is Jared's AI assistant, which played each build and relayed notes.

**Not shown:** a compute-only follow-up during turn 6 that moved the hero render onto a rented cloud GPU, and the interrupt/resume mechanics we used to deliver each steer. Neither changed the design. There was no separate trailer turn: Jared's AI assistant later rendered the trailer with the deterministic capture rig Astra built in turn 3.

Standing instructions file (AGENTS.md), read by Astra on every turn:

> # AGENTS.md ⟦edit: template header with a local path removed; unrelated instructions from a parent folder omitted⟧
> You are building a beautiful real-time 3D browser game (Three.js) at web/index.html (≤ 10 MB).
>
> Rules:
> 1. After EVERY significant change: serve the build and take screenshots into ./shots ⟦edit: local serve/screenshot script paths and port removed⟧ — then OPEN and CRITIQUE the screenshots. List 3 concrete visual flaws and fix the worst one before adding features.
> 2. Expose window.__setCam({pos:[x,y,z],look:[x,y,z]}), window.__cams (named presets incl. close-ups), window.__fps, window.__tris.
> 3. Lighting: bake GI/AO offline (write a small baker), keep sun/specular dynamic. HDR + tone mapping + exposure adaptation.
>
> 9. ⟦edit: cost-tracking rule removed. It also said: max 2 subagents.⟧
> 10. Hosts: this machine only; no cloud resources; no Blender needed. Shared machine: one headless browser at a time.
> 11. FEEL FIRST: the physics/controls must match refs/prototype/index.html; tests/autopilot.mjs and the feel-parity test must pass before visual polish milestones are reported.

(Rules 4–8 were missing from this copy of our template. The numbering is as Astra saw it.)

---

## Turn 1: the brief, a Phase 0 vertical slice (Dec 20)
> # Cargo Ship Crane Operator: Port of Oakland. Phase 0 vertical slice (Astra prompt, Persistent mode ⟦edit: cost label removed⟧)
> 
> Build a **3D, browser-playable ship-to-shore (STS) container crane game set at the Port of Oakland**. This run is the **Phase 0 vertical slice**: Round 1 must be fully playable and beautiful, and it must *feel* exactly like the 2D prototype the client already approved. Later phases add Rounds 2–5 and a daily mode, so architect for that, but don't build them now.
> 
> Work on this for **at most 6 hours**. Give me a playable local build as early as possible (target: within the first 90 minutes), then keep improving it.
> 
> ## The single most important thing: the feel
> The client played `refs/prototype/index.html` (open it, play it, read its source) and said it's fun at about the right difficulty with arrow keys. **Port its control and physics model exactly**, then render it in 3D. Don't "improve" the physics into a full 3D rope sim.
> - **The physics is 2D in the trolley plane.** It's an analytic pendulum with variable rope length: φ'' = (−g·sinφ − a_trolley·cosφ + a_wind·cosφ − 2·L′·φ′)/L − c·φ′, with c = 0.035 (assist OFF) or 1.6 (assist ON). Physics runs at 1.5× real time with small fixed substeps.
> - **Speeds** (real STS values): trolley max 4 m/s with 1.0 m/s² acceleration and deceleration when the key is released (spring-back); Shift = fine mode at 0.5 m/s and 0.8 m/s². Hoist: empty 2.5 m/s, loaded 1.6 m/s, fine 0.4/0.3, ramping at 3 m/s². Rope length is clamped at 2.5 m minimum.
> - **Grab, land and contact rules exactly as in the prototype:**
>   - Lock with Space only when the spreader rests on the target box (within ±0.35 m horizontally and vertically) and the trolley is slower than 0.4 m/s.
>   - A landing counts on the goal within 0.3 m, or 1.2 m on the quay and 0.45 m for the hatch cover, with horizontal speed under 0.5 m/s.
>   - A hard landing is touching down faster than 1.0 m/s.
>   - A "CLANG" bump is hitting anything else while lowering, or moving sideways at 0.3 m/s or more, with a 2 s cooldown. Gently resting or lifting off never counts as a bump.
>   - Unlock with Space once landed.
>   - The ship rolls gently at its berth (about 0.25° in Round 1), plus a small heel from moment changes.
> - **The only things allowed in the third dimension are cosmetic and need no player input:** a little out-of-plane sway and twist of the box in wind, rope catenary and shimmer, spreader flippers, and so on.
> - **Controls:** arrow keys are the DEFAULT (← → trolley, ↑ ↓ hoist, Shift fine, Space lock/unlock). The ADVANCED option, under a Controls toggle in settings, is the mouse-drag virtual joystick from the prototype: hold and drag, ±90 px means full speed, 6% deadzone, response curve exponent 1.6, spring-back on release, right-click or Space to lock. Desktop only.
> - Keep the prototype's anti-sway assist toggle (OFF by default).
> - **Acceptance test (required):** write `tests/autopilot.mjs` (Playwright, already in node_modules on this machine ⟦edit: local path removed⟧) that drives the real input through debug hooks and completes Round 1 headlessly with 0 page errors, and a feel-parity test that steps your physics and the prototype's with the same input sequence and checks the swing angle matches within 5%. Expose `window.__game` (state, setKeys, step) for this. Tip: scroll the canvas into view before mouse events in Playwright.
> 
> ## Round 1 content: "Slack water, 6 am"
> The ship is already loaded. The job card is 4 moves: unload 4 import boxes from deck stacks onto waiting trucks (lanes are under the crane, between the legs). One of them is a far-outreach row. Calm water, no wind, dawn light. The HUD shows a job card, the timer against par (2:30), and moves/hr at the end (Oakland pros are about 30), bumps and hard landings, and a 3-star result (finished / clean / under par). After the result screen, offer "Replay" and a teaser card: "Coming next: the 2 pm westerly". Build the rounds as **data-driven definitions** (setup function plus moves list plus conditions such as wind, swell, fog, sky and par) so Rounds 2–5 can be dropped in later.
> 
> ## The world (3D, recognizable, not surveyed)
> - **The crane:** a modern white Oakland STS crane with a **box-girder boom** (NOT a lattice jib; the concept frames got this wrong), an A-frame/apex with forestays and backstays, a machinery house, sill beam, legs on rails, a trolley with an underslung operator cab, ropes and a yellow telescopic spreader with twistlocks and flippers. The boom-raised silhouette of the neighbouring cranes should read as the famous "AT-AT" look.
> - **Berth:** a row of 3–5 more STS cranes along the quay (static, booms up or down), quay apron with lane markings, rails, light masts, trucks (chassis plus tractor) in lanes, a few straddle carriers and container stacks in the yard behind.
> - **Ship:** a large container ship alongside, mostly loaded. Show the bay we work in as fully modelled stacks with lashing bridges. Other bays can be instanced. Use **invented** shipping-line liveries; NO real brands or logos (no Maersk, MSC, CMA CGM, COSCO, etc.).
> - **Bay Area backdrop, the part that sells it:** the Bay Bridge (east span self-anchored suspension tower and west span suspension), the SF skyline (Salesforce Tower, Transamerica Pyramid), Yerba Buena Island, the Oakland hills behind the port, the water of the Bay. Dawn for Round 1. A sky/sun/time-of-day system that can later do 2 pm, golden hour and fog at night.
> - **Cameras:** the DEFAULT is the **cab view** (sitting in the trolley cab looking down through the glass floor and front window, with physical gauges on the console: a sway needle, load, and a small "Δx to target" readout). Add a **spreader cam picture-in-picture** inset (zoomed, for precise landings), and a **planning cam** toggle (key C) that gives the prototype's side cross-section view in 3D. Mood references: `refs/concepts/` (oak_01_cab = the hero composition, oak_03_wide = the berth, oak_05_fog and oak_06_sail are for later rounds). `anchor_cab_style.jpg` is the client's chosen style anchor from the sister project: warm, cinematic and grounded, chunky readable shapes, tiny humans for scale. Aim for "beautiful real-time 3D", not photoreal-at-all-costs.
> - **Audio** (Web Audio, synthesized or CC0, small): crane hum, trolley motor whine proportional to speed, rope creak, twistlock clunk, metallic CLANG, gulls, distant ship horn, water lap. Add a placeholder hook for dock-crew radio lines ("easy... easy... you're on") with text captions. I'll supply TTS audio later.
> 
> ## Technical constraints
> - Three.js (WebGL2), the build at `web/index.html`, self-contained or with a small local assets folder, **≤ 10 MB total**, 60 FPS on a mid laptop GPU. Instance repeated geometry (containers!). CC0 textures are OK. No external network requests at runtime.
> - Harness contract: `window.__setCam({pos,look})`, `window.__cams` presets (cab, spreader, planning, berth-wide, bridge-view), `window.__fps`, `window.__tris`, plus `window.__game` as described above.
> - This machine only, with no GPU and no cloud. The machine is shared with two other runs, so keep headless browser and screenshot jobs lean (one at a time).
> 
> ## COST RULES ⟦edit: per-scene dollar limits, the billing-attribution script, subagent naming for billing and the metering/pause rules removed. What remains:⟧
> - **Subagents:** at most 2 at a time, tightly scoped.
> - Spend the polish on what the cab camera sees.
> - The concept frames and prototype settle the look and feel, so don't spend tokens exploring alternatives.
> 
> ## Working method
> - Suggested order: physics port + greybox (playable Round 1 in 3D, ugly is fine) → acceptance tests passing → crane model → world/backdrop → cab view, gauges and HUD → audio → QA.
> - After each milestone, write `progress/NN-<scene>.md` with 2–3 screenshots (progress/NN-*.jpg) and one paragraph on what changed and what's next. I post these to the client.
> - Keep CHANGELOG.md. Follow ./AGENTS.md (screenshot-and-critique loop, harness contract).
> - When done, write `SLICE_READY.md`: how to run it, test results (autopilot plus feel parity), known issues, and a short list of what Phase 1 (Rounds 2–5 + daily ship) needs.

---

## Turn 2: quality first (Dec 20, five minutes into the run)
⟦edit: this turn was mostly about cost tracking. Only its quality and time lines are kept.⟧

> STEER FROM THE CLIENT ⟦edit: reference to the brief's cost section removed⟧:
> - Quality of graphics and gameplay comes first. Do NOT cut quality, simplify the art, or wrap up a scene early ⟦edit: cost wording removed⟧.
> - ⟦edit: two bullets on cost tracking and the spend checkpoint removed⟧
> - Still be efficient: avoid wasted loops, don't explore alternate styles (the concept frames and prototype settle the look and feel), and keep headless browser jobs lean because the machine is shared.
> - The time limit is relaxed: take the time the slice needs to look and feel great, up to about 10 hours.
> Everything else in BRIEF.md stands (feel parity with the prototype first, tests must pass, progress notes, SLICE_READY.md). Continue from where you are.

---

## Turn 3: polish, then Phase 1 (Rounds 2–5 + daily ship), then Phase 2 (launch package) (Dec 20)
> NEW ASSIGNMENT FROM THE CLIENT: polish pass, then Phase 1, then Phase 2, in one continuous run.
> 
> The client played the Phase 0 slice and approved moving forward. Same rules as before: QUALITY FIRST. Never cut graphics or gameplay quality ⟦edit: spend checkpoint and cost-tracking instructions removed⟧. Use at most 2 subagents at a time ⟦edit: billing naming convention removed⟧. Keep headless browser jobs lean because the machine is shared. Keep the existing tests green the whole way through and extend them for every new job.
> 
> Name and branding: the game is "Cargo Ship Crane Operator", subtitled "Port of Oakland". Use that on the title/menu and the document title. "Berth 58" and "Swing Shift" can stay as in-world flavour (the berth sign, round headers), but not as the game's name.
> 
> ## STEP A: polish (scene: polish). Write progress notes, then POLISH_DONE.md when done
> Feedback from the client's reviewer, gathered while you were working. None of it reached you before the slice finished:
> 1. Water: reflections are grainy and blocky, especially under the ship hull and the skyline. Make them smooth and stable (better filtering, temporal stability, or a cleaner planar/SSR blend) at the same or better frame cost.
> 2. Ship: the stern accommodation block/deckhouse is too small. On a real large container ship it's a tall white block several storeys high with bridge wings. Scale it up so the ship reads at the right size next to the cranes.
> 3. Sky: the gradient has faint banding and blotches. Add dithering or blue noise.
> 4. Cab: from outside it reads as an opaque box. Give it a real glazed front and a glass floor panel. From inside, the player should be able to look straight down through the floor at the spreader and the load, which is the defining view of an STS cab. Keep the coffee mug, the "East Bay" pine air freshener, the grease-pencil sketch and the joysticks. The client loves them.
> 5. Job labels: no minus signs. "Deck row −2" and "Far row −4" read like typos. Use readable names, e.g. "Row 2 · waterside" / "Row 4 · far side" (or bay/row/tier notation with a short legend). Also check that the spreader plate label "58 • L1" isn't confusing while you're working lane 3. Fix the label or make its meaning obvious.
> 6. Landing precision: keep the 0.30 m seat tolerance (the client approved the prototype's difficulty), but GRADE each landing. ≤ 0.10 m is "On the pins" (bonus and a crew compliment), ≤ 0.20 m is "Good", ≤ 0.30 m is "Seated, sloppy". Show the grade at touchdown and in the results, and fold the average precision into the score/report. Keep the three-star rules as they are.
> 7. Moves/hr realism: the results screen shows ~125 moves/hr next to "Oakland pros average about 30". That comparison is misleading because the game doesn't model the whole real cycle. Remove the pros comparison, or replace it with something honest (e.g. a par-based rating, or "Shift pace: N moves/hr in this round"). Don't speed-hack the physics.
> 8. Dock-crew voices: record the radio lines as real speech. Use the OpenAI TTS API ⟦edit: API-key location removed⟧ (model gpt-4o-mini-tts; pick a fitting voice such as "ash" or "onyx" and use the instructions field to direct the delivery: a calm, friendly, slightly gravelly longshoreman foreman speaking on a handheld radio, unhurried, East Bay). Keep the output dry; your mixer adds the radio band-limiting and squelch. Generate the six existing lines plus every new line Phase 1/2 needs (wind warnings, hatch cover, yacht, fog, daily ship, shift complete) and two or three variants for frequent lines, so it doesn't sound repetitive. Encode them small (Opus/OGG or low-bitrate MP3, mono) and embed them in the build. ⟦edit: spend cap removed⟧ Log what you generated in docs/RADIO.md.
> 9. Performance: we can't verify 60 FPS on this host. Add an automatic quality tier (high/medium/low chosen from a quick frame-time probe at load, overridable in Settings) so slower laptops stay smooth. Keep high as the reference look.
> 
> ## STEP B: Phase 1. Rounds 2–5 and the daily ship (scenes: rounds, daily). Write PHASE1_READY.md when done
> Port the remaining rounds from refs/prototype/index.html (ROUNDS array), with the same physics and the same tolerances, into src/rounds.js as data-driven definitions. Each round changes ONE thing and keeps the ship mostly loaded, so rounds stay short (1–4 moves, about 1–3 minutes):
> - Round 2, "The 2 pm westerly": bright afternoon light. Load 4 export boxes (almonds, wine) from arriving trucks onto deck slots, landing on the cones. Gusty west wind through the Golden Gate pushes the load in the trolley plane (the prototype's wind model), plus cosmetic out-of-plane sway and twist. Add a windsock/anemometer in the cab and wind sounds. Trucks arrive with the export boxes, including the delayed 4th truck.
> - Round 3, "Open the hatch": lift a 9 t hatch cover panel, light and 5.8 m wide so it catches the wind like a kite, and lay it on the quay behind the legs. Then pull 2 boxes from the hold, where cell guides centre the box within 0.5 m. Then put the cover back on the coaming (0.45 m tolerance). Model the hatch coaming, the cell guides inside the hold and the hold lighting. This is the round where the glass-floor view pays off.
> - Round 4, "Out of gauge": golden hour. A 40-ft motor yacht on a flat rack is wider than the rack, top-heavy and catches the wind. It must touch down slower than 0.4 m/s onto the hatch. Make the yacht beautiful, because it's the trailer's money shot. Add slings or a spreader bar from the twistlocks to the rack, nervous crew radio, and a few onlookers on the quay.
> - Round 5, "Fog shift, midnight": night, with Karl the Fog rolling through the Gate. Volumetric-looking fog, sodium and LED floodlights casting light cones, the Bay Bridge lights fading in and out. Bigger swell roll. 3 discharge moves including the far row. You fly on the spreader cam, the gauges and the radio. Foghorns.
> - Shift flow: a round select/shift map with stars per round, saved in localStorage. Rounds unlock in order, with a "free play" option after completing the shift. Re-tune the par for each round from autopilot runs plus a margin for human play (document how).
> - Daily ship: one remixed round per UTC day, seeded by date. Seed the conditions (wind, light, fog, swell), the cargo (box mix, the occasional cover or out-of-gauge piece), the targets and the par. Validate every seed for stack access and truck turnover; fuzz 365 seeds in a test. Store the result locally. Add a shareable result line on a Copy button, Wordle-style, with no backend. For example:
>   "Cargo Ship Crane Operator · Port of Oakland · Daily #12 · ★★☆ · 2:41 · 🟩🟩🟨🟩 (precision per move) · 0 bumps"
> - Tests: extend the autopilot to complete every round (and a sample of daily seeds) headlessly with 0 page errors; keep feel parity ≤ 5% (now also with wind on); add fixtures for cover, hold guides, the yacht's touchdown speed and fog HUD visibility.
> 
> ## STEP C: Phase 2. Launch package (scene: launch). Write PHASE2_READY.md when done
> - Title/menu screen: "Cargo Ship Crane Operator · Port of Oakland" over a slow cinematic berth camera at dawn. Buttons: Start shift / Continue, Daily ship, Free play, Settings, Credits ("Built with GPT-6.3 Astra"). Keep it tasteful and fast to load.
> - End-of-shift finale: after Round 5 (or from the menu once unlocked), a short cinematic. The fog lifts at dawn, and the ship you worked sails out across the Bay, under the Bay Bridge's west span, past Alcatraz and out under the Golden Gate, while your shift report rolls (total moves, precision, stars, best round). Model a recognizable Golden Gate Bridge and Marin headlands for this. Lower detail is fine away from the hero path.
> - Trailer rig: expose `window.__trailer` with scripted camera paths and time-of-day presets, and write `tools/capture-trailer.mjs`. It renders a deterministic sequence of PNG frames (or a frame-accurate WebM) for these shots: the dawn berth establisher; the cab POV first lift; the glass-floor look-down; the westerly gust; the hatch cover flying; the yacht touchdown; a box CLANG/near-miss; the fog-shift floodlights; and the sail-away under the Golden Gate. Use a fixed timestep with no frame drops. Software rendering on this host is slow, so it's fine if capture takes hours at 1920×1080, but test it at low resolution first. Put the shot list and timings in docs/TRAILER.md. Don't render the full-resolution trailer in this run; just make it reproducible. The client will decide when to render.
> - Listing assets: a 1200×630 social card and a 16:9 thumbnail rendered from the game; a short description; and docs/PROMPT.md, a clean, shareable reconstruction of the prompts and steps that produced this game, with no confidential info (the client publishes these on astra-games).
> - Final QA across all rounds, both control modes, all quality tiers, the standalone file (≤ 10 MB if at all possible; if the voices and finale truly need more, stay ≤ 15 MB and explain in PHASE2_READY.md), 0 page/console errors, and 0 external requests.
> 
> Checkpoint discipline: after each step, publish nothing yourself. Write the READY file, and I'll verify and publish a link for the client. Keep writing progress/NN-*.md notes (continue numbering from 15) with 1–3 screenshots at each milestone, so the client can follow along.

---

## Turn 4: Phase 1 review, 13 fixes (Dec 20)
> STEER FROM THE CLIENT'S REVIEWER — Phase 1 review notes. Keep the same rules: QUALITY FIRST ⟦edit: spend checkpoint and cost-tracking reminder removed⟧, keep every test green and extend tests for each fix.
> 
> Phase 1 is accepted (checkpoints/phase1 stays frozen as-is). Please fold these fixes into web/ now, BEFORE any trailer capture or listing-asset renders, because every one of them shows up on camera. Continue the Phase 2 plan (finale sail-out, trailer rig, listing assets) afterwards. Write a short progress note for the fix pass and list each item as fixed / deliberately kept (with reason) in PHASE2_READY.md.
> 
> Visual
> 1. Drayage trucks: the tractor is a white box on a thin floating chassis. Give it a proper day-cab tractor (hood/grille, windshield, mirrors, fuel tanks, fifth wheel, wheels with tyres) and a real container chassis (rails, twistlock corners, landing gear). Trucks appear in every round and the trailer.
> 2. Crane portal legs read as flat grey concrete. Make them painted steel: panel seams, bolted splice plates, stiffeners, ladders/rest platforms, slight paint wear, matching the boom and girder paint.
> 3. Cab seen from outside: through the new glazing the interior is untextured grey blocks and a cone tree. Use the same interior detail (seat, consoles, sticks, mug, pine) at the exterior LOD when the cab is near camera.
> 4. Stray white line-art outline (looks like a wire-frame/dinosaur shape) floats to the right of the cab view in 23-far / 23-watch and over the right deck stack in 24-arrival. Find it (reflection probe, debug helper, outline pass?) and remove it.
> 5. Water still shows blocky stair-step reflections of the crane legs in the title shot (25-title lower right). Smooth those at the same frame cost.
> 6. Windsock: fully extended at 1-2 kt and pointing the same way for E and W winds, and opposite the wind arrow in the daily. Drive droop from wind speed (limp under ~3 kt, horizontal ~15 kt+) and heading from wind direction, consistent with the HUD arrow.
> 7. Fog (Round 5): too thin to force instrument work. Far rows stay fully legible. Add fog banks that roll through so that for stretches the close monitor / spreader camera is genuinely needed, while staying fair.
> 
> Gameplay
> 8. Grading is too lenient: a 61.9 cm "Seated, sloppy" landing still earns the Clean star and 3 stars. Beyond the 30 cm seat tolerance it should either not seat (re-lift) or clearly cost the Clean star, so that daily share squares mean something.
> 9. Lock gating: the "Space: Lock" prompt shows READY while the spreader is still descending at 2.2 m/s. Only show READY/allow lock when the spreader is landed (or nearly landed) and slow.
> 10. Out of gauge (Round 4): a 1:00 par is too tight for a finesse yacht lift. Loosen the par and weight that round's grade toward low sway and soft touchdown rather than speed.
> 11. Hatch cover (Round 3): 9 t is unrealistic. Real ones are roughly 20-40 t, so use a realistic mass with the feel to match. Move the laydown bay out of the truck lane (it is painted across a lane next to the traffic arrows) to behind the legs or another plausible spot.
> 12. The "moves/hr 125" readout (results screen) is unrealistic; real operators do ~25-35. Rescale or relabel it.
> 13. Progress shots: make each capture distinct (19-almonds and 20-gust were the same frame).

---

## Turn 5: visual pass before the trailer (Dec 20)
> STEER FROM THE CLIENT'S REVIEWER (steer-04: visual pass before the trailer). Same rules apply: QUALITY FIRST ⟦edit: spend checkpoint and cost-tracking reminder removed⟧. Keep every test green, and add a check for each fix where that's practical.
> 
> The sail-out looks great: the Bay Bridge west span, the SF skyline, the Alcatraz lighthouse and water tower, and the shared clock. Finish whatever you were in the middle of (the shift-report verification) first. Then fold in the fixes below BEFORE you capture any trailer footage or render any listing assets, because all of them show up on camera. After that, carry on with the Phase 2 plan. In PHASE2_READY.md, mark each item as fixed or deliberately kept (with a reason).
> 
> 1. Painted steel. The crane legs, boom and girders, and the cab underside and frame, still have a beige or grey blotchy noise finish that reads as stucco or concrete (see 27-portal, 28-underside, 29-floods). Change them to smooth, slightly glossy painted steel with low-frequency colour variation, vertical rain streaks, and rust bleed at welds, splice plates and bolt lines. Don't use high-frequency mottling. Keep the paint colour consistent across the legs, boom and cab frame.
> 2. Windsock. At Calm 0 kt it sticks out stiffly at about 45 degrees, and at 2 kt E it stood straight up. It should hang limp down the mast below about 3 kt, lift gradually with speed, and be horizontal at about 15 kt or more. The heading should always match the HUD wind arrow.
> 3. Water reflections are too crisp and mirror-like on wavy water (29-reflection, the west span in 30-west). Distort the reflections with the wave normals, add a fresnel fade and soften them with distance. In the foreground water of 30-alcatraz there are blotchy dark noise patches: smooth them. Keep the frame cost the same.
> 4. Sail-out bow wave. In 30-outbound the waterline spray looks like a line of glowing orange sparks along the whole hull. Replace it with a white foam bow wave at the stem, a quieter wash along the sides, and a proper wake astern. There should be no emissive dots along the waterline.
> 5. The Cape Lantern's hull is flat, untextured black in the close shots (30-alcatraz). Add plating seams, draft marks at the bow and stern, a name and port of registry on the stern, and light hull weathering.
> 6. The tug sits pinned alongside midships in every shot. For the outbound leg, have it lead on a towline or push at the bow or quarter, then cast off and peel away near the bridge. That gives the trailer a beat.
> 7. Make sure the voyage payoff (passing under the Golden Gate) gets the same care as the Alcatraz frame, since that is the trailer's closing shot.
> 
> Keep progress notes and distinct images as before.

---

## Turn 6: a Blender hero render for the title screen (Dec 21)
This came from item 5 of Jared's v2 playtest notes (turn 7). It went first because it touched no gameplay.

> NEW SMALL ASSIGNMENT FROM THE CLIENT: a high-fidelity Blender hero render for the title screen. ⟦edit: cost-tracking instruction removed⟧ Quality first, as always.
> 
> Scope: ONLY the title/home-page hero image and its integration. Do NOT change gameplay, physics, rounds, scoring or HUD. The client is collecting separate v2 gameplay feedback that you'll get later.
> 
> 1. Export: at the exact title-screen camera pose, time of day and frame (dawn berth establisher), export the visible scene from Three.js to glTF (GLTFExporter or equivalent). Bake instanced containers into real meshes. Keep PBR materials, liveries and decals. Include the cranes, Cape Lantern, the stacks, the quay, trucks, the Bay Bridge, the SF skyline, Yerba Buena Island and the Oakland hills. Fix anything that breaks in export.
> 2. Blender 5.3 (installed ⟦edit: local path removed⟧, CPU only, 8 cores, 61 GB RAM; headless via blender -b -P script.py): build a Cycles scene that matches the game's composition but at a far higher fidelity:
>    - a physical dawn sky (Nishita/sky texture) and sun matching the game
>    - light volumetric haze over the Bay
>    - a real water shader with fine ripples and a proper fresnel. The reflections must break up naturally: no mirror-crisp reflections and NO dark oil-slick blotches (the known problem in the game's water)
>    - painted-steel cranes with subtle weathering, and soft GI/AO
>    - a gentle depth of field and filmic/AgX tone mapping
>    Upgrade materials and geometry where the camera sees them (crane steel, container corrugation, the hull), and add small details if they help (gulls, a few lit windows, light-mast glow).
>    Iterate at low resolution and samples first, with a screenshot-critique loop and a comparison against the in-game title frame. Then do the final render at 3840x2160 with the denoiser. CPU render time of several hours is acceptable, but keep it within about 3 h total wall time for the final.
> 3. Integrate: the title screen shows the render (compressed AVIF/WebP, aiming for ≤ 900 KB, with a JPEG fallback), and it should crossfade seamlessly into the live dawn camera move when the player starts or after a few seconds idle. Match the framing and colour so the crossfade doesn't jump. Keep the single-file build size sensible (report it).
> 4. Also produce, from the same Blender scene: a 1200x630 social card and a 16:9 thumbnail (both rendered in Cycles, with the game's title lettering composited in), replacing the current ones that have water blotches.
> 5. Re-run test:all and test:standalone (0 page/console errors, 0 external requests). Write progress/NN-hero.md notes (continue numbering) with the frames, then HERO_READY.md: file paths, render settings, render time, build size and anything that's off.
> Do not publish anything yourself.

Eleven minutes later a short follow-up (not shown) moved the Cycles look-dev and final renders from this CPU onto a rented cloud GPU.

---

## Turn 7: v2, Jared's playtest (Dec 21)
> NEW ASSIGNMENT FROM THE CLIENT: v2. The client has played the Phase 2 build end-to-end. Read work/v2-feedback/FEEDBACK.md IN FULL (screenshots are in work/v2-feedback/). It contains 7 client items, his decisions, and the reviewer's queued visual list. Implement all of it. Same rules as always: QUALITY FIRST; ⟦edit: spend checkpoint and cost-tracking scene ids removed⟧ max 2 subagents ⟦edit: billing naming convention removed⟧; keep headless browser jobs lean.
> 
> Priority order:
> 1. Contact physics (item 1: no snap-up; side-face collisions; corner deflection; sliding into wells; one scrape = one bump) and the cell guides (item 4: physical guides, no silent input override, natural swing release, visible rails). These are the bugs that block players. Add regression tests that reproduce the client's two situations (the Round 2 well beside the left stack in a westerly; Round 3 travelling early out of the hold).
> 2. Wind shelter (item 3) + a Round 2 re-tune so it's beatable (readable gusts and lulls, a gust warning). Validate with a HUMAN-LIKE autopilot (reaction delay ~250-400 ms, imperfect braking, mild over-correction), not only the perfect bot. Report clear rates and median times per round for the human-like bot.
> 3. HUD rules (item 6 decision): exact metres only in Round 1; Rounds 2-5 and daily = direction + target only ("→ to lane 2"); hide the numeric Δx/Δh in the inset after Round 1; an Easy setting restores them and flags the score as assisted. Spreader cam +20% height, with the extra view below the load (item 2).
> 4. Fog round redesign (item 6 a-f, all approved, including the signalman speaking from his own side; make it the hardest round). Swing alarms and scoring (item 7). Generate the new radio lines with the existing TTS pipeline ⟦edit: spend cap removed⟧.
> 5. The reviewer's visual list at the top of FEEDBACK.md (water blotches/mirror-crisp close water, Golden Gate look-back geography, tug-turn wake, steam-like fog wisps, bow deckhouse box, rust streaks too red, the "Precision NN%" label reading as failing, cube-head dockworkers). Use the new Blender hero/social card/thumbnail if they exist.
> 6. Re-tune all pars from human-like autopilot runs. Keep feel parity with the prototype in free swing (excluding contact/shelter zones; document the exemptions). Full QA: test:all, test:standalone, both control modes, all quality tiers, 0 page/console errors, 0 external requests.
> Write progress/NN-*.md notes (continue numbering) with 1-3 screenshots per milestone, then V2_READY.md (what changed per item, test results, human-like bot stats per round, known issues). Do not publish anything yourself.

⟦edit: Jared's full playtest notes omitted⟧ (Astra read them from a feedback file in the project. In short: seven items Jared dictated while playing, covering contact physics, a taller spreader cam, wind shelter behind stacks, the hold cell guides, the Blender title render, a fog-round redesign and swing alarms, plus his decisions on each, along with a short list of visual fixes from the reviewer.)

---

## Turn 8: make it work on phones (Dec 23)
This brief was shared by all six games in the series.

> You are resuming your own game project. Gameplay and trailer work are done or paused. This is the next job: **make this game genuinely fun on a phone.**
> 
> ## Who it's for
> Very casual players who tap a link on X or howthebayworks.com from their phone and try the game for ~2 minutes. No keyboard, one or two thumbs, often one-handed, often in portrait. Jared tested on a Pixel: graphics render fine, but the controls are unusable because everything is keyboard-driven.
> 
> ## The core principle (most important)
> **Adapt the gameplay to the phone; don't paste a virtual keyboard on top of desktop gameplay.** For every scene/level, ask: "what does this moment become when the input is a thumb?" It is fine — encouraged — to make a touch mode with simpler or different mechanics, fewer simultaneous controls, auto-assists (auto-steer, auto-align, snap, slow-mo, generous tolerances), a shorter first session, or a subset of levels/modes. A mobile player who has fun in 2 minutes beats a faithful port nobody can control. If a mode can't be made fun on touch, hide it on mobile and say so in a friendly way ("Advanced mode is desktop-only").
> 
> ## Orientation
> **Support portrait whenever the gameplay makes it feasible** (Jared's call: portrait is what drive-by users hold). Reframe the camera / FOV / HUD for a tall screen rather than letterboxing. Use landscape only where portrait truly can't work, and then show a clean "rotate your phone" prompt. If you support both, both must be polished. Decide this per scene and record why.
> 
> ## Series-wide conventions (keep the six games consistent)
> - Touch mode activates on `matchMedia('(pointer: coarse)')` / first touch event, NOT user-agent sniffing. `?touch=1` forces it on desktop, `?touch=0` forces it off.
> - **Desktop must be unchanged.** Keyboard/mouse play, existing tests and desktop look are not regressed.
> - Thumb-zone layout: primary controls bottom-left / bottom-right, ≥ 48 CSS px targets, clear of the home-indicator; respect `env(safe-area-inset-*)`.
> - Control vocabulary to reuse: virtual stick, vertical/horizontal slider or lever, hold-to-act button, tap, swipe/flick, drag-to-move, pinch to zoom, two-finger drag to orbit. Prefer direct manipulation (touch the thing) over abstract buttons.
> - On touch, **never show keyboard prompts** ("press Space", "WASD") — every tutorial/coach line must have a touch wording. Grep for key names in UI strings.
> - Kill browser gestures inside the canvas: `touch-action: none`, no pull-to-refresh, no double-tap zoom, no text selection / long-press callout; lock page scroll while playing.
> - Audio unlocks on first tap. Optional light haptics via `navigator.vibrate` (Android) for clunks/collisions.
> - Offer a fullscreen button where supported (Android); iOS Safari has no fullscreen for canvas, so design for the visible viewport (`100dvh`, handle the URL bar resizing).
> - Performance on phones: cap devicePixelRatio (≤ 2, lower if needed), a mobile quality tier (shadows/particles/draw distance), keep GPU memory modest — **iPhone Safari silently reloads the tab when WebGL memory is too high**. Handle `webglcontextlost` gracefully. First interaction within ~10 s on a phone connection; show a loading progress bar.
> - Pause on `visibilitychange`; resize/orientation changes must not break the camera or HUD.
> 
> ## Testing loop (tight, local, free)
> Use Playwright device emulation (browsers already installed; use your project's existing browser wrapper, e.g. scripts/one-browser.sh, and `nice` — the host is shared). Minimum matrix:
> - **Pixel 7** (Chromium) portrait + landscape
> - **iPhone 15** (WebKit engine — this is our iOS Safari proxy; treat WebKit failures as real bugs) portrait + landscape
> - one small phone (iPhone SE / 375×667) portrait
> Use real touch input (`hasTouch`, `page.touchscreen`, CDP touch for multi-touch/drags), not mouse clicks. Write a scripted **touch-only playthrough** of the first-session experience (title → tutorial → first level/shift → completion screen) and run it on every device. Check: no console errors, all controls reachable and ≥ 48 px, nothing under notches/home bar, no keyboard prompts visible, frame time reasonable with the mobile tier.
> Emulation can't measure real phone GPU speed or feel — note anything you suspect needs a real-device check in MOBILE_READY.md. We'll do real-device spot checks after you deliver.
> ⟦edit: pointer to our private GPU machines removed⟧
> 
> ## Steps
> 1. **MOBILE_PLAN.md first (short):** per scene/level — orientation, the touch control scheme, and what gameplay changes for mobile (and what is hidden on mobile). Then build it.
> 2. Implement the touch mode + mobile quality tier.
> 3. Run the device matrix; iterate until the touch-only playthrough is clean on all devices and desktop tests still pass.
> 4. Package the release build the same way as your last release (same folder/zip conventions), as the next version.
> 
> ## Deliverables
> - `MOBILE_READY.md` in the project root: orientation decisions, control scheme per scene, gameplay changes, devices tested + results, known issues / needs-real-device notes, path of the release build.
> - `work/mobile/sheet-<device>-<orientation>.jpg` contact sheets from the touch playthroughs.
> - `work/mobile/touch-demo.mp4` — ~20–30 s capture of touch play in portrait (or landscape if that's the decision) with visible touch indicators.
> - Do not publish anything yourself, and do not re-render the trailer. We review and publish.

> Starting ideas for this game (you know it better, so override freely):
> - **Cargo Crane:** drag the trolley directly, vertical hoist slider, big spreader lock/unlock button, pinch zoom. Consider assists (sway damping) in touch mode.
> 
> ⟦edit: starting ideas for the other five games in the series removed⟧
