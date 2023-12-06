const mongoose = require("mongoose");

const Subject = require("../../../models/Subject.js");

const User = require("../../../models/User.js");
const Speciality = require('../../../models/Speciality.js')
const _Module = require('../../../models/_Module.js')
const Departement = require("../../../models/Departement.js");
const Level = require("../../../models/Level.js");




// ----------------------------------------------------------------------------------------START HELPER FUNCTIONS-------------------------------
// Helper function to update the subject's module
async function updateSubjectModule(subject, newModuleId) {
  const oldModule = await _Module.findById(subject.module);
  oldModule && oldModule.subjects.pull(subject._id);
  oldModule && (oldModule.credit -= subject.credit);
  oldModule && await oldModule.save();

  const newModule = await _Module.findOne({code:newModuleId});
  if (newModule) {
    newModule.subjects.push(subject._id);
    newModule.credit += subject.credit;
    await newModule.save();
    subject.module = newModule._id;
    await subject.save();
  }
}

// Helper function to update the subject's specialities
async function updateSubjectSpecialities(subject, specialities) {
  const oldSpecialities = subject.specialities;
  for (const specId of oldSpecialities) {
    const speciality = await Speciality.findById(specId);
    if (speciality) {
      speciality.subjects.pull(subject._id);
      await speciality.save();
    }
  }

  subject.specialities = [];
  await subject.save();

  for (const specialityId of specialities) {
    subject.specialities.push(specialityId);
    await subject.save();

    const speciality = await Speciality.findById(specialityId);
    if (speciality) {
      speciality.subjects.push(subject._id);
      await speciality.save();
    }
  }
}

// Helper function to update the subject's departements
async function updateSubjectDepartements(subject, departements) {
  const oldDepartements = subject.departements;
  for (const depId of oldDepartements) {
    const departement = await Departement.findById(depId);
    if (departement) {
      departement.subjects.pull(subject._id);
      await departement.save();
    }
  }

  subject.departements = [];
  await subject.save();

  for (const departementId of departements) {
    subject.departements.push(departementId);
    await subject.save();

    const departement = await Departement.findById(departementId);
    if (departement) {
      departement.subjects.push(subject._id);
      await departement.save();
    }
  }
}

// ----------------------------------------------------------------------------------------END HELPER FUNCTIONS-------------------------------

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-subject/:subjectId

// Main function to update a subject
exports.updateSubject = async (req, res) => {
  try {
    const subjectCode = req.params["code"];
    const subject = await Subject.findOne({code:subjectCode});

    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }
    if(req.body.level && req.body.level !== subject.level){
      const oldLevel = await Level.findById(subject.level);
      if(oldLevel){
        oldLevel.subjects.pull(subject._id);
        await oldLevel.save();
      }
      const newLevel = await Level.findOne({code:req.body.level});
      if(newLevel){
        newLevel.subjects.push(subject._id);
        await newLevel.save();
        subject.level = newLevel._id;
        await subject.save();
      }
    }

    if (req.body.module && req.body.module !== subject.module) {
      await updateSubjectModule(subject, req.body.module);
    }

    const specialities = req.body.specialities || [];
    if (specialities.length >= 0) {
      await updateSubjectSpecialities(subject, specialities);
    }

    const departements = req.body.departements || [];
    if (departements.length >= 0) {
      await updateSubjectDepartements(subject, departements);
    }

    let creditDifference;
    const credit = req.body.credit;

    if (credit !== undefined) {
      creditDifference = credit - subject.credit;
      subject.credit = credit;
      await subject.save();
    }

    const modulesToUpdate = await _Module.find({ subjects: { $in: [subject._id] } });
    for (const moduleToUpdate of modulesToUpdate) {
      if (creditDifference !== undefined) {
        moduleToUpdate.credit += creditDifference;
        await moduleToUpdate.save();
      }
    }

    await Subject.findByIdAndUpdate(subject._id, req.body);

    res.status(200).json({ message: `Subject with code ${subject.code} updated successfully...` });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
  //------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-instructors-to-subject/:subjectId
exports.addinstructorsToSubject = async (req, res) => {
  
  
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
