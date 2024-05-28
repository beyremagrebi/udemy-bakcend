const mongoose = require("mongoose");
const Lesson = require("../../../../models/scholarity/faculty/Lesson.js");

//----------------------------------------------------POST /api/lesson/create-lesson
/** 
 * Adds new lesson.
 * @author fardi kamel
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */

//
function getMaterialTypeValue(studyMaterialType) {
    switch (studyMaterialType) {
        case 'StudyMaterialType.file':
            return 1;
        case 'StudyMaterialType.youtubeVideo':
            return 2;
        case 'StudyMaterialType.uploadedVideoUrl':
            return 3;
        default:
            throw new Error('Invalid studyMaterialType');
    }
}

exports.addLesson = async (req, res) => {
    try {
        const { title, description, studyMaterials,topicsCount,subjectId, meetCode } = req.body;
        const support = []; // Change const to let
        if (req.files) {
            for (const file of req.files) {
             //only save the file name
                support.push(file.filename);
            }
        }

        const lesson = new Lesson({
            title,
            description,
            studyMaterials: support, // Assign the support array of ObjectIds to the studyMaterials field
            subjectType:subjectId,
            topicsCount: support.length,
            meetCode,
        });

        await lesson.save();

        return res.status(200).json({ message: "Lesson added successfully", lesson: lesson });
    } catch (error) {
        for (const file of req.files) {
            deleteFile(file.path);
        }
        console.log(error);
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};
