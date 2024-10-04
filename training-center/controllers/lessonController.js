const Lesson = require("../models/Lesson.js")
const Subject = require("../models/Subject.js")
const Classe = require("../models/Classe.js")

const { deleteFile } = require("../../utils/fileUtils.js")
const FileManager = require("../../utils/fileManager")
const SharedSubject = require("../models/SharedSubject.js")

class CustomError extends Error {
  constructor(message, statusCode) {
    super(message)
    this.statusCode = statusCode
  }
}

/**
 * This method adds lessons to the system.
 * @author Jamel Bouassida
 */
exports.getBySubject = async (req, res) => {
  try {
    const { subjectId } = req.params;

    // Find lessons by subjectId
    const lessons = await Lesson.find({ subjectId });

    if (!lessons || lessons.length === 0) {
      return res.status(404).json({ message: 'No lessons found for this subject.' });
    }

    return res.status(200).json(lessons);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

/**
 * This method retrieves all lessons in the system.
 * @author kamel fardi
 */
exports.getOneLesson = async (req, res) => {
  const { id } = req.params

  try {
    // Ensuring the user is an admin
    // if (user.role !== 'admin') return res.status(400).json({ message: "You are not allowed to make this action" });

    //find lesson by id
    const lesson = await Lesson.findById(id)
      .populate({
        path: "subjectId",
        model: "SubjectCenter",
      })
      .populate({
        path: "instructorId",
        model: "User",
      })
      .populate({
        path: "classeId",
        model: "ClasseCenter",
      })

    // Sending the retrieved lessons as a JSON response
    res.status(200).json(lesson)
  } catch (error) {
    console.log(error) // Logging any errors that occur
    res.status(500).json({ message: "Internal Server Error" }) // Sending a generic internal server error response
  }
}

/**
 * This method retrieves all lessons in the system.
 * @author kamel fardi
 */
exports.getAllLessons = async (req, res) => {
  const { subjectId, classeId } = req.query // Extracting query parametersÍ

  const query = {}

  try {
    if (subjectId) {
      query.subjectId = subjectId
    }

    if (classeId) {
      query.classeId = classeId
    }
    // Finding all lessons associated with the provided scholarityConfigId and populating related fields
    const lessons = await Lesson.find(query)
      .populate({
        path: "subjectId",
        model: "SubjectCenter",
      })
      .populate({
        path: "instructorId",
        model: "User",
      })
      .populate({
        path: "classeId",
        model: "ClasseCenter",
      })
      .populate({
        path: 'quizzes',
      })

    // Sending the retrieved lessons as a JSON response
    res.status(200).json(lessons)
  } catch (error) {
    console.log(error) // Logging any errors that occur
    res.status(500).json({ message: "Internal Server Error" }) // Sending a generic internal server error response
  }
}
exports.getAllLessonsPagination = async (req, res) => {
  const { subjectId, classeId } = req.query // Extracting query parametersÍ
  const { page, limit } = req.pagination;

  const query = {}

  try {
    if (subjectId) {
      query.subjectId = subjectId
    }

    if (classeId) {
      query.classeId = classeId
    }
    // Finding all lessons associated with the provided scholarityConfigId and populating related fields
    const lessons = await Lesson.find(query)
      .populate({
        path: "subjectId",
        model: "SubjectCenter",
      })
      .populate({
        path: "instructorId",
        model: "User",
      })
      .populate({
        path: "classeId",
        model: "ClasseCenter",
      }).skip((page - 1) * limit)
      .limit(limit);
    const toatalLessons = await Lesson.countDocuments(query);
    // Sending the retrieved lessons as a JSON response
    res.status(200).json({
      data: lessons,
      totalPages: Math.ceil(toatalLessons / limit),
      currentPage: page,
    })
  } catch (error) {
    console.log(error) // Logging any errors that occur
    res.status(500).json({ message: "Internal Server Error" }) // Sending a generic internal server error response
  }
}
/**
 * This method adds lessons to the system.
 * @author kamel fardi
 */
exports.createLesson = async (req, res) => {
  const lesson = req.body;
  const { subjectId, sharedSubjectId, instructorId, classeId } = lesson;
  const user = req.user;

  try {
    if (!['admin', 'company-admin', 'editor', 'instructor'].includes(user.role)) {
      throw new CustomError("You are not allowed to make this action", 444);
    }

    if (!lesson.title) {
      throw new CustomError("Title is required", 400);
    }

    // Check if the lesson title is already used for the given subject/instructor/class
    const existingLessonName = new Set(
      (await Lesson.find({
        $or: [{ subjectId }, { sharedSubjectId }],
        instructorId,
        classeId,
      })).map((lsn) => lsn.title.toLowerCase())
    );

    if (existingLessonName.has(lesson.title.toLowerCase())) {
      throw new CustomError(`The lesson title '${lesson.title}' has already been used. Please choose another one!`, 400);
    }

    // Create the new lesson instance
    const newLesson = new Lesson({
      title: lesson.title,
      description: lesson.description,
      studyMaterials: lesson.studyMaterials,
      subjectId: subjectId || null, // Either subjectId or sharedSubjectId will be used
      sharedSubjectId: sharedSubjectId || null,
      instructorId,
      classeId,
      meetCode: lesson.meetCode,
    });

    // Check if the relevant subject exists
    if (subjectId) {
      const subject = await Subject.findById(subjectId);
      if (!subject) throw new CustomError("Subject not found", 404);
      const classe = await Classe.findById(classeId);
      if (!classe) throw new CustomError("Classe not found", 404);
    } else if (sharedSubjectId) {
      const sharedSubject = await SharedSubject.findById(sharedSubjectId);
      if (!sharedSubject) throw new CustomError("Shared subject not found", 404);
    }

    // Save the new lesson
    const savedLesson = await newLesson.save();

    res.status(201).json({ message: "Lesson added successfully", savedLesson });
  } catch (error) {
    console.error(error);

    // Clean up uploaded files in case of error
    for (const studyMaterial of lesson.studyMaterials) {
      if (studyMaterial.fileName) deleteFile(studyMaterial.fileName);
    }

    if (error instanceof CustomError) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
}

exports.updateLesson = async (req, res) => {
  const { id } = req.params
  const user = req.user
  const lesson = req.body

  try {
    // Ensuring the user is an admin
    // if (user.role !== 'admin') throw new CustomError("You are not allowed to make this action", 400);
    if (user.role !== "admin" && user.role !== "company-admin" && user.role !== "editor") throw new CustomError("You are not allowed to make this action", 444)  // Ensuring the user is an admin

    //find lesson by id
    const lessonToUpdate = await Lesson.findById(id)
    if (!lessonToUpdate) throw new CustomError("Lesson not found", 404)

    if (!lesson.title) throw new CustomError("Title is required", 400)// Ensuring class name is provided
    const oldLesson = await Lesson.findById(id)
    if (!oldLesson) throw new CustomError("Lesson not found", 404)
    else if (oldLesson.title !== lesson.title) {

      // Retrieving existing lesson titles for the given subject,intructor and class
      const existingLessonName = new Set((await Lesson.find())
        .map((lsn) => lsn.title.toLowerCase()))

      if (existingLessonName.has(lesson.title.toLowerCase())) {
        return res.status(400).json({
          message: `The lesson title '${lesson.title}' has already been used.Please choose another one!`,
        })
          .populate({
            path: "instructorId",
            model: "User",
          })
          .populate({
            path: "classeId",
            model: "ClasseCenter",
          })
      }
    }
    // Sending the retrieved lessons as a JSON response
    res.status(200).json(lesson)
  } catch (error) {
    console.log(error) // Logging any errors that occur
    res.status(500).json({ message: "Internal Server Error" }) // Sending a generic internal server error response
  }
},

  /**
   * This method retrieves all lessons in the system.
   * @author kamel fardi
   */
  exports.getAllLessons = async (req, res) => {
    const { subjectId, sharedSubjectId, classeId, instructorId } = req.query // Extracting query parametersÍ

    const query = {}

    try {
      if (subjectId) {
        query.subjectId = subjectId
      }
      if (sharedSubjectId) {
        query.sharedSubjectId = sharedSubjectId
      }

      if (instructorId) {
        query.instructorId = instructorId
      }

      if (classeId) {
        query.classeId = classeId
      }
      // Finding all lessons associated with the provided scholarityConfigId and populating related fields
      const lessons = await Lesson.find(query)
        .populate({
          path: "subjectId",
          model: "SubjectCenter",
        })
        .populate({
          path: "sharedSubjectId",
          model: "SharedSubject",
        })
        .populate({
          path: "instructorId",
          model: "User",
        })
        .populate({
          path: "classeId",
          model: "ClasseCenter",
        })

      // Sending the retrieved lessons as a JSON response
      res.status(200).json(lessons)
    } catch (error) {
      console.log(error) // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" }) // Sending a generic internal server error response
    }
  },

  exports.updateLesson = async (req, res) => {
    const { id } = req.params
    const user = req.user
    const lesson = req.body

    try {
      // Ensuring the user is an admin
      // if (user.role !== 'admin') throw new CustomError("You are not allowed to make this action", 400);
      if (user.role !== "admin" && user.role !== "company-admin" && user.role !== "editor") throw new CustomError("You are not allowed to make this action", 444)  // Ensuring the user is an admin

      //find lesson by id
      const lessonToUpdate = await Lesson.findById(id)
      if (!lessonToUpdate) throw new CustomError("Lesson not found", 404)

      if (!lesson.title) throw new CustomError("Title is required", 400)// Ensuring class name is provided
      const oldLesson = await Lesson.findById(id)
      if (!oldLesson) throw new CustomError("Lesson not found", 404)
      else if (oldLesson.title !== lesson.title) {

        // Retrieving existing lesson titles for the given subject,intructor and class
        const existingLessonName = new Set((await Lesson.find())
          .map((lsn) => lsn.title.toLowerCase()))

        if (existingLessonName.has(lesson.title.toLowerCase())) {
          return res.status(400).json({
            message: `The lesson title '${lesson.title}' has already been used.Please choose another one!`,
          })
        }
      }

      // Updating the lesson with the provided data
      const updatedLesson = await Lesson.findByIdAndUpdate(id, {
        title: req.body.title,
        description: req.body.description,
        studyMaterials: req.body.studyMaterials,
        meetCode: req.body.meetCode,
      }, { new: true })

      // Sending the updated lesson as a JSON response
      return res.status(200).json({ message: "Lesson updated successfully", updatedLesson })
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.statusCode).json({ message: error.message })
      } else {
        console.error(error) // Log unexpected errors for debugging
        res.status(500).json({ message: "Internal Server Error" })
      }
    }

    // Updating the lesson with the provided data
    const updatedLesson = await Lesson.findByIdAndUpdate(id, {
      title: req.body.title,
      description: req.body.description,
      studyMaterials: req.body.studyMaterials,
      meetCode: req.body.meetCode,
    }, { new: true })

    // Sending the updated lesson as a JSON response
    return res.status(200).json({ message: "Lesson updated successfully", updatedLesson })
  } catch (error) {
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({ message: error.message })
    } else {
      console.error(error) // Log unexpected errors for debugging
      res.status(500).json({ message: "Internal Server Error" })
    }
  }
}

exports.updateStudyMaterial = async (req, res) => {
  const { lessonId, studyMaterial } = req.body

  try {
    // Find lesson by ID and update the specific studyMaterial item
    const lessonToUpdate = await Lesson.findOneAndUpdate(
      {
        _id: lessonId,
        "studyMaterials._id": studyMaterial._id,
      },
      {
        $set: {
          "studyMaterials.$.displayName": studyMaterial.displayName,
        },
      },
      { new: true }, // To return the updated document
    )

    if (!lessonToUpdate) {
      return res.status(404).json({ message: "Lesson or studyMaterial not found" })
    }

    res.json({ lesson: lessonToUpdate })
  } catch (error) {
    console.error("Error updating study material:", error)
    res.status(500).json({ message: "Internal Server Error" })
  }
}

exports.deleteLesson = async (req, res) => {
  const { id } = req.params
  const user = req.user

  try {
    // Ensuring the user is an admin
    if (user.role !== "admin" && user.role !== "company-admin" && user.role !== "editor") return res.status(444).json({ message: "You are not allowed to make this action" }) // Ensuring the user is an admin

    //find lesson by id
    const lessonToDelete = await Lesson.findById(id)
    if (!lessonToDelete) {
      return res.status(404).json({ message: "Lesson not found" })
    }

    // Deleting the lesson support files
    for (const file of lessonToDelete.studyMaterials) {
      if (file.fileName) {
        deleteFile(`${process.env.UPLOADS_FOLDER}/lesson/${file.fileName}`)
      }
    }

    // Deleting the lesson from the database
    await Lesson.findByIdAndDelete(id)

    // Sending success response
    res.status(200).json({ message: "Lesson deleted successfully" })
  } catch (error) {
    console.log(error) // Logging any errors that occur
    res.status(500).json({ message: "Internal Server Error" }) // Sending a generic internal server error response
  }
}

exports.deleteFilesOfLesson = async (req, res) => {
  const { id } = req.params
  const { filesToDelete } = req.query

  console.log(filesToDelete)
  if (!Array.isArray(filesToDelete)) {
    return res.status(400).json({ message: "filesToDelete should be an array" })
  }
  try {
    // Ensuring the user is an admin
    // if (user.role !== "admin" && user.role !== "company-admin" && user.role !== "editor") return res.status(444).json({ message: "You are not allowed to make this action" }) // Ensuring the user is an admin

    //find lesson by id
    const lessonToUpdate = await Lesson.findById(id)

    if (!lessonToUpdate) {
      return res.status(404).json({ message: "Lesson not found" })
    }

    // Deleting the files
    for (const fileName of filesToDelete) {
      const studyMaterial = lessonToUpdate.studyMaterials.filter(
        (e) => e._doc.fileName === fileName,
      )

      if (studyMaterial && studyMaterial[0] && studyMaterial[0]._id) {
        // Remove the study material from the lesson
        lessonToUpdate.studyMaterials.pull(studyMaterial[0]._id)

        deleteFile(
          await FileManager.getEnterprisePath(req.user) +
          `/lesson/${fileName}`,
        )
      } else {
        return res.status(200).json({ message: "File not found" })
      }
    }

    // save the lesson
    const savedLesson = await lessonToUpdate.save()

    // Sending success response
    res.status(200).json({ message: "file deleted successfully", savedLesson })
  } catch (error) {
    console.log(error) // Logging any errors that occur
    res.status(500).json({ message: "Internal Server Error" }) // Sending a generic internal server error response
  }
}

exports.lockUnlockLesson = async (req, res) => {
  const { id } = req.params
  try {
    // Attempt to find the lesson by its ID
    const lesson = await Lesson.findById(id)
    // If the lesson doesn't exist, return a 404 error
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" })
    }
    // Toggle the lock status of the lesson
    lesson.isLocked = !lesson.isLocked
    // Save the updated lesson
    const updatedLesson = await lesson.save()
    // Respond with a success message and the updated lesson
    res.status(200).json({ message: "Lesson updated successfully", updatedLesson })
  } catch (error) {
    // Respond with a 500 status code and an appropriate error message
    res.status(500).json({ message: "Internal Server Error" })
  }
}