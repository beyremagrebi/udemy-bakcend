const _Module = require("../../../models/_Module");
const Enterprise = require("../../../models/Enterprise");
const Level = require("../../../models/Level");
const Subject = require("../../../models/Subject");
const Speciality = require("../../../models/Speciality");
const Departement = require("../../../models/Departement");
const Facility = require("../../../models/Facility");
const Classe = require("../../../models/Classe");
const { globalFunction } = require("../resourseHelp");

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
    const addedModules = [];
    for(const moduleData of modules){
      const levels = await Level.find({_id:{$in:moduleData.levels}});
      const matiers = await Subject.find({_id:{$in:moduleData.matiers}});
      const totalCredit = matiers ? matiers.reduce((total, matier) => total + matier.credit, 0) : 0;
      const specialityIds = levels && levels.map(cls => cls.speciality);
      const departementIds = levels && levels.map(cls=>cls.departementId);
      const classesIds = levels && levels.map(cls=>cls.classes.map(cl=>cl.toString()));
      let finalClasses = [];
      //for each array of classes we have to loop through it and get the classes
      for(const cls of classesIds){
        for(const cl of cls){
          finalClasses.push(cl);
        }
      }
      const newModule = new _Module({
        name:moduleData.name,
        credit:totalCredit || 0, // todo total all credit of the matiers
        coefficient:moduleData.coefficient, 
        type:moduleData.type,
        facilityId:facilityExisit._id,
        levelId: [...levels],
        departementIds:[...departementIds],
        specialities:[...specialityIds],
        classes:[...finalClasses],
      });
      newModule.subjectId = matiers && matiers.map(mtr=>mtr._id);
      addedModules.push(newModule);
      if(matiers){
        for(const mtr of matiers){
          mtr.module = newModule._id
          await mtr.save();
        }
      }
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