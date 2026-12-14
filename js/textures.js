// World surface textures (ElevenLabs paintings made tileable; see assets/CREDITS.md). They load into one
// texture array; procedural geometry picks a layer with MAT (the 4th value of a MeshBuilder colour).
export const TEXTURES = ['grass', 'path', 'cobble', 'forest', 'vfloor', 'vwall', 'cfloor', 'cwall', 'wood', 'water'];
export const MAT = Object.fromEntries(TEXTURES.map((name, i) => [name, i + 1]));
export const TEXTURE_SIZE = 512;

// Fetch and decode every texture into a full mip chain of ImageBitmaps: [[level0, level1, ...], ...].
export async function loadTextures(base = new URL('../assets/textures/', import.meta.url)) {
  return Promise.all(TEXTURES.map(async name => {
    const response = await fetch(new URL(`${name}.webp`, base));
    if (!response.ok) throw new Error(`Could not load texture ${name}.`);
    const blob = await response.blob();
    const levels = [];
    for (let size = TEXTURE_SIZE; size >= 1; size >>= 1)
      levels.push(await createImageBitmap(blob, {resizeWidth: size, resizeHeight: size, resizeQuality: 'high'}));
    return levels;
  }));
}
