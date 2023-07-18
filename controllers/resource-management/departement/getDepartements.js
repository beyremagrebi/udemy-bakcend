const Departement = require("../../../models/Departement");
const ErrorHandler = require("../../../utils/ErrorHandler");
// const classeModel = require("../../../models/ClasseExample");<
const Salle = require("../../../models/Salle");
const Enterprise = require("../../../models/Enterprise");
const User = require("../../../models/User");


//------------------------------------------------------------------------------------------------------------------------------------GET /api/all-departements
/**
 * Retrieves all departments for a given enterprise ID
 * @author Aziz guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.getAllDepartments = async (req, res, next) => {
    const { enterpriseId } = req.params; // Assuming you have the enterprise ID in the request parameters
  
    try {
      // Find the enterprise by ID and populate the "departements" field to retrieve the departments
      const departement = await Departement.find({enterprise: enterpriseId})
      // If the enterprise is not found, return a 404 error
      if (!departement) {
        return res.status(404).json({ message: "Enterprise not found" });
      }
      // Get the departments from the enterprise object and return them in the response
   
      res.status(200).json(departement);
    } catch (error) {
      // If an error occurs, pass it to the next middleware function
      res
        .status(500)
        .json({ message: "Internal server error", error: error.message });
    }
  };
  
  //------------------------------------------------------------------------------------------------------------------------------------GET /api/get-departement/:id
  /**
   * Retrieve a single department by its id
   * @param {object} req - Express Request object
   * @author Aziz guennichi
   * @param {object} res - Express Response object
   * @param {function} next - Express Next function
   * @returns {object} - JSON object with department data or error message
   * @throws {Error}  Handles any error occurred during execution.
   */
  exports.getOneDepartement = async (req, res, next) => {
    const { id } = req.params; // Extract id from request parameters
    try {
      const departement = await Departement.findById(id); // Find department by id
      departement
        ? res.status(200).json(departement) // Send department data if found
        : res
            .status(404)
            .json({ message: "there is no departement with this id" }); // Send error message if department not found
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal server error", error: error.message }); // Handle server error
    }
  };