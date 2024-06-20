const multer = require("multer");
const path = require("path");
const fs = require('fs');
const { PassThrough } = require('stream');

const uploadFolder = path.join(__dirname, "../uploads/user-documents");

// Ensure destination folder exists, if not create it
if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "_" + Math.round(Math.random() * 1e9);
    const originalName = file.originalname;
    const fileExtension = path.extname(originalName);
    const filename = path.basename(originalName, fileExtension);
    cb(null, filename + "-" + uniqueSuffix + fileExtension);
  },
});

// Initialize multer and export it
const upload = multer({ storage: storage });

// Function to calculate progress
function calculateProgress(req) {
  const contentLength = req.headers['content-length'];
  let progress = 0;
  let bytesRead = 0;

  const progressStream = new PassThrough();

  req.on('data', (chunk) => {
    bytesRead += chunk.length;
    progress = (bytesRead / contentLength) * 100;
    progressStream.emit('progress', progress);
  });

  return progressStream;
}

module.exports = {
  upload,
  calculateProgress,
};
