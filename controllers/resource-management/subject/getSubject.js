const mongoose = require("mongoose");

const Subject = require("../../../models/Subject.js");
const Enterprise = require("../../../models/Enterprise.js");
const Classe = require("../../../models/Classe.js");
const User = require("../../../models/User.js");
const Speciality = require('../../../models/Speciality.js')
const _Module = require('../../../models/_Module.js')
const Departement = require("../../../models/Departement.js");
const Facility = require("../../../models/Facility.js");



//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-subject-by-id/:subjectId
exports.getSubjectById = async (req, res, next) => {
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
  exports.getEnterpriseSubjects = async (req, res, next) => {
    
    const {facilityId} = req.params;
  
    
    try {
  
      // (todo : authorization part...)
  
      if(!mongoose.isValidObjectId(facilityId) || !(await Facility.findById(facilityId))) {
        // if the sent id is not valid or if it does not exist in our documents of entreprises...
        return res.status(400).json({message: 'invalid enterprise id'});
      }
  
      const matieres = await Subject.find({ facilityId }).populate("module","level","departements","specialities")
      res.status(200).json(matieres);
  
    } catch (error) {
  
      console.log(error.message);
      res.status(500).json({
        message: error.message,
      });
    
    }
  
  };
  