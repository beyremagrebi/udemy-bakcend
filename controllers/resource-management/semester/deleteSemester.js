const Semester = require("../../../models/Semester");


exports.deleteSemester = async(req,res) => {
  const {code} = req.params;
  try {
    const semester = await Semester.findOne({code});
    if(!semester) {
      return res.status(404).json({message:"Semester not found"});
    }
    await semester.deleteOne();
    res.status(200).json({message:"Semester deleted successfully"});
  } catch (error) {
    console.log(error);
    res.status(500).json({message:"Internal Server Error"});
  }
}
