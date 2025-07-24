const { deleteFiles } = require("../../utils/fileUtils");
const lessonLms = require("../model/lesson-lms");
const ModuleLms = require("../model/module-lms");
const fs = require("fs");
const path = require("path");
const { isLessonPassed } = require("../utils/progress-update");

exports.addLessonLms = async (_req, _res) => {
  try {
    const role = _req.user.role;
    const userId = _req.user._id;
    const { name, courseId, moduleId, filesMeta = [] } = _req.body;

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

    const uploadedFiles = (_req.files || []).map(file => file.filename);

    const files = uploadedFiles.map(filename => {
      const matched = Array.isArray(filesMeta)
        ? filesMeta.find(meta => meta.filename === filename)
        : null;
      return {
        filename,
        requiredTimeToPass: matched?.requiredTimeToPass || 60
      };
    });

    const existingLessons = await lessonLms.find({ moduleId, courseId }).sort({ order: -1 });
    const lastOrder = existingLessons.length > 0 ? existingLessons[0].order : 0;

    const lesson = await lessonLms.create({
      ..._req.body,
      files,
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
    if (role === "student" || role === "responsable") {
      return _res.status(403).send({ message: "Access denied: insufficient permissions" });
    }

    const lessonId = _req.params.lessonId;
    const existingLesson = await lessonLms.findById(lessonId);
    if (!existingLesson) {
      return _res.status(404).send({ message: "Lesson not found" });
    }

    const enterpriseId = _req.user.enterprise || "unknown";

    const filesToDeleteRaw = _req.body.filesToDelete;
    const filesToDelete = Array.isArray(filesToDeleteRaw)
      ? filesToDeleteRaw
      : filesToDeleteRaw
      ? [filesToDeleteRaw]
      : [];

    let filesMeta = [];
    try {
      const filesMetaRaw = _req.body.filesMeta;
      filesMeta = Array.isArray(filesMetaRaw)
        ? filesMetaRaw.map(item => JSON.parse(item))
        : filesMetaRaw
        ? [JSON.parse(filesMetaRaw)]
        : [];
    } catch (e) {
      console.warn("Invalid filesMeta JSON:", e.message);
    }

    const filesWithPaths = filesToDelete.map(filename =>
      path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterpriseId}`, "storage", "lms", "lesson", filename)
    );
    deleteFiles(filesWithPaths);

    existingLesson.files = existingLesson.files.filter(f => !filesToDelete.includes(f.filename));
    const newFiles = Array.isArray(_req.files)
      ? _req.files
          .filter(file => file && file.filename)
          .map(file => {
            const meta = filesMeta.find(m => m.filename === file.filename);
            return {
              filename: file.filename,
              requiredTimeToPass: meta?.requiredTimeToPass || 60,
            };
          })
      : [];

    if (newFiles.length > 0) {
      existingLesson.files.push(...newFiles);
    }

    existingLesson.files = existingLesson.files.filter(f => f.filename && typeof f.filename === "string");
    const otherFields = { ..._req.body };
    delete otherFields.filesToDelete;
    delete otherFields.filesMeta;

    Object.assign(existingLesson, otherFields);

    await existingLesson.save();

    return _res.status(200).send(existingLesson);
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

