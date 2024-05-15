const mongoose = require("mongoose");

const Subject = require("../../../models/Subject.js");
const Lesson = require("../../../models/Lesson.js");




exports.deleteLessonByID = async (req, res) => {
    
        try {
            const lessonId = req.params["lessonId"];
            console.log(lessonId);
            if (!mongoose.isValidObjectId(lessonId) || !(await Lesson)) {
                return res.status(400).json({ message: "invalid lesson id" });
            }
            
            const lesson = await Lesson
            .findByIdAndDelete(lessonId);
            if (!lesson) {
                return res.status(404).json({ message: "lesson not found" });
            }
        
            
            return res.status(200).json({ message: "lesson deleted successfully" });

}
catch (error) {
    console.log(error);
    return res.status(500).json({ message: "server error", error: error.message });
}
}