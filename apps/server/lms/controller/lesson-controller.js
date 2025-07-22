const lessonLms = require("../model/lesson-lms");
const ModuleLms = require("../model/module-lms");


exports.addLessonLms = async (_req, _res) => {
    try {
        const role = _req.user.role;
        const userId = _req.user._id;
        const body = _req.body;

        if (role === "student" || role === "responsable") {
            return _res.status(403).send({ message: "Access denied: insufficient permissions" });
        }

        const lesson = await lessonLms.create({
            ...body,
            creator: userId
        });

        return _res.status(201).send(lesson);
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
    }
};


exports.updateLessonLms = async (_req, _res) => {
    try {
        const role = _req.user.role;

        if (role === "student" || role === "responsable") {
            return _res.status(403).send({ message: "Access denied: insufficient permissions" });
        }

        const updatedLesson = await LessonLms.findByIdAndUpdate(
            _req.params.lessonId,
            _req.body,
            { new: true }
        );

        if (!updatedLesson) {
            return _res.status(404).send({ message: "Lesson not found" });
        }

        return _res.status(200).send(updatedLesson);
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
    }
};


exports.getLessonLms = async (_req, _res) => {
    try {
        const moduleId = _req.params.moduleId;

        const module = await ModuleLms.findById(moduleId).populate("lessons");

        if (!module) {
            return _res.status(404).send({ message: "Module not found" });
        }

        return _res.status(200).send(module.lessons);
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

        const lessonId = _req.params.lesson;

        const deletedLesson = await LessonLms.findByIdAndDelete(lessonId);

        if (!deletedLesson) {
            return _res.status(404).send({ message: "Lesson not found" });
        }

        await ModuleLms.updateMany(
            { lessons: lessonId },
            { $pull: { lessons: lessonId } }
        );

        return _res.status(200).send({
            message: "Lesson deleted successfully",
            lesson: deletedLesson
        });
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
    }
};
