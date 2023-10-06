const mongoose = require("mongoose");

const Subject = require("../../../models/Subject.js");
const Lesson = require("../../../models/Lesson.js");



exports.addLesson = async (req, res) => {

    try {
        const { title, description, meetCode } = req.body;
        //support is an array of files
        const support = [];
        if (req.files) {
            for (const file of req.files) {
             //only save the file name
                support.push(file.filename);
            }
        }
        const  subjectId  = req.query.subjectId;
        console.log(req.query.subjectId);
        const subject = await Subject.findById(subjectId);
        if (!subject) {
            return res.status(404).json({ msg: "subject not found" });
        }
        const lesson = new Lesson({
            title,
            description,
            support,
            subject,
            meetCode,
        });
        await lesson.save();
        subject.lessons.push(lesson._id);
        await subject.save();
        return res.status(200).json({ message: "lesson added successfully", lesson: lesson });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "server error", error: error.message });
    }
}
