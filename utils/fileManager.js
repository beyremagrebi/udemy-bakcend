const multer = require("multer")
const path = require("path")
const fs = require("fs")
const Facility = require("../global/models/Facility")
const Enterprise = require("../global/models/Enterprise")
const LessonFaculty = require("../faculty/models/Lesson")
const LessonTC = require("../training-center/models/Lesson")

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

const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const user = req.user
    const { folder } = req.body

    let uploadDestination = await this.getEnterprisePath(user)

    if (folder) uploadDestination = path.join(uploadDestination, folder)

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
