const mongoose = require("mongoose");

const Salle = require("../models/Salle");
const Departement = require("../models/Departement");
const ErrorHandler = require("../utils/ErrorHandler");
const Classe = require("../models/Classe.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-salle
/**
 * Creates multiple salles and associates them with their respective departements
 * @author Aziz guennichi
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @param {Function} next - The next middleware function
 * @returns {Object} - The HTTP response object
 * @throws {ErrorHandler}  Handles any error occurred during execution.
 */
const createSalle = async (req, res, next) => {
  // If the request body is an array, use it as the salles array, otherwise use req.body.salles as the salles array
  const salles = Array.isArray(req.body) ? req.body : req.body.salles;

  try {
    if (salles && salles.length > 0) {
      // Get an array of all departement IDs
      const departementId = salles.map((salle) => salle.departement);
      // Check if all departements exist
      for (let i = 0; i < departementId.length; i++) {
        const departement = await Departement.findById(departementId[i]);
        if (!departement) {
          return next(
            new ErrorHandler(
              `The departement with ID ${departementId[i]} does not exist.`,
              404
            )
          );
        }
      }
      // Save all salles to the database
      const savedSalles = await Salle.insertMany(salles);
      const salleIds = savedSalles.map((salle) => salle._id);
      // Associate saved salles with their respective departements
      for (let i = 0; i < departementId.length; i++) {
        const departement = await Departement.findByIdAndUpdate(
          departementId[i],
          { $push: { salles: salleIds } },
          { new: true }
        );
      }
      // Return the saved salles
      return res.status(201).json(savedSalles);
    } else {
      // Return an error if the request body is empty
      return res.status(400).json({
        success: false,
        message: "The request body is empty",
      });
    }
  } catch (error) {
    // Forward any errors to the error handling middleware
    return next(new ErrorHandler(error.message, 500));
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
 * @throws {ErrorHandler}  Handles any error occurred during execution.
 */
const getAllSallesByDepartement = async (req, res, next) => {
  try {
    // Retrieve the departement from the database using the provided id
    const departement = await Departement.findById(req.params.departementId);
    if (!departement) {
      // If the departement is not found, return a 404 error
      return next(new ErrorHandler("Departement not found", 404));
    }

    // Retrieve all salles in the departement from the database
    const salles = await Salle.find({
      departement: req.params.departementId,
    });
    // Respond with the retrieved salles
    res.status(200).json(salles);
  } catch (error) {
    // Pass the error to the error handling middleware
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-salle/:id
/**
 * Retrieves a single Salle by ID.
 * @author Aziz guennichi
 * @param {Object} req - The HTTP request object.
 * @param {Object} res - The HTTP response object.
 * @param {Function} next - The next middleware function.
 * @throws {ErrorHandler}  Handles any error occurred during execution.
 */
const getOneSalle = async (req, res, next) => {
  // Extract the ID from the request parameters.
  const { id } = req.params;
  try {
    // Attempt to retrieve the Salle from the database.
    const salle = await Salle.findById(id);
    // If the Salle exists, return it as a JSON response.
    // Otherwise, return a 404 error.
    salle
      ? res.status(200).json(salle)
      : res.status(404).json({ message: "there is no salle with this id" });
  } catch (error) {
    // If an error occurs while retrieving the Salle, pass it to the error handling middleware.
    return next(new ErrorHandler(error.message, 500));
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
 * @throws {ErrorHandler}  Handles any error occurred during execution.
 */
const updateSalle = async (req, res, next) => {
  // update Salle
  const { id } = req.params; // salleId

  try {
    // inject a classId to the list of classes in this `salle`
    const classeId = req.body["classeId"];
    // verify the classe id
    if (
      classeId !== undefined &&
      (!mongoose.isValidObjectId(classeId) ||
        !(await Classe.findById(classeId)))
    ) {
      // if classeId is defined BUT not valid or does not exist
      return res.status(400).json({ message: "invalid classe id" });
    }

    // check if the classeId is already exist in the array of classes...
    // retrive the list of existing classes id's and convert them from ObjectId to a String and insert them into our HashSet of unique classes ids
    const classeIdSet = new Set();
    (await Salle.findById(id, { classes: true }))["classes"].forEach(
      (classeObjectId) => classeIdSet.add(classeObjectId.toString())
    );
    // check if the classeId is already exist in the array of classes...
    if (classeIdSet.has(classeId)) {
      // if the classId already exists in the list of classes for this Salle, return an error response
      return res.status(400).json({
        message: `classe with this id ${classeId} is already exist in the list of classe in this classroom`,
      });
    }
    // update the Salle document
    const updateSale = await Salle.findByIdAndUpdate(
      id,
      {
        $set: req.body,
        $push: { classes: classeId },
      },
      { new: true }
    );
    updateSale
      ? res
          .status(200)
          .json({ message: "sale is updated successfully", data: updateSale })
      : res.status(404).json({ message: "there is no salle with this id" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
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
 * @throws {ErrorHandler}  Handles any error occurred during execution.
 */
const deleteSalle = async (req, res, next) => {
  // Get the salle ID and departement ID from the request parameters
  const { id, departementId } = req.params;
  try {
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
    // If an error occurs, log it and return a 500 error
    console.error(error);
    return next(new ErrorHandler("Internal server error", 500));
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
