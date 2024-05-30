const mongoose = require("mongoose");
const Period = require("../../../models/Period");
const Subject = require("../../../models/Subject.js");

const Facility = require("../../../models/Facility.js");
const Speciality = require("../../../models/Speciality.js");
const Level = require("../../../models/Level.js");



//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-subject-by-id/:subjectId
exports.getSubjectById = async (req, res) => {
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
  ////
  exports.getAllSubjects = async (req, res) => {
    try {
      
      // todo authorization part...
  
      // const subjectId = req.params["subjectId"];
  
      // if(!mongoose.isValidObjectId(subjectId) || !(await Subject.findById(subjectId))) {
      //   // if the sent id is not valid or if it does not exist in our documents of entreprises...
      //   return res.status(400).json({message: 'invalid enterprise id'});
      // }
      console.log("here");
      const subject = await Subject.find();
  
      return res.status(200).json({subject});
  
    } catch (error) {
      console.log(error.message);
      res.status(500).json({
        message: error.message,
      });
    }
  };
  
  
  
  //------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-subjects/:enterpriseId
  exports.getFacilitySubjects = async (req, res) => {
    const {facilityId} = req.params;
    try {
      // (todo : authorization part...)
      if(!mongoose.isValidObjectId(facilityId) || !(await Facility.findById(facilityId))) {
        // if the sent id is not valid or if it does not exist in our documents of entreprises...
        return res.status(400).json({message: 'invalid facility id'});
      }
      const matieres = await Subject.find({ facilityId }).populate("level module semester");
      for(const matier of matieres){
        let specialityAffecte;
        if(matier.level){
          specialityAffecte = await Speciality.findById(matier.level.speciality).populate("departement");
          matier.level.speciality = specialityAffecte;
          const periodAffecter = await Period.findById(matier.semester.period);
          matier.semester.period = periodAffecter;
        } else if(matier.module) {
          const levelAffecte = await Level.findById(matier.module.level).populate("speciality");
          specialityAffecte = await Speciality.findById(levelAffecte.speciality).populate("departement");
          matier.module.level = levelAffecte;
          levelAffecte.speciality = specialityAffecte;
        } else {
          continue;
        }
      }
      res.status(200).json(matieres);
    } catch (error) {
      console.log(error.message);
      res.status(500).json({
        message: error.message,
      });
    }
  };
  
  exports.getUsersSubjects = async (req, res) => {
    const { facilityId } = req.params;
  
    try {
      if (!mongoose.isValidObjectId(facilityId) || !(await Facility.findById(facilityId))) {
        return res.status(400).json({ message: 'Invalid facility id' });
      }
  
      const user = req.user;
      const roleField = user.role === 'student' ? 'students' : 'instructor' && 'instructors';
  
      const matieres = await Subject.find({ facilityId }).populate('module departements specialities');
      const matieresFiltered = matieres.filter((matiere) => matiere.usersAccess[roleField].includes(user._id));
  
      res.status(200).json(matieresFiltered);
    } catch (error) {
      console.error(error.message);
      res.status(500).json({ message: 'An error occurred' });
    }
  };

  exports.getSubjectsWithPagination = async(req,res) =>{
    const {facilityId} = req.params;
    const page = parseInt(req.query.page);
    const size = parseInt(req.query.size);
    try {
      if(!mongoose.isValidObjectId(facilityId) || !(await Facility.findById(facilityId))) {
        // if the sent id is not valid or if it does not exist in our documents of entreprises...
        return res.status(400).json({message: 'invalid facility id'});
      }
      if(size === 0){
        return res.status(200).json([]);
      }
      const matieres = await Subject.find({ facilityId })
      .populate("module departements specialities")
      .limit(size)
      .skip(page);
      res.status(200).json(matieres);
      
    } catch (error) {
      console.error(error.message);
      res.status(500).json({ message: 'An error occurred' });
    }
  }
