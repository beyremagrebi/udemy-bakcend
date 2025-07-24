const fs = require("fs");
const path = require("path");
const { fromPath } = require("pdf2pic");
const { exec } = require("child_process");
const ExcelJS = require("exceljs");
const puppeteer = require("puppeteer");

const RESOLUTIONS = {
    default: { width: 1654, height: 2339 }, // PDF, Word
    wide: { width: 1920, height: 1080 },    // PPT, Excel
};
async function convertExcelToImage(filePath, outputDir, folderName) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);

    const sheet = workbook.worksheets[0];
    const table = [];

    sheet.eachRow((row) => {
        const cells = row.values.slice(1).map((cell) => `<td>${cell || ""}</td>`).join("");
        table.push(`<tr>${cells}</tr>`);
    });

    const html = `
    <html>
        <head>
            <style>
                table {
                    border-collapse: collapse;
                    width: 100%;
                    font-family: Arial, sans-serif;
                }
                td, th {
                    border: 1px solid #ccc;
                    padding: 8px;
                    text-align: left;
                }
                body {
                    margin: 0;
                    padding: 20px;
                    background: white;
                }
            </style>
        </head>
        <body>
            <table>${table.join("")}</table>
        </body>
    </html>
    `;

    const imageOutputDir = path.join(outputDir, folderName);
    if (!fs.existsSync(imageOutputDir)) fs.mkdirSync(imageOutputDir, { recursive: true });

    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();

    await page.setContent(html, { waitUntil: "networkidle0" });

    const imagePath = path.join(imageOutputDir, "excel-preview.png");
    await page.screenshot({ path: imagePath, fullPage: true });

    await browser.close();
    return [imagePath];
}



async function convertPdfToImage(pdfPath, outputDir, folderName, resolution) {
    const imageOutputDir = path.join(outputDir, folderName);

    if (!fs.existsSync(imageOutputDir)) {
        fs.mkdirSync(imageOutputDir, { recursive: true });
    }

    const options = {
        density: 100,
        saveFilename: "page",
        savePath: imageOutputDir,
        format: "png",
        width: resolution.width,
        height: resolution.height,
    };

    const storeAsImage = fromPath(pdfPath, options);
    const images = await storeAsImage.bulk(-1);
    return images.map((image) => path.join(imageOutputDir, image.name));
}

async function convertDocToPdf(inputPath, outputDir) {
    return new Promise((resolve, reject) => {
        const cmd = `libreoffice --headless --convert-to pdf "${inputPath}" --outdir "${outputDir}"`;
        exec(cmd, (error, stdout, stderr) => {
            if (error) {
                return reject(new Error(`LibreOffice conversion failed: ${stderr || stdout}`));
            }
            const baseName = path.basename(inputPath, path.extname(inputPath));
            const convertedPdfPath = path.join(outputDir, `${baseName}.pdf`);
            if (!fs.existsSync(convertedPdfPath)) {
                return reject(new Error("PDF not created."));
            }
            resolve(convertedPdfPath);
        });
    });
}

async function convertToImageIfNeeded(filePath, outputDir) {
    const ext = path.extname(filePath).toLowerCase();
    const fileNameWithoutExt = path.basename(filePath, ext);

    const isWideFormat = [".ppt", ".pptx", ".xls", ".xlsx"].includes(ext);
    const resolution = isWideFormat ? RESOLUTIONS.wide : RESOLUTIONS.default;

    const skipConversion = [
        ".png", ".jpg", ".jpeg", ".gif", ".bmp", ".tiff", ".webp", ".svg", ".ico", ".jfif", ".heif",
        ".bat", ".zip", ".rar", ".7z",
        ".mp4", ".mp3", ".wav", ".flac", ".aac", ".ogg", ".wma", ".avi", ".mkv", ".mov", ".wmv", ".flv", ".webm"
    ];

    if (skipConversion.includes(ext)) {
        return [filePath];
    }

    if (ext === ".pdf") {
        return await convertPdfToImage(filePath, outputDir, fileNameWithoutExt, resolution);
    }

    if (ext === ".xls" || ext === ".xlsx") {
        return await convertExcelToImage(filePath, outputDir, fileNameWithoutExt);
    }

    try {
        const pdfPath = await convertDocToPdf(filePath, outputDir);
        return await convertPdfToImage(pdfPath, outputDir, fileNameWithoutExt, resolution);
    } catch (err) {
        console.error("Document conversion failed:", err);
        return [];
    }
}

module.exports = { convertToImageIfNeeded };
