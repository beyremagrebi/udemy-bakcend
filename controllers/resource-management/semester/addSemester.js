const Semester = require("../../../models/Semester");
const Facility = require("../../../models/Facility");
const { v4: uuidv4 } = require("uuid");
const Period = require("../../../models/Period");

/**
 * Creates a new semester.
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @returns {Object} - The response object.
 */
exports.createSemester = async(req,res) =>{
  try {
    const user = req.user;

    let facilityId;
    // Check if user is a company admin
    if(user.role === "company-admin") {
      // Check if facilityId is provided
      if(!req.query.facilityId) {
        return res.status(400).json({message:"FacilityId is required"});
      }
      const ownedFacilities = user.ownedFacilities;
      // Find the facility with the given facilityId
      const facility = ownedFacilities.find(
        (facility)=>facility._id.toString() === req.query.facilityId
      );
      // Check if facility exists
      if(!facility) {
        return res.status(400).json({message:"FacilityId does not match any of the users facilities"});
      }
      facilityId = req.query.facilityId;
    } else {
      facilityId = user.facility;
    }
    // Check if facility exist
    const facilityExist = await Facility.findById(facilityId);
    if(!facilityExist){
      return res.status(404).json({message:"Facility not found"});
    }

    const semesterCreated = [];
    const semesters = req.body;
    // Create a new semester for eachentry in the request body
    for(const semester of semesters){
      const period = await Period.findOne({code:semester.period});
      if(!period){
        return res.status(404).json({message:"Period not found"});
      }
      const newSemester = new Semester({
        name: semester.name,
        startDate: semester.startDate,
        endDate: semester.endDate,
        facility: facilityExist._id,
        period:period._id,
        code: uuidv4(),
      });
      semesterCreated.push(newSemester);
      if(period) {
        period.semestres.push(newSemester._id);
        await period.save();
      }
    }
    // Save the created semesters
   const savedSemesters =  await Semester.insertMany(semesterCreated);
   // Update the facility's semesters array with the created semester ids
   facilityExist.semesters.push(...savedSemesters.map(semester=>semester._id));
   await facilityExist.save();
   // Return success response
   res.status(200).json({message:"Semesters created successfully",semesters:savedSemesters});
  } catch (error) {
    console.log(error);
    return res.status(500).json({message:"Internal Server Error"});
  }
}
