const mongoose = require("mongoose");

const Subject = require("../models/Subject.js");
const Enterprise = require("../models/Enterprise.js");
const Classe = require("../models/Classe.js");
const User = require("../models/User.js");
const Speciality = require('../models/Speciality.js')
const _Module = require('../models/_Module.js')
const Departement = require("../models/Departement.js");



//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-subject
/**
 * Endpoint for adding a new subject.
 * @author Firas & Aziz
 * @param {object} req - The request object.
 * @param {object} res - The response object.
 * @param {function} next - The next middleware function.
 */
const addSubject = async (req, res, next) => {
  try {
    // (todo: authorization part...)
    // Get data from request body
    const name = req.body['name'];
    const coeff = req.body['coeff'];
    const status = req.body['status']; // boolean value
    const instructors = req.body['instructors'];
    const classes = req.body['classes'];
    const enterpriseId = req.user['enterprise'];
    // Find specialities, modules and departements based on IDs in request body
    const specialityIds = req.body['specialities']; // Array of speciality IDs
    const specialities = await Speciality.find({ _id: { $in: specialityIds } });

    const moduleIds = req.body['modules']; // Array of module IDs
    const _module = await _Module.findById(moduleIds);
   

    const departementIds = req.body['departements']; // Array of departement IDs
    const departements = await Departement.find({ _id: { $in: departementIds } });
    // Create new subject object
    const newSubject = new Subject({
      name,
      coeff,
      status,
      enterpriseId,
      classes,
      instructors,
      specialities,
      module:moduleIds,
      departements,
    });
    // Save new subject to database
    await newSubject.save();
    
    // Add new subject to relevant classes, instructors, specialities, and departements
    const invalidClassesIds = new Set();
    if (classes) {
      for (const classeId of classes) {
        const classe = await Classe.findById(classeId);
        if (classe) {
          classe.matiers.push(newSubject['_id']);
          await classe.save();
        } else {
          invalidClassesIds.add(classeId);
        }
      }
    }

    const invalidInstructorsIds = new Set();
    if (instructors) {
      for (const instructorId of instructors) {
        const instructor = await User.findById(instructorId);
        if (instructor) {
          instructor.subjects.push(newSubject['_id']);
          await instructor.save();
        } else {
          invalidInstructorsIds.add(instructorId);
        }
      }
    }
    if(departements){
      for(const departementId of departements){
        const departement = await Departement.findById(departementId)
        if(departement){
          departement.subjects.push(newSubject['_id'])
          await departement.save()
        }
      }
    }
    if(specialities){
      for(const specialityId of specialities){
        const speciality = await Speciality.findById(specialityId)
        if(speciality){
          speciality.subjects.push(newSubject['_id'])
          await speciality.save()
        }
      }
    }
    if(_module){
   const modullee = await _Module.findById(moduleIds)
    if(modullee){
      modullee.subjects.push(newSubject['_id'])
      await modullee.save()
    }
    }

    await newSubject.save();
    // Return success response
    return res.status(200).json({
      message: "Subject added successfully...",
      invalidClassesIds: Array.from(invalidClassesIds),
      invalidInstructorsIds: Array.from(invalidInstructorsIds),
    });
  } catch (error) {
    // Return error response
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};

const sendMailToUser = async(req,res) =>{
  const {userId} = req.params
  try {
    const user = await User.findById(userId)
    if(!user){
      return res.status(404).json({message:"User not found"})
    }
    const userEmail = user.email;
    res.redirect(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(userEmail)}`);
  
  } catch (error) {
    res.status(500).json(error.message) 
  }
}

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-subjects
const addSubjects = async (req, res, next) => {

  try {
    // (todo : authorization part...)

    const matieres = req.body;

    const invalidClassesIds = new Set();
    const invalidInstructorsIds = new Set();
    
    const enterpriseId = req.user['enterprise'];
    
    for(const matiere of matieres) {
      const name = matiere['name'];
      const coeff = matiere['coeff'];
      const status = matiere['status'];
      const classes = matiere['classes'];
      const instructors = matiere['instructors'];

      const newMatiere = new Subject({ name, coeff, status, enterpriseId });
      await newMatiere.save();

      // matieres <<=== relation ===>> class
      if(classes) {
        for(const classeId of classes) {
          const classe = await Classe.findById(classeId);
          if(classe) {
            newMatiere.classes.push(classeId);
            classe.matiers.push(newMatiere['_id']);
            await classe.save();
          } else {
            invalidClassesIds.add(classeId);
          }
        }
      }

      // matieres <<=== relation ===>> instructor
      if(instructors) {
        for(const instructorId of instructors) {
          const instructor = await User.findById(instructorId);
          if(instructor) {
            newMatiere.instructors.push(instructorId);
            instructor.matiers.push(newMatiere['_id']);
            await instructor.save();
          } else {
            invalidInstructorsIds.add(instructorId);
          }
        }
      }

      
      await newMatiere.save();
    }

    return res.status(200).json({ message: "subjects added successfully...", invalidClassesIds: Array.from(invalidClassesIds), invalidInstructorsIds: Array.from(invalidInstructorsIds) });

  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: error.message,
    });
  }
};


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-subject-by-id/:subjectId
const getSubjectById = async (req, res, next) => {
  try {
    
    // todo authorization part...

    const subjectId = req.params["subjectId"];

    if(!mongoose.isValidObjectId(subjectId) || !(await Subject.findById(subjectId))) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({message: 'invalid enterprise id'});
    }

    const subject = await Subject.findById(subjectId);

    return res.status(200).json({subject});

  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: error.message,
    });
  }
};




//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-subjects/:enterpriseId
const getEnterpriseSubjects = async (req, res, next) => {
  
  const enterpriseId = req.params['enterpriseId'];

  
  try {

    // (todo : authorization part...)

    if(!mongoose.isValidObjectId(enterpriseId) || !(await Enterprise.findById(enterpriseId))) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({message: 'invalid enterprise id'});
    }

    const matieres = await Subject.find({ enterpriseId });
    res.status(200).json(matieres);

  } catch (error) {

    console.log(error.message);
    res.status(500).json({
      message: error.message,
    });
  
  }

};


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-subject/:subjectId
const updateSubject = async (req, res, next) => {
  
  const subjectId = req.params["subjectId"];

  try {
    // (todo : authorization part...)

    if(!mongoose.isValidObjectId(subjectId) || !(await Subject.findById(subjectId))) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({message: 'invalid matiere id'});
    }

    const name = req.body['name'];
    const coeff = req.body['coeff'];
    const status = req.body['status'];

    await Subject.findByIdAndUpdate(subjectId, { name, coeff, status });

    res.status(200).json({ message: `subject with id ${subjectId} updated successfully...`});

    
  } catch (error) {

    console.log(error.message);
    res.status(500).json({
      message: "Internal Server Error",
    });

  }

};

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-instructors-to-subject/:subjectId
const addinstructorsToSubject = async (req, res, next) => {
  
  
  try {
    // (todo : authorization part...)

    const subjectId = req.params["subjectId"];
    const instructorsIds = req.body['instructors'];
    
    if(!mongoose.isValidObjectId(subjectId)) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({message: 'invalid subject id'});
    }

    const subject = await Subject.findById(subjectId);
    
    if(!subject) {
      return res.status(400).json({message: 'subject with the provided id does not exist'});
    }
    
    // loop throw the instructors ids...
    const validInstIds = new Set(); // a hashset for storing the valid instructor ids and to avoid inserting duplicate instructor id
    const invalidInstIds = new Set(); // a hashset to store the invalid instructor ids
    if(instructorsIds && Array.isArray(instructorsIds)) {
      for(const instructorId of instructorsIds) {
        if(!validInstIds.has(instructorId) && !invalidInstIds.has(instructorId)) {
          // if the current instructor id does not already processed (even as a valid or invalid id) try to add it in the database...
          if(!mongoose.isValidObjectId(instructorId)) {
            invalidInstIds.add(instructorId);
            continue;
          }

          const currentInstructor = await User.findById(instructorId);
          if(!currentInstructor || currentInstructor["role"] != "instructor") {
            // in case that the provided instructor id does not exisit or it exist but it lead us to a user that does not have the role of an instructor
            invalidInstIds.add(instructorId);
            continue;
          }

          // database documents update
          subject.instructors.push(instructorId);
          currentInstructor.subjects.push(subjectId);
          await currentInstructor.save();

          validInstIds.add(instructorId);
        }
      }

      await subject.save();
    }

    return res.status(200).json({ message: `subject with id ${subjectId} updated successfully...`, validInstructorIds: Array.from(validInstIds), invalidInstructorIds: Array.from(invalidInstIds) });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};


//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-subject/:matiereId
const deleteSubjectById = async (req, res, next) => {

  const subjectId = req.params["subjectId"];

  try {
    // (todo : authorization part...)

    if(!mongoose.isValidObjectId(subjectId)) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({message: 'invalid matiere id'});
    }

    const subject = await Subject.findById(subjectId);
    if(!subject) {
      return res.status(400).json({message: 'invalid subject id'});
    }

    // we should loop throw the diffirent classes that have a reference to this `subject` and delete that reference
    const classesIds = subject['classes'];
    for(const classeId of classesIds) {
      const classe = await Classe.findById(classeId);
      if(classe) {
          classe['matiers'].pull(subjectId);
          await classe.save();
      }
    }

    // we should loop throw the diffirent instructors that have a reference to this subject and delete that reference id
    const instructorIds = subject['instructors'];
    for(const instructorId of instructorIds) {
      const instructor = await User.findById(instructorId);
      if(instructor) {
        instructor['subjects'].pull(subjectId);
        await instructor.save();
      }
    }

    const { acknowledged, deletedCount } = await Subject.deleteOne({ '_id': subjectId });
    if(acknowledged === true) {
      return res.status(201).json({message: `matiere with id ${subjectId} deleted successfully`});
    } else {
      return res.status(400).json({message: `matiere with id ${subjectId} does not deleted`});
    }

  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = { addSubject, addSubjects,sendMailToUser, getSubjectById, getEnterpriseSubjects, updateSubject, addinstructorsToSubject, deleteSubjectById };