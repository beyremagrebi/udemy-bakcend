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

        const { name, courseId, moduleId } = _req.body;

        if (role === "student" || role === "responsable") {
            return _res.status(403).send({ message: "Access denied: insufficient permissions" });
        }

        if (!courseId || !moduleId || !name) {
            return _res.status(400).send({ message: "Missing required fields: name, courseId, moduleId" });
        }
        const module = await ModuleLms.findById(moduleId);
        if (!module) {
            return _res.status(400).send({ message: "Invalid module ID" });
        }

        const files = (_req.files || []).map(file => file.filename);
        const existingLessons = await lessonLms.find({ moduleId, courseId }).sort({ order: -1 });
        const lastOrder = existingLessons.length > 0 ? existingLessons[0].order : 0;
        const lesson = await lessonLms.create({
        ..._req.body,
            creator: userId,
            files,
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
        const filesToDelete = Array.isArray(_req.body.filesToDelete) ? _req.body.filesToDelete : [];

        const filesWithPaths = filesToDelete.map(filename =>
            path.join(
                process.env.UPLOADS_FOLDER,
                `enterprise-${enterpriseId}`,
                "storage",
                "lms",
                "lesson",
                filename
            )
        );

        deleteFiles(filesWithPaths);
        existingLesson.files = existingLesson.files.filter(f => !filesToDelete.includes(f));

        const newFileNames = Array.isArray(_req.files)
            ? _req.files
                .filter(file => file && file.filename && file.filename.trim() !== "")
                .map(file => file.filename)
            : [];


        if (newFileNames.length > 0) {
            existingLesson.files.push(...newFileNames);
        }

        existingLesson.files = existingLesson.files.filter(f => typeof f === "string" && f.trim() !== "");

        const otherFields = { ..._req.body };
        delete otherFields.filesToDelete;
        Object.assign(existingLesson, otherFields);

        await existingLesson.save();

        return _res.status(200).send(existingLesson);
    } catch (err) {
        console.error(err);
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

    for (let i = 0; i < lessons.length; i++) {
      const lesson = lessons[i];

      const passed = await isLessonPassed(lesson, userId);
      const previousLessonUnlocked = i === 0 || userLessons[i - 1].unlocked;

      const unlocked = passed && previousLessonUnlocked;

      userLessons.push({
        _id: lesson._id,
        name: lesson.name,
        unlocked,
        files: unlocked ? lesson.files : undefined,
        order: lesson.order
      });
    }

    return _res.status(200).send(userLessons);
  } catch (err) {
    console.error(err);
    return _res.status(500).send({ message: "Internal Server Error" });
  }
};



exports.getAllLessons = async (_req, _res) => {
    try {
        const lessons = await lessonLms.find();
        return _res.status(200).send(lessons);
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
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

