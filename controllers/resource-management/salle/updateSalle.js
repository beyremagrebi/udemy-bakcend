const mongoose = require("mongoose");

const Salle = require("../../../models/Salle");
const Departement = require("../../../models/Departement");
const ErrorHandler = require("../../../utils/ErrorHandler");
const Classe = require("../../../models/Classe.js");
const User = require("../../../models/User");
const { globalFunction } = require("../resourseHelp");


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-salle/:id
/**
 * Updates a Salle
 * @author Aziz guennichi
 * @param {Object} req - The HTTP request object
 * @param {Object} res - The HTTP response object
 * @param {Function} next - The next middleware function
 * @returns {Object} The updated Salle object
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.updateSalle = async (req, res, next) => {
    const { id } = req.params; // salleId
  
    try {
      
      const salle = await Salle.findById(id);
      if(!salle){
        return res.status(404).json({message:"Salle not found"})
      };

      if(req.body.departement && req.body.departement !== salle.departement){
        const oldDepartement = await Departement.findById(salle.departement);
        oldDepartement.salles.pull(salle._id);
        await oldDepartement.save();
        const newDepartement = await Departement.findById(req.body.departement);
        newDepartement && newDepartement.salles.push(salle._id);
        await newDepartement.save();
        salle.departement = newDepartement && newDepartement._id
        await salle.save();
      }
      // if(req.body.name){
      //   const validateName = await globalFunction({salleName:req.body.name});
      //   if(!validateName){
      //     return res.status(400).json({message:"this name already used"})
      //   }
      // }
      await Salle.findByIdAndUpdate(id,req.body);
      res.status(200).json({message:"Salle updated successfully"});
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal server error", error: error.message });
    }
  };