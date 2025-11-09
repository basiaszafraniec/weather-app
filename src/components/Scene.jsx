import { useEffect, useState } from "react";
import { loadSceneElements } from "../utils/load-scene";
import { loadAllSprites } from "../utils/load-sprites";
import tempOutline from "../assets/temp-outline.png";
import tempFill from "../assets/temp-fill.png";
import checkIcon from "../assets/check-icon.png";
import pencilIcon from "../assets/pencil-icon.png";

export default function Scene({ weather, time, season }) {
    const [editMode, setEditMode] = useState(false);
    const [skin, setSkin] = useState("white");
    const [hair, setHair] = useState("basia");
    const [eyes, setEyes] = useState("face1");


    useEffect(() => {
        const canvas = document.getElementById("scene-canvas");
        if (!canvas || !weather) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const sprites = loadAllSprites();
        const sceneElements = loadSceneElements();

        const tempFillImg = new Image();
        tempFillImg.src = tempFill;

        const tempOutlineImg = new Image();
        tempOutlineImg.src = tempOutline;

        let sceneLoaded = false;
        let spritesLoaded = false;
        let tempLoaded = false;

        const setSize = () => {
            canvas.width = canvas.clientWidth;
            canvas.height = canvas.clientHeight;
        };
        setSize();

        //scene background
        const getSceneBackground = (weather, time) => {
            const bg = [];
            const isNight = time === "night";

            if (weather.city.toLowerCase() === "herning") {
                bg.push("sky-gray", "ground-herning", "tree-herning", "bench-herning");
                return bg;
            }

            if (isNight) bg.push("sky-night");
            else if (weather.description.toLowerCase().includes("rain")) bg.push("sky-gray");
            else bg.push("sky");

            const treeKey = (() => {
                if (season === "fall") return isNight ? "tree-orange" : "tree-orange";
                if (season === "winter") return isNight ? "tree-naked-night" : "tree-naked";
                return isNight ? "tree-night" : "tree";
            })();

            if (season === "spring" || season === "summer") {
                bg.push("ground");
                bg.push(treeKey);
                bg.push("bench");
            } else if (season === "fall") {
                bg.push("ground-fall");
                bg.push(treeKey);
                bg.push("bench");
            } else if (season === "winter") {
                bg.push("ground");
                bg.push(treeKey);
                bg.push("bench");
                bg.push("snow");
            }

            if (weather.temperature < -5) bg.push("snow"); 

            return bg

        }

        // outfit selection
        const getOutfit = (weather) => {
            const outfit = [];
            outfit.push("bikini");

            if (weather.temperature < 0) outfit.push("freezing");
            if (weather.temperature < 8) outfit.push("semi-cold", "cold");
            else if (weather.temperature < 15) outfit.push("semi-cold");
            else if (weather.temperature < 20) outfit.push("semi-warm");
            else outfit.push("warm");

            if ((weather.description.toLowerCase().includes("rain")) ||
                (weather.description.toLowerCase().includes("snow") ||
                    (weather.windSpeed > 8)))
                outfit.push("jacket");

            if (weather.city.toLowerCase() === "herning") {
                outfit.push("mask");
            }

            outfit.unshift(skin, eyes, hair);
            return outfit;
        };

        // temperatute bar
        const drawTemperatureBar = (temp) => {
            if (!tempLoaded) return;

            const x = canvas.width - 120;
            const y = (canvas.height - 300) / 2;
            const width = 60;
            const height = 300;

            const minTemp = -40;
            const maxTemp = 40;
            const clamped = Math.max(minTemp, Math.min(temp, maxTemp));
            const percent = (clamped - minTemp) / (maxTemp - minTemp);

            // coloured fill
            const getColorForTemp = (t) => {
                if (t < 0) return "#00bfff";
                if (t < 10) return "#33ccff";
                if (t < 20) return "#ffff66";
                if (t < 30) return "#ff9933";
                return "#ff3333";
            };
            const fillColor = getColorForTemp(temp);
            ctx.fillStyle = fillColor;
            //   ctx.fillRect(x, y + (height - height * percent), width, height * percent);

            // fill
            const sHeight = tempFillImg.height * percent;
            const sy = tempFillImg.height - sHeight;
            ctx.drawImage(
                tempFillImg,
                0, sy, tempFillImg.width, sHeight,
                x, y + (height - height * percent), width, height * percent
            );

            // outline
            ctx.drawImage(tempOutlineImg, x, y, width, height);


            ctx.font = "24px Tiny5";
            ctx.fillStyle = "#ffffff";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            // text
            ctx.fillText(weather.temperature, x - width / 4, y + (height - height * percent));
        };

        // main scene
        const drawScene = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.imageSmoothingEnabled = false;

            const bg = getSceneBackground(weather, time);
            bg.forEach((key) => {
                const element = sceneElements[key];
                if (element) ctx.drawImage(element, 0, 0, canvas.width, canvas.height);
            });

            const outfit = getOutfit(weather);
            outfit.forEach((key) => {
                const sprite = sprites[key];
                if (sprite) ctx.drawImage(sprite, 0, 0, canvas.width, canvas.height);
            });
        };

        const drawTimeOverlay = (timeOfDay) => {
            let color, opacity;

            switch (timeOfDay) {
                case "morning":
                    color = "#FFD580"; // warm yellow
                    opacity = 0.2;
                    break;
                case "afternoon":
                    color = "#FFFFFF"; // bright light, almost no tint
                    opacity = 0.05;
                    break;
                case "evening":
                    color = "#FF9966"; // sunset orange
                    opacity = 0.25;
                    break;
                case "night":
                    color = "#001F3F"; // deep blue
                    opacity = 0.4;
                    break;
                default:
                    color = "#FFFFFF";
                    opacity = 0;
            }

            ctx.fillStyle = color;
            ctx.globalAlpha = opacity;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.globalAlpha = 1; // reset transparency
        };


        const drawIfReady = () => {
            if (!sceneLoaded || !spritesLoaded || !tempLoaded) return;
            drawScene();
            drawTemperatureBar(weather.temperature);
            drawTimeOverlay(time);
        };

        // load everything

        const spriteKeys = Object.keys(sprites);
        let loadedSpritesCount = 0;
        spriteKeys.forEach((key) => {
            sprites[key].onload = () => {
                loadedSpritesCount++;
                if (loadedSpritesCount === spriteKeys.length) {
                    spritesLoaded = true;
                    drawIfReady();
                }
            };
        });

        const sceneKeys = Object.keys(sceneElements);
        let loadedSceneCount = 0;
        sceneKeys.forEach((key) => {
            sceneElements[key].onload = () => {
                loadedSceneCount++;
                if (loadedSceneCount === sceneKeys.length) {
                    sceneLoaded = true;
                    drawIfReady();
                }
            };
        });

        let tempCount = 0;
        [tempFillImg, tempOutlineImg].forEach((img) => {
            img.onload = () => {
                tempCount++;
                if (tempCount === 2) {
                    tempLoaded = true;
                    drawIfReady();
                }
            };
        });

        const onResize = () => {
            setSize();
            drawIfReady();
        };

        // it's making it change the 1:1 aspect ratio of the canvas and then it all flops
        // window.addEventListener("resize", onResize);

        return () => window.removeEventListener("resize", onResize);
    }, [weather]);

    return (
        <div className="scene-container">
            {/* {editMode && (
                <div className="editor-menu">
                    <div>
                        <label>Skin:</label>
                        <select onChange={(e) => setSkin(e.target.value)} value={skin}>
                            <option value="white">Light</option>
                            <option value="tan">Tan</option>
                            <option value="black">Dark</option>
                        </select>
                    </div>

                    <div>
                        <label>Hair:</label>
                        <select onChange={(e) => setHair(e.target.value)} value={hair}>
                            <option value="basia">Blonde</option>
                            <option value="dark-curly">Black</option>
                            <option value="punk-buzzcut">Pink</option>
                        </select>
                    </div>

                    <div>
                        <label>Eyes:</label>
                        <select onChange={(e) => setEyes(e.target.value)} value={eyes}>
                            <option value="face1">Blue</option>
                            <option value="face2">Brown</option>
                            <option value="face3">Black</option>
                        </select>
                    </div>
                </div>
            )} */}

            {/* <button
                className="edit-btn"
                onClick={() => setEditMode(prev => !prev)}
            >
                {editMode ? <img className="icon" src={checkIcon} /> : <img src={pencilIcon} />}
            </button> */}
            <canvas id="scene-canvas"></canvas>
        </div>
    );
}
