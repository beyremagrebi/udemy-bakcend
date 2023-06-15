const mongoose = require("mongoose");

const Classe = require("../models/Classe");
const Enterprise = require("../models/Enterprise");
const Matiere = require("../models/Subject");
const User = require("../models/User");
const Chat = require("../models/Chat");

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
const addClasses = async (req, res, next) => {
  const classes = req.body;

  try {
    // (todo : authorization part...)

    const enterpriseId = req.user["enterprise"];

    let invalidMatiereIds = new Set();
    let invalidInstructorIds = new Set(), validInstructorIds = new Set();
    let invalidStudentIds = new Set(), validStudentIds = new Set();

    for (const classe of classes) {
      const name = classe["name"];
      const type = classe["type"];
      // skip the classes with invalid names or types
      if (!name || !type || name.length < 2 || type.length < 5) {
        continue;
      }
      const students = classe["students"];
      const instructors = classe["instructors"];
      const matiers = classe["matiers"];

      const newClasse = new Classe({ name, type, enterpriseId });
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

          if ( instructor && instructor.role == "instructor" && !invalidInstructorIds.has(instructorId) && !validInstructorIds.has(instructorId)) {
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
const getClassesByEnterpriseId = async (req, res, next) => {
  const enterpriseId = req.params["enterpriseId"];

  try {
    // (todo : authorization part...)

    if (!mongoose.isValidObjectId(enterpriseId) || !(await Enterprise.findById(enterpriseId))) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({ message: "invalid enterprise id" });
    }

    const classes = await Classe.find({ enterpriseId });
    res.status(200).json(classes);
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: error.message,
    });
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
  getClassesByEnterpriseId,
  getClassesByClassroomId,
  updateClasse,
  addSubjectsToClasse,
  addInstructorsToClasse,
  deleteClasseById,
};
