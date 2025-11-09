// utils/loadSprites.js

export function loadAllSprites() {
  // Import all .png images from the sprite folder and subfolders
  const images = import.meta.glob("../assets/sprite/**/*.png", { eager: true });

  // Create a map of image names to Image() elements
  const sprites = {};
  for (const path in images) {
    const name = path.split("/").pop().replace(".png", "");
    const img = new Image();
    img.src = images[path].default;
    sprites[name] = img;
  }

  return sprites;
}
