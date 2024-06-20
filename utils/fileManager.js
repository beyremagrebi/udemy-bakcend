const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOAD_DIR = process.env.UPLOADS_FOLDER || path.join(__dirname, '..', 'uploads');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const {folder} = req.body;

        let uploadDestination;

        if (folder) {
            uploadDestination = path.join(UPLOAD_DIR, folder);
        } else {
            uploadDestination = UPLOAD_DIR;
        }

        // create if not exist
        if (!fs.existsSync(uploadDestination)) {
            fs.mkdirSync(uploadDestination, {recursive: true});
        }

        cb(null, uploadDestination);
    },
    filename: (req, file, cb) => {
        const {filename, chunkIndex} = req.body;

        const chunkIndexInt = parseInt(chunkIndex);

        if (chunkIndexInt === 0) {
            const uniqueSuffix = Date.now() + "_" + Math.round(Math.random() * 1e9);
            const fileExtension = path.extname(file.originalname);

            const filename = uniqueSuffix + fileExtension;

            req.filename = filename;

            cb(null, filename + ".part0");
        } else {
            cb(null, filename + ".part" + chunkIndexInt);
        }
    }
});

exports.FileManager = multer({storage: storage});