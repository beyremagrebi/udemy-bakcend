const mongoose = require("mongoose");

const Subject = require("../../../models/Subject.js");
const Enterprise = require("../../../models/Enterprise.js");
const Classe = require("../../../models/Classe.js");
const User = require("../../../models/User.js");
const Speciality = require("../../../models/Speciality.js");
const _Module = require("../../../models/_Module.js");
const Departement = require("../../../models/Departement.js");
const Facility = require("../../../models/Facility.js");
const { globalFunction } = require("../resourseHelp.js");
const Level = require("../../../models/Level.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-subject
/**
 * Endpoint for adding a new subject.
 * @author Firas & Aziz
 * @param {object} req - The request object.
 * @param {object} res - The response object.
 * @param {function} next - The next middleware function.
 */
// exports.addSubject = async (req, res, next) => {
//   try {
//     // (todo: authorization part...)
//     // Get data from request body
//     const name = req.body["name"];
//     const coeff = req.body["coeff"];
//     const status = req.body["status"]; // boolean value
//     const instructors = req.body["instructors"];
//     const classes = req.body["classes"];
//     const enterpriseId = req.user["enterprise"];
//     // Find specialities, modules and departements based on IDs in request body
//     const specialityIds = req.body["specialities"]; // Array of speciality IDs
//     const specialities = await Speciality.find({ _id: { $in: specialityIds } });

//     const moduleIds = req.body["modules"]; // Array of module IDs
//     const _module = await _Module.findById(moduleIds);

//     const departementIds = req.body["departements"]; // Array of departement IDs
//     const departements = await Departement.find({
//       _id: { $in: departementIds },
//     });
//     // Create new subject object
//     const newSubject = new Subject({
//       name,
//       coeff,
//       status,
//       enterpriseId,
//       classes,
//       instructors,
//       specialities,
//       module: moduleIds,
//       departements,
//     });
//     // Save new subject to database
//     await newSubject.save();

//     // Add new subject to relevant classes, instructors, specialities, and departements
//     const invalidClassesIds = new Set();
//     if (classes) {
//       for (const classeId of classes) {
//         const classe = await Classe.findById(classeId);
//         if (classe) {
//           classe.matiers.push(newSubject["_id"]);
//           await classe.save();
//         } else {
//           invalidClassesIds.add(classeId);
//         }
//       }
//     }

//     const invalidInstructorsIds = new Set();
//     if (instructors) {
//       for (const instructorId of instructors) {
//         const instructor = await User.findById(instructorId);
//         if (instructor) {
//           instructor.subjects.push(newSubject["_id"]);
//           await instructor.save();
//         } else {
//           invalidInstructorsIds.add(instructorId);
//         }
//       }
//     }
//     if (departements) {
//       for (const departementId of departements) {
//         const departement = await Departement.findById(departementId);
//         if (departement) {
//           departement.subjects.push(newSubject["_id"]);
//           await departement.save();
//         }
//       }
//     }
//     if (specialities) {
//       for (const specialityId of specialities) {
//         const speciality = await Speciality.findById(specialityId);
//         if (speciality) {
//           speciality.subjects.push(newSubject["_id"]);
//           await speciality.save();
//         }
//       }
//     }
//     if (_module) {
//       const modullee = await _Module.findById(moduleIds);
//       if (modullee) {
//         modullee.subjects.push(newSubject["_id"]);
//         await modullee.save();
//       }
//     }

//     await newSubject.save();
//     // Return success response
//     return res.status(200).json({
//       message: "Subject added successfully...",
//       invalidClassesIds: Array.from(invalidClassesIds),
//       invalidInstructorsIds: Array.from(invalidInstructorsIds),
//     });
//   } catch (error) {
//     // Return error response
//     console.log(error);
//     res.status(500).json({
//       message: error.message,
//     });
//   }
// };

// //------------------------------------------------------------------------------------------------------------------------------------POST /api/add-subjects
// exports.addSubjects = async (req, res, next) => {
//   const { moduleId } = req.params;
//   try {
//     // (todo : authorization part...)

//     const matieres = req.body;

//     const invalidClassesIds = new Set();
//     const invalidInstructorsIds = new Set();

//     const enterpriseId = req.user["enterprise"];
//     const _module = await _Module.findById(moduleId);
//     for (const matiere of matieres) {
//       const name = matiere["name"];
//       const coeff = matiere["coeff"];
//       const status = matiere["status"];
//       const classes = matiere["classes"];
//       const instructors = matiere["instructors"];

//       const newMatiere = new Subject({ name, coeff, status, enterpriseId });
//       await newMatiere.save();

//       if (_module) {
//         newMatiere.module = _module["_id"];
//         await newMatiere.save();
//         _module.subjects.push(newMatiere["_id"]);
//         await _module.save();
//       }
//       // matieres <<=== relation ===>> class
//       if (classes) {
//         for (const classeId of classes) {
//           const classe = await Classe.findById(classeId);
//           if (classe) {
//             newMatiere.classes.push(classeId);
//             classe.matiers.push(newMatiere["_id"]);
//             await classe.save();
//           } else {
//             invalidClassesIds.add(classeId);
//           }
//         }
//       }

//       // matieres <<=== relation ===>> instructor
//       if (instructors) {
//         for (const instructorId of instructors) {
//           const instructor = await User.findById(instructorId);
//           if (instructor) {
//             newMatiere.instructors.push(instructorId);
//             instructor.matiers.push(newMatiere["_id"]);
//             await instructor.save();
//           } else {
//             invalidInstructorsIds.add(instructorId);
//           }
//         }
//       }

//       await newMatiere.save();
//     }

//     return res.status(200).json({
//       message: "subjects added successfully...",
//       invalidClassesIds: Array.from(invalidClassesIds),
//       invalidInstructorsIds: Array.from(invalidInstructorsIds),
//     });
//   } catch (error) {
//     console.log(error.message);
//     res.status(500).json({
//       message: error.message,
//     });
//   }
// };

exports.createSubjectss = async(req,res) =>{
  const subjects = req.body;
  try {
    const subjectName = subjects.map(sub=>sub.name);
    const validateName = await globalFunction(subjectName);
    if(!validateName){
      return res.status(400).json({message:"this name already used"})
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
    const facilityExisit = await Facility.findById(facilityId);
    if(!facilityExisit){
      return res.status(404).json({message:"Facility not found"})
    }
    const subjectsCreated = [];
    for(const subjectData of subjects){
      const levels = await Level.find({_id:{$in:subjectData.levels}});
      const classes = await Classe.find({_id:{$in:levels.flatMap(level=>level.classes)}});
      const speciality = await Speciality.find({_id:{$in:subjectData.specialities}})
      const __module = await _Module.findById(subjectData.module);
      const departements = await Departement.find({_id:{$in:subjectData.departements}})
      let studentAccess=[];
      let instructorAccess=[];
      if (classes && facilityExisit.type === "centreDeFormation") {
        const studentsClasses = classes.flatMap((cls) => cls.students);
        studentAccess.push(...studentsClasses);
      
        const instructorsClasses = classes.flatMap((cls) => cls.instructors);
        instructorAccess.push(...instructorsClasses);
      }
      const subject = new Subject({
        name:subjectData.name,
        coeff:subjectData.coeff,
        credit:subjectData.credit,
        facilityId:facilityExisit._id,
        module:__module && __module._id,
        usersAccess: {
          students: studentAccess,
          instructors: instructorAccess,
        },
      });
      if(__module){
        __module.credit = __module.credit + subject.credit;
        await __module.save();
      }
      __module && __module.subjectId.push(subject._id);
      __module && await __module.save();
     
      subject.classes = classes && classes.map(cls=>cls._id);
      subject.specialities = speciality && speciality.map(spec=>spec._id);
      subject.departements = departements && departements.map(dep=>dep._id)
      subjectsCreated.push(subject);
      if(classes){
        for(const cls of classes){
          cls.matiers.push(subject._id)
          await cls.save();
        }
      }
      if(speciality){
        for(const spec of speciality){
          spec.subjects.push(subject._id)
          await spec.save();
        }
      }
      if(departements){
        for(const dep of departements){
          dep.subjects.push(subject._id)
          await dep.save();
        }
      };
    }
    const savedSubjects = await Subject.insertMany(subjectsCreated);
    facilityExisit.subjects.push(...savedSubjects.map(subject=>subject._id));
    res.status(201).json(savedSubjects);
  } catch (error) {
     // Handle errors
     console.log(error);
     return res.status(500).json({ message: "Internal Server Error" });
  }
}