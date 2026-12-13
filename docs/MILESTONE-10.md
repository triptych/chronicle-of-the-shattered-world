# v0.11.0 — Characters Come Alive

Added local-space articulated geometry in `js/characters.js`, integrated with movement and combat in `main.js` and scene generation in `world.js`. Motion is based on constrained displacement, not input alone. Models have distinct colors and silhouettes; mechanical enemies use scaled articulated humanoids. Residents stand outside their assigned cottages and animate in place.

Validation: 55 Node tests passed, including five new tests covering facing, poses, geometry, swing changes and normal rotation. JavaScript syntax checks passed. No live WebGPU browser validation was performed.

Limitations: CPU-generated rigid parts rather than skeletal skinning; no inverse kinematics, NPC pathfinding or animation blending. Attack timing and collision are unchanged. Visual clipping and performance require browser playtesting. Next: advanced combat and targeting.
