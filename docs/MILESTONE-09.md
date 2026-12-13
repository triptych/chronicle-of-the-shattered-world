# A World Painted in Light — v0.10.0

Four lighting profiles distinguish the village, past, vault and citadel. A 144-byte uniform supplies camera position, sky, sun, light tint and fog range. The shader uses three diffuse bands, cool shadows and rim highlights. Pitched roofs and contact discs improve silhouettes and grounding. Projection now uses WebGPU's zero-to-one depth convention. Replaced GPU resources are destroyed and shader errors are surfaced at startup.

Verification: 50 Node tests passed, including four new tests for atmosphere selection, uniform packing, projection and geometry. JavaScript syntax checks passed. No live GPU rendering or shader compiler validation was performed; the shader diagnostics run at browser startup. No dynamic shadows, outlines, textures or character animation yet. No GitHub update.

Next: character models and animation (0.11.0).
