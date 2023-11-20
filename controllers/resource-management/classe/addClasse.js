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
    const facilityExisit = await Facility.findById(facilityId).populate("users");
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
        departementId: departement && departement._id,
        startDate:classeData.startDate,
        endDate:classeData.endDate
      });
      if(level){
        level.classes.push(classe._id);
        if(facilityExisit.type === "faculty"){
          level.departementId = specialitie && specialitie.departementId;
          level.speciality = specialitie && specialitie._id;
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
    const allowedchat = ["company-admin", "admin", "editor"];
    const admins = facilityExisit.users.filter(user => allowedchat.includes(user.role)); 
    // create chat of each classe
    for(const classe of savedClasses){
      const chat = new Chat({
        classeId:classe._id,
        isGroupChat:true,
        chatName:classe.name,
        users:classe.students,
        groupAdmin:[...admins]
      });
      await chat.save();
    }
    facilityExisit.classes.push(...savedClasses.map(classe=>classe._id));
    await facilityExisit.save();
    res.status(201).json(savedClasses);
  } catch (error) {
    // Handle errors
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}
