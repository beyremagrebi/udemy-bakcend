const Period = require("../../../models/Period");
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

exports.updateSemesterPeriod = async(req,res) =>{
  const {code} = req.params;
  try {
    const semester = await Semester.findOne({code});
    if(!semester){
      return res.status(404).json({message:"Semester not found"});
    }
    const oldPeriod = await Period.findById(semester.period);
    const period = await Period.findOne({code:req.body.period});
    if(!period){
      return res.status(404).json({message:"Period not found"});
    }
    if(oldPeriod){
      oldPeriod.semestres.pull(semester._id);
      await oldPeriod.save();
    }
    period.semestres.push(semester._id);
    await period.save();
    semester.period = period._id;
    await semester.save();
    res.status(200).json({message:"Semester updated successfully"});
  } catch (error) {
    console.log(error);
    res.status(500).json({message:"Internal Server Error"});
  }
}
