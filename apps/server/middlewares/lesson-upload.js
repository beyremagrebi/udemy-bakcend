// middlewares/lessonUpload.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const lessonUpload = multer({
  storage: multer.diskStorage({
    destination: function (req, _file, cb) {
      const enterpriseId = req.user?.enterprise || "unknown";
      console.log( process.env.UPLOADS_FOLDER)
      const folderPath = path.join(
        process.env.UPLOADS_FOLDER,
        `enterprise-${enterpriseId}`,
        "storage",
        "lms",
        "lesson",
      );
      console.log( folderPath)
      // Create folder if it doesn't exist
      fs.mkdirSync(folderPath, { recursive: true });

      cb(null, folderPath);
    },
    filename: function (_req, file, cb) {
        console.log("Saving file:", file.originalname);
      const timestamp = Date.now();
      const ext = path.extname(file.originalname);
      const base = path.basename(file.originalname, ext);
      cb(null, `${base}-${timestamp}${ext}`);
    }
  })
});

module.exports = lessonUpload;
