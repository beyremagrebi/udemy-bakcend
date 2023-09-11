const Departement = require("../../../models/Departement");
const ErrorHandler = require("../../../utils/ErrorHandler");
// const classeModel = require("../../../models/ClasseExample");<
const Salle = require("../../../models/Salle");
const Enterprise = require("../../../models/Enterprise");
const User = require("../../../models/User");
const { globalFunction } = require("../resourseHelp");

/**
 * Updates a department by its ID
 * @author Aziz guennichi
 * @param {object} req - The request object
 * @param {object} res - The response object
 * @param {function} next - The next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.updateDepartement = async (req, res, next) => {
    // Get the department ID from the request parameters
    const { id } = req.params;
    try {
      console.log(req.body)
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
      // if(req.body.name){
      //   const validateName = await globalFunction({departementName:req.body.name});
      //   if(!validateName){
      //     return res.status(400).json({message:"this name already used"})
      //   }
      // }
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