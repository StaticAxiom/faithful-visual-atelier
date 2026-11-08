# INFINITE Phase 2 — Standalone engine foundation

## Scope and approval boundary

Design a separate Windows PC engine, not a browser game. The existing six-page Lovable interface stays unchanged. No engine code or installations are part of this planning step. Approval authorises environment verification and the first small milestone, not the entire engine.

**Guiding principle:** Build the simulation. Let the inventions emerge.

## 1. Development environment

Your target is the Lenovo IdeaPad Slim 3 15AMN8: Windows 11, four CPU cores/eight threads, 16 GB RAM, Radeon 610M integrated graphics and about 205 GB free SSD space. Exact CPU identification, Windows build and Python version are user-reported, not locally verified.

The Radeon 610M is the main rendering constraint. Its reported dedicated/shared graphics memory is not equivalent to a discrete GPU with dedicated VRAM: it shares system memory and bandwidth. Start with modest geometry, simple lighting and no expensive post-processing. Measure on your laptop before increasing quality; do not promise a frame rate from specifications alone.

This workspace is Linux with Python 3.13.15, not your Windows PC. It cannot establish your installed tools, Windows graphics driver behaviour, mouse feel or laptop performance.

### Compatibility checked on 7 November 2026

| Dependency | Published evidence | Decision |
|---|---|---|
| Panda3D 1.10.16 | Standard Windows x64 wheels for CPython 3.12, 3.13 and 3.14 | Appropriate for the first engine milestone |
| Bullet | `panda3d/bullet.cp314-win_amd64.pyd` is inside Panda3D's Python 3.14 Windows wheel; archive inspected | Use `panda3d.bullet`; do not install `pybullet` or a separate Bullet package |
| NumPy 2.5.4 | Requires Python >=3.12; standard Windows x64 wheels include Python 3.14 | Compatible, but defer installation until terrain needs it |
| Reported Python 3.14.7 | The installed executable and architecture have not been checked | Keep standard 64-bit Python 3.14 if verified; no evidence currently requires a downgrade |

Prefer conventional CPython, not the experimental free-threaded build, for the initial baseline. Pin dependencies that pass local smoke tests. If the verified installation is unsuitable, use standard 64-bit Python 3.13 in a separate environment rather than replacing your existing Python or compiling Panda3D from source.

Live metadata: [Panda3D](https://pypi.org/pypi/panda3d/1.10.16/json), [NumPy](https://pypi.org/pypi/numpy/2.5.4/json). Published wheels prove package availability, not successful execution on your particular laptop.

### Setup, one step at a time after approval

1. **Verify only.** In PowerShell, run `py --list-paths`, `python --version`, `python -c "import sys, struct; print(sys.executable); print(sys.version); print(struct.calcsize('P') * 8)"`, and `git --version`. These show installed interpreters, the active executable, 32/64-bit status and whether Git is available. If a command is missing, stop and diagnose rather than assuming another tool exists. Review results before giving the next installation step.
2. **Create a separate project and virtual environment.** A virtual environment keeps engine dependencies out of your other Python projects. Use the verified interpreter. Select that environment in either VS Code or PyCharm; you do not need both editors running.
3. **Install only Panda3D for milestone 2.1.** Use that environment's `python -m pip`; check package health with `python -m pip check` and imports from `panda3d.core` and `panda3d.bullet`. No administrator installation or compiler toolchain should be required with matching wheels.
4. **Verify Git if absent before installing it.** Git records reversible source changes. NumPy and testing tools arrive only when a milestone needs them.

No commands above have been run on your PC, and nothing has been installed here.

## 2. Technology assessment

**Python + Panda3D + Bullet + NumPy is a sound prototype foundation.** Panda3D provides rendering, input and application services; Bullet provides real rigid-body collision; NumPy will provide compact terrain arrays and bulk numerical operations. None automatically supplies a scientific world model.

Python loops over large worlds will become a bottleneck. Initially simulate only a small active region, generate terrain outside per-frame updates, use arrays for bulk operations, and benchmark before introducing compiled extensions or parallel workers. Do not assume Python threading makes CPU-bound world updates scale across eight threads.

Bullet is not a general scientific solver. Fixed time steps improve reproducibility and stability but do not guarantee bit-identical results across platforms, builds or hardware. Keep future scientific rules independent of Bullet's rendering integration; define numerical accuracy requirements when those rules exist.

## 3. Initial architecture and dependencies

The following is a target structure, not a request to create empty modules. Only milestone 2.1 files are created initially.

```text
infinite-engine/                 separate Windows project/repository
  pyproject.toml                package metadata and tested dependencies
  README.md                     setup, run and verification steps
  AGENTS.md                     accepted architectural rules and reasons
  .gitignore                    exclude environment, caches and local logs
  src/infinite_engine/
    __init__.py
    __main__.py                 executable entry point
    config.py                  validated display and timing settings
    app.py                     lifecycle and subsystem composition
    rendering.py               window, lighting and visual scene nodes
    timing.py                  fixed-step accumulator, when physics starts
    input.py                   keyboard/mouse -> movement intent
    player.py                  player state and locomotion controller
    camera.py                  player pose -> first-person view
    physics.py                 Bullet world, bodies, collision and stepping
    world.py                   active world content and terrain ownership
    terrain.py                 deterministic height data and mesh generation
  tests/                       small tests added with the rules they verify
```

| Responsibility | Dependency boundary |
|---|---|
| Entry point | Calls the application; no world creation during import |
| Application/core lifecycle | Owns startup, shutdown and ordered updates; no separate empty `core` package |
| Configuration | Supplies validated values; does not initialise Panda3D |
| Rendering | Consumes state and terrain data; never decides movement or physics |
| Input | Produces intent; never directly moves the camera or collision body |
| Player | Consumes intent and physics results; collision shape owns position, not the camera |
| Camera | Applies yaw/pitch and an eye offset to the player's pose |
| Physics | Owns Bullet and fixed stepping; independent of the graphics window, though Panda3D types remain in this adapter |
| Terrain/world | Generates stable indexed heightfield data; rendering and collision consume the same heights and triangle layout |

Pure timing, height generation and later simulation rules must not import rendering or initialise a window. A future headless runner can use Panda3D/Bullet without `ShowBase` rendering. Avoid a utility package until a concrete shared function warrants one.

## 4. Technical risks and mitigation

- **Integrated GPU limits:** start at 1280×720, simple ambient/directional lighting, textured terrain later, no dynamic shadows initially. Record resolution, driver and power mode with benchmarks.
- **Collision/visual mismatch:** derive both representations from the same terrain data and topology. Test slopes, boundaries and spawn locations before adding world size.
- **Mouse handling:** pointer capture, focus loss and sensitivity need native Windows checks. Clamp pitch; use yaw-only camera-relative movement so looking up does not make the player fly.
- **Timing instability:** when physics starts, use one 60 Hz accumulator and bounded catch-up; document discarded excess time under severe stalls. Do not nest Bullet substeps inside another independently owned accumulator. Render between completed states if needed.
- **Terrain seams and memory:** use global grid coordinates, indexed vertices and matching border samples. Introduce chunk addressing later, not an unbounded world now.
- **Character limitations:** Bullet's character controller can support initial walking/collision, but it is not a physically accurate human model. Validate steps, slopes and tunnelling explicitly; do not equate a playable controller with scientifically accurate dynamics.
- **Compatibility uncertainty:** match interpreter architecture to wheels and run native smoke tests before locking versions. Windows version labels alone do not prove driver compatibility.

## 5. First implementation milestone: 2.1 — Native window and lifecycle

**Objective:** launch a real Panda3D window reliably on your laptop, establishing rendering ownership before adding a world.

**Create only:** `pyproject.toml`, `README.md`, `AGENTS.md`, `.gitignore`, `src/infinite_engine/{__init__,__main__,config,app,rendering}.py`, and focused configuration/lifecycle tests. Each module has an immediate responsibility; no terrain, player, physics world or NumPy dependency yet.

**Deliver:** a configurable 1280×720 window titled INFINITE, sky-coloured clear background, a lit procedural calibration mesh, ambient plus directional lighting, clean exit and startup diagnostics. The calibration mesh is explicitly a rendering test, not terrain or a pretend game object. Provide basic frame-time samples measured without expensive per-frame logging.

**Run:** from the separate project with its environment active, install the package in editable mode and run `python -m infinite_engine`. Exact setup commands will follow your verified interpreter result.

### Correctness and performance verification

- Package dependency health and imports succeed, including Bullet import without creating a physics world.
- Automated tests reject invalid window dimensions and confirm importing configuration/entry modules does not launch a window.
- Windows manual check: visible lit geometry, correct title/resolution, resize and focus recovery, clean close and repeated relaunch with no errors.
- Baseline benchmark on your laptop: after a warm-up, sample 60 seconds and report frame-time median/p95/p99, frame rate and process memory alongside hardware, resolution and power mode. V-sync can hide rendering headroom, so measure uncapped separately. Provisional target: stable 60 fps for this tiny scene at 720p; this is an acceptance goal, not a measured promise or a future-world performance estimate.
- Keep the six-page web prototype untouched. Verify the standalone project has no dependency on its browser storage, pages or deployment.

**Limitations:** no walking, landscape, collision or scientific simulation in 2.1. Windows/GPU behaviour remains unverified until you run it locally. Linux/headless tests cannot substitute for those checks.

## 6. Subsequent small milestones — not implemented now

1. **2.2 Terrain:** deterministic finite heightfield with hills and flat regions, indexed textured geometry and a fixed seed; validate bounds, counts, repeatability and border samples.
2. **2.3 Physics:** Bullet terrain collision derived from that same mesh and a falling rigid-body test; validate fixed stepping and collision without relying on a camera.
3. **2.4 First person:** keyboard/mouse intent, yaw-relative walking, configurable sensitivity, focus-safe mouse capture and collision-controlled player motion; compare walking distances at different rendering rates.
4. **2.5 First World acceptance:** combine the systems, test hills, flat regions and terrain edges, benchmark on the laptop and document measured limits before deciding whether to chunk or optimise.

Each milestone receives its own objective, files, decisions, run instructions, tests and limitations. No multiplayer, voxel engine, large-world streaming or premature scientific subsystems.

## Next decision

Approve this foundation before engine implementation. The immediate next step is the non-installing Windows tool check in section 1, followed by reviewing your results together.