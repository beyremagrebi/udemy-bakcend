const multer = require("multer")
const path = require("path")
const fs = require("fs")
const Facility = require("../global/models/Facility")
const Enterprise = require("../global/models/Enterprise")
const Licence = require("../global/models/Licence")
const LessonFaculty = require("../faculty/models/Lesson")
const LessonTC = require("../training-center/models/Lesson")
const { getFolderSizeInMB } = require("../../../scripts/storage-folder")

exports.getEnterprisePath = async (user) => {
  let enterpriseId

  if (user.enterprise) {
    enterpriseId = user.enterprise
  } else {
    const facility = await Facility.findById(user.facility)

    if (!facility) throw new Error("Facility not found")

    enterpriseId = facility.enterpriseId
  }

  return path.join(process.env.UPLOADS_FOLDER, "enterprise-" + enterpriseId.toString(), "storage")
}

exports.getEnterpriseRacinePath = async (user) => {
  let enterpriseId

  if (user.enterprise) {
    enterpriseId = user.enterprise
  } else {
    const facility = await Facility.findById(user.facility)

    if (!facility) throw new Error("Facility not found")

    enterpriseId = facility.enterpriseId
  }

  return path.join(process.env.UPLOADS_FOLDER, "enterprise-" + enterpriseId.toString())
}

exports.updateEnterprise = async (_req, res) => {
  if(_req.user.role.toString() != 'super-admin'){
      const folderPath = await this.getEnterpriseRacinePath(_req.user);
      const sizeMB     = await getFolderSizeInMB(folderPath);    // used storage
      const enterpriseId = _req.user.enterprise;
      const licence      = await Licence.findOne({ enterpriseId });

      if (!licence) {
        console.warn('Licence not found for enterprise:', enterpriseId);
        return res.status(404).json({ message: 'Licence not found' });
      }

  if (Number(sizeMB) >= Number(licence.totalStorage)) {
    return res
      .status(413)
      .json({ message: "Limite de stockage atteinte. Veuillez mettre à niveau votre offre." });
  }

    
      const remaining =  Number(licence.totalStorage) - Number(sizeMB);
      licence.remainingDataSizeMb = remaining;

      licence.history.push({
        timestamp: Date.now(),
        description: `Updated remaining storage to ${remaining} MB`,
        action: 'updateStorage'
      });

    await licence.save();
  }
};
const storage = multer.diskStorage({
  destination: async (req, _file, cb) => {
    const user = req.user
    const { folder } = req.body

    let uploadDestination = await this.getEnterprisePath(user)

    if (folder) uploadDestination = path.join(uploadDestination, folder)

      let racinePath = await this.getEnterpriseRacinePath(user)
      console.log(racinePath);
    // create if not exist
    if (!fs.existsSync(uploadDestination)) {
      fs.mkdirSync(uploadDestination, { recursive: true })
    }

    cb(null, uploadDestination)
  },
  filename: (req, file, cb) => {
    const { filename, chunkIndex } = req.body

    const chunkIndexInt = parseInt(chunkIndex)

    if (chunkIndexInt === 0) {
      const uniqueSuffix = Date.now() + "_" + Math.round(Math.random() * 1e9)
      const fileExtension = path.extname(file.originalname)

      const filename = uniqueSuffix + fileExtension

      req.filename = filename

      cb(null, filename + ".part0")
    } else {
      cb(null, filename + ".part" + chunkIndexInt)
    }
  },
})

exports.FileManager = multer({ storage: storage })

exports.cleanOrphanFiles = async (createdAt) => {
  try {

    const lessonListFaculty = await LessonFaculty.find({}).select("studyMaterials")
    const lessonListTC = await LessonTC.find({}).select("studyMaterials")

    let lessonFiles = []

    for (let lessonFaculty of lessonListFaculty) {
      for (let studyMaterial of lessonFaculty.studyMaterials) {
        lessonFiles.push(studyMaterial.fileName)
      }
    }

    for (let lessonTC of lessonListTC) {
      if (lessonTC.studyMaterials) {
        for (let studyMaterial of lessonTC.studyMaterials) {
          lessonFiles.push(studyMaterial.fileName)
        }
      }
    }

    console.log("Lesson files:", lessonFiles)

    const enterprises = await Enterprise.find({})
    const archivedOrphanFiles = []

    for (const enterprise of enterprises) {

      let lessonUploadDirectory = path.join(
        process.env.UPLOADS_FOLDER,
        `enterprise-${enterprise._id.toString()}`,
        "storage",
        "lesson",
      )

      // check if the directory exists
      if (!fs.existsSync(lessonUploadDirectory)) {
        console.log(
          `Directory not found for enterprise : ${enterprise.name}`,
        )
        continue
      }

      const orphanFiles = fs.readdirSync(lessonUploadDirectory).filter(filename => {
        return !lessonFiles.includes(filename)
      })

      for (const orphanFile of orphanFiles) {
        let orphanFilePath = path.join(lessonUploadDirectory, orphanFile)

        // Copy to archive folder
        if (
          fs.existsSync(orphanFilePath) &&
          !fs.statSync(orphanFilePath).isDirectory() &&
          (!createdAt || fs.statSync(orphanFilePath).birthtime < new Date(createdAt))
        ) {
          console.log(`Archiving orphan file with path: ${orphanFilePath}`)

          // Create archive folder if it doesn't exist
          if (!fs.existsSync(path.join(lessonUploadDirectory, "archive"))) {
            fs.mkdirSync(path.join(lessonUploadDirectory, "archive"))
          }

          fs.copyFileSync(orphanFilePath, path.join(lessonUploadDirectory, "archive", orphanFile))
          fs.unlinkSync(orphanFilePath)

          archivedOrphanFiles.push(orphanFile)
        }
      }
    }

    return archivedOrphanFiles
  } catch (error) {
    console.error(error)
    console.log("Error while cleaning orphan files")
  }
}


exports.moveFile = async (sourcePath, folder, user, fileName)=> {
  // Ensure getEnterprisePath is properly defined
  if (typeof this.getEnterprisePath !== 'function') {
    throw new Error('getEnterprisePath is not defined or not a function');
  }

  // Get the enterprise path for the user
  let uploadDestination = await this.getEnterprisePath(user);

  // Append the folder name (e.g., "exam")
  if (folder) {
    uploadDestination = path.join(uploadDestination, folder);
  }

  // Ensure the destination folder exists
  if (!fs.existsSync(uploadDestination)) {
    fs.mkdirSync(uploadDestination, { recursive: true });
  }

  // Define the final destination path for the file
  const destinationPath = path.join(uploadDestination, fileName);

  // Move the file to the destination
  return new Promise((resolve, reject) => {
    fs.rename(sourcePath, destinationPath, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}
exports.moveFileToMultipleDestinations = async (sourcePath, folders, user, fileName) => {
  // Ensure `getEnterprisePath` is properly defined
  if (typeof this.getEnterprisePath !== 'function') {
    throw new Error('getEnterprisePath is not defined or not a function');
  }

  // Get the enterprise path for the user
  const baseDestination = await this.getEnterprisePath(user);

  const movePromises = folders.map(async (folder) => {
    // Create a destination path for the current folder
    let uploadDestination = path.join(baseDestination, folder);

    // Ensure the destination folder exists
    if (!fs.existsSync(uploadDestination)) {
      fs.mkdirSync(uploadDestination, { recursive: true });
    }

    // Define the final destination path for the file
    const destinationPath = path.join(uploadDestination, fileName);

    // Copy the file to the destination
    return new Promise((resolve, reject) => {
      fs.copyFile(sourcePath, destinationPath, (err) => {
        if (err) return reject(err);
        resolve();
      });
    });
  });

  // Wait for all file operations to complete
  return Promise.all(movePromises);
};


exports.removeFile = async (folder, fileName, user) => {
  if (typeof this.getEnterprisePath !== 'function') {
    throw new Error('getEnterprisePath is not defined or not a function');
  }
  let uploadDestination = await this.getEnterprisePath(user);

  if (folder) {
    uploadDestination = path.join(uploadDestination, folder);
  }

  return new Promise((resolve, reject) => {
    const filePath = path.join(uploadDestination, fileName);
    fs.access(filePath, fs.constants.F_OK, (err) => {
      if (err) {
        return resolve();
      }

      fs.unlink(filePath, (unlinkErr) => {
        if (unlinkErr) return reject(unlinkErr);
        resolve();
      });
    });
  });
};

exports.removeFileFromMultipleDestinations = async (folders, fileName, user) => {
  if (typeof this.getEnterprisePath !== 'function') {
    throw new Error('getEnterprisePath is not defined or not a function');
  }

  // Get the enterprise base path for the user
  const baseDestination = await this.getEnterprisePath(user);

  // Iterate over each folder and remove the file
  const removalPromises = folders.map((folder) => {
    return new Promise((resolve, reject) => {
      // Construct the full file path
      const filePath = path.join(baseDestination, folder, fileName);

      // Check if the file exists
      fs.access(filePath, fs.constants.F_OK, (err) => {
        if (err) {
          // File does not exist, resolve silently
          console.log(`File not found in: ${filePath}`);
          return resolve();
        }

        // Remove the file
        fs.unlink(filePath, (unlinkErr) => {
          if (unlinkErr) {
            console.error(`Failed to remove file from: ${filePath}`, unlinkErr);
            return reject(unlinkErr);
          }

          console.log(`Successfully removed file from: ${filePath}`);
          resolve();
        });
      });
    });
  });

  // Wait for all removal promises to complete
  try {
    await Promise.all(removalPromises);
    console.log('File removed from all specified destinations');
  } catch (err) {
    console.error('Error removing file from one or more destinations', err);
    throw new Error('Failed to remove file from all destinations');
  }
};

