const Level = require("../../../models/Level");
const Semester = require("../../../models/Semester");
const _Module = require("../../../models/_Module");


/**
 * Update a module by its ID.
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @returns {Object} - The response object.
 */
exports.updateModuleById = async (req, res) => {
    const {code} = req.params;
  try {
    if(req.body.name === ""){
        return res.status(400).json({message:"Name is required"});
    }
     const _module = await _Module.findOne({code});
     if(!_module){
        return res.status(404).json({message:"Module not found"});
     }
     const otherModules = await _Module.find({facilityId:_module.facilityId});
     let dublicateNameFound = false;
     otherModules.forEach((m)=>{
         if(m.name.toUpperCase() === req.body.name.toUpperCase() && m.code !== code){
             dublicateNameFound = true;
         }
     });
     if(dublicateNameFound){
         return res.status(400).json({message:`Le nom du module existant :${req.body.name}, merci de saisir un autre nom !`});
     }
     _module.name = req.body.name;
     _module.coefficient = req.body.coefficient || _module.coefficient;
     await _module.save();
      res.status(200).json({ message: `Module updated successfully...` });
  } catch (error) {
      // Log error message or details.
      console.log(error);
      return res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.updateModuleLevel = async(req,res) =>{
    const {code} = req.params;
    try {
        const _module = await _Module.findOne({code});
        if(!_module){
            return res.status(404).json({message:"Module not found"});
        }
        const oldLevel = await Level.findById(_module.level);
        const level = await Level.findOne({code:req.body.level});
        if(!level){
            return res.status(404).json({message:"Level not found"});
        }
        if(oldLevel){
            oldLevel.modules.pull(_module._id);
            await oldLevel.save();
        }
        level.modules.push(_module._id);
        await level.save();
        _module.level = level._id;
        await _module.save();
        res.status(200).json({message:"Module updated successfully"});
    } catch (error) {
        console.log(error);
        return res.status(500).json({message:"Internal Server Error"});
    }
}

exports.updateModuleSemester = async(req,res) =>{
  const {code} = req.params;
  try {
    const _module = await _Module.findOne({code});
    if(!_module) return res.status(404).json({message:"Module not found"});
    const oldSemester = await Semester.findById(_module.semester);
    const semester = await Semester.findOne({code:req.body.semester});
    if(!semester) {
      return res.status(404).json({message:"Semester not found"});
    }
    if(oldSemester){
      oldSemester.modules.pull(_module._id);
      await oldSemester.save();
    }
    semester.modules.push(_module._id);
    await semester.save();
    _module.semester = semester._id;
    await _module.save();
    res.status(200).json({message:"Module updated successfully"});
  } catch (error) {
    console.log(error);
    return res.status(500).json({message:"Internal Server Error"});
  }
}
