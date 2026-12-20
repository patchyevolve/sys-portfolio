export interface Project { slug:string; title:string; summary:string; description:string; tags:readonly string[]; workflow:{steps:readonly {id:string;label:string}[];edges:readonly {from:string;to:string;label?:string}[];diagramAlt:string}; source:{href:string;revision:string|null;paths:readonly string[]}|null; evidenceNote:string; }
export const projects: readonly Project[] = [
  {
    "slug": "forge",
    "title": "Forge",
    "summary": "Rust backend operating environment that exposes and supervises application plugins.",
    "description": "Configuration → managed plugin process and capability registration → HTTP/gRPC gateway → invocation bus → plugin handler → response. Health checks and restart policy are a separate lifecycle path.",
    "tags": [
      "Backend",
      "Rust"
    ],
    "workflow": {
      "steps": [
        {
          "id": "forge-step-1",
          "label": "Load configuration"
        },
        {
          "id": "forge-step-2",
          "label": "Register a managed plugin"
        },
        {
          "id": "forge-step-3",
          "label": "Accept gateway request"
        },
        {
          "id": "forge-step-4",
          "label": "Invoke plugin capability"
        },
        {
          "id": "forge-step-5",
          "label": "Return result"
        },
        {
          "id": "forge-step-6",
          "label": "Supervise plugin lifecycle"
        }
      ],
      "edges": [
        {
          "from": "forge-step-1",
          "to": "forge-step-2"
        },
        {
          "from": "forge-step-2",
          "to": "forge-step-3"
        },
        {
          "from": "forge-step-3",
          "to": "forge-step-4"
        },
        {
          "from": "forge-step-4",
          "to": "forge-step-5"
        },
        {
          "from": "forge-step-6",
          "to": "forge-step-2",
          "label": "monitors / restarts"
        }
      ],
      "diagramAlt": "Configuration → managed plugin process and capability registration → HTTP/gRPC gateway → invocation bus → plugin handler → response. Health checks and restart policy are a separate lifecycle path."
    },
    "source": {
      "href": "https://github.com/patchyevolve/forge-backend-ENVIORNMENT",
      "revision": "ae60998d83f48581d25b2f108af9451739082573",
      "paths": [
        "forge/src/lib.rs",
        "cli/src/project-readme.md",
        "Cargo.toml"
      ]
    },
    "evidenceNote": "forge/src/lib.rs, cli/src/project-readme.md, Cargo.toml; public source ae60998."
  },
  {
    "slug": "opertur",
    "title": "OPERtur",
    "summary": "Experimental x86-64 OS with native services, user programs and persistent storage.",
    "description": "Firmware/loader → platform and memory initialization → scheduling and storage → mounted root and native init → service supervision and user console → native ELF application. The recovery shell is separate.",
    "tags": [
      "Operating systems",
      "Systems"
    ],
    "workflow": {
      "steps": [
        {
          "id": "opertur-step-1",
          "label": "Initialize firmware and loader"
        },
        {
          "id": "opertur-step-2",
          "label": "Initialize kernel platform and memory"
        },
        {
          "id": "opertur-step-3",
          "label": "Start scheduler and mount root"
        },
        {
          "id": "opertur-step-4",
          "label": "Launch init and services"
        },
        {
          "id": "opertur-step-5",
          "label": "Run native program"
        },
        {
          "id": "opertur-step-6",
          "label": "Use independent recovery shell"
        }
      ],
      "edges": [
        {
          "from": "opertur-step-1",
          "to": "opertur-step-2"
        },
        {
          "from": "opertur-step-2",
          "to": "opertur-step-3"
        },
        {
          "from": "opertur-step-3",
          "to": "opertur-step-4"
        },
        {
          "from": "opertur-step-4",
          "to": "opertur-step-5"
        },
        {
          "from": "opertur-step-2",
          "to": "opertur-step-6",
          "label": "independent recovery path"
        }
      ],
      "diagramAlt": "Firmware/loader → platform and memory initialization → scheduling and storage → mounted root and native init → service supervision and user console → native ELF application. The recovery shell is separate."
    },
    "source": {
      "href": "https://github.com/patchyevolve/LAYEREDOS-TRYOUT1",
      "revision": "f7cdca7249b0b4f7bb15838c6b923baaa75cf280",
      "paths": [
        "os/docs/ARCHITECTURE.md",
        "os/run.sh"
      ]
    },
    "evidenceNote": "os/docs/ARCHITECTURE.md, os/run.sh; public f7cdca7. The separate first-boot proof ran on local 14f9c4c in QEMU, not this public commit or bare metal."
  },
  {
    "slug": "cpp-shell",
    "title": "C++ Shell",
    "summary": "Terminal shell that interprets commands, builds pipelines, and applies redirections.",
    "description": "Readline → tokenize and expand → parse pipelines and file redirects → built-in in the shell when appropriate, otherwise launch subprocess stages with connected file descriptors → wait and return prompt.",
    "tags": [
      "Systems",
      "C++"
    ],
    "workflow": {
      "steps": [
        {
          "id": "cpp-shell-step-1",
          "label": "Read a command"
        },
        {
          "id": "cpp-shell-step-2",
          "label": "Tokenize and expand"
        },
        {
          "id": "cpp-shell-step-3",
          "label": "Parse pipes and redirects"
        },
        {
          "id": "cpp-shell-step-4",
          "label": "Run builtin or child processes"
        },
        {
          "id": "cpp-shell-step-5",
          "label": "Wait and return prompt"
        }
      ],
      "edges": [
        {
          "from": "cpp-shell-step-1",
          "to": "cpp-shell-step-2"
        },
        {
          "from": "cpp-shell-step-2",
          "to": "cpp-shell-step-3"
        },
        {
          "from": "cpp-shell-step-3",
          "to": "cpp-shell-step-4"
        },
        {
          "from": "cpp-shell-step-4",
          "to": "cpp-shell-step-5"
        }
      ],
      "diagramAlt": "Readline → tokenize and expand → parse pipelines and file redirects → built-in in the shell when appropriate, otherwise launch subprocess stages with connected file descriptors → wait and return prompt."
    },
    "source": {
      "href": "https://github.com/patchyevolve/codecrafters-shell-cpp",
      "revision": "d4490b6fb1958324c140360c8dea37129e118a4c",
      "paths": [
        "src/main.cpp"
      ]
    },
    "evidenceNote": "src/main.cpp; public d4490b6. Prior pipeline/redirection smoke test; no full POSIX compliance claim."
  },
  {
    "slug": "snake-6502",
    "title": "6502 Snake",
    "summary": "Assembly Snake with manual and Hamiltonian-autopilot variants.",
    "description": "Assemble and load in the emulator → read key register or supply auto input → advance the snake and update body state → write memory-mapped display → delay and repeat.",
    "tags": [
      "Assembly",
      "Games"
    ],
    "workflow": {
      "steps": [
        {
          "id": "snake-6502-step-1",
          "label": "Assemble and load game"
        },
        {
          "id": "snake-6502-step-2",
          "label": "Read manual or auto input"
        },
        {
          "id": "snake-6502-step-3",
          "label": "Advance body state"
        },
        {
          "id": "snake-6502-step-4",
          "label": "Update mapped display"
        },
        {
          "id": "snake-6502-step-5",
          "label": "Repeat"
        }
      ],
      "edges": [
        {
          "from": "snake-6502-step-1",
          "to": "snake-6502-step-2"
        },
        {
          "from": "snake-6502-step-2",
          "to": "snake-6502-step-3"
        },
        {
          "from": "snake-6502-step-3",
          "to": "snake-6502-step-4"
        },
        {
          "from": "snake-6502-step-4",
          "to": "snake-6502-step-5"
        }
      ],
      "diagramAlt": "Assemble and load in the emulator → read key register or supply auto input → advance the snake and update body state → write memory-mapped display → delay and repeat."
    },
    "source": {
      "href": "https://github.com/patchyevolve/6502projs",
      "revision": "8e93b1921c196e0d1c49e9bf48507a9fa8eedf75",
      "paths": [
        "game/snake6502_auto.asm",
        "run/build.py"
      ]
    },
    "evidenceNote": "game/snake6502_auto.asm, run/build.py; public 8e93b19."
  },
  {
    "slug": "simsus",
    "title": "SimSus",
    "summary": "Native C++ N-body simulation with numerical integration and a visual orbit view.",
    "description": "Preset scene → gravity solver → repeated integration substeps → update positions and trails → render through SFML/OpenGL.",
    "tags": [
      "Simulation",
      "C++"
    ],
    "workflow": {
      "steps": [
        {
          "id": "simsus-step-1",
          "label": "Load preset scene"
        },
        {
          "id": "simsus-step-2",
          "label": "Compute gravitation"
        },
        {
          "id": "simsus-step-3",
          "label": "Advance integration substeps"
        },
        {
          "id": "simsus-step-4",
          "label": "Update trails"
        },
        {
          "id": "simsus-step-5",
          "label": "Render scene"
        }
      ],
      "edges": [
        {
          "from": "simsus-step-1",
          "to": "simsus-step-2"
        },
        {
          "from": "simsus-step-2",
          "to": "simsus-step-3"
        },
        {
          "from": "simsus-step-3",
          "to": "simsus-step-4"
        },
        {
          "from": "simsus-step-4",
          "to": "simsus-step-5"
        }
      ],
      "diagramAlt": "Preset scene → gravity solver → repeated integration substeps → update positions and trails → render through SFML/OpenGL."
    },
    "source": {
      "href": "https://github.com/patchyevolve/SIM-freak",
      "revision": null,
      "paths": [
        "app/AppLoop.cpp",
        "sim/Simulation.cpp",
        "physics/Gravity.cpp"
      ]
    },
    "evidenceNote": "app/AppLoop.cpp, sim/Simulation.cpp, physics/Gravity.cpp. Repo SIM-freak; not the simSUS blueprint."
  },
  {
    "slug": "ztxdx",
    "title": "ZTXDX",
    "summary": "Zero-trust document exchange that gates document access and records the outcome.",
    "description": "Client requests a document → gateway applies identity and policy decision → permitted request reaches the document service → audit records the result.",
    "tags": [
      "Defensive security",
      "Backend"
    ],
    "workflow": {
      "steps": [
        {
          "id": "ztxdx-step-1",
          "label": "Request document"
        },
        {
          "id": "ztxdx-step-2",
          "label": "Apply identity and policy"
        },
        {
          "id": "ztxdx-step-3",
          "label": "Serve permitted document"
        },
        {
          "id": "ztxdx-step-4",
          "label": "Record decision"
        }
      ],
      "edges": [
        {
          "from": "ztxdx-step-1",
          "to": "ztxdx-step-2"
        },
        {
          "from": "ztxdx-step-2",
          "to": "ztxdx-step-3"
        },
        {
          "from": "ztxdx-step-3",
          "to": "ztxdx-step-4"
        }
      ],
      "diagramAlt": "Client requests a document → gateway applies identity and policy decision → permitted request reaches the document service → audit records the result."
    },
    "source": {
      "href": "https://github.com/patchyevolve/zt_SDX_",
      "revision": null,
      "paths": [
        "apps/gateway-api/main.py",
        "apps/gateway-api/app/api/gateway_routes.py",
        "docker-compose.yml"
      ]
    },
    "evidenceNote": "apps/gateway-api/main.py, apps/gateway-api/app/api/gateway_routes.py, docker-compose.yml."
  },
  {
    "slug": "d-code-r",
    "title": "D code R",
    "summary": "Defensive sensor, alert service and operator dashboard; the repo README calls it CoreIDS.",
    "description": "Sensor observes activity → detector yields an alert → FastAPI stores and streams it → dashboard shows it for review.",
    "tags": [
      "Defensive security",
      "Networking"
    ],
    "workflow": {
      "steps": [
        {
          "id": "d-code-r-step-1",
          "label": "Observe activity"
        },
        {
          "id": "d-code-r-step-2",
          "label": "Produce alert"
        },
        {
          "id": "d-code-r-step-3",
          "label": "Store and stream event"
        },
        {
          "id": "d-code-r-step-4",
          "label": "Open in dashboard"
        }
      ],
      "edges": [
        {
          "from": "d-code-r-step-1",
          "to": "d-code-r-step-2"
        },
        {
          "from": "d-code-r-step-2",
          "to": "d-code-r-step-3"
        },
        {
          "from": "d-code-r-step-3",
          "to": "d-code-r-step-4"
        }
      ],
      "diagramAlt": "Sensor observes activity → detector yields an alert → FastAPI stores and streams it → dashboard shows it for review."
    },
    "source": {
      "href": "https://github.com/patchyevolve/decoderARC",
      "revision": "ef3ddc9",
      "paths": [
        "backend/app/main.py",
        "backend/app/routers/alerts.py"
      ]
    },
    "evidenceNote": "backend/app/main.py, backend/app/routers/alerts.py, stream.py, dashboard.py; checked repo ef3ddc9. The separate CNNFOLE research variant is not another catalog entry."
  },
  {
    "slug": "network-fundamentals-lab",
    "title": "Network Fundamentals Lab",
    "summary": "Isolated defensive networking exercises for tracing name resolution, routing and service reachability.",
    "description": "Client resolves a lab name → local router applies policy → local service responds. Inspect boundary evidence separately; a wrong-DNS exercise separates naming failure from service failure.",
    "tags": [
      "Networking",
      "Lab"
    ],
    "workflow": {
      "steps": [
        {
          "id": "network-fundamentals-lab-step-1",
          "label": "Resolve lab name"
        },
        {
          "id": "network-fundamentals-lab-step-2",
          "label": "Apply routing policy"
        },
        {
          "id": "network-fundamentals-lab-step-3",
          "label": "Request local service"
        },
        {
          "id": "network-fundamentals-lab-step-4",
          "label": "Inspect outcome"
        }
      ],
      "edges": [
        {
          "from": "network-fundamentals-lab-step-1",
          "to": "network-fundamentals-lab-step-2"
        },
        {
          "from": "network-fundamentals-lab-step-2",
          "to": "network-fundamentals-lab-step-3"
        },
        {
          "from": "network-fundamentals-lab-step-3",
          "to": "network-fundamentals-lab-step-4"
        }
      ],
      "diagramAlt": "Client resolves a lab name → local router applies policy → local service responds. Inspect boundary evidence separately; a wrong-DNS exercise separates naming failure from service failure."
    },
    "source": null,
    "evidenceNote": "The walkthrough uses a fictional lab. The source repository and underlying configuration are private and are not included."
  },
  {
    "slug": "sprintbridge",
    "title": "SprintBridge",
    "summary": "Team project that extracts resume skills with source evidence and scores fit separately.",
    "description": "PDF extraction or OCR → model suggests skills → normalized source quotation is checked → store evidence-backed skills → deterministic fit scoring.",
    "tags": [
      "Backend",
      "Team project"
    ],
    "workflow": {
      "steps": [
        {
          "id": "sprintbridge-step-1",
          "label": "Extract PDF or OCR text"
        },
        {
          "id": "sprintbridge-step-2",
          "label": "Suggest skills"
        },
        {
          "id": "sprintbridge-step-3",
          "label": "Check supporting quote"
        },
        {
          "id": "sprintbridge-step-4",
          "label": "Store evidence"
        },
        {
          "id": "sprintbridge-step-5",
          "label": "Score fit"
        }
      ],
      "edges": [
        {
          "from": "sprintbridge-step-1",
          "to": "sprintbridge-step-2"
        },
        {
          "from": "sprintbridge-step-2",
          "to": "sprintbridge-step-3"
        },
        {
          "from": "sprintbridge-step-3",
          "to": "sprintbridge-step-4"
        },
        {
          "from": "sprintbridge-step-4",
          "to": "sprintbridge-step-5"
        }
      ],
      "diagramAlt": "PDF extraction or OCR → model suggests skills → normalized source quotation is checked → store evidence-backed skills → deterministic fit scoring."
    },
    "source": {
      "href": "https://github.com/patchyevolve/sprintbridge",
      "revision": null,
      "paths": [
        "backend/app/routers/skills.py",
        "backend/app/services/documents.py",
        "backend/app/services/fit.py"
      ]
    },
    "evidenceNote": "backend/app/routers/skills.py, backend/app/services/documents.py, backend/app/services/fit.py. Credit the team; individual contribution is not yet confirmed."
  },
  {
    "slug": "hotnet",
    "title": "HotNet",
    "summary": "Team investigation-support prototype that turns evidence into reviewable links and findings.",
    "description": "Evidence submission and manifest → queued background job → typed findings → reviewer inspects a link and its provenance.",
    "tags": [
      "Backend",
      "Team project"
    ],
    "workflow": {
      "steps": [
        {
          "id": "hotnet-step-1",
          "label": "Accept evidence and manifest"
        },
        {
          "id": "hotnet-step-2",
          "label": "Queue job"
        },
        {
          "id": "hotnet-step-3",
          "label": "Produce typed findings"
        },
        {
          "id": "hotnet-step-4",
          "label": "Inspect provenance"
        }
      ],
      "edges": [
        {
          "from": "hotnet-step-1",
          "to": "hotnet-step-2"
        },
        {
          "from": "hotnet-step-2",
          "to": "hotnet-step-3"
        },
        {
          "from": "hotnet-step-3",
          "to": "hotnet-step-4"
        }
      ],
      "diagramAlt": "Evidence submission and manifest → queued background job → typed findings → reviewer inspects a link and its provenance."
    },
    "source": {
      "href": "https://github.com/patchyevolve/hotnet",
      "revision": null,
      "paths": [
        "CriminalNetwork/system/api/app.py",
        "CriminalNetwork/system/run.py",
        "JUDGES_DEMO_GUIDE.md"
      ]
    },
    "evidenceNote": "CriminalNetwork/system/api/app.py, CriminalNetwork/system/run.py, JUDGES_DEMO_GUIDE.md."
  },
  {
    "slug": "livevolley",
    "title": "LiveVolley",
    "summary": "GNOME reactive wallpaper that converts system and audio signals into a visual scene.",
    "description": "Rust sampler → smoothed scene state over local socket → GNOME extension switches scene mode and renders per-display particles.",
    "tags": [
      "Linux",
      "Graphics"
    ],
    "workflow": {
      "steps": [
        {
          "id": "livevolley-step-1",
          "label": "Sample system and audio signals"
        },
        {
          "id": "livevolley-step-2",
          "label": "Smooth state"
        },
        {
          "id": "livevolley-step-3",
          "label": "Publish local scene updates"
        },
        {
          "id": "livevolley-step-4",
          "label": "Render per-display scene"
        }
      ],
      "edges": [
        {
          "from": "livevolley-step-1",
          "to": "livevolley-step-2"
        },
        {
          "from": "livevolley-step-2",
          "to": "livevolley-step-3"
        },
        {
          "from": "livevolley-step-3",
          "to": "livevolley-step-4"
        }
      ],
      "diagramAlt": "Rust sampler → smoothed scene state over local socket → GNOME extension switches scene mode and renders per-display particles."
    },
    "source": {
      "href": "https://github.com/patchyevolve/LIVEWALLIE",
      "revision": null,
      "paths": [
        "sampler/src/main.rs",
        "sampler/src/fsm.rs",
        "extension/src/extension.ts",
        "extension/src/lib/particleLayer.ts"
      ]
    },
    "evidenceNote": "sampler/src/main.rs, sampler/src/fsm.rs, extension/src/extension.ts, extension/src/lib/particleLayer.ts. Different project from Wallforge."
  },
  {
    "slug": "forge-core",
    "title": "Forge Core",
    "summary": "Separate AI coding agent that proposes code generation or modifications, applies scoped changes and checks the result.",
    "description": "Task and repo context → Planner proposes a change → Critic/controller review and policy → dispatcher applies it → validation and optional snapshot/iteration.",
    "tags": [
      "AI tooling",
      "Developer tools"
    ],
    "workflow": {
      "steps": [
        {
          "id": "forge-core-step-1",
          "label": "Read task and project context"
        },
        {
          "id": "forge-core-step-2",
          "label": "Plan a patch"
        },
        {
          "id": "forge-core-step-3",
          "label": "Review against policy"
        },
        {
          "id": "forge-core-step-4",
          "label": "Apply scoped change"
        },
        {
          "id": "forge-core-step-5",
          "label": "Validate and iterate"
        }
      ],
      "edges": [
        {
          "from": "forge-core-step-1",
          "to": "forge-core-step-2"
        },
        {
          "from": "forge-core-step-2",
          "to": "forge-core-step-3"
        },
        {
          "from": "forge-core-step-3",
          "to": "forge-core-step-4"
        },
        {
          "from": "forge-core-step-4",
          "to": "forge-core-step-5"
        }
      ],
      "diagramAlt": "Task and repo context → Planner proposes a change → Critic/controller review and policy → dispatcher applies it → validation and optional snapshot/iteration."
    },
    "source": {
      "href": "https://github.com/patchyevolve/ForgeCore",
      "revision": null,
      "paths": [
        "core/planner.py",
        "core/critic.py",
        "core/controller.py",
        "core/execution_engine.py",
        "tools/dispatcher.py"
      ]
    },
    "evidenceNote": "core/planner.py, core/critic.py, core/controller.py, core/execution_engine.py, tools/dispatcher.py. Do not imply an infallible independent safety gate."
  }
];
