const Departement = require("../../../models/Departement");
const ErrorHandler = require("../../../utils/ErrorHandler");
// const classeModel = require("../../../models/ClasseExample");<
const Salle = require("../../../models/Salle");
const Enterprise = require("../../../models/Enterprise");
const User = require("../../../models/User");
const Facility = require('../../../models/Facility');
const _Module = require("../../../models/_Module");
const { globalFunction } = require("../resourseHelp");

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

  try {
    const departementName = departments.map((departement)=>departement.name);
    const validateName = await globalFunction(departementName);
    if(!validateName){
      return res.status(400).json({message:"this departement already used"})
    }
    const user = req.user;
    let facilityId;

    if(user.role === "company-admin"){
      if(!req.query.facilityId){
        return res.status(400).json({message:"FacilityId is required"})
      }
      const ownedFacilities = user.ownedFacilities;
      const facility = ownedFacilities.find(
        (facility)=>facility._id.toString() === req.query.facilityId
      );
      if(!facility){
        return res.status(400).json({
          message:"FacilityId does not match any of the users facilities"
        })
      }
      facilityId = req.query.facilityId;
    }else{
      facilityId = user.facility;
    }

    const facilityType = await Facility.findById(facilityId)
    if(!facilityType || facilityType && facilityType.type !== "faculty"){
      return res.status(403).json({message:"you should be have a type faculty"})
    }

    // Create an array to store the created departments
    const createdDepartments = [];

    // Iterate over the department objects and create new departments
    for (const departmentData of departments) {
      const modules = await _Module.find({_id:{$in:departmentData.modules}});
      const department = new Departement({
        name: departmentData.name,
        facility: facilityType._id,
      });
      department.modules = modules && modules.map(mod=>mod._id);
     
      const savedDepartment = await department.save();
      if(modules){
        for(const mod of modules){
          mod.departementId = savedDepartment._id;
          await mod.save();
        }
      }
      createdDepartments.push(savedDepartment);
    }

    // Update the enterprise's departments array with the IDs of the saved departments
    facilityType.departements.push(
      ...createdDepartments.map((department) => department._id)
    );
    await facilityType.save();

    // Return the created departments
    res.status(201).json(createdDepartments);
  } catch (error) {
    // Pass the error to the next middleware
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
