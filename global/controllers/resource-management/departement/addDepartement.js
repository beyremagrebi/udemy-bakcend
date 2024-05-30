const Departement = require("../../../models/Departement");
const Domaine = require("../../../models/Domaine");
const Facility = require('../../../models/Facility');
const { v4: uuidv4 } = require("uuid");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-department/:enterpriseId
/**
 * Create a new department and associate it to an enterprise
 * @author Aziz guennichi
 * @param {Object} req - The HTTP request object
 * @param {Object} res - The HTTP response object
 * @param {Function} next - The next function in the middleware chain
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.createDepartement = async (req, res) => {
  // Get the department names from request body and enterprise ID from request parameters
  const departments = req.body; // Assuming the request body is an array of department objects
  try {
    // get the departement name from the departements[]
    // const departementName = departments.map((departement)=>departement.name);
    const user = req.user;
    let facilityId;

    if (user.role === "company-admin") {
      if (!req.query.facilityId) {
        return res.status(400).json({ message: "FacilityId is required" })
      }
      const ownedFacilities = user.ownedFacilities;
      const facility = ownedFacilities.find(
        (facility) => facility._id.toString() === req.query.facilityId
      );
      if (!facility) {
        return res.status(400).json({
          message: "FacilityId does not match any of the users facilities"
        })
      }
      facilityId = req.query.facilityId;
    } else {
      facilityId = user.facility;
    }

    const facilityType = await Facility.findById(facilityId)
    if (!facilityType || facilityType && facilityType.type !== "faculty") {
      return res.status(403).json({ message: "you should be have a type faculty" })
    }

    const departmentNames = departments.map(d => d.name.toLowerCase());

    const isDuplicate = departmentNames.some((name, index) => {
      return departmentNames.indexOf(name) !== index;
    });

    if (isDuplicate) {
      return res.status(400).json({ message: `Vous avez entré deux fois le même nom de departement` });
    }

    const existingDepatementName = new Set(
      (await Departement.find({ facility: facilityType._id })).map((departement) => departement.name.toLowerCase())
    );
    // Create an array to store the created departments
    const createdDepartments = [];


    // Iterate over the department objects and create new departments
    for (const departmentData of departments) {

      const domaine = await Domaine.findOne({ code: departmentData.domaine });
      if (!domaine) {
        return res.status(404).json({ message: "Domaine not found" });
      }

      if (existingDepatementName.has(departmentData.name.toLowerCase())) {
        return res.status(400).json({ message: `Le nom du departement existant :${departmentData.name}, merci de saisir un autre nom !` });
      }
      const department = new Departement({
        name: departmentData.name,
        facility: facilityType._id,
        code: uuidv4(),
        domaine: domaine._id
      });

      existingDepatementName.add(departmentData.name);
      createdDepartments.push(department);
      domaine.departements.push(department._id);
      await domaine.save();
    }
    const savedDepartments = await Departement.insertMany(createdDepartments);
    // Update the enterprise's departments array with the IDs of the saved departments
    facilityType.departements.push(
      ...savedDepartments.map((department) => department._id)
    );
    await facilityType.save();

    // Return the created departments
    res.status(201).json(createdDepartments);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
