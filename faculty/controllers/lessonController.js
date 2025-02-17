const mongoose = require("mongoose")

const Lesson = require("../models/Lesson.js")
const SubjectType = require("../models/SubjectType.js")
const Classe = require("../models/Classe.js")
const FileManager = require("../../utils/fileManager")

const { deleteFile } = require("../../utils/fileUtils")
const Subject = require("../models/Subject.js")

exports.getAllLessons = async (req, res) => {
  return res.status(200).json(await Lesson.find().populate('SubjectTypeId'))
}

exports.getBySubjectAndClass = async (req, res) => {
  const { subjectId, classId } = req.query
  try {
    const lessons = await Lesson.find({ classeId: classId }).populate("SubjectTypeId");
    const filtredLessons = lessons.filter(lesson => lesson.SubjectTypeId.subject == subjectId);
    return res.status(200).json(filtredLessons);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.getAllLessonsBySharedSubjectId = async (req, res) => {
  const { sharedSubjectId } = req.query;
  return res.status(200).json(await Lesson.find({ sharedSubjectId }).populate("sharedSubjectId instructorId classeId"));
}
exports.getAllLessonsPagination = async (req, res) => {
  const { page, limit } = req.pagination

  const lessons = await Lesson.find()
    .skip((page - 1) * limit)
    .limit(limit)

  // Get total count for pagination info
  const totalLessons = await Lesson.countDocuments()

  return res.status(200).json({
    data: lessons,
    totalPages: Math.ceil(totalLessons / limit),
    currentPage: page,
  })
}

/**
 * @author Jamel Bouassida
 */
exports.getLessonsBySubjectTypeAndClass = async (req, res) => {
  const { subjectTypeId, classId } = req.query
  return res.json(await Lesson.find({ SubjectTypeId: subjectTypeId, classeId: classId }))
}

exports.getLessonsBySubjectType = async (req, res) => {
  try {
    const { subjectType } = req.query;

    if (!subjectType) {
      return res.status(400).json({ error: "SubjectType query parameter is required" });
    }

    // Retrieve all SubjectType documents matching the provided type
    const subjectTypes = await SubjectType.find({ subject: subjectType });


    // Extract SubjectType IDs
    const subjectTypeIds = subjectTypes.map(subjectTypeDoc => subjectTypeDoc._id);

    // Retrieve lessons that have a SubjectTypeId in the list of subjectTypeIds
    const lessons = await Lesson.find({ SubjectTypeId: { $in: subjectTypeIds } });


    res.status(200).json(lessons);
  } catch (error) {
    console.error("Error fetching lessons by SubjectType:", error);
    res.status(500).json({ error: "An error occurred while fetching lessons by SubjectType." });
  }
};

exports.getLessonsBySubjectTypePagination = async (req, res) => {
  try {
    const { subjectType } = req.query;
    const { id } = req.params;
    const { page, limit } = req.pagination;

    if (!subjectType) {
      return res.status(400).json({ error: "SubjectType query parameter is required" });
    }

    // Retrieve all SubjectType documents matching the provided type
    const subjectTypes = await SubjectType.find({ type: subjectType });


    // Extract SubjectType IDs
    const subjectTypeIds = subjectTypes.map(subjectTypeDoc => subjectTypeDoc._id);

    // Retrieve lessons that have a SubjectTypeId in the list of subjectTypeIds
    const lessons = await Lesson.find({ SubjectTypeId: { $in: subjectTypeIds }, classeId: id })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("quizzes");
    const totalLessons = await Lesson.countDocuments({ SubjectTypeId: { $in: subjectTypeIds } });

    res.status(200).json({
      data: lessons,
      totalPages: Math.ceil(totalLessons / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("Error fetching lessons by SubjectType:", error);
    res.status(500).json({ error: "An error occurred while fetching lessons by SubjectType." });
  }
};

exports.createLesson = async (req, res) => {
  const { subjectId, classeId, sharedSubjectId } = req.body;
  const lesson = req.body;
  const { subjectType } = req.query;
  const user = req.user;
  console.log(subjectId);
  try {
    if (
      user.role !== "admin" &&
      user.role !== "company-admin" &&
      user.role !== "utilisateur" &&
      user.role !== "instructor"
    ) {
      return res.status(403).json({ error: "You are not allowed to perform this action" });
    }

    if (!lesson.title) {
      return res.status(400).json({ error: "Title is required" });
    }
    let matchingType;
    if (subjectId) {
      // Validate and retrieve the Subject document
      if (!mongoose.Types.ObjectId.isValid(subjectId)) {
        return res.status(400).json({ error: "Invalid subjectId" });
      }

      const subject = await Subject.findById(subjectId);
      if (!subject) {
        return res.status(400).json({ error: "Subject not found" });
      }



      // Validate and retrieve the SubjectType documents
      const subjectTypeDocs = await SubjectType.find({
        _id: { $in: subject.types }
      });

      if (!subjectTypeDocs || subjectTypeDocs.length === 0) {
        return res.status(400).json({ error: "SubjectTypes not found" });
      }

      // Check if any of the SubjectTypes matches the query parameter
      matchingType = subjectTypeDocs.find(typeDoc =>
        typeDoc.type.toLowerCase() === subjectType.toLowerCase()
      );

      if (!matchingType) {
        return res.status(400).json({
          error: `The SubjectType is not '${subjectType}'. Lesson creation is not allowed.`
        });
      }
      // Check if the lesson title already exists for this subject and class
      const existingLessonTitles = new Set(
        (await Lesson.find({
          SubjectTypeId: matchingType._id,
        })).map((lsn) => lsn.title.toLowerCase())
      );
      if (existingLessonTitles.has(lesson.title.toLowerCase())) {
        return res.status(400).json({
          message: `The lesson title '${lesson.title}' has already been used. Please choose another one!`,
        });
      }
    }

    if (subjectId) {
      // Validate and retrieve the class
      if (!mongoose.Types.ObjectId.isValid(classeId)) {
        return res.status(400).json({ error: "Invalid ClassId" });
      }
      const classe = await Classe.findById(classeId);
      if (!classe) {
        return res.status(400).json({ error: "Class not found" });
      }
    }
    if (sharedSubjectId) {
      const existingLessonTitles = new Set(
        (await Lesson.find({
          sharedSubjectId,
        })).map((lsn) => lsn.title.toLowerCase())
      );
      if (existingLessonTitles.has(lesson.title.toLowerCase())) {
        return res.status(400).json({
          message: `The lesson title '${lesson.title}' has already been used. Please choose another one!`,
        });
      }
    }



    // Create a new lesson
    const newLesson = new Lesson({
      title: lesson.title,
      description: lesson.description,
      studyMaterials: lesson.studyMaterials,
      SubjectTypeId: subjectId && matchingType && matchingType._id, // use the matched type
      instructorId: user._id,
      classeId,
      meetCode: lesson.meetCode,
      isLocked: lesson.isLocked,
      sharedSubjectId,
    });

    // Save the lesson to the database
    const savedLesson = await newLesson.save();

    res.status(201).json({ message: "Lesson added successfully", savedLesson });
  } catch (error) {
    // Deleting the lesson support files
    for (const studyMaterial of lesson.studyMaterials) {
      if (studyMaterial.fileName) deleteFile(studyMaterial.fileName);
    }
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      console.log(error)
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
};

class CustomError extends Error {
  constructor(message, statusCode) {
    super(message)
    this.statusCode = statusCode
  }
}

exports.updateLesson = async (req, res) => {
  const { id } = req.params
  const user = req.user
  const lesson = req.body

  try {
    // Ensuring the user is an admin
    // if (user.role !== 'admin') throw new CustomError("You are not allowed to make this action", 400);
    if (user.role !== "admin" && user.role !== "company-admin" && user.role !== "utilisateur" && user.role !== "instructor") throw new CustomError("You are not allowed to make this action", 444)  // Ensuring the user is an admin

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
    // if (user.role !== "admin" && user.role !== "company-admin" && user.role !== "utilisateur") return res.status(444).json({ message: "You are not allowed to make this action" }) // Ensuring the user is an admin

    //find lesson by id
    const lessonToDelete = await Lesson.findById(id)
    if (!lessonToDelete) {
      return res.status(404).json({ message: "Lesson not found" })
    }
    // if(user._id.toString() === lessonToDelete.instructorId.toString()) {
    //   return res.status(444).json({ message: "You are not allowed to make this action" }) // Ensuring the user is an admin
    // }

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
  let { filesToDelete } = req.query

  if (!Array.isArray(filesToDelete)) {
    filesToDelete = [filesToDelete];
  }
  try {
    // Ensuring the user is an admin
    // if (user.role !== "admin" && user.role !== "company-admin" && user.role !== "utilisateur") return res.status(444).json({ message: "You are not allowed to make this action" }) // Ensuring the user is an admin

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


exports.getBySubject = async (req, res) => {
  try {
    const { subjectId } = req.params;

    // Find lessons by subjectId
    const lessons = await Lesson.find({ subjectId });

    return res.status(200).json(lessons);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.getOneLessonFaculty = async (req, res) => {
  try {
    const { id } = req.params;

    const lesson = await Lesson.findById(id)
      .populate({
        path: "SubjectTypeId",
        model: "SubjectType",
      })
      .populate({
        path: "instructorId",
        model: "User",
      })
      .populate({
        path: "classeId",
        model: "ClasseFaculty",
      })
    res.status(200).send(lesson);
  }
  catch (err) {
    res.status(500).send('internal server error')
  }
}
