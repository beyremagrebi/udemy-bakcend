const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Facility = require("../global/models/Facility");

exports.getEnterprisePath = async (user) => {
    let enterpriseId;

    if (user.enterprise) {
        enterpriseId = user.enterprise;
    } else {
        const facility = await Facility.findById(user.facility);

        if (!facility) throw new Error("Facility not found");

        enterpriseId = facility.enterpriseId;
    }

    return path.join(process.env.UPLOADS_FOLDER, "enterprise-" + enterpriseId.toString(), "storage");
}

const storage = multer.diskStorage({
    destination: async (req, file, cb) => {
        const user = req.user;
        const {folder} = req.body;

        let uploadDestination = await this.getEnterprisePath(user);

        if (folder) uploadDestination = path.join(uploadDestination, folder);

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