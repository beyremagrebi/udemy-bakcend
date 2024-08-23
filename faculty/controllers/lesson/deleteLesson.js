const mongoose = require("mongoose");

const Lesson = require("../../models/Lesson.js");
const fs = require('fs');
const path = require('path');
const { deleteFile } = require("../../../utils/fileUtils");

exports.deleteLessonByID = async (req, res) => {
    try {
        // const lessonId = req.params["lessonId"];
        const { id } = req.params
        if (!mongoose.isValidObjectId(id) || !(await Lesson)) {
            return res.status(400).json({ message: "invalid lesson id" });
        }

        const lesson = await Lesson.findByIdAndDelete(id);

        if (!lesson) return res.status(404).json({ message: "lesson not found" });

        for (const file of lesson.studyMaterials) {
            deleteFile(`${process.env.UPLOADS_FOLDER}/lesson/${file.fileName}`);
        }

        return res.status(200).json({ message: "lesson deleted successfully" });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "server error", error: error.message });
    }
}

