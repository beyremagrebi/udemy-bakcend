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

/**
 * Removes references to a class from multiple collections.
 * @author Med Aziz Guennichi
 * @param {string} classeId - The ID of the class to remove references from.
 * @throws {Error} If there is an error removing class references.
 */
async function removeClasseReferences (classeId){
  try {
    await Facility.updateMany({classes:classeId},{$pull:{classes:classeId}});
    await Speciality.updateMany({classes:classeId},{$pull:{classes:classeId}});
    await Departement.updateMany({classes:classeId},{$pull:{classes:classeId}});
    await Level.updateMany({classes:classeId},{$pull:{classes:classeId}});
    await User.updateMany({classe:classeId},{$unset:{classe:classeId}});
  } catch (error) {
    console.error("Error removing classe references:", error);
    throw error;
  }
}


//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-classe/:classeId
exports.deleteClasseById = async (req, res, next) => {
    const classeId = req.params["classeId"];
  
    try {
      const classe = await Classe.findById(classeId);
      if(!classe){
        return res.status(404).json({message:"Classe not found"})
      };
      await removeClasseReferences(classeId);
      await classe.deleteOne();
      res.status(200).json({message:"Classe deleted succcessfully"})
    } catch (error) {
      console.log(error.message);
      res.status(500).json({
        message: error.message,
      });
    }
  };