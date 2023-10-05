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
 * @desc Adds modules for an enterprise
 * @author Aziz Guennichi
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @param {Function} next - The next middleware function
 * @returns {Object} Returns a JSON object with message and addedModules properties
 */
// exports.addModules = async (req, res, next) => {
//   // Extract enterpriseId from request parameters
//   const { enterpriseId } = req.params;
//   try {
//     // Check if the enterprise exists
//     const enterprise = await Enterprise.findById(enterpriseId);
//     if (!enterprise) {
//       return res.status(404).json({ message: "Enterprise not found" });
//     }
//     // Extract modules array from request body
//     const modules = req.body;
//     const moduleName = modules.map(modulee=>modulee.name);
//     const validateName = await globalFunction(moduleName);
//     if(!validateName){
//       return res.status(400).json({message:"this name already used"})
//     }

//     // Data validation loop
//     if (!modules || !Array.isArray(modules) || modules.length === 0) {
//       return res
//         .status(400)
//         .json({ message: "Please provide a valid array of modules" });
//     }
//     // Loop through each module
//     for (const module of modules) {
//       // Check if module data is valid
//       if (!module.name || !module.coefficient || !module.credit) {
//         return res.status(400).json({ message: "Invalid module data" });
//       }

//       const departement = await Departement.findById(module.departementId);
//       if (!departement) {
//         continue;
//       }
//     }

//     const addedModules = [];
//     // Loop through each module and save it in the database
//     for (const module of modules) {
//       const newModule = new _Module(module);
//       newModule.enterpriseId = enterpriseId;
//       newModule.departementId = module?.departementId;
//       addedModules.push(await newModule.save());
//     }
//     // Return success response with added modules
//     return res
//       .status(200)
//       .json({ message: "Modules added successfully", addedModules });
//   } catch (error) {
//     console.log(error.message);
//     return res.status(500).json({ message: "Internal Server Error" });
//   }
// };

exports.createModules = async (req,res) =>{
  const modules = req.body;
  try {
    console.log(req.body)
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
    const facilityExisit = await Facility.findById(facilityId);
    if(!facilityExisit){
      return res.status(404).json({message:"Facility not found"})
    }
    const addedModules = [];
    for(const moduleData of modules){
      const levels = await Level.find({_id:{$in:moduleData.levels}});
      // const departement = await Departement.findById(moduleData.departement);
      const matiers = await Subject.find({_id:{$in:moduleData.matiers}});
      // const specialities = await Speciality.find({_id:{$in:moduleData.specialities}})
      // const level = await Level.findById(moduleData.level);
      const totalCredit = matiers ? matiers.reduce((total, matier) => total + matier.credit, 0) : 0;
      // const totalCoefficient = matiers ? matiers.reduce((total, matier) => total + matier.coeff, 0) : 0; 
      const specialityIds = levels && levels.map(cls => cls.specility);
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
        // departementId:classe.departementId,
        coefficient:moduleData.coefficient, 
        type:moduleData.type,
        // levelId:classe.level,
        // specialities:classe.specialitie,
        facilityId:facilityExisit._id,
        levelId: [...levels],
        departementIds:[...departementIds],
        specialities:[...specialityIds],
        classes:[...finalClasses],
      });

      

      // newModule.levelId = classes && classes.map(cls=>cls.level);
      // newModule.departementId = classes && classes.map(cls=>cls.departementId);
      
      // newModule.specialities.push(classes && classes.map(cls=>cls.specialitie));
      // console.log(specialityIds);
      // newModule.specialities.push(...specialityIds);
      newModule.subjectId = matiers && matiers.map(mtr=>mtr._id);
      // if(classes){
      //   for(const cls of classes){
      //     newModule.specialities.push(cls.specialitie)
      //   }
      // }
      // newModule.classes.push(classes && classes.map(cls=>cls._id));
      // newModule.specialities = specialities && specialities.map(spec=>spec._id);
      // if(specialities){
      //   for(const spec of specialities){
      //     spec.modules.push(newModule._id)
      //     await spec.save();
      //   }
      // }
      // if(level){
      //   level.modules = newModule._id;
      //   await level.save();
      // }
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