const mongoose = require("mongoose");
const Salle = require("../../../models/Salle");
const Classe = require("../../../models/Classe");
const Enterprise = require("../../../models/Enterprise");
const Matiere = require("../../../models/Subject");
const User = require("../../../models/User");
const Chat = require("../../../models/Chat");
const Speciality = require("../../../models/Speciality");
const Level = require("../../../models/Level");
const Departement = require('../../../models/Departement');
const { globalFunction } = require("../resourseHelp");

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-classe/:classeId
exports.updateClasse = async (req, res, next) => {
  const classeId = req.params["classeId"];
  

  try {
    // delete req.body.students;
    // (todo : authorization part...)
    console.log(req.body)
    const classe = await Classe.findById(classeId);
    if (!classe) {
      return res.status(404).json({ message: "Classe not found" });
    }

    if (req.body.departement && req.body.departement !== classe.departementId) {
      const oldDepartement = await Departement.findById(classe.departementId);
      oldDepartement.classes.pull(classe._id);
      await oldDepartement.save();
    
      const newDepartement = await Departement.findById(req.body.departement);
      newDepartement && newDepartement.classes.push(classe._id);
     newDepartement && await newDepartement.save();
      classe.departementId =newDepartement && newDepartement._id;
      await classe.save();
    }

    if(req.body.specialitie && req.body.specialitie  !== classe.specialitie){
      const oldSpecialitie = await Speciality.findById(classe.specialitie);
     oldSpecialitie && oldSpecialitie.classes.pull(classe._id);
     oldSpecialitie && await oldSpecialitie.save();
      const newSpecialitie = await Speciality.findById(req.body.specialitie);
      newSpecialitie && newSpecialitie.classes.push(classe._id);
     newSpecialitie && await newSpecialitie.save();
      classe.specialitie = newSpecialitie && newSpecialitie._id;
      await classe.save();
    }

    if(req.body.level && req.body.level !== classe.level){
      const oldLevel = await Level.findById(classe.level);
     oldLevel && oldLevel.classes.pull(classe._id);
     oldLevel && await oldLevel.save();
      const newLevel = await Level.findById(req.body.level);
      newLevel && newLevel.classes.push(classe._id);
      newLevel && await newLevel.save();
      classe.level = newLevel && newLevel._id;
      await classe.save();
    }
    let studentsToDelete = req.body.studentsToDelete;
    let studentsToAdd = req.body.studentsToAdd;

    if(studentsToDelete && studentsToDelete.length > 0){
      for(let studentId of studentsToDelete){
        const student = await User.findById(studentId);
        if(student){
          student.classe = null;
          await student.save();
          classe.students.pull(student._id);
          await classe.save();
        }
      }
    };




    if(studentsToAdd && studentsToAdd.length > 0){
      for(let studentId of studentsToAdd){
        const student = await User.findById(studentId);
        if(student){
          student.classe = classe._id;
          await student.save();
          classe.students.push(student._id);
          await classe.save();
        }
      }
    }
    // if(req.body.name) {
    //  const validateName = await globalFunction({classeName:req.body.name});
    //  if(!validateName){
    //   return res.status(400).json({message:"this name already used"})
    //  }
    // }
    if(req.body.students) {
      for(const student of req.body.students){
        const std = await User.findById(student);
        std.classe = classe._id;
        await std.save();
      }
    }
    classe.students.push(...req.body.students);
    await classe.save();
    await Classe.findByIdAndUpdate(classeId, req.body);

    res
      .status(200)
      .json({ message: "Update the classe with id " + req.params["classeId"] });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};


  
//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-subjects-to-classe/:classId
exports.addSubjectsToClasse = async (req, res, next) => {
    const classeId = req.params["classeId"];
  
    try {
      // (todo : authorization part...)
  
      if (!mongoose.isValidObjectId(classeId)) {
        return res.status(400).json({ message: "invalid classe id" });
      }
  
      let classe = await Classe.findById({ _id: classeId });
      if (!classe) {
        return res.status(400).json({ message: "invalid classe id" });
      }
  
      if (!req.body["matiers"] || req.body["matiers"].length === 0) {
        return res
          .status(400)
          .json({ message: `please provide a list of a valid matieres ids` });
      }
  
      let invalidMatiereIds = new Set();
  
      for (const matiereId of req.body["matiers"]) {
        const matiere = await Matiere.findById(matiereId);
        if (matiere) {
          matiere.classes.push(classeId);
          classe.matiers.push(matiereId);
          await matiere.save();
        } else {
          invalidMatiereIds.add(matiereId);
        }
      }
  
      await classe.save();
  
      if (invalidMatiereIds.length === 0) {
        return res.status(200).json({
          message:
            "all matieres added with success to the classe with id " + classeId,
        });
      } else {
        return res.status(400).json({
          message: `all matieres added with success except this invalid matieres ids ${invalidMatiereIds}`,
          invalidMatiereIds: Array.from(invalidMatiereIds),
        });
      }
    } catch (error) {
      console.log(error.message);
      return res.status(500).json({
        message: error.message,
      });
    }
  };

  
//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-instructors-to-classe/:classId
exports.addInstructorsToClasse = async (req, res, next) => {
    const classeId = req.params["classeId"];
    try {
      // (todo : authorization part...)
  
      if (!mongoose.isValidObjectId(classeId)) {
        return res.status(400).json({ message: "invalid classe id" });
      }
  
      let classe = await Classe.findById({ _id: classeId });
      if (!classe) {
        return res.status(400).json({ message: "invalid classe id" });
      }
  
      if (!req.body["instructors"] || req.body["instructors"].length === 0) {
        return res
          .status(400)
          .json({ message: `please provide a list of a valid matieres ids` });
      }
  
      let invalidInstructorIds = new Set();
  
      for (const instructorId of req.body["instructors"]) {
        const instructor = await User.findById(instructorId);
        if (instructor) {
          instructor.classes.push(classeId);
          classe.instructors.push(instructorId);
          await instructor.save();
        } else {
          invalidInstructorIds.add(instructorId);
        }
      }
  
      await classe.save();
  
      if (invalidInstructorIds.length === 0) {
        return res.status(200).json({
          message:
            "all instructors added with success to the classe with id " +
            classeId,
        });
      } else {
        return res.status(400).json({
          message: `all instructors added with success except this invalid matieres ids ${invalidInstructorIds}`,
          invalidInstructorIds: Array.from(invalidInstructorIds),
        });
      }
    } catch (error) {
      console.log(error.message);
      return res.status(500).json({
        message: error.message,
      });
    }
  };
  //------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-salle-to-class/:classeId
  /**
   * Add given salles to a classe
   * @author Aziz Guennichi
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} - Response object indicating success/failure of the operation
   */
  exports.addSalleInClasse = async (req, res) => {
    const { classeId } = req.params;
    try {
      // Find the classe by ID
      const classe = await Classe.findById(classeId);
      if (!classe) {
        return res.status(404).json({ message: "Classe not found" });
      }
      // Check if salles have been provided
      if (!req.body.salles || req.body.salles.length === 0) {
        return res
          .status(400)
          .json({ message: "Please provide a list of valid Salle IDs" });
      }
      // Initialize a set to store invalid salle IDs
      let invalidSalleIds = new Set();
      // Iterate over the list of salles provided
      for (const salleId of req.body.salles) {
        // Find the salle by ID
        const salle = await Salle.findById(salleId);
        if (!salle) {
          // If salle not found, add its ID to the set of invalid IDs and continue to next salle
          invalidSalleIds.add(salleId);
          continue;
        }
        // Add the classe ID to the salle's classes list
        salle.classes.push(classeId);
        await salle.save();
        // Add the salle to the classe's salles array if it exists
        classe.classrooms.addToSet(salle);
      }
      // Save the changes to the classe document
      await classe.save();
  
      // Return a response indicating successful addition of salles to classe
      if (invalidSalleIds.size > 0) {
        return res.status(200).json({
          message:
            "Some salles could not be found, but others were added successfully",
          invalidSalleIds: Array.from(invalidSalleIds),
        });
      } else {
        return res.status(200).json({
          message: "All salles were added successfully to the classe",
        });
      }
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Internal server error" });
    }
  };