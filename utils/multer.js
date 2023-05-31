const multer = require("multer");
const path = require("path");
const { deleteFile, getVideoDuration } = require("./fileUtils");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const originalName = file.originalname;
    const fileExtension = path.extname(originalName);
    const filename = path.basename(originalName, fileExtension);
    cb(null, filename + "-" + uniqueSuffix + fileExtension);
  },
});
const fileFilter = (req, file, cb) => {
  // Accept only image and video file types
  if (
    file.mimetype.startsWith("image/") ||
    file.mimetype.startsWith("video/")
  ) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type"), false);
  }
};
exports.upload = multer({ storage: storage, fileFilter: fileFilter });
