const fs = require('fs');
const path = require('path');
const Enterprise = require("../models/Enterprise");
const LessonTC = require("../../training-center/models/Lesson");
const LessonFaculty = require("../../faculty/models/Lesson");
const FileManager = require("../../utils/fileManager");

/**
 * @author Jamel Bouassida
 */
exports.createInitialChunk = async (req, res) => {
    try {
        if (req.file) {
            res.status(200).json({
                message: 'Initial chunk created successfully',
                data: {
                    filename: req.filename,
                }
            });
        } else {
            console.log('Error creating initial chunk - no file')
            res.status(500).json({
                message: 'Error creating initial chunk'
            });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({message: 'Error creating initial chunk'});
    }
}

/**
 * @author Jamel Bouassida
 */
exports.uploadChunk = async (req, res) => {
    try {
        const {filename, chunkIndex} = req.body;

        res.status(200).json({
            message: 'Chunk uploaded successfully',
            data: {filename, chunkIndex}
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({message: 'Error uploading chunk'});
    }
}

/**
 * @author Jamel Bouassida
 */
exports.combineChunks = async (req, res) => {
    try {
        const {folder, filename, chunkCount} = req.body;

        let uploadDirectory = await FileManager.getEnterprisePath(req.user);

        if (folder) {
            uploadDirectory = path.join(uploadDirectory, folder);
        }

        const finalFilePath = path.join(uploadDirectory, filename);

        const writeStream = fs.createWriteStream(finalFilePath);

        for (let i = 0; i < chunkCount; i++) {
            const chunkPath = path.join(uploadDirectory, `${filename}.part${i}`);
            const data = fs.readFileSync(chunkPath);
            writeStream.write(data);
            fs.unlinkSync(chunkPath);
        }

        writeStream.end();

        writeStream.on('finish', () => {
            res.json({message: 'File uploaded successfully'});
        });

        writeStream.on('error', (err) => {
            console.error(err);
            res.status(500).json({message: 'Error when trying to combine chunks into final file'});
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({message: error.message});
    }
}

/**
 * @author Jamel Bouassida
 */
exports.deleteChunksOrFile = async (req, res) => {
    try {
        const {folder, filename} = req.body;

        let uploadDirectory = await FileManager.getEnterprisePath(req.user);

        if (folder) uploadDirectory = path.join(uploadDirectory, folder);

        if (!filename) return res.status(400).json({message: 'Filename is required'});

        deleteFileAndChunks(uploadDirectory, filename);

        return res.status(200).json({message: 'File deleted successfully'});
    } catch (error) {
        console.error(error);
        return res.status(500).json({message: 'Error deleting file'});
    }
}

/**
 * @author Jamel Bouassida
 */
exports.cleanOrphanFiles = async (req, res) => {
    try {
        const lessonListFaculty = await LessonFaculty.find({}).select('studyMaterials');
        const lessonListTC = await LessonTC.find({}).select('studyMaterials');

        let lessonFiles = [];

        for (let lessonFaculty of lessonListFaculty) {
            for (let filename of lessonFaculty.studyMaterials) {
                lessonFiles.push(filename);
            }
        }

        for (let lessonTC of lessonListTC) {
            for (let filename of lessonTC.studyMaterials) {
                lessonFiles.push(filename);
            }
        }

        console.log('Lesson files:', lessonFiles);

        const enterprises = await Enterprise.find({});

        for (const enterprise of enterprises) {

            let uploadDirectory = path.join(
                process.env.UPLOADS_FOLDER,
                `enterprise-${enterprise._id.toString()}`,
                "storage"
            )

            // check if the directory exists
            if (!fs.existsSync(uploadDirectory)) {
                console.log(`Directory not found: ${uploadDirectory}`);
                continue;
            }else {
                console.log(`Directory found: ${uploadDirectory}`);
            }

            const orphanFiles = fs.readdirSync(uploadDirectory).filter(existingFilename => {
                return !(lessonFiles.some(filename => filename === existingFilename));
            });

            for (const orphanFile of orphanFiles) {
                let orphanFilePath = path.join(uploadDirectory, orphanFile);

                // Copy to archive folder
                if (!fs.statSync(orphanFilePath).isDirectory()) {
                    console.log(`Archiving orphan file with path: ${orphanFilePath}`);

                    // Create archive folder if it doesn't exist
                    if (!fs.existsSync(path.join(uploadDirectory, 'archive'))) fs.mkdirSync(path.join(uploadDirectory, 'archive'));

                    fs.copyFileSync(orphanFilePath, path.join(uploadDirectory, 'archive', orphanFile));
                    fs.unlinkSync(orphanFilePath);
                }
            }
        }

        return res.status(200).json({message: 'Orphan files deleted successfully'});
    } catch (error) {
        console.error(error);
        return res.status(500).json({message: 'Error deleting orphan files'});
    }
}

function deleteFileAndChunks(uploadDirectory, filename) {
    for (const existingFilename of fs.readdirSync(uploadDirectory)) {
        console.log(`Existing file: ${existingFilename}`);

        let filePath = path.join(uploadDirectory, existingFilename);

        // Check if the file path is not a folder
        if (fs.statSync(filePath).isDirectory()) {
            console.log(`File path is a directory: ${filePath}, skipping`);
            continue;
        }

        // Delete anything starting with {filename}.part or the filename itself
        if (existingFilename.startsWith(`${filename}.part`) || existingFilename === filename) {
            console.log(`Deleting file with path: ${filePath}`);
            fs.unlinkSync(filePath);
        }
    }
}