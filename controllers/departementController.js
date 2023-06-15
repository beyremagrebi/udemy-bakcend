const Departement = require("../models/Departement");
const ErrorHandler = require("../utils/ErrorHandler");
// const classeModel = require("../models/ClasseExample");<
const Salle = require("../models/Salle");
const Enterprise = require("../models/Enterprise");
const User = require("../models/User");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-department/:enterpriseId
/**
 * Create a new department and associate it to an enterprise
 * @author Aziz guennichi
 * @param {Object} req - The HTTP request object
 * @param {Object} res - The HTTP response object
 * @param {Function} next - The next function in the middleware chain
 * @throws {Error}  Handles any error occurred during execution.
 */
const createDepartement = async (req, res, next) => {
  // Get the department name from request body and enterprise ID from request parameters
  const { name } = req.body;
  const { enterpriseId } = req.params; // Assuming you have the enterprise ID in the request parameters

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
    // Find the corresponding enterprise and push the department ID to the departements array
    const enterprise = await Enterprise.findById(enterpriseId);
    // If the enterprise is not found, return a 404 error
    if (!enterprise) {
      return res.status(404).json({ message: "Enterprise not found" });
    } else if (
      enterprise.type === "ecolePrimaire" ||
      enterprise.type === "ecoleSecondaire" ||
      enterprise.type === "ecoleTertiaire" ||
      enterprise.type === "cresh" ||
      enterprise.type === "centreDeFormation"
    ) {
      return res.status(401).json({ message: "unauthorized" });
    }
    // Create a new department
    const departement = new Departement({
      name,
    });
    // Save the department
    const saveDepartement = await departement.save();

    enterprise.departements.push(saveDepartement._id);
    await enterprise.save();
    // Return the saved department
    res.status(201).json(saveDepartement);
  } catch (error) {
    // Pass the error to the next middleware
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/all-departements
/**
 * Retrieves all departments for a given enterprise ID
 * @author Aziz guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
const getAllDepartments = async (req, res, next) => {
  const { enterpriseId } = req.params; // Assuming you have the enterprise ID in the request parameters

  try {
    // Find the enterprise by ID and populate the "departements" field to retrieve the departments
    const enterprise = await Enterprise.findById(enterpriseId).populate(
      "departements"
    );
    // If the enterprise is not found, return a 404 error
    if (!enterprise) {
      return res.status(404).json({ message: "Enterprise not found" });
    }
    // Get the departments from the enterprise object and return them in the response
    const departments = enterprise.departements;
    res.status(200).json(departments);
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
const getOneDepartement = async (req, res, next) => {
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
/**
 * Updates a department by its ID
 * @author Aziz guennichi
 * @param {object} req - The request object
 * @param {object} res - The response object
 * @param {function} next - The next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
const updateDepartement = async (req, res, next) => {
  // Get the department ID from the request parameters
  const { id } = req.params;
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
    // Update the department with the given ID
    const updateDepartement = await Departement.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true }
    );
    // If the department was updated successfully, send a success response
    updateDepartement
      ? res.status(200).json({
          message: "departement is updated successfully",
          data: updateDepartement,
        })
      : // If there is no department with the given ID, send a 404 response
        res
          .status(404)
          .json({ message: "there is no departement with this id" });
  } catch (error) {
    // If there was an error updating the department, pass it to the error handler middleware
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-departement/:id
/**
 * Deletes a department and its associated Salles and removes the reference to the department from any enterprise that it is associated with.
 * @author Aziz guennichi
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @param {Function} next - The next middleware function
 * @returns {Object} - The response object with a success message or an error message and status code
 * @throws {Error}  Handles any error occurred during execution.
 */
const deleteDepartement = async (req, res, next) => {
  const { id } = req.params;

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
    const departement = await Departement.findById(id);
    if (!departement) {
      // Return a 404 response if the department is not found
      return res.status(404).json({ message: "Departement not found" });
    }

    // Find the corresponding enterprise and remove the department ID from the departements array
    const enterprise = await Enterprise.findOneAndUpdate(
      { departements: id },
      { $pull: { departements: id } },
      { new: true }
    );

    // Delete all salles associated with the departement
    await Salle.deleteMany({ _id: { $in: departement.salles } });

    // Delete the departement
    await departement.deleteOne();
    // Return a success response
    res
      .status(200)
      .json({ message: "Departement and associated salles deleted" });
  } catch (error) {
    // Pass any errors to the error handling middleware
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

module.exports = {
  createDepartement,
  deleteDepartement,
  getAllDepartments,
  getOneDepartement,
  updateDepartement,
};
