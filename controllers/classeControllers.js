const mongoose = require("mongoose");
const Salle = require("../models/Salle");
const Classe = require("../models/Classe");
const Enterprise = require("../models/Enterprise");
const Matiere = require("../models/Subject");
const User = require("../models/User");
const Chat = require("../models/Chat");
const Speciality = require("../models/Speciality");
const Level = require("../models/Level");
const Departement = require('../models/Departement')

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-classe ( to be deleted )
const addClasse = async (req, res, next) => {
  const name = req.body["name"];
  const type = req.body["type"];
  const students = req.body["students"];
  const instructors = req.body["instructors"];
  const matiers = req.body["matiers"];

  try {
    // (todo : authorization part...)

    // the enterprise id should be retrived from the accessToken
    const enterpriseId = req.user["enterprise"];

    const newClasse = new Classe({
      name,
      type,
      students,
      instructors,
      enterpriseId,
    });
    await newClasse.save();

    let invalidMatiereIds = new Set();
    if (matiers) {
      for (const matiereId of matiers) {
        const matiere = await Matiere.findById(matiereId);
        if (matiere) {
          matiere.classes.push(newClasse["_id"]);
          newClasse.matiers.push(matiereId);
          await matiere.save();
        } else {
          invalidMatiereIds.add(matiereId);
        }
      }
    }

    const users = [...students, ...instructors];
    const admins = await User.find({ enterprise: enterpriseId, role: "admin" });
    const chatUsers = [...users, ...admins];
    const newChat = new Chat({
      chatName: name,
      isGroupChat: true,
      users: users,
      groupAdmin: admins,
    });
    const aziz = await newChat.save();
    // newClasse.chat = newChat["_id"];
    await newClasse.save();
    return res.status(201).json({
      message: "classe added successfully",
      invalidMatiereIds: Array.from(invalidMatiereIds),
      aziz,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-classes
/**
 * Adds classes to the database, along with their associated students, instructors, and matieres.
 * @author Firas & Aziz
 * Also creates a group chat for the class and adds all relevant users to it.
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const addClasses = async (req, res, next) => {
  const classes = req.body;
  const {departementId} = req.params
  try {
    // (todo : authorization part...)
    const departement = await Departement.findById(departementId)
    if(!departement){
      return res.status(404).json({message:"Departement not found"})
    }
    const enterpriseId = req.user["enterprise"];
    let invalidMatiereIds = new Set();
    let invalidInstructorIds = new Set(),
      validInstructorIds = new Set();
    let invalidStudentIds = new Set(),
      validStudentIds = new Set();

    for (const classe of classes) {
      let specialitie
      if(classe.specialitie){
       specialitie = await Speciality.findById(classe.specialitie);
       if(!specialitie){
        return res.status(404).json({message:"speciality not found"})
       }
      }
      // Retrieve class information from request body
      let level
      if(classe.level){
         level = await Level.findById(classe["level"]);
         if (!level) {
          return res.status(404).json({ message: "Level not found" });
        }
      }
      
     
      const name = classe["name"];
      const type = classe["type"];
      const abilityMaximum = classe["abilityMaximum"];
      const year = classe["year"];
      // skip the classes with invalid names or types
      if (!name || !type || name.length < 2 || type.length < 5) {
        continue;
      }
      const students = classe["students"];
      const instructors = classe["instructors"];
      const matiers = classe["matiers"];
      // Create new Classe object and save to database
      const newClasse = new Classe({
        name,
        type,
        departementId,
        abilityMaximum,
        year,
        specialitie,
        level,
      });
      await newClasse.save();


      if (matiers) {
        for (const matiereId of matiers) {
          const matiere = await Matiere.findById(matiereId);
          if (matiere) {
            matiere.classes.push(newClasse["_id"]);
            newClasse.matiers.push(matiereId);
            await matiere.save();
          } else {
            invalidMatiereIds.add(matiereId);
          }
        }
      }

      if (students && Array.isArray(students)) {
        //... add students after id verification

        for (const studentId of students) {
          const student = await User.findById(studentId);
          if (
            student &&
            student.role == "student" &&
            !invalidStudentIds.has(studentId) &&
            !validStudentIds.has(studentId)
          ) {
            // if there is a valid student with this id in our database and it has not alredy processed
            student.classe = newClasse["_id"];
            newClasse.students.push(studentId);
            await student.save();
            validStudentIds.add(studentId);
          } else {
            invalidStudentIds.add(studentId);
          }
        }
      }

      if (instructors && Array.isArray(instructors)) {
        //... add instructors after id verification
        for (const instructorId of instructors) {
          const instructor = await User.findById(instructorId);

          if (
            instructor &&
            instructor.role == "instructor" &&
            !invalidInstructorIds.has(instructorId) &&
            !validInstructorIds.has(instructorId)
          ) {
            // if there is a valid instructor with the given id in our database and it has not already processed (to avoid duplication)
            instructor.classes.push(newClasse["_id"]);
            await instructor.save();
            newClasse.instructors.push(instructorId);
            validInstructorIds.add(instructorId);
          } else {
            invalidInstructorIds.add(instructorId);
          }
        }
      }

      await newClasse.save();
      if (specialitie) {
        specialitie.classes.push(newClasse["_id"]);
        await specialitie.save();
      }
      if(level){
      level.classes.push(newClasse["_id"]);
      await level.save();
      }
      departement.classes.push(newClasse._id)
      await departement.save()
      
      // Create chat for the class

      const users = [];
      // if the users exist in the req.body
      if (students) {
        users.push(...students);
      }
      // if the instructors exists in the req.body
      if (instructors) {
        users.push(...instructors);
      }
      // console.log(users);
      // check if the users length > 0
      if (users.length > 0) {
        // retrive all users with the role admin
        const admins = await User.find({
          enterprise: enterpriseId,
          role: "admin",
        });
        // add the users to the chat
        const chatUsers = [...users, ...admins];
        // create a new chat
        const newChat = new Chat({
          chatName: name,
          isGroupChat: true,
          users: chatUsers,
          groupAdmin: admins,
        });
        // save the new chat
        await newChat.save();

        newClasse.chat = newChat["_id"];
        await newClasse.save();
      }
    }
    return res.status(201).json({
      message: "classe added successfully",
      "invalid-matiere-ids": Array.from(invalidMatiereIds),
      "invalid-instructors-ids": Array.from(invalidInstructorIds),
      "invalid-student-ids": Array.from(invalidStudentIds),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-classes/:enterpriseId
const getClassesByDepartementId = async (req, res, next) => {
  const {departementId} = req.params

  try {
    // (todo : authorization part...)

    if (
      !mongoose.isValidObjectId(departementId) ||
      !(await Departement.findById(departementId))
    ) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({ message: "invalid departement id" });
    }

    const classes = await Classe.find({ departementId });
    res.status(200).json(classes);
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: error.message,
    });
  }
};
//------------------------
/**
 * @description get classe by id
 * @author Aziz Guennichi
 * @param {object} req - Express request object.
 * @param {object} res - Express response object.
 */
const getClasseById = async (req,res) =>{
  const {classeId} = req.params
  try {
    const classe = await Classe.findById(classeId)
    classe 
    ? res.status(200).json(classe) 
    : res.status(404).json({message: "classe not found"})
  } catch (error) {
    res.status(500).json({message:error.message})
  }
}
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-classes-by-recherche/:enterpriseId/:salleId
/**
 * @description Retrieves classes filtered by name and salle ID for a given enterprise.
 * @author Aziz Guennichi
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const getClassesBySearch = async (req, res) => {
  const { departementId } = req.params;
  const { salleId } = req.params;
  const name = req.query.name;
  try {
    // Retrieve all classes for the given enterprise
    const classe = await Classe.find({ departementId });
    // Retrieve the salle given the salle ID
    const salle = await Salle.findById(salleId);
    // Filter classes to only include those that are in the given salle.
    const filtredClassesInSalle = classe.map((classe) => {
      const isInSalle = classe.classrooms.includes(salle._id);
      return {
        ...classe.toObject(),
        isInSalle,
      };
    });
    // If a name filter is provided, further filter the classes by name.
    if (name) {
      const filtredClasse = filtredClassesInSalle.filter((classe) => {
        return classe.name.toLowerCase() === name.toLowerCase();
      });
      return res.status(200).json(filtredClasse);
    }
    // Return all filtered classes if no name filter is provided.
    res.status(200).json(filtredClassesInSalle);
  } catch (error) {
    // Handle any errors that occur during the process.
    res.status(500).json({ error: error.message });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-classes-by-classroomId/:classroomId
const getClassesByClassroomId = async (req, res, next) => {
  //--------------------------------------------------------------TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO
  const classroomId = req.params["classroomId"];
  console.log(classroomId);
};

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-classe/:classeId
const updateClasse = async (req, res, next) => {
  const classeId = req.params["classeId"];

  try {
    // (todo : authorization part...)

    if (
      !mongoose.isValidObjectId(classeId) ||
      !(await Classe.findById(classeId))
    ) {
      // if the sent id is not valid or if it does not exist in our documents of classe...
      return res.status(400).json({ message: "invalid classe id" });
    }

    delete req.body["students"];
    delete req.body["matiers"];
    delete req.body["enterpriseId"];

    await Classe.findByIdAndUpdate(classeId, req.body);

    res
      .status(200)
      .json({ message: "update the classe with id " + req.params["classeId"] });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: error.message,
    });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-subjects-to-classe/:classId
const addSubjectsToClasse = async (req, res, next) => {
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
const addInstructorsToClasse = async (req, res, next) => {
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
const addSalleInClasse = async (req, res) => {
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

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-classe/:classeId
const deleteClasseById = async (req, res, next) => {
  const classeId = req.params["classeId"];

  try {
    // (todo : authorization part...)

    if (!mongoose.isValidObjectId(classeId)) {
      // if the sent id is not valid or if it does not exist in our documents of classe...
      return res.status(400).json({ message: "invalid classe id" });
    }

    const classe = await Classe.findById(classeId);

    if (!classe) {
      return res.status(400).json({ message: "invalid classe id" });
    }

    // delete all the classes ref ids in the other models that containes a reference to the classe (like the `matiere` model)
    const matiersIds = classe["matiers"];
    for (const matiereId of matiersIds) {
      const currentMatiere = await Matiere.findById(matiereId);
      if (currentMatiere) {
        currentMatiere["classes"].pull(classeId);
        await currentMatiere.save();
      }
    }

    const instructorIds = classe["instructors"];
    for (const instructorId of instructorIds) {
      const currentInstructor = await User.findById(instructorId);
      if (currentInstructor) {
        currentInstructor["classes"].pull(classeId);
        await currentInstructor.save();
      }
    }

    // delete the classe...
    const { acknowledged, deletedCount } = await Classe.deleteOne({
      _id: classeId,
    });

    if (acknowledged === true) {
      return res
        .status(200)
        .json({ message: `classe with id ${classeId} deleted successfully` });
    } else {
      return res
        .status(400)
        .json({ message: `classe with id ${classeId} does not deleted` });
    }
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  addClasse,
  addClasses,
  getClassesByDepartementId,
  getClassesByClassroomId,
  updateClasse,
  addSubjectsToClasse,
  addInstructorsToClasse,
  deleteClasseById,
  getClassesBySearch,
  addSalleInClasse,
  getClasseById
};
