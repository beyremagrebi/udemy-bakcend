const Semester = require("../../../models/Semester");

exports.updateSemester = async(req,res) =>{
  const {code} = req.params;
  try {
    const semester = await Semester.findOne({code});
    if(!semester) return res.status(404).json({message:"Semester not found"});
    const updatedSemester = await Semester.findByIdAndUpdate(semester._id, {$set:req.body},{new:true});
    res.status(200).json(updatedSemester);
  } catch (error) {
    console.log(error);
    res.status(500).json({message:"Internal Server Error"});
  }
}
