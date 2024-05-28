const mongoose = require("mongoose");
const Lesson = require("../../../../models/scholarity/faculty/Lesson.js");

exports.updateLesson = async (req, res) => {
    try {
        const { lessonId } = req.params;
        const { title, description, studyMaterials, topicsCount, subjectId, meetCode } = req.body;
        const support = [];
        if (req.files) {
            for (const file of req.files) {
                support.push(file.filename);
            }
        }

        const lesson = await Lesson.findById(lessonId);
        if (!lesson) {
            return res.status(404).json({ message: "Lesson not found" });
        }

        lesson.title = title;
        lesson.description = description;
        lesson.studyMaterials = support;
        lesson.subjectType = subjectId;
        lesson.topicsCount = support.length;
        lesson.meetCode = meetCode;

        await lesson.save();

        return res.status(200).json({ message: "Lesson updated successfully", lesson: lesson });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}