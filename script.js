const canvas = document.getElementById("drawingCanvas");
const ctx = canvas.getContext("2d");

let currentColor = "#ff5252";
let isDrawing = false;
let eraser = false;
let originalImage = null;
let colorCanvas = document.createElement("canvas");
let colorCtx = colorCanvas.getContext("2d");
let history = [];
let redoHistory = [];

function saveState() {
    history.push(canvas.toDataURL());
    redoHistory = [];
}

function chooseColor(color) {
    currentColor = color;
    eraser = false;
}
function floodFill(startX, startY) {
    const imageData = colorCtx.getImageData(
        0, 0,
        colorCanvas.width,
        colorCanvas.height
    );

    const x = Math.floor(startX);
    const y = Math.floor(startY);

    const index = (y * colorCanvas.width + x) * 4;

    const targetColor = [
        imageData.data[index],
        imageData.data[index + 1],
        imageData.data[index + 2],
        imageData.data[index + 3]
    ];

    const fillColor = [
        parseInt(currentColor.slice(1, 3), 16),
        parseInt(currentColor.slice(3, 5), 16),
        parseInt(currentColor.slice(5, 7), 16),
        255
    ];

    if (targetColor.every((v, i) => v === fillColor[i])) return;

    const stack = [[x, y]];

    while (stack.length) {
        const [px, py] = stack.pop();

        if (px < 0 || py < 0 ||
            px >= colorCanvas.width || py >= colorCanvas.height) continue;

        const i = (py * colorCanvas.width + px) * 4;

        if (
            imageData.data[i] !== targetColor[0] ||
            imageData.data[i + 1] !== targetColor[1] ||
            imageData.data[i + 2] !== targetColor[2] ||
            imageData.data[i + 3] !== targetColor[3]
        ) continue;

        imageData.data[i] = fillColor[0];
        imageData.data[i + 1] = fillColor[1];
        imageData.data[i + 2] = fillColor[2];
        imageData.data[i + 3] = fillColor[3];

        stack.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
    }

    colorCtx.putImageData(imageData, 0, 0);
}

function useEraser() {
    eraser = true;
}

function undoColor() {
    if (history.length === 0) return;

    redoHistory.push(canvas.toDataURL());

    const previous = history.pop();
    restoreImage(previous);
}

function redoColor() {
    if (redoHistory.length === 0) return;

    history.push(canvas.toDataURL());

    const next = redoHistory.pop();
    restoreImage(next);
}

function restoreImage(data) {
    const img = new Image();

    img.onload = function() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
    };

    img.src = data;
}

function clearDrawing() {
    saveState();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function downloadDrawing() {
    const link = document.createElement("a");
    link.download = "My-Coloring.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
}

function openColoring() {
    
}

function goHome() {
    document.getElementById("coloringPage").style.display = "none";
    document.querySelector(".animals").style.display = "grid";
    document.getElementById("homeText").style.display = "block";
}

document.querySelectorAll(".animal").forEach(function(animal) {
    animal.addEventListener("click", function() {
        const animalImage = animal.querySelector("img");

        document.querySelector(".animals").style.display = "none";
        document.getElementById("homeText").style.display = "none";
        document.getElementById("coloringPage").style.display = "block";

        originalImage = new Image();

originalImage.onload = function() {
    colorCanvas.width = canvas.width;
    colorCanvas.height = canvas.height;

    colorCtx.clearRect(0, 0, colorCanvas.width, colorCanvas.height);
    colorCtx.drawImage(originalImage, 0, 0, colorCanvas.width, colorCanvas.height);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);
};

originalImage.src = animalImage.src;
    });
});
canvas.addEventListener("click", function(e) {
    console.log("Canvas clicked!");
    const rect = canvas.getBoundingClientRect();

    const x = (e.clientX - rect.left) * colorCanvas.width / rect.width;
    const y = (e.clientY - rect.top) * colorCanvas.height / rect.height;

    saveState();

    floodFill(x, y);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(colorCanvas, 0, 0);
});

