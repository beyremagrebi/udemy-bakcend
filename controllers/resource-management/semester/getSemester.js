const Semester = require("../../../models/Semester");

/**
 * @author Med Aziz Guennichi
 * @param {object} req 
 * @param {object} res 
 */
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
/**
 * @author Med Aziz Guennichi
 * @param {object} req 
 * @param {object} res 
 */
exports.getAllSemestresByLevel = async(req,res) => {
  const {levelId} = req.params;
  try {
    const semestres = await Semester.find({level:levelId});
    res.status(200).json(semestres);
  } catch (error) {
    console.log(error);
    res.status(500).json({message:"Internal Server Error"});
  }
}
/**
 * @author Med Aziz Guennichi
 * @param {object} req 
 * @param {object} res 
 */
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
