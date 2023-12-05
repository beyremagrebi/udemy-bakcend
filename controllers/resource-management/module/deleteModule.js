const _Module = require("../../../models/_Module");
const Level = require('../../../models/Level')
const Subject = require('../../../models/Subject')
const Departement = require('../../../models/Departement');
const Facility = require("../../../models/Facility");


/**
 * Removes module references from various collections.
 * @author Med Aziz Guennichi
 * @param {string} moduleId - The ID of the module to remove references for.
 * @return {Promise} - A Promise that resolves when all references have been successfully removed.
 */
async function removeModuleReferences(moduleId){
  try {
    await Facility.updateMany({modules:moduleId},{$pull:{modules:moduleId}});
    await Subject.updateMany({module:moduleId},{$unset:{module:moduleId}});
    await Level.updateMany({modules:moduleId},{$pull:{modules:moduleId}});
    await Departement.updateMany({modules:moduleId},{$pull:{modules:moduleId}});
  } catch (error) {
    console.error("Error removing module references:", error);
    throw error;
  }
}

/**
 * @author Med Aziz Guennichi
 * @param {object} req 
 * @param {object} res 
 * @returns {String}
 */
exports.checkModuleReferences = async(req,res)=>{
  const {code} = req.params;
  try {
    const _module = await _Module.findOne({code});
    if(!_module){
      return res.status(404).json({message:"Module not found"});
    }
    const subjects = await Subject.find({module:_module._id});
    if(subjects.length > 0){
      return res.status(201).json({message:"Module has subjects"});
    }
    res.status(200).json({message:"Module is ready to delete"});
  } catch (error) {
    console.log(error);
    res.status(500).json({message:"Internal Server Error"});
  }
};
/**
 * @author Med Aziz Guennichi
 * @param {object} req 
 * @param {object} res 
 * @returns {String}
 */
exports.deleteModuleReferences = async(req,res)=>{
  const {code} = req.params;
  try {
    const _module = await _Module.findOne({code});
    if(!_module){
      return res.status(404).json({message:"Module not found"});
    }
    _module.subjects = [];
    await _module.save();

    await Subject.updateMany(
      {module:_module._id},
      {$unset:{module:true}}
    );
    return res.status(200).json({message:"References deleted successfully"});
  } catch (error) {
    console.log(error);
    res.status(500).json({message:"Internal Server Error"});
  }
}
//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-module/:moduleId
/**
 * Deletes a module by its ID.
 * @author Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - The HTTP response object.
 */
exports.deleteModuleById = async (req, res) => {
    const {code} = req.params;  
  try {
      const _module = await _Module.findOne({code});
      if(!_module){
          return res.status(404).json({message:"Module not found"});
      }
      await removeModuleReferences(_module._id);
      await _module.deleteOne();
      return res.status(200).json({message:"Module deleted successfully"});
    } catch (error) {
        // Handle any errors that occur during the deletion process.
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

