const Semester = require("../../../models/Semester");

exports.getAllSemesters = async(req,res) =>{
  const {facilityId} = req.params;
  try {
    const semester = await Semester.find({facility:facilityId});
    res.status(200).json(semester);
  } catch (error) {
    console.log(error);
    res.status(500).json({message:"Internal Server Error"});
  }
}

exports.getOneSemester = async(req,res) =>{
  const {code} = req.params;
  try {
    const semester = await Semester.findOne({code});
    if(!semester) return res.status(404).json({message:"Semester not found"});
    res.status(200).json(semester);
  } catch (error) {
    console.log(error);
    res.status(500).json({message:"Internal Server Error"});
  }
}
