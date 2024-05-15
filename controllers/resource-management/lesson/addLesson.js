const mongoose = require("mongoose");
const Lesson = require("../../../models/Lesson.js");
const StudyMaterial = require("../../../models/scholarity/faculty/StudyMaterial.js");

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
        const { title, description, studyMaterials, meetCode } = req.body;
        const support = [];
        const mycopy = [...req.files];
        let index = 0; // Change const to let

        if (studyMaterials && Array.isArray(studyMaterials)) {
            for (const sm of studyMaterials) {
                const studyMaterialType = getMaterialTypeValue(sm.studyMaterialType);
                const studyMaterial = new StudyMaterial({
                    fileName: '',
                    fileExtension: sm.fileExtension,
                    fileThumbnail: '',
                    fileUrl: '',
                    studyMaterialType: studyMaterialType
                });
                    console.log(sm);
                switch (studyMaterialType) {
                    case 1:
                        studyMaterial.fileName = mycopy[index].originalname;
                        studyMaterial.fileThumbnail = sm.fileThumbnail;
                        studyMaterial.fileUrl = mycopy[index].path;
                        index++;
                        console.log("1");
                        console.log(studyMaterial);
                        break;
                    case 2:
                        studyMaterial.fileName = mycopy[index].originalname;
                        studyMaterial.fileThumbnail = mycopy[index ].path;
                        studyMaterial.fileUrl = sm.fileUrl;
                        index++;
                        console.log("2");
                        console.log(studyMaterial);
                        break;
                    case 3:
                        studyMaterial.fileName = mycopy[index].originalname;
                        studyMaterial.fileThumbnail = mycopy[index].path;
                        studyMaterial.fileUrl = mycopy[index +1].path;
                        index++;
                        console.log("3");
                        console.log(studyMaterial);
                        break;
                    default:
                        console.log("4");
                        console.log(studyMaterial);
                        break;
                }

                const savedMaterial = await studyMaterial.save();
                support.push(savedMaterial._id); // Push the saved StudyMaterial's ObjectId to the support array
            }
        }

        const lesson = new Lesson({
            title,
            description,
            studyMaterials: support, // Assign the support array of ObjectIds to the studyMaterials field
            meetCode,
        });

        await lesson.save();

        return res.status(200).json({ message: "Lesson added successfully", lesson: lesson });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};
