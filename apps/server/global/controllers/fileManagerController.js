const fs = require("fs")
const path = require("path")
const FileManager = require("../../utils/fileManager")
const { convertToImageIfNeeded } = require("../../utils/convert-utils")
const { console } = require("inspector")

/**
 * @author Jamel Bouassida
 */
exports.createInitialChunk = async (req, res) => {
  try {
    if (req.file) {
      res.status(200).json({
        message: "Initial chunk created successfully",
        data: {
          filename:req.filename ,
        },
      })
    } else {
      console.log("Error creating initial chunk - no file")
      res.status(500).json({
        message: "Error creating initial chunk",
      })
    }
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error creating initial chunk" })
  }
}

/**
 * @author Jamel Bouassida
 */
exports.uploadChunk = async (req, res) => {
  try {
    const { filename, chunkIndex } = req.body

    res.status(200).json({
      message: "Chunk uploaded successfully",
      data: { filename, chunkIndex },
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error uploading chunk" })
  }
}

/**
 * @author Jamel Bouassida
 */
exports.combineChunks = async (req, res) => {
  try {
    const { folder, filename, chunkCount } = req.body;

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

    writeStream.on("finish", async () => {
      try {
        // Generate preview if the file is convertible (e.g. PDF)
        const imagePaths = await convertToImageIfNeeded(finalFilePath, uploadDirectory);

        res.json({
          message: "File uploaded and preview generated successfully",
          previewImages: imagePaths,
        });
      } catch (previewErr) {
        console.error("Preview generation failed:", previewErr);
        res.json({
          message: "File uploaded but preview generation failed",
          error: previewErr.message,
        });
      }
    });

    writeStream.on("error", (err) => {
      console.error("Write stream error:", err);
      res.status(500).json({ message: "Error when combining chunks" });
    });
  } catch (error) {
    console.error("combineChunks error:", error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * @author Jamel Bouassida
 */
exports.deleteChunksOrFile = async (req, res) => {
  try {
    const { folder, filename } = req.body

    let uploadDirectory = await FileManager.getEnterprisePath(req.user)

    if (folder) uploadDirectory = path.join(uploadDirectory, folder)

    //if (!filename) return res.status(400).json({ message: "Filename is required" })

    deleteFileAndChunks(uploadDirectory, filename)

    return res.status(200).json({ message: "File deleted successfully" })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: "Error deleting file" })
  }
}

/**
 * @author Jamel Bouassida
 */
exports.cleanOrphanFiles = async (req, res) => {
  const createdAt = req.params.createdAt

  try {
    const archivedOrphanFiles = FileManager.cleanOrphanFiles(createdAt)

    return res.status(200).json({
      message: "Orphan files archived successfully",
      archivedOrphanFiles,
    })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: "There was an error while trying to archive orphan files" })
  }
}

function deleteFileAndChunks(uploadDirectory, filename) {
  for (const existingFilename of fs.readdirSync(uploadDirectory)) {
    console.log(`Existing file: ${existingFilename}`)

    let filePath = path.join(uploadDirectory, existingFilename)


    if (fs.statSync(filePath).isDirectory()) {
      console.log(`File path is a directory: ${filePath}, skipping`)
      continue
    }


    if (existingFilename.startsWith(`${filename}.part`) || existingFilename === filename) {
      console.log(`Deleting file with path: ${filePath}`)
      fs.unlinkSync(filePath)
    }
  }
}


exports.getConvertedFiles = async (req, res) => {
  try {
    const { enterpriseId, filename } = req.params;
    const page = parseInt(req.query.page) || 100;
    const limit = parseInt(req.query.limit) || 100;
 
    const filenameWithoutExt = path.parse(filename).name;

    const previewDir = path.join(
      process.env.UPLOADS_FOLDER,
      `enterprise-${enterpriseId}`,
      "storage",
      "lesson",
      filenameWithoutExt
    );
    console.log(previewDir)
  console.log("files")
    if (!fs.existsSync(previewDir)) {
      return res.status(404).json({ message: "Preview not found" });
    }
  console.log("xx")
    let files = fs.readdirSync(previewDir)
      .filter(file => /\.(png|jpg|jpeg)$/i.test(file))
      .sort((a, b) => {
        const aNum = parseInt(a.match(/page\.(\d+)/)?.[1] || 0);
        const bNum = parseInt(b.match(/page\.(\d+)/)?.[1] || 0);
        return aNum - bNum;
      });

      console.log("files" , files)

    const total = files.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedFiles = files.slice(start, end);
    // server url
    const fullUrls = paginatedFiles.map(file => {
   
      return   `${process.env.SERVER_URL}/enterprise-${enterpriseId}/storage/lesson/${filenameWithoutExt}/${file}`;
    }
    
    );

    res.status(200).json({
      total,
      page,
      limit,
      images: fullUrls,
    });
  } catch (error) {
    console.error("Error fetching files:", error);
    res.status(500).json({ message: "Error fetching files", error: error.message });
  }
}
