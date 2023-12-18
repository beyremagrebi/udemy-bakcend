const Classe = require("../../../models/Classe");
const User = require("../../../models/User");
const Chat = require("../../../models/Chat");
const Level = require("../../../models/Level");
const Facility = require("../../../models/Facility");
const { v4: uuidv4 } = require("uuid");
const Semester = require("../../../models/Semester");


/**
 * @description Adds classes to the database
 * @async
 * @author Med Aziz Guennichi
 * @param {object} req 
 * @param {object} res 
 * @param {Function} next 
 * @returns 
 */
exports.createClasses = async(req,res) =>{
  const classes = req.body;
  try {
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
    const existingClasseName = new Set(
      (await Classe.find({facilityId})).map((classe)=>classe.name.toLowerCase())
    );
    
    const createdClasses = [];
    for (const classeData of classes) {
      const students = await User.find({_id:{$in:classeData.students}});
      const level = await Level.findOne({code:classeData.level});
      const semester = await Semester.findOne({code:classeData.semester});
      if(existingClasseName.has(classeData.name.toLowerCase())){
        return res.status(400).json({message:`Le nom du classe existant :${classeData.name}, merci de saisir un autre nom !`})
      }
      const classe = new Classe({
        name:classeData.name,
        type:classeData.type,
        abilityMaximum:classeData.abilityMaximum,
        year:classeData.year,
        level:level && level._id,
        facilityId:facilityExisit._id,
        startDate:classeData.startDate,
        endDate:classeData.endDate,
        students: students && students.map((std) => std._id),
        semester:semester && semester._id,
        code:uuidv4()
      });
      if(semester){
        semester.classes.push(classe._id);
        await semester.save();
      }
      if(level){
        level.classes.push(classe._id);
        
        await level.save();
      }
      createdClasses.push(classe)
      
      if(students){
        for(const std of students){
          std.classe = classe._id
          await std.save();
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
