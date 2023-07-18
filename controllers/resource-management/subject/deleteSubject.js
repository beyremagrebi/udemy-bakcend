const mongoose = require("mongoose");

const Subject = require("../../../models/Subject.js");
const Enterprise = require("../../../models/Enterprise.js");
const Classe = require("../../../models/Classe.js");
const User = require("../../../models/User.js");
const Speciality = require('../../../models/Speciality.js')
const _Module = require('../../../models/_Module.js')
const Departement = require("../../../models/Departement.js");



//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-subject/:matiereId
exports.deleteSubjectById = async (req, res, next) => {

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