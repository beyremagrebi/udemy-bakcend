const mongoose = require("mongoose");

const Subject = require("../../../models/Subject.js");
const Enterprise = require("../../../models/Enterprise.js");
const Classe = require("../../../models/Classe.js");
const User = require("../../../models/User.js");
const Speciality = require('../../../models/Speciality.js')
const _Module = require('../../../models/_Module.js')
const Departement = require("../../../models/Departement.js");


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-subject/:subjectId
exports.updateSubject = async (req, res, next) => {
  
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
exports.addinstructorsToSubject = async (req, res, next) => {
  
  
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