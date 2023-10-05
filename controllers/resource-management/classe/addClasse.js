const mongoose = require("mongoose");
const Salle = require("../../../models/Salle");
const Classe = require("../../../models/Classe");
const Enterprise = require("../../../models/Enterprise");
const Matiere = require("../../../models/Subject");
const User = require("../../../models/User");
const Chat = require("../../../models/Chat");
const Speciality = require("../../../models/Speciality");
const Level = require("../../../models/Level");
const Departement = require("../../../models/Departement");
const Facility = require("../../../models/Facility");
const Subject = require("../../../models/Subject");
const { globalFunction } = require("../resourseHelp");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-classe ( to be deleted )
// exports.addClasse = async (req, res, next) => {
//   const name = req.body["name"];
//   const type = req.body["type"];
//   const students = req.body["students"];
//   const instructors = req.body["instructors"];
//   const matiers = req.body["matiers"];
//   const { levelId } = req.params;

//   try {
//     // (todo : authorization part...)

//     // the enterprise id should be retrived from the accessToken
//     const enterpriseId = req.user["enterprise"];

//     const newClasse = new Classe({
//       name,
//       level: level._id,
//       type,
//       students,
//       instructors,
//       enterpriseId,
//     });
//     await newClasse.save();

//     let invalidMatiereIds = new Set();
//     if (matiers) {
//       for (const matiereId of matiers) {
//         const matiere = await Matiere.findById(matiereId);
//         if (matiere) {
//           matiere.classes.push(newClasse["_id"]);
//           newClasse.matiers.push(matiereId);
//           await matiere.save();
//         } else {
//           invalidMatiereIds.add(matiereId);
//         }
//       }
//     }

//     const users = [...students, ...instructors];
//     const admins = await User.find({ enterprise: enterpriseId, role: "admin" });
//     const chatUsers = [...users, ...admins];
//     const newChat = new Chat({
//       chatName: name,
//       isGroupChat: true,
//       users: users,newClasse
//       groupAdmin: admins,
//     });
//     const aziz = await newChat.save();
//     // newClasse.chat = newChat["_id"];
//     await newClasse.save();
//     return res.status(201).json({
//       message: "classe added successfully",
//       invalidMatiereIds: Array.from(invalidMatiereIds),
//       aziz,
//     });
//   } catch (error) {
//     console.log(error.message);
//     res.status(500).json({
//       message: "Internal Server Error",
//     });
//   }
// };

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-classes
/**
 * Adds classes to the database, along with their associated students, instructors, and matieres.
 * @author Firas & Aziz
 * Also creates a group chat for the class and adds all relevant users to it.
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
// exports.addClasses = async (req, res, next) => {
//   const classes = req.body;
//   // const { departementId } = req.params;
//   try {
//     // (todo : authorization part...)
//     // const departement = await Departement.findById(departementId);
//     // if (!departement) {
//     //   // return res.status(404).json({ message: "Departement not found" });
//     // }
//     const user = req.user;
//     let facilityId;

//     if(user.role === "company-admin"){
//       if(!req.query.facilityId){
//         return res.status(400).json({message:"FacilityId is required"})
//       }
//       const ownedFacilities = user.ownedFacilities;
//       const facility = ownedFacilities.find(
//         (facility)=>facility._id.toString() === req.query.facilityId
//       );
//       if(!facility){
//         return res.status(400).json({
//           message:"FacilityId does not match any of the users facilities"
//         })
//       }
//       facilityId = req.query.facilityId;
//     }else{
//       facilityId = user.facility;
//     }
//     const facilityExisit = await Facility.findById(facilityId);
//     if(!facilityExisit){
//       return res.status(404).json({message:"Facility not found"})
//     }

//     const enterpriseId = req.user["enterprise"];

    
//     // const enterprise = await Enterprise.findById(enterpriseId);
//     let invalidMatiereIds = new Set();
//     let invalidInstructorIds = new Set(),
//       validInstructorIds = new Set();
//     let invalidStudentIds = new Set(),
//       validStudentIds = new Set();

//     for (const classe of classes) {
//       let specialitie;
//       if (classe.specialitie) {
//         specialitie = await Speciality.findById(classe.specialitie);
//         if (!specialitie) {
//           return res.status(404).json({ message: "speciality not found" });
//         }
//       }
//       // Retrieve class information from request body
//       let level;
//       if (classe.level) {
//         level = await Level.findById(classe["level"]);
//         if (!level) {
//           return res.status(404).json({ message: "Level not found" });
//         }
//       }

//       const name = classe["name"];
//       const type = classe["type"];
//       const abilityMaximum = classe["abilityMaximum"];
//       const year = classe["year"];
//       // skip the classes with invalid names or types
//       if (!name || !type || name.length < 2 || type.length < 5) {
//         continue;
//       }
//       const students = classe["students"];
//       const instructors = classe["instructors"];
//       const matiers = classe["matiers"];
//       // Create new Classe object and save to database
//       const newClasse = new Classe({
//         name,
//         type,
//         abilityMaximum,
//         year,
//         specialitie,
//         level,
//       });
//       await newClasse.save();
//       level.classes.push(newClasse["_id"]);
//       await level.save();
//       if (matiers) {
//         for (const matiereId of matiers) {
//           const matiere = await Matiere.findById(matiereId);
//           if (matiere) {
//             matiere.classes.push(newClasse["_id"]);
//             newClasse.matiers.push(matiereId);
//             await matiere.save();
//           } else {
//             invalidMatiereIds.add(matiereId);
//           }
//         }
//       }

//       if (students && Array.isArray(students)) {
//         //... add students after id verification

//         for (const studentId of students) {
//           const student = await User.findById(studentId);
//           if (
//             student &&
//             student.role == "student" &&
//             !invalidStudentIds.has(studentId) &&
//             !validStudentIds.has(studentId)
//           ) {
//             // if there is a valid student with this id in our database and it has not alredy processed
//             student.classe = newClasse["_id"];
//             newClasse.students.push(studentId);
//             await student.save();
//             validStudentIds.add(studentId);
//           } else {
//             invalidStudentIds.add(studentId);
//           }
//         }
//       }

//       if (instructors && Array.isArray(instructors)) {
//         //... add instructors after id verification
//         for (const instructorId of instructors) {
//           const instructor = await User.findById(instructorId);

//           if (
//             instructor &&
//             instructor.role == "instructor" &&
//             !invalidInstructorIds.has(instructorId) &&
//             !validInstructorIds.has(instructorId)
//           ) {
//             // if there is a valid instructor with the given id in our database and it has not already processed (to avoid duplication)
//             instructor.classes.push(newClasse["_id"]);
//             await instructor.save();
//             newClasse.instructors.push(instructorId);
//             validInstructorIds.add(instructorId);
//           } else {
//             invalidInstructorIds.add(instructorId);
//           }
//         }
//       }

//       await newClasse.save();
//       enterprise && enterprise.classes.push(newClasse._id);
//       await enterprise.save();

//       if (specialitie) {
//         specialitie.classes.push(newClasse["_id"]);
//         await specialitie.save();
//       }
//       if (level) {
//         level.classes.push(newClasse["_id"]);
//         await level.save();
//       }
//      departement && departement.classes.push(newClasse._id);
//      departement && await departement.save();
      
//       // Create chat for the class

//       const users = [];
//       // if the users exist in the req.body
//       if (students) {
//         users.push(...students);
//       }
//       // if the instructors exists in the req.body
//       if (instructors) {
//         users.push(...instructors);
//       }
//       // console.log(users);
//       // check if the users length > 0
//       if (users.length > 0) {
//         // retrive all users with the role admin
//         const admins = await User.find({
//           enterprise: enterpriseId,
//           role: "admin",
//         });
//         // add the users to the chat
//         const chatUsers = [...users, ...admins];
//         // create a new chat
//         const newChat = new Chat({
//           chatName: name,
//           isGroupChat: true,
//           users: chatUsers,
//           groupAdmin: admins,
//         });
//         // save the new chat
//         await newChat.save();

//         newClasse.chat = newChat["_id"];
//         await newClasse.save();
//       }
//     }
//     return res.status(201).json({
//       message: "classe added successfully",
//       "invalid-matiere-ids": Array.from(invalidMatiereIds),
//       "invalid-instructors-ids": Array.from(invalidInstructorIds),
//       "invalid-student-ids": Array.from(invalidStudentIds),
//     });
//   } catch (error) {
//     console.log(error);
//     res.status(500).json({
//       message: "Internal Server Error",
//     });
//   }
// };
/**
 * @description Adds classes to the database
 * @async
 * @author Med Aziz Guennichi
 * @param {object} req 
 * @param {object} res 
 * @param {Function} next 
 * @returns 
 */
exports.createClasses = async(req,res,next) =>{
  const classes = req.body;
  try {
    const classeName = classes.map((classe)=>classe.name);
    const validate = await globalFunction(classeName);
    if(!validate){
      return res.status(400).json({message:`this name already used in Classe Model`})
    };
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
    
    const createdClasses = [];
    for (const classeData of classes) {
      let departement;
      if (classeData.departement) {
        departement = await Departement.findById(classeData.departement);
        if (facilityExisit.type === "faculty" && !departement) {
          return res.status(404).json({ message: "Departement should be exist" })
        }
      }

      const students = await User.find({_id:{$in:classeData.students}});
      const level = await Level.findById(classeData.level);
      const subjects = await Subject.find({_id:{$in:classeData.subjects}});
      const specialitie = await Speciality.findById(classeData.specialitie);
      const classe = new Classe({
        name:classeData.name,
        abilityMaximum:classeData.abilityMaximum,
        year:classeData.year,
        level:level && level._id,
        specialitie:specialitie && specialitie._id,
        facilityId:facilityExisit._id,
        departementId: specialitie && specialitie.departementId
      });
      if(level){
        level.classes.push(classe._id);
        if(facilityExisit.type === "faculty"){
          level.departementId = specialitie && specialitie.departementId;
          level.specility = specialitie && specialitie._id;
        }
        await level.save();
      }
      classe.students = students && students.map(std=>std._id);
      classe.subjects = subjects && subjects.map(sbj=>sbj._id);
      createdClasses.push(classe)
      if(departement){
        departement.classes.push(classe._id);
        await departement.save();
      }
      if(specialitie){
        specialitie.classes.push(classe._id);
        await specialitie.save();
      }
      if(students){
        for(const std of students){
          std.classe = classe._id
          await std.save();
        }
      }
      if(subjects){
        for(const sbj of subjects){
          sbj.classes.push(classe._id)
          await sbj.save();
        }
      }

    }
    const savedClasses = await Classe.insertMany(createdClasses);
    facilityExisit.classes.push(...savedClasses.map(classe=>classe._id));
    await facilityExisit.save();
    res.status(201).json(savedClasses);
  } catch (error) {
    // Handle errors
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}
