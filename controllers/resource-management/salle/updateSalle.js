const mongoose = require("mongoose");

const Salle = require("../../../models/Salle");
const Departement = require("../../../models/Departement");
const ErrorHandler = require("../../../utils/ErrorHandler");
const Classe = require("../../../models/Classe.js");
const User = require("../../../models/User");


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
      const classeIds = req.body.classeIds;
      if (!classeIds) {
        const updateSalle = await Salle.findByIdAndUpdate(
          id,
          {
            $set: req.body,
          },
          { new: true }
        );
        return res.status(201).json(updateSalle);
      }
      const isValidClassIds = classeIds.every((classeId) =>
        mongoose.isValidObjectId(classeId)
      );
  
      if (!isValidClassIds) {
        return res.status(400).json({ message: "Invalid class ID(s)" });
      }
  
      const existingClasses = await Classe.find({
        _id: { $in: classeIds },
      });
  
      if (existingClasses.length !== classeIds.length) {
        return res
          .status(400)
          .json({ message: "One or more classes do not exist" });
      }
  
      const existingClassIds = existingClasses.map((classe) => classe._id);
  
      const salle = await Salle.findById(id);
  
      if (!salle) {
        return res
          .status(404)
          .json({ message: "There is no salle with this ID" });
      }
  
      const existingSalleClassIds = salle.classes.map((classId) =>
        classId.toString()
      );
  
      const newClassIds = classeIds.filter(
        (classId) => !existingSalleClassIds.includes(classId)
      );
  
      const updatedSalle = await Salle.findByIdAndUpdate(
        id,
        {
          $set: req.body,
          $push: { classes: { $each: newClassIds } },
        },
        { new: true }
      );
  
      res
        .status(200)
        .json({ message: "Salle updated successfully", data: updatedSalle });
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal server error", error: error.message });
    }
  };