# 1.0.0-rc.1 — Release candidate

Remaining roadmap delivered as initial implementations: resident dialogue and requests, fishing timing, tart and ore recipes, ambient synthesized motifs, touch and standard gamepad controls, autosave, camera-relative movement correction, reduced render resolution cap, inventory tart use, and menu input cleanup.

Run `python serve.py` and visit http://localhost:8080 in a WebGPU-capable browser. Run `npm test` for automated logic checks. A separate bundled HTML is provided as a convenience; browser WebGPU and storage policies still apply.

Browser smoke test attempted using Chromium/Playwright; navigation was blocked by administrator policy (ERR_BLOCKED_BY_ADMINISTRATOR). No visual, controller hardware, audio playback, or end-to-end campaign verification was possible. Do not treat this as a production-ready release. Performance improvements are unbenchmarked. Dialogue branches and friendship are lightweight, music is synthesized motifs, and controller menus still require pointer/keyboard. Existing placeholder mechanics remain. GitHub was not changed.
