const mongoose = require("mongoose");

const Salle = require("../../../models/Salle");
const Departement = require("../../../models/Departement");
const ErrorHandler = require("../../../utils/ErrorHandler");
const Classe = require("../../../models/Classe.js");
const User = require("../../../models/User");
const Facility = require("../../../models/Facility");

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
exports.getAllSallesByDepartement = async (req, res, next) => {
    try {
      // Retrieve the departement from the database using the provided id
      const facility = await Facility.findById(req.params.facilityId);
      if (!facility) {
        // If the departement is not found, return a 404 error
        return res.status(404).json({ message: "Departement not found" });
      }
  
      // Retrieve all salles in the departement from the database
      const salles = await Salle.find({
        facilityId: req.params.facilityId,
      }).populate("departement");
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
  exports.getOneSalle = async (req, res, next) => {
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