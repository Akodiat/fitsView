import {Lut} from "./lut.js";

const fileInput = document.getElementById("fileInput");

fileInput.addEventListener("change", () => {
    handleFile(fileInput.files[0])
})

function handleFile(file) {
    new astro.FITS(file, result => {
        const hdu = result.hdus[0];

        // Get dimensions
        const width = hdu.data.width;
        const height = hdu.data.height;

        hdu.data.getFrame(0, frame => {

            // Setup colour lookup table

            const lut = new Lut("viridis");
            lut.minV = Infinity;
            lut.maxV = -Infinity;

            for (const v of frame) {
                lut.minV = Math.min(lut.minV, v);
                lut.maxV = Math.max(lut.maxV, v);
            }

            // Assign colors to values

            const colorData = new Uint8ClampedArray(width * height * 4); // RGBA
            for (let i = 0; i < frame.length; i++) {
                const color = lut.getColor(frame[i]);
                const j = i * 4;
                colorData[j] = color.r * 255;     // R
                colorData[j + 1] = color.g * 255; // G
                colorData[j + 2] = color.b * 255; // B
                colorData[j + 3] = 255;           // A
            }

            // Draw image on canvas

            const canvas = document.getElementById("imageCanvas");
            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext('2d');
            const imgData = new ImageData(colorData, width, height);

            ctx.putImageData(imgData, 0, 0);
        });
    });
}