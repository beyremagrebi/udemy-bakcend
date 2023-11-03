const mongoose = require("mongoose");

const Subject = require("../../../models/Subject.js");
const Enterprise = require("../../../models/Enterprise.js");
const Classe = require("../../../models/Classe.js");
const User = require("../../../models/User.js");
const Speciality = require("../../../models/Speciality.js");
const _Module = require("../../../models/_Module.js");
const Departement = require("../../../models/Departement.js");
const Facility = require("../../../models/Facility.js");
const { globalFunction } = require("../resourseHelp.js");
const Level = require("../../../models/Level.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-subject
/**
 * Endpoint for adding a new subject.
 * @author Med Aziz Guennichi
 * @param {object} req - The request object.
 * @param {object} res - The response object.
 * @param {function} next - The next middleware function.
 */

exports.createSubjectss = async(req,res) =>{
  const subjects = req.body;
  try {
    const subjectName = subjects.map(sub=>sub.name);
    const validateName = await globalFunction(subjectName);
    if(!validateName){
      return res.status(400).json({message:"this name already used"})
    }
    const user = req.user;
    let facilityId;

    if(user.role === "company-admin"){
      if(!req.query.facilityId){
        return res.status(400).json({message:"FacilityId is required"})
      }
      const ownedFacilities = user.ownedFacilities;
      const facility = ownedFacilities.find(
        (facility)=>facility._id.toString() === req.query.facilityId
      );
      if(!facility){
        return res.status(400).json({
          message:"FacilityId does not match any of the users facilities"
        })
      }
      facilityId = req.query.facilityId;
    }else{
      facilityId = user.facility;
    }
    const facilityExisit = await Facility.findById(facilityId);
    if(!facilityExisit){
      return res.status(404).json({message:"Facility not found"})
    }
    const subjectsCreated = [];
    for(const subjectData of subjects){
      const levels = await Level.find({_id:{$in:subjectData.levels}});
      const classes = await Classe.find({_id:{$in:levels.flatMap(level=>level.classes)}});
      const speciality = await Speciality.find({_id:{$in:subjectData.specialities}})
      const __module = await _Module.findById(subjectData.module);
      const departements = await Departement.find({_id:{$in:subjectData.departements}})
      let studentAccess=[];
      let instructorAccess=[];
      if (classes && facilityExisit.type === "centreDeFormation") {
        const studentsClasses = classes.flatMap((cls) => cls.students);
        studentAccess.push(...studentsClasses);
      
        const instructorsClasses = classes.flatMap((cls) => cls.instructors);
        instructorAccess.push(...instructorsClasses);
      }
      const subject = new Subject({
        name:subjectData.name,
        coeff:subjectData.coeff,
        credit:subjectData.credit,
        facilityId:facilityExisit._id,
        module:__module && __module._id,
        usersAccess: {
          students: studentAccess,
          instructors: instructorAccess,
        },
      });
      if(__module){
        __module.credit = __module.credit + subject.credit;
        await __module.save();
      }
      __module && __module.subjectId.push(subject._id);
      __module && await __module.save();
     
      subject.classes = classes && classes.map(cls=>cls._id);
      subject.specialities = speciality && speciality.map(spec=>spec._id);
      subject.departements = departements && departements.map(dep=>dep._id)
      subjectsCreated.push(subject);
      if(classes){
        for(const cls of classes){
          cls.matiers.push(subject._id)
          await cls.save();
        }
      }
      if(speciality){
        for(const spec of speciality){
          spec.subjects.push(subject._id)
          await spec.save();
        }
      }
      if(departements){
        for(const dep of departements){
          dep.subjects.push(subject._id)
          await dep.save();
        }
      };
    }
    const savedSubjects = await Subject.insertMany(subjectsCreated);
    facilityExisit.subjects.push(...savedSubjects.map(subject=>subject._id));
    res.status(201).json(savedSubjects);
  } catch (error) {
     // Handle errors
     console.log(error);
     return res.status(500).json({ message: "Internal Server Error" });
  }
}