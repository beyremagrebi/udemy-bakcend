const multer = require("multer");

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  // Accept file types
  if (
    file.mimetype.startsWith("image/") ||
    file.mimetype.startsWith("video/") ||
    file.mimetype.startsWith("audio/") ||
    file.mimetype.startsWith("application/pdf") ||
    file.mimetype.startsWith("application/msword") ||
    file.mimetype.startsWith("application/vnd.ms-excel") ||
    file.mimetype.startsWith("application/msword") ||
    file.mimetype.startsWith("text/plain") ||
    file.mimetype.startsWith("application/vnd.openxmlformats-officedocument.wordprocessingml.document") ||
    file.mimetype.startsWith("application/vnd.ms-powerpoint") ||
    file.mimetype.startsWith("application/vnd.openxmlformats-officedocument.presentationml.presentation") ||
    file.mimetype.startsWith("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") ||
    file.mimetype.startsWith("text/csv")
  ) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type " + file.mimetype), false);
  }
};

exports.uploadMemory = multer({ storage: storage, fileFilter: fileFilter });

