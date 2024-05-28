const mongoose = require("mongoose");
const Lesson = require("../../../../models/scholarity/faculty/Lesson.js");

exports.getAllLessons = async (req, res) => {
    try {
        const lessons = await Lesson.find();
        return res.status(200).json(lessons );
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "server error", error: error.message });
    }
}
exports.getLessonsBySubjectType = async (req, res) => {
    try {
        const subjectType = req.params["subjectType"];
        const lessons = await Lesson.find({ subjectType });
        return res.status(200).json(lessons);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "server error", error: error.message });
    }
}