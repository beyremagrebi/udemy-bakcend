const Lesson = require("../../models/Lesson.js");
const {deleteFile} = require("../../../utils/fileUtils");

exports.addLesson = async (req, res) => {
    try {
        const {title, description, studyMaterials, subjectId, meetCode} = req.body;

        const lesson = new Lesson({
            title,
            description,
            studyMaterials: studyMaterials, // Assign the support array of ObjectIds to the studyMaterials field
            subjectType: subjectId,
            topicsCount: studyMaterials.length,
            meetCode,
        });

        await lesson.save();

        return res.status(200).json({message: "Lesson added successfully", lesson: lesson});
    } catch (error) {
        for (const file of req.files) {
            deleteFile(file.path);
        }
        console.log(error);
        return res.status(500).json({message: "Server error", error: error.message});
    }
};
