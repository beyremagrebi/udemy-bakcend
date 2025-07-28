const { deleteFiles } = require("../../utils/fileUtils");
const lessonLms = require("../model/lesson-lms");
const ModuleLms = require("../model/module-lms");
const fs = require("fs");
const path = require("path");
const { isLessonPassed } = require("../utils/progress-update");
require("console");

exports.addLessonLms = async (_req, _res) => {
  try {
    const role = _req.user.role;
    const userId = _req.user._id;
    const { name, courseId, moduleId } = _req.body;

    if (role === "student" || role === "responsable") {
      return _res.status(403).send({ message: "Access denied: insufficient permissions" });
    }

    if (!courseId || !moduleId || !name) {
      return _res.status(400).send({ message: "Missing required fields" });
    }

    const module = await ModuleLms.findById(moduleId);
    if (!module) {
      return _res.status(400).send({ message: "Invalid module ID" });
    }

    const existingLessons = await lessonLms.find({ moduleId, courseId }).sort({ order: -1 });
    const lastOrder = existingLessons.length > 0 ? existingLessons[0].order : 0;

    const lesson = await lessonLms.create({
      ..._req.body,
      creator: userId,
      order: lastOrder + 1,
    });

    return _res.status(201).send(lesson);
  } catch (err) {
    console.error("Error adding lesson:", err);
    return _res.status(500).send({ message: "Internal Server Error" });
  }
};



exports.updateLessonLms = async (_req, _res) => {
  try {
    const role = _req.user.role;
    const { lessonId } = _req.params;
    const { 
      filesToDelete = [],  // Array of filenames to remove
      filesToAdd = [],    // Array of new file objects to add
      ...updateData       // Other fields (name, type, etc.)
    } = _req.body;

    if (role === "student" || role === "responsable") {
      return _res.status(403).send({ message: "Access denied: insufficient permissions" });
    }

    if (!lessonId) {
      return _res.status(400).send({ message: "Lesson ID is required" });
    }

    const existingLesson = await lessonLms.findById(lessonId);
    if (!existingLesson) {
      return _res.status(404).send({ message: "Lesson not found" });
    }

    // 1. Prepare the update operation (avoid modifying `files` directly in updateData)

    // 2. Handle file deletions (if any)
if (filesToDelete.length > 0) {
  await lessonLms.updateOne(
    { _id: lessonId },
    { $pull: { files: { filename: { $in: filesToDelete } } } }
  );
}
    // 3. Handle file additions (if any)
if (filesToAdd.length > 0) {
  await lessonLms.updateOne(
    { _id: lessonId },
    { $push: { files: { $each: filesToAdd } } }
  );
}

    // 4. Apply the update (atomic operation)
const updatedLesson = await lessonLms.findByIdAndUpdate(
  lessonId,
  updateData,
  { new: true }
);

    return _res.status(200).send(updatedLesson);

  } catch (err) {
    console.error("Error updating lesson:", err);
    return _res.status(500).send({ message: "Internal Server Error" });
  }
};

exports.getLessonLmsByModuleCourse = async (_req, _res) => {
  try {
    const { courseId, moduleId } = _req.params;
    const userId = _req.user._id;

    if (!courseId || !moduleId) {
      return _res.status(400).send({ message: "courseId and moduleId are required" });
    }

    const lessons = await lessonLms.find({ courseId, moduleId }).sort({ order: 1 });

    const userLessons = [];

    let previousLessonPassed = true;

    for (let i = 0; i < lessons.length; i++) {
      const lesson = lessons[i];
  const isPassed = Boolean(lesson.conditional) === true 
  ? await isLessonPassed(lesson, userId) 
  : true;

      const unlocked = previousLessonPassed;

      userLessons.push({
        _id: lesson._id,
        name: lesson.name,
        unlocked,
        type: lesson.type,
        order: lesson.order,
        files: unlocked ? lesson.files : undefined,
        quizzes: unlocked ? lesson.quizzes : undefined,
        passed: isPassed
      });

      // update previousLessonPassed for the next iteration
      previousLessonPassed = isPassed;
    }

    return _res.status(200).send(userLessons);
  } catch (err) {
    console.error(err);
    return _res.status(500).send({ message: "Internal Server Error" });
  }
};



exports.getAllLessons = async (req, res) => {
    try {
        const { scholarityConfigId } = req.query;

        if (!scholarityConfigId) {
            return res.status(400).json({ message: "`scholarityConfigId` query parameter is required." });
        }

        const lessons = await lessonLms.find({ scholarityConfigId }).sort({ createdAt: -1 });

        return res.status(200).json(lessons);
    } catch (err) {
        console.error("Error fetching lessons:", err);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};


exports.deleteLessonLms = async (_req, _res) => {
    try {
        const role = _req.user.role;
        if (role === "student" || role === "responsable") {
            return _res.status(403).send({ message: "Access denied: insufficient permissions" });
        }

        const lessonId = _req.params.lessonId;

        const deletedLesson = await lessonLms.findByIdAndDelete(lessonId);

        if (!deletedLesson) {
            return _res.status(404).send({ message: "Lesson not found" });
        }
        const enterpriseId = _req.user.enterprise || "unknown";
        for (const filename of deletedLesson.files || []) {
            const filePath = path.join(__dirname, "..", "uploads", `enterprise-${enterpriseId}`, "store", "lesson", filename);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }
        const filePaths = (deletedLesson.files || []).map((filename) =>
            path.join(
                process.env.UPLOADS_FOLDER,
                `enterprise-${enterpriseId}`,
                "storage",
                "lms",
                "lesson", filename
            )
        );


        deleteFiles(filePaths)

        return _res.status(200).send({
            message: "Lesson deleted successfully",
            lesson: deletedLesson
        });
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
    }
};

