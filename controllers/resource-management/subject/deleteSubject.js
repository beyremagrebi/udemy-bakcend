const Subject = require("../../../models/Subject.js");
const _Module = require('../../../models/_Module.js');
const Facility = require("../../../models/Facility.js");
const Level = require("../../../models/Level.js");

/**
 * Removes all references to a subject from various collections.
 * @author Med Aziz Guennichi
 * @param {string} subjectId - The ID of the subject to remove references for.
 * @return {Promise<void>} - A promise that resolves when all references have been removed.
 */
async function removeSubjectReferences(subjectId){
  try {
    await _Module.updateMany({subjects:subjectId},{$pull:{subjects:subjectId}});
    await Facility.updateMany({subjects:subjectId},{$pull:{subjects:subjectId}});
    await Level.updateMany({subjects:subjectId},{$pull:{subjects:subjectId}});
  } catch (error) {
    console.error("Error removing departement references:", error);
    throw error;
  }
}


//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-subject/:matiereId
exports.deleteSubjectById = async (req, res) => {

    const subjectCode = req.params["code"];
  
    try {
    const subject = await Subject.findOne({code:subjectCode});
    if(!subject){
      return res.status(404).json({message:"Subject not found"})
    }
    
    const modulesToUpdate = await _Module.find({ subjectId: { $in: [subject._id] } });
    for (const moduleToUpdate of modulesToUpdate) {
      moduleToUpdate.credit = moduleToUpdate.credit -= subject.credit;
      // Ensure that moduleToUpdate.save() is successful
      await moduleToUpdate.save();
    }
    
    await removeSubjectReferences(subject._id);
    await subject.deleteOne();
    res.status(200).json({message:"Subject is deleted successfully"})
  
    } catch (error) {
      console.log(error.message);
      res.status(500).json({
        message: error.message,
      });
    }
  };