const mongoose = require("mongoose");

const Salle = require("../../../models/Salle");
const Departement = require("../../../models/Departement");
const ErrorHandler = require("../../../utils/ErrorHandler");
const Classe = require("../../../models/Classe.js");
const User = require("../../../models/User");

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-classe-from-salle/:salleId/:classeId
/**
 * Deletes a class from a salle.
 * @author Firas Djebbi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Returns a JSON object containing a message.
 */
exports.deleteClasseFromSalle = async (req, res, next) => {
    try {
      //----------------------------------------------------- user Authorization
      // const admin = await User.findById(req.user._id);
      // if (
      //   !admin ||
      //   (admin.role !== "superAdmin" &&
      //     admin.role !== "admin" &&
      //     admin.role !== "editor")
      // ) {
      //   return res.status(401).json({ message: "unauthorized" });
      // }
      const salleId = req.params["salleId"];
      const classeId = req.params["classeId"];
  
      // salle & classe id verification
      if (
        !mongoose.isValidObjectId(salleId) ||
        !(await Salle.findById(salleId)) ||
        !mongoose.isValidObjectId(classeId)
      ) {
        return res.status(400).json({ message: "salle or classe id not valid" });
      }
  
      const salle = await Salle.findById(salleId);
      salle.classes.pull(classeId);
      await salle.save();
      return res.status(200).json({ message: "classe removed with success" });
    } catch (error) {
      console.error(error["message"]);
      return res.status(500).json({ message: "Internal server error" });
    }
  };
  
  //------------------------------------------------------------------------------------------------------------------------------------DELETE /departements/:departementId/salles/:id
  /**
   * Deletes a salle and updates the associated departement.
   * @author Aziz guennichi
   * @param {Object} req - The request object.
   * @param {Object} res - The response object.
   * @param {Function} next - The next function.
   * @throws {Error}  Handles any error occurred during execution.
   */
  exports.deleteSalle = async (req, res, next) => {
    // Get the salle ID and departement ID from the request parameters
    const { id, departementId } = req.params;
    try {
      //----------------------------------------------------- user Authorization
      // const admin = await User.findById(req.user._id);
      // if (
      //   !admin ||
      //   (admin.role !== "superAdmin" &&
      //     admin.role !== "admin" &&
      //     admin.role !== "editor")
      // ) {
      //   return res.status(401).json({ message: "unauthorized" });
      // }
      // Find the salle by ID
      const salle = await Salle.findById(id);
      if (!salle) {
        // If the salle is not found, return a 404 error
        return res.status(404).json({ message: "Salle not found" });
      }
  
      // Delete the salle
      await salle.deleteOne();
  
      // Update the departement by removing the salle ID from the salles array
      const departement = await Departement.findByIdAndUpdate(
        departementId,
        { $pull: { salles: id } },
        { new: true }
      );
      if (!departement) {
        // If the departement is not found, return a 404 error
        return res.status(404).json({ message: "Departement not found" });
      }
      // Return a success message
      res.status(200).json({ message: "Salle is deleted" });
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal server error", error: error.message });
    }
  };

  exports.deleteSallee = async(req,res) =>{
    const {salleId} = req.params;
    try {
      const salle = await Salle.findById(salleId);
      if(!salle){
        return res.status(404).json({message:"Salle not found"})
      };
      const departement = await Departement.findById(salle.departement);
      departement && departement.salles.pull(salle._id)
      salle && await salle.deleteOne();
      res.status(200).json({message:"Salle deleted successfully"})
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal server error", error: error.message });      
    }
  }