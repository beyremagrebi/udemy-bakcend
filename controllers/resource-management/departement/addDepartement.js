const Departement = require("../../../models/Departement");
const Domaine = require("../../../models/Domaine");
const Facility = require('../../../models/Facility');
const { generateUniqueCode } = require("../resourseHelp");
const {isValidObjectId} = require("mongoose")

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

  try {
    // get the departement name from the departements[]
    // const departementName = departments.map((departement)=>departement.name);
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

    const existingDepartementCodes = new Set(
      (await Departement.find({facility:facilityType._id})).map((departement)=>departement.code)
    );
    const existingDepatementName = new Set(
      (await Departement.find({facility:facilityType._id})).map((departement)=>departement.name)
    );
    // Create an array to store the created departments
    const createdDepartments = [];

    // Iterate over the department objects and create new departments
    for (const departmentData of departments) {
      if(!isValidObjectId(departmentData.domaine)){
        return res.status(404).json({ message: "Domaine not found" });
      }
      const domaine = await Domaine.findById(departmentData.domaine);
      if(!domaine){
        return res.status(404).json({ message: "Domaine not found" });
      }
      let code = generateUniqueCode();
      while (existingDepartementCodes.has(code)){
        code = generateUniqueCode();
      }
      while(existingDepatementName.has(departmentData.name)){
        return res.status(400).json({ message: `Le nom du departement existant :${departmentData.name}, merci de saisir un autre nom !` });
      }
      const department = new Departement({
        name: departmentData.name,
        facility: facilityType._id,
        code:code,
        domaine:domaine._id
      });
      existingDepartementCodes.add(code);
      existingDepatementName.add(departmentData.name);
      const savedDepartment = await department.save();
      createdDepartments.push(savedDepartment);
      domaine.departements.push(savedDepartment._id);
      await domaine.save();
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
