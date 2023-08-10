const Departement = require("../../../models/Departement");
const ErrorHandler = require("../../../utils/ErrorHandler");
// const classeModel = require("../../../models/ClasseExample");<
const Salle = require("../../../models/Salle");
const Enterprise = require("../../../models/Enterprise");
const User = require("../../../models/User");
const Facility = require('../../../models/Facility')

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-department/:enterpriseId
/**
 * Create a new department and associate it to an enterprise
 * @author Aziz guennichi
 * @param {Object} req - The HTTP request object
 * @param {Object} res - The HTTP response object
 * @param {Function} next - The next function in the middleware chain
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.createDepartement = async (req, res, next) => {
  // Get the department names from request body and enterprise ID from request parameters
  const departments = req.body; // Assuming the request body is an array of department objects

  const { enterpriseId } = req.params; // Assuming you have the enterprise ID in the request parameters
  const {facilityId} = req.params;

  try {
    const user = req.user;
    if(!user){
      return res.status(403).json({message:"you should be logged in"})
    }
    var facility;
    if(user.role === "company-admin"){
      facility = await Facility.findById(facilityId);
            if(facility && facility.type !== "faculty" ){
              return res.status(400).json({message:"You should be faculty"})
            }
            if(!facility){
                return res.status(404).json({message:"Facility not found"})
            }
    }else{
      facility = await Facility.findById(user.facility)
      if(facility && facility.type !== "faculty" ){
        return res.status(400).json({message:"You should be faculty"})
      }
      if(!facility){
         return res.status(404).json({message:"facility not found"})
      }
    }
     facility = await Facility.findById(facilityId);
    if(!facility || facility && facility.type !== "faculty"){
      res.status(403).json({message:"you should be have a type faculty"})
    };

    // Create an array to store the created departments
    const createdDepartments = [];

    // Iterate over the department objects and create new departments
    for (const departmentData of departments) {
      const department = new Departement({
        name: departmentData.name,
        facility: facility._id,
      });
      const savedDepartment = await department.save();
      createdDepartments.push(savedDepartment);
    }

    // Update the enterprise's departments array with the IDs of the saved departments
    facility.departements.push(
      ...createdDepartments.map((department) => department._id)
    );
    await facility.save();

    // Return the created departments
    res.status(201).json(createdDepartments);
  } catch (error) {
    // Pass the error to the next middleware
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
