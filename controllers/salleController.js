const mongoose = require("mongoose");

const Salle = require("../models/Salle");
const Departement = require("../models/Departement");
const ErrorHandler = require("../utils/ErrorHandler");
const Classe = require("../models/Classe.js");
const User = require("../models/User");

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
const createSalle = async (req, res, next) => {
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

      for (let i = 0; i < classes.length; i++) {
        const classe = await Classe.findByIdAndUpdate(
          classes[i],
          { $push: { classrooms: salleIds } },
          { new: true }
        );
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

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-sales/:departementId
/**
 * Retrieves all salles in a given departement from the database
 * @author Aziz guennichi
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @param {Function} next - The next middleware function
 * @returns {Promise<void>}
 * @throws {Error}  Handles any error occurred during execution.
 */
const getAllSallesByDepartement = async (req, res, next) => {
  try {
    // Retrieve the departement from the database using the provided id
    const departement = await Departement.findById(req.params.departementId);
    if (!departement) {
      // If the departement is not found, return a 404 error
      return res.status(404).json({ message: "Departement not found" });
    }

    // Retrieve all salles in the departement from the database
    const salles = await Salle.find({
      departement: req.params.departementId,
    });
    // Respond with the retrieved salles
    res.status(200).json(salles);
  } catch (error) {
    // Pass the error to the error handling middleware
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-salle/:id
/**
 * Retrieves a single Salle by ID.
 * @author Aziz guennichi
 * @param {Object} req - The HTTP request object.
 * @param {Object} res - The HTTP response object.
 * @param {Function} next - The next middleware function.
 * @throws {Error}  Handles any error occurred during execution.
 */
const getOneSalle = async (req, res, next) => {
  // Extract the ID from the request parameters.
  const { id } = req.params;
  try {
    // Attempt to retrieve the Salle from the database.
    const salle = await Salle.findById(id).populate({ path: "classes" });
    // If the Salle exists, return it as a JSON response.
    // Otherwise, return a 404 error.
    salle
      ? res.status(200).json(salle)
      : res.status(404).json({ message: "there is no salle with this id" });
  } catch (error) {
    // If an error occurs while retrieving the Salle, pass it to the error handling middleware.
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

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
const updateSalle = async (req, res, next) => {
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

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-classe-from-salle/:salleId/:classeId
/**
 * Deletes a class from a salle.
 * @author Firas Djebbi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Returns a JSON object containing a message.
 */
const deleteClasseFromSalle = async (req, res, next) => {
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
const deleteSalle = async (req, res, next) => {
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

module.exports = {
  createSalle,
  getAllSallesByDepartement,
  getOneSalle,
  updateSalle,
  deleteClasseFromSalle,
  deleteSalle,
};
