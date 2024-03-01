const multer = require("multer");
const path = require("path");
const fs = require('fs');
const { deleteFile, getVideoDuration } = require("./fileUtils");

const uploadFolder = path.join(__dirname, "../uploads/user-documents");

// Ensure destination folder exists, if not create it
if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder, { recursive: true });
}

const storage = multer.diskStorage({
  // Set the destination for the uploaded file
  /**
   * Sets the destination folder for the uploaded file.
   * @author Aziz guennichi
   * @param {Object} req - The request object.
   * @param {Object} file - The uploaded file object.
   * @param {function} cb - The callback function.
   * @returns {void}
   */
  destination: function (req, file, cb) {
    // Use the Node.js path module to join the current directory with the uploads folder
    cb(null, path.join(__dirname, "../uploads"));
  },
  /**
   * Generates a unique filename for a given file based on its original name and the current time.
   * @author Aziz guennichi
   * @param {Object} req - The request object.
   * @param {Object} file - The file object.
   * @param {function} cb - The callback function.
   */
  filename: function (req, file, cb) {
    // Generate a unique suffix based on the current time and a random number.
    const uniqueSuffix = Date.now() + "_" + Math.round(Math.random() * 1e9); // 1e9 = 1_000_000_000
    // Get the original name of the file.
    const originalName = file.originalname;
    // Get the file extension of the original file.
    const fileExtension = path.extname(originalName);
    // Get the base name of the original file without its extension.
    const filename = path.basename(originalName, fileExtension);
    // Call the callback function with the generated filename.
    cb(null, filename + "-" + uniqueSuffix + fileExtension);
  },
});

const userDocumentStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../uploads/user-documents"));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "_" + Math.round(Math.random() * 1e9); // 1e9 = 1_000_000_000
    const originalName = file.originalname;
    const fileExtension = path.extname(originalName);
    const filename = path.basename(originalName, fileExtension);
    cb(null, filename + "-" + uniqueSuffix + fileExtension);
  },
});

/**
 * Filters the uploaded file to only accept image and video types
 * @author Aziz guennichi
 * @param {Object} req - The request object
 * @param {Object} file - The uploaded file object
 * @param {function} cb - The callback function
 */
const fileFilter = (req, file, cb) => { console.log("multer middleware file filter -----------------------------------", file.mimetype);
  // Accept only image and video file types
  if (
    file.mimetype.startsWith("image/") ||
    file.mimetype.startsWith("video/") ||
    file.mimetype.startsWith("application/pdf") ||
    file.mimetype.startsWith("application/msword") ||
    file.mimetype.startsWith("application/vnd.ms-excel") ||
    file.mimetype.startsWith("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") ||
    file.mimetype.startsWith("application/vnd.openxmlformats-officedocument.wordprocessingml.document")
  ) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type " + file.mimetype), false);
  }
};

exports.upload = multer({ storage: storage, fileFilter: fileFilter });
exports.userDocumentUpload = multer({storage: userDocumentStorage, fileFilter: fileFilter});
/*
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit (in bytes)
  },
*/ 
