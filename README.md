# Pressed-Flora Astrolabe (v1.0.0)

A dark botanical fantasy resource-management 2D browser game built with **HTML5 Canvas**, **CSS3**, and **Vanilla JavaScript** (ES Modules, zero external dependencies))

Inside magical glass conservatories, align three concentric pressed-flora brass astrolabe rings, triangulate three celestial star bearings before dawn, manage limited botanical energy and nectar charges, and keep a fragile astral crystal balanced on a tilting beam while purging spore-drift contamination.

## Features

- **Three Concentric Brass Rings**: Independently rotate the Moonfern, Sunpetal, and Starorchid pressed-flora rings via keyboard, mouse drag, or scroll wheel.
- **Three-Star Triangulation**: Align each pressed flower with its star bearing and hold to lock the constellation before sunrise.
- **Resource Management**: Rotating rings and purging spores consume Botanical Energy; spend Nectar Charges (`[Space]`) for emergency energy bursts.
- **Crystal Balance Beam Physics**: Counterbalance the tilting brass beam (`[Q]`/`[E]` or click beam arms) against crystal weight, ring torque, conservatory drafts, and spore impacts.
- **Spore Contamination & Advanced AI**: Click spores directly or trigger a Botanical Pulse (`[F]`) to purge drifting spores, splitting cluster pods, and crystal-seeking spores.
- **Two Distinct Levels**:
  - **Level 1 — Tutorial Conservatory**: Calm greenhouse with progressive step-by-step guidance and generous dawn timer.
  - **Level 2 — High-Pressure Finale**: Storm-lit conservatory with tighter tolerances, scarce energy, unstable beam, wind gusts, and advanced spore AI.
- **Procedural Web Audio & Particles**: Synthesized brass clicks, harmonic star chimes, purge pops, and particle bursts (mute anytime with `[M]`).

## Controls

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Select Ring 1 / 2 / 3 | `1`, `2`, `3`, or `Tab` | Click on a ring band |
| Rotate Active Ring | `A` / `D` or `←` / `→` | Drag around ring / Scroll wheel |
| Counterbalance Beam | `Q` / `E` or `Z` / `C` | Click/hold left or right beam arm |
| Purge Spores | `F` (Botanical Pulse) | Click directly on spores |
| Restore Energy (Nectar) | `Space` | — |
| Pause / Resume | `P` or `Esc` | Menu buttons |
| Instant Restart | `R` | Overlay button |
| Mute / Unmute Audio | `M` | — |

## Running Locally

Because the project uses native ES Modules (`<script type="module">`), serve the directory over a local HTTP server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in a modern browser.

## Running Automated Tests

```bash
/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc -m tests/test_suite.mjs
```

## Project Structure

```text
pressed-flora-astrolabe/
├── index.html                        # HTML5 Canvas host page
├── css/
│   └── style.css                     # Responsive 16:9 viewport & brass frame styling
├── js/
│   ├── main.js                       # Entry point & browser lifecycle hooks
│   ├── config.js                     # Virtual resolution, palette & version constants
│   ├── audio/
│   │   └── SoundEngine.js            # Procedural Web Audio API sound effects
│   ├── core/
│   │   ├── Game.js                   # Root coordinator & gameplay loop integration
│   │   └── StateManager.js           # MENU, PLAYING, PAUSED, VICTORY, GAME_OVER states
│   ├── effects/
│   │   └── ParticleSystem.js         # Capped burst particles & screen flash feedback
│   ├── engine/
│   │   ├── CanvasScaler.js           # High-DPI 1280x720 virtual coordinate scaler
│   │   ├── GameLoop.js               # Capped delta-time RAF loop & FPS telemetry
│   │   └── InputManager.js           # Unified keyboard & virtual-space pointer input
│   ├── entities/
│   │   ├── Astrolabe.js              # 3 concentric pressed-flora brass rings
│   │   └── CrystalBeam.js            # Tilting balance beam & crystal payload physics
│   ├── levels/
│   │   ├── LevelConfig.js            # Data-driven Level 1 & Level 2 parameters
│   │   └── TutorialGuide.js          # Contextual step-by-step Level 1 prompts
│   ├── systems/
│   │   ├── DawnTimer.js              # Dawn countdown & progressive sunrise glow
│   │   ├── ResourceManager.js        # Botanical energy & nectar charge management
│   │   ├── SporeSystem.js            # Spore-drift, cluster/seeker AI & purge particles
│   │   └── TriangulationSystem.js    # 3-star bearing alignment & constellation lock
│   ├── ui/
│   │   ├── HudRenderer.js            # Botanical-brass HUD gauges, stars & dawn timer
│   │   └── MenuOverlay.js            # Main Menu, Field Guide, Pause & Outcome overlays
│   ├── utils/
│   │   └── math.js                   # Angle wrapping, interpolation & geometry helpers
│   └── world/
│       └── ConservatoryEnvironment.js # Cached glass dome, starfield, flora & plinth
├── tests/
│   └── test_suite.mjs                # Automated unit & end-to-end gameplay verification
└── README.md
```

## Development Roadmap (20/20 Complete)

- [x] **Phase 01** — Initialize project foundation
- [x] **Phase 02** — Create conservatory environment
- [x] **Phase 03** — Implement game states
- [x] **Phase 04** — Add player controls
- [x] **Phase 05** — Implement astrolabe mechanics
- [x] **Phase 06** — Add star triangulation
- [x] **Phase 07** — Implement resource management
- [x] **Phase 08** — Add crystal physics
- [x] **Phase 09** — Implement spore contamination
- [x] **Phase 10** — Add dawn countdown
- [x] **Phase 11** — Build tutorial level
- [x] **Phase 12** — Complete Level 1
- [x] **Phase 13** — Build Level 2
- [x] **Phase 14** — Add advanced spore AI
- [x] **Phase 15** — Integrate gameplay systems
- [x] **Phase 16** — Implement HUD
- [x] **Phase 17** — Add audio and effects
- [x] **Phase 18** — Implement win and lose systems
- [x] **Phase 19** — Test and optimize
- [x] **Phase 20** — Release version 1.0.0
