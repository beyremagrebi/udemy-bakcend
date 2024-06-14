const fs = require('fs');
const path = require('path');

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

        let uploadDirectory = path.join(__dirname, '..', '..', 'uploads');

        if (folder) {
            uploadDirectory = path.join(uploadDirectory, folder);
        }

        const finalFilePath = path.join(uploadDirectory, filename);

        const writeStream = fs.createWriteStream(finalFilePath);

        for (let i = 0; i < chunkCount; i++) {
            const chunkPath = path.join(uploadDirectory, `${filename}.part${i}`);
            const data = fs.readFileSync(chunkPath);
            writeStream.write(data);
            fs.unlinkSync(chunkPath);  // Remove the chunk file after appending
        }

        writeStream.end();

        writeStream.on('finish', () => {
            res.send('File upload completed successfully');
        });

        writeStream.on('error', (err) => {
            console.error(err);
            res.status(500).send('Error combining chunks');
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error completing file upload');
    }
}