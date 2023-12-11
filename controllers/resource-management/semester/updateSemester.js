const Level = require("../../../models/Level");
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

exports.updateSemesterLevel = async(req,res) =>{
  const {code} = req.params;
  try {
    const semester = await Semester.findOne({code});
    if(!semester){
      return res.status(404).json({message:"Semester not found"});
    }
    const oldLevel = await Level.findById(semester.level);
    const level = await Level.findOne({code:req.body.level});
    if(!level){
      return res.status(404).json({message:"Level not found"});
    }
    if(oldLevel){
      oldLevel.semestres.pull(semester._id);
      await oldLevel.save();
    }
    level.semestres.push(semester._id);
    await level.save();
    semester.level = level._id;
    await semester.save();
    res.status(200).json({message:"Semester updated successfully"});
  } catch (error) {
    console.log(error);
    res.status(500).json({message:"Internal Server Error"});
  }
}
