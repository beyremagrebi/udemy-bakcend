const mongoose = require("mongoose");

const Salle = require("../../../models/Salle");
const Departement = require("../../../models/Departement");
const ErrorHandler = require("../../../utils/ErrorHandler");
const Classe = require("../../../models/Classe.js");
const User = require("../../../models/User");


//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-salle
/**
 * Creates multiple salles and associates them with their respective departements
 * @author Aziz guennichi
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @param {Function} next - The next middleware function
 * @returns {Object} - The HTTP response object
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.createSalle = async (req, res, next) => {
    const salles = Array.isArray(req.body) ? req.body : req.body.salles;
  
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
      if (salles && salles.length > 0) {
        const departementIds = salles.map((salle) => salle.departement);
        const classes = salles.map((salle) => salle.classes).flat(); // Extract all class IDs from salles
  
        // Check if all departements exist
        for (let i = 0; i < departementIds.length; i++) {
          const departement = await Departement.findById(departementIds[i]);
          if (!departement) {
            return res.status(404).json({
              message: `The departement with ID ${departementIds[i]} does not exist.`,
            });
          }
        }
  
        if (classes.length > 0) {
          // Check if all classes exist
          for (let i = 0; i < classes.length; i++) {
            const classe = await Classe.findById(classes[i]);
            if (!classe) {
              continue;
            }
          }
        }
  
        // Save all salles to the database
        const savedSalles = await Salle.insertMany(salles);
        const salleIds = savedSalles.map((salle) => salle._id);
  
        // Associate saved salles with their respective departements
        for (let i = 0; i < departementIds.length; i++) {
          const departement = await Departement.findByIdAndUpdate(
            departementIds[i],
            { $push: { salles: salleIds } },
            { new: true }
          );
        }
  
        // Associate saved salles with their respective classes
        if (classes.length > 0){
          for (let i = 0; i < classes.length; i++) {
            const classe = await Classe.findByIdAndUpdate(
              classes[i],
              { $push: { classrooms: salleIds } },
              { new: true }
            );
          }
        }
        
  
        return res.status(201).json(savedSalles);
      } else {
        return res.status(400).json({
          success: false,
          message: "The request body is empty",
        });
      }
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal server error", error: error.message });
    }
  };
  