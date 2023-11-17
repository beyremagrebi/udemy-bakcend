const mongoose = require("mongoose");

const Subject = require("../../../models/Subject.js");
const Enterprise = require("../../../models/Enterprise.js");
const Classe = require("../../../models/Classe.js");
const User = require("../../../models/User.js");
const Speciality = require('../../../models/Speciality.js')
const _Module = require('../../../models/_Module.js')
const Departement = require("../../../models/Departement.js");
const Facility = require("../../../models/Facility.js");

/**
 * Removes all references to a subject from various collections.
 * @author Med Aziz Guennichi
 * @param {string} subjectId - The ID of the subject to remove references for.
 * @return {Promise<void>} - A promise that resolves when all references have been removed.
 */
async function removeSubjectReferences(subjectId){
  try {
    await _Module.updateMany({subjectId:subjectId},{$pull:{subjectId:subjectId}});
    await Speciality.updateMany({subjects:subjectId},{$pull:{subjects:subjectId}});
    await Departement.updateMany({subjects:subjectId},{$pull:{subjects:subjectId}});
    await Facility.updateMany({subjects:subjectId},{$pull:{subjects:subjectId}});
  } catch (error) {
    console.error("Error removing departement references:", error);
    throw error;
  }
}


//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-subject/:matiereId
exports.deleteSubjectById = async (req, res, next) => {

    const subjectId = req.params["subjectId"];
  
    try {
    const subject = await Subject.findById(subjectId);
    if(!subject){
      return res.status(404).json({message:"Subject not found"})
    };
    
    const modulesToUpdate = await _Module.find({ subjectId: { $in: [subjectId] } });
    for (const moduleToUpdate of modulesToUpdate) {
      moduleToUpdate.credit = moduleToUpdate.credit -= subject.credit;
      // Ensure that moduleToUpdate.save() is successful
      await moduleToUpdate.save();
    }
    
    await removeSubjectReferences(subjectId);
    await subject.deleteOne();
    res.status(200).json({message:"Subject is deleted successfully"})
  
    } catch (error) {
      console.log(error.message);
      res.status(500).json({
        message: error.message,
      });
    }
  };