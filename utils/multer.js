const multer = require("multer");
const path = require("path");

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

exports.upload = multer({ storage: storage });
