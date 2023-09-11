const mongoose = require("mongoose");

const Subject = require("../../../models/Subject.js");
const Enterprise = require("../../../models/Enterprise.js");
const Classe = require("../../../models/Classe.js");
const User = require("../../../models/User.js");
const Speciality = require('../../../models/Speciality.js')
const _Module = require('../../../models/_Module.js')
const Departement = require("../../../models/Departement.js");
const { globalFunction } = require("../resourseHelp.js");


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-subject/:subjectId
exports.updateSubjectaaa = async (req, res, next) => {
  
    const subjectId = req.params["subjectId"];
  
    try {
      const subject = await Subject.findById(subjectId);
      if(!subject){
        return res.status(404).json({message:"Subject not found"})
      };

      if(req.body.module && req.body.module !== subject.module){
        const oldModule = await _Module.findById(subject.module);
        oldModule.subjectId.pull(subject._id);
        await oldModule.save();
        const newModule = await _Module.findById(req.body.module);
        newModule && newModule.subjectId.push(subject._id);
        await newModule.save();
        subject.module = newModule && newModule._id;
        await subject.save();
      }
      let specialitiesToDelete = req.body.specialitiesToDelete;
      let specialitiesToAdd = req.body.specialitiesToAdd;

      if(specialitiesToDelete && specialitiesToDelete.length > 0){
        for(const specialityId of specialitiesToDelete){
          subject.specialities.pull(specialityId);
          const speciality = await Speciality.findById(specialityId);
          if(speciality){
            speciality.subjects.pull(subject._id);
            await speciality.save();
          }
          await subject.save();
        }
      }
      if(specialitiesToAdd && specialitiesToAdd.length > 0){
        for(const specialityId of specialitiesToAdd){
          subject.specialities.push(specialityId);
          const speciality = await Speciality.findById(specialityId);
          if(speciality){
            speciality.subjects.push(subject._id);
            await speciality.save();
          }
          await subject.save();
        }
      }

      let departementsToAdd = req.body.departementsToAdd;
      let departementsToDelete = req.body.departementsToDelete;
      if(departementsToDelete && departementsToDelete.length > 0){
        for(const departementId of departementsToDelete){
          subject.departements.pull(departementId);
          const departement = await Departement.findById(departementId);
          if(departement){
            departement.subjects.pull(subject._id);
            await departement.save();
          }
          await subject.save();
        }
      }
      if(departementsToAdd && departementsToAdd.length > 0){
        for(const departementId of departementsToAdd){
          subject.departements.push(departementId);
          const departement = await Departement.findById(departementId);
          if(departement){
            departement.subjects.push(subject._id);
            await departement.save();
          }
          await subject.save();
        }
      }
        // Calculate the differences
        let creditDifference;
        let coefficientDifference;
        const credit = req.body.credit;
        const coeff = req.body.coeff;

        if (credit !== undefined) {
          creditDifference = credit - subject.credit;
          subject.credit = credit;
          await subject.save();
        }

        if (coeff !== undefined) {
          coefficientDifference = coeff - subject.coeff;
          subject.coeff = coeff;
          await subject.save();
        }

        // Update modules that reference the subject
        const modulesToUpdate = await _Module.find({ subjectId: subjectId });
        for (const moduleToUpdate of modulesToUpdate) {
          if(creditDifference !== undefined){
          moduleToUpdate.credit += creditDifference;
          }
          if(coeff !== undefined){
            moduleToUpdate.coefficient += coefficientDifference;
          }
          await moduleToUpdate.save();
        }
        if(req.body.name){
          const validateName = await globalFunction({subjectName:req.body.name});
          if(!validateName){
            return res.status(400).json({message:"this name already used"})
          }
        }
      await Subject.findByIdAndUpdate(subjectId,req.body);

      res.status(200).json({ message: `subject with id ${subjectId} updated successfully...`});
  
      
    } catch (error) {
  
      console.log(error.message);
      res.status(500).json({
        message: "Internal Server Error",
      });
  
    }
  
  };


  exports.updateSubject = async(req,res) =>{
    try {
      const subjectId = req.params["subjectId"];
        const subject = await Subject.findById(subjectId);
        if(!subject){
          return res.status(404).json({message:"Subject not found"})
        };
        if(req.body.module && req.body.module !== subject.module){
          const oldModule = await _Module.findById(subject.module);
          oldModule.subjectId.pull(subject._id);
          await oldModule.save();
          const newModule = await _Module.findById(req.body.module);
          newModule && newModule.subjectId.push(subject._id);
          await newModule.save();
          subject.module = newModule && newModule._id;
          await subject.save();
        }
        const specialities = req.body.specialities || [];
        const departements = req.body.departements || [];

        

        if(specialities.length > 0 || specialities.length === 0){

          const oldSpecialities = subject.specialities;
          for(const specId of oldSpecialities){
            const speciality = await Speciality.findById(specId);
            if(speciality){
              speciality.subjects.pull(subject._id);
              await speciality.save();
            }
          }
          subject.specialities = [];
          await subject.save();
          for(const specialityId of specialities){
            subject.specialities.push(specialityId);
            await subject.save();
            const speciality = await Speciality.findById(specialityId);
            if(speciality){
              speciality.subjects.push(subject._id);
              await speciality.save();
            }
          } 
        }


        if(departements.length > 0 || departements.length === 0){

          const oldDepartements = subject.departements;
          for(const depId of oldDepartements){
            const departement = await Departement.findById(depId);
            if(departement){
              departement.subjects.pull(subject._id);
              await departement.save();
            }
          }
          subject.departements = [];
          await subject.save();
          for(const specialityId of specialities){
            subject.specialities.push(specialityId);
            await subject.save();
            const speciality = await Speciality.findById(specialityId);
            if(speciality){
              speciality.subjects.push(subject._id);
              await speciality.save();
            }
          } 
        }
        let creditDifference;
        const credit = req.body.credit;
        const coeff = req.body.coeff;

        if (credit !== undefined) {
          creditDifference = credit - subject.credit;
          subject.credit = credit;
          await subject.save();
        }
        // Update modules that reference the subject
        const modulesToUpdate = await _Module.find({ subjectId: subjectId });
        for (const moduleToUpdate of modulesToUpdate) {
          if(creditDifference !== undefined){
          moduleToUpdate.credit += creditDifference;
          }
          await moduleToUpdate.save();
        }

        await Subject.findByIdAndUpdate(subjectId,req.body);

        res.status(200).json({ message: `subject with id ${subjectId} updated successfully...`});
    
    } catch (error) {
      console.log(error.message);
      res.status(500).json({
        message: "Internal Server Error",
      });
    }
  }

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