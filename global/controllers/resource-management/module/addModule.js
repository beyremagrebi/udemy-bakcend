const _Module = require("../../../models/_Module");
const Level = require("../../../models/Level");
const Facility = require("../../../models/Facility");
const { v4: uuidv4 } = require("uuid");
const Semester = require("../../../models/Semester");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-modules
/**
 * Creates and adds modules to a facility.
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @returns {Object} - The response object.
 */
exports.createModules = async (req,res) =>{
  const modules = req.body;
  try {
    const user = req.user;
    let facilityId;

    if(user.role === "company-admin"){ // if the user role is company-admin
      if(!req.query.facilityId){ // if facilityId is not provided return a 400 error
        return res.status(400).json({message:"FacilityId is required"})
      }
      // Find the facility by its ID
      const ownedFacilities = user.ownedFacilities;
      const facility = ownedFacilities.find(
        (facility)=>facility._id.toString() === req.query.facilityId
      );
      // If the facility is not found, return a 400 error
      if(!facility){
        return res.status(400).json({
          message:"FacilityId does not match any of the users facilities"
        })
      }
      facilityId = req.query.facilityId;
    }else{
      facilityId = user.facility;
    }
    // Find the facility
    const facilityExisit = await Facility.findById(facilityId);
    if(!facilityExisit){
      // If the facility is not found, return a 404 error
      return res.status(404).json({message:"Facility not found"})
    }
    const existingModulesName = new Set(
      (await _Module.find({facilityId})).map((mod)=>mod.name.toLowerCase())
    );
    const addedModules = [];
    for(const moduleData of modules){
      const level = await Level.findOne({code:moduleData.level});
      const semester = await Semester.findOne({code:moduleData.semester});
      if(!level){
        return res.status(404).json({message:"Level not found"});
      }
      if(existingModulesName.has(moduleData.name.toLowerCase())){
        return res.status(400).json({
          message: `Le nom du module existant :${moduleData.name}, merci de saisir un autre nom !`,
        });
      }
      const newModule = new _Module({
        name:moduleData.name,
        credit:0,
        semestre:moduleData.semestre,
        code:uuidv4(),
        coefficient:moduleData.coefficient, 
        type:moduleData.type,
        facilityId:facilityExisit._id,
        level: level._id,
        semester: semester && semester._id
      });
      if(semester){
        semester.modules.push(newModule._id);
        await semester.save();
      }
      level.modules.push(newModule._id);
      await level.save();
      addedModules.push(newModule);
      existingModulesName.add(moduleData.name);
    }
    const savedModule = await _Module.insertMany(addedModules);
    
    facilityExisit.modules.push(...savedModule.map(mod=>mod._id))
    await facilityExisit.save();
    res.status(201).json({message:"Modules added successfully",savedModule})
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}
