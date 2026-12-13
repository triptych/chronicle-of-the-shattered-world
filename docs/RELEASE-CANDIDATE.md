# 1.0.0-rc.1 — Release candidate

Remaining roadmap delivered as initial implementations: resident dialogue and requests, fishing timing, tart and ore recipes, ambient synthesized motifs, touch and standard gamepad controls, autosave, camera-relative movement correction, reduced render resolution cap, inventory tart use, and menu input cleanup.

Run `python serve.py` and visit http://localhost:8080 in a WebGPU-capable browser. Run `npm test` for automated logic checks. A separate bundled HTML is provided as a convenience; browser WebGPU and storage policies still apply.

Browser smoke test attempted using Chromium/Playwright; navigation was blocked by administrator policy (ERR_BLOCKED_BY_ADMINISTRATOR). No visual, controller hardware, audio playback, or end-to-end campaign verification was possible. Do not treat this as a production-ready release. Performance improvements are unbenchmarked. Dialogue branches and friendship are lightweight, music is synthesized motifs, and controller menus still require pointer/keyboard. Existing placeholder mechanics remain. GitHub was not changed.

## rc.2 verification (2026-12-13)

The game now runs in a browser. With headless Chromium and software WebGPU (SwiftShader through Vulkan), every region renders:
Hearthvale present and past, Whisperwood Forest, the Memory Vault and the Clockwork Citadel. The inventory, build, journal,
leisure and pause menus open, and fights, the Lumen Bomb, death and respawn, and HP regeneration all work, with no console or
GPU validation errors (`npm run test:browser`). Combat balance was measured with a simulation bot and retuned (`docs/BALANCE.md`).

Still unverified: real GPUs and frame rate, phones and touch input, physical gamepads, audio playback, and a full campaign
played by a human with a keyboard.
