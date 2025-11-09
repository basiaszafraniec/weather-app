// utils/loadSprites.js

export function loadSceneElements() {
  // Import all .png images from the sprite folder and subfolders
  const images = import.meta.glob("../assets/scene/**/*.png", { eager: true });

  // Create a map of image names to Image() elements
  const elements = {};
  for (const path in images) {
    const name = path.split("/").pop().replace(".png", "");
    const img = new Image();
    img.src = images[path].default;
    elements[name] = img;
  }

  return elements;
}