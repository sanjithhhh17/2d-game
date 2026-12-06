# Pressed-Flora Astrolabe

A dark botanical fantasy resource-management 2D game built with HTML5 Canvas, CSS3, and Vanilla JavaScript.

Inside magical glass conservatories, align rotating pressed-flora brass astrolabe rings, triangulate three star bearings before dawn, manage limited botanical energy, and balance a fragile crystal payload on a tilting beam while fending off spore-drift contamination.

## Running Locally

Because the project uses native ES Modules (`<script type="module">`), serve the directory over a local HTTP server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in a modern browser.

## Project Structure

```text
pressed-flora-astrolabe/
├── index.html               # HTML5 Canvas host page
├── css/
│   └── style.css            # Responsive conservatory viewport & brass frame styling
├── js/
│   ├── main.js              # Entry point & browser lifecycle hooks
│   ├── config.js            # Virtual resolution, palette, and game constants
│   ├── audio/
│   │   └── SoundEngine.js   # Procedural Web Audio API sound effects & mute toggle
│   ├── core/
│   │   ├── Game.js          # Root game coordinator & subsystem orchestration
│   │   └── StateManager.js  # Game state machine (MENU, PLAYING, PAUSED, VICTORY, GAME_OVER)
│   ├── effects/
│   │   └── ParticleSystem.js # Capped burst particles & screen flash feedback
│   ├── engine/
│   │   ├── CanvasScaler.js  # High-DPI 1280x720 virtual coordinate scaler
│   │   ├── GameLoop.js      # Capped delta-time RAF loop & FPS telemetry
│   │   └── InputManager.js  # Unified keyboard & virtual-space pointer input
│   ├── entities/
│   │   ├── Astrolabe.js     # 3 concentric pressed-flora brass rings & rotation
│   │   └── CrystalBeam.js   # Tilting balance beam & crystal payload physics
│   ├── levels/
│   │   ├── LevelConfig.js   # Data-driven Level 1 & Level 2 parameters
│   │   └── TutorialGuide.js # Contextual step-by-step Level 1 prompts
│   ├── systems/
│   │   ├── DawnTimer.js            # Dawn countdown & progressive sunrise glow
│   │   ├── ResourceManager.js      # Botanical energy & nectar charge management
│   │   ├── SporeSystem.js          # Spore-drift contamination & purge particles
│   │   └── TriangulationSystem.js  # 3-star bearing alignment & constellation lock
│   ├── ui/
│   │   ├── HudRenderer.js   # Botanical-brass HUD gauges, stars & dawn timer
│   │   └── MenuOverlay.js   # Main Menu, Field Guide, Pause & Terminal overlays
│   ├── utils/
│   │   └── math.js          # Angle wrapping, interpolation, and geometry helpers
│   └── world/
│       └── ConservatoryEnvironment.js  # Glass dome, starfield, glowing flora & plinth
├── tests/
│   └── test_suite.mjs       # Automated unit & end-to-end gameplay verification
└── README.md
```

## Development Roadmap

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
- [ ] **Phase 20** — Release version 1.0.0
