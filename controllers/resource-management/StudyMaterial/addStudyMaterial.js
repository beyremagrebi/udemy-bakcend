
const StudyMaterial = require('../../../models/scholarity/faculty/StudyMaterial')


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-StudyMaterial
/** 
 * Adds new StudyMaterial to a lesson.
 * @author fardi kamel
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */

exports.getAll = async (req, res) => {
    console.log("body");
    try {
        res.status(200).json(await StudyMaterial.find());
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
}
exports.addStudyMaterial = async (req, res) => {

    // console.log("body");
    // console.log(req.body);
   
    try {
        const { fileName, fileExtension, studyMaterialType } = req.body;
        
        if (req.files) {
            const fileThumbnail = req.files[0].filename;
            const fileUrl = req.files[1].filename;
            const studyMaterial = new StudyMaterial({
                fileName,
                fileExtension,
                fileThumbnail,
                fileUrl,
                studyMaterialType,
            });
            await studyMaterial.save();
            return res.status(200).json({ message: "studyMaterial added successfully", studyMaterial: studyMaterial });

        }
        else{

            const studyMaterial = new StudyMaterial({
                fileName,
                fileExtension,
                studyMaterialType,
            });
            await studyMaterial.save();
            return res.status(200).json({ message: "studyMaterial added successfully", studyMaterial: studyMaterial });
        }
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "server error", error: error.message });
    }
}

