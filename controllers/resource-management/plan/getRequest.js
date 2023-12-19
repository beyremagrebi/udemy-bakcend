const Facility = require("../../../models/Facility");
const Level = require("../../../models/Level");
const Semester = require("../../../models/Semester");

exports.getAllData = async(req,res) =>{
  const {facilityId}= req.params;
  try {
    const facility = await Facility.findById(facilityId).populate("specialities levels");
    if(!facility){
      return res.status(404).json({message:"Facility not found"})
    }
    res.status(200).json(facility);
  } catch (error) {
    console.log(error);
    res.status(500).json({message:"Internal Server Error"});
  }
}

// ---------------------- TO BE DELETED  !!!
exports.filtredData = async(req,res) =>{
  const {levelCode} = req.params;
  try {
    const level = await Level.findOne({code:levelCode}).populate("subjects modules classes semestres");
    if(!level){
      return res.status(404).json({message:"Level not found"});
    }
    const semestresWithData = [];
    for(const semester of level.semestres){
      const semesterFind = await Semester.findById(semester._id).populate("modules classes subjects level");
      if(!semesterFind) continue;
      semestresWithData.push(semesterFind);
    }
   res.status(200).json({level,semestresWithData});
  } catch (error) {
    console.log(error);
    res.status(500).json({message:"Internal Server Error"});
  }
}
