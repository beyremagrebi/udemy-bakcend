

const Subject = require("../../../models/Subject.js");

const Level = require("../../../models/Level.js");


const _Module = require("../../../models/_Module.js");

const Facility = require("../../../models/Facility.js");
const { v4: uuidv4 } = require("uuid");
const Semester = require("../../../models/Semester.js");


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
  console.log(subjects);
  try {
   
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

    const existingSubjectsName = new Set(
      (await Subject.find({facilityId:facilityExisit._id})).map((subject)=>subject.name.toLowerCase())
    );
    const subjectsCreated = [];
    for(const subjectData of subjects){
      const __module = await _Module.findOne({code:subjectData.module});
      const semester = await Semester.findOne({code:subjectData.semester});
      const level = await Level.findOne({code:subjectData.level});
      if(existingSubjectsName.has(subjectData.name.toLowerCase())){
        return res.status(400).json({message:`Le nom du matiere existant :${subjectData.name}, merci de saisir un autre nom !`})
      }
      const subject = new Subject({
        name:subjectData.name,
        coeff:subjectData.coeff,
        credit:subjectData.credit,
        facilityId:facilityExisit._id,
        module:__module && __module._id,
        level:level && level._id,
        code:uuidv4(),
        semester:semester && semester._id
      });
      if(semester){
        semester.subjects.push(subject._id);
        await semester.save();
      }
      if(__module){
        __module.credit = __module.credit + subject.credit;
        await __module.save();
      }
      __module && __module.subjects.push(subject._id);
      __module && await __module.save();
      level && level.subjects.push(subject._id);
      level && await level.save();
     
      subjectsCreated.push(subject);
      existingSubjectsName.add(subjectData.name);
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
