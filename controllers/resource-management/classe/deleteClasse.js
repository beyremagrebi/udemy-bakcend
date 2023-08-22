const mongoose = require("mongoose");
const Salle = require("../../../models/Salle");
const Classe = require("../../../models/Classe");
const Enterprise = require("../../../models/Enterprise");
const Matiere = require("../../../models/Subject");
const User = require("../../../models/User");
const Chat = require("../../../models/Chat");
const Speciality = require("../../../models/Speciality");
const Level = require("../../../models/Level");
const Departement = require('../../../models/Departement');
const Facility = require("../../../models/Facility");



//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-classe/:classeId
exports.deleteClasseById = async (req, res, next) => {
    const classeId = req.params["classeId"];
  
    try {
      // (todo : authorization part...)
  
      if (!mongoose.isValidObjectId(classeId)) {
        // if the sent id is not valid or if it does not exist in our documents of classe...
        return res.status(400).json({ message: "invalid classe id" });
      }
  
      const classe = await Classe.findById(classeId);
  
      if (!classe) {
        return res.status(400).json({ message: "invalid classe id" });
      }
      const facility = await Facility.findById(classe.facilityId);
      if(facility){
        facility.classes.pull(classe._id);
        await facility.save();
      }
  
      // delete all the classes ref ids in the other models that containes a reference to the classe (like the `matiere` model)
      const matiersIds = classe["matiers"];
      for (const matiereId of matiersIds) {
        const currentMatiere = await Matiere.findById(matiereId);
        if (currentMatiere) {
          currentMatiere["classes"].pull(classeId);
          await currentMatiere.save();
        }
      }
  
      const instructorIds = classe["instructors"];
      for (const instructorId of instructorIds) {
        const currentInstructor = await User.findById(instructorId);
        if (currentInstructor) {
          currentInstructor["classes"].pull(classeId);
          await currentInstructor.save();
        }
      }
  
      // delete the classe...
      const { acknowledged, deletedCount } = await Classe.deleteOne({
        _id: classeId,
      });
  
      if (acknowledged === true) {
        return res
          .status(200)
          .json({ message: `classe with id ${classeId} deleted successfully` });
      } else {
        return res
          .status(400)
          .json({ message: `classe with id ${classeId} does not deleted` });
      }
    } catch (error) {
      console.log(error.message);
      res.status(500).json({
        message: error.message,
      });
    }
  };