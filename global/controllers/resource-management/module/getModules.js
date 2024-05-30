const _Module = require("../../../models/_Module");
const Facility = require("../../../models/Facility");
const Speciality = require("../../../models/Speciality");
const Period = require("../../../models/Period");


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-module/:enterpriseId
/**
 * Retrieve all modules for a given enterprise ID
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.getAllModules = async (req, res) => {
  const {facilityId} = req.params;
  try {
      const facility = await Facility.findById(facilityId);
      if(!facility){
          return res.status(404).json({message:"Facility not found"})
      }
      // Find all modules for the given enterprise ID
      const modules = await _Module.find({ facilityId }).populate("subjects level semester");
      for(const _module of modules){
          if(!_module.level || !_module.level.speciality){
              continue;
          }
          const specialiteAffecte = await Speciality.findById(_module.level.speciality).populate("departement");
          _module.level.speciality = specialiteAffecte;
          const periodAffecter = await Period.findById(_module.semester.period);
          _module.semester.period = periodAffecter;
      }
      // Return modules as a JSON response
      return res.status(200).json({ modules });
  } catch (error) {
      // Log error message and return an internal server error response
      console.log(error.message);
      return res.status(500).json({ message: "Internal Server Error" });
  }
};
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-module/:moduleId
/**
 * Get a single module by ID.
 * @author Aziz Guennichi
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Object} - Express response object with either a JSON representation of the module or an error message.
 */
exports.getOneModule = async (req,res) =>{
    const {code} = req.params;
    try {
        // Find the module by its ID
        const _module = await _Module.findOne({code}).populate("subjects level");
        const specialiteAffecte = await Speciality.findById(_module.level.speciality).populate("departement");
        _module.level.speciality = specialiteAffecte;

        _module 
        // If the module exists, return it with a 200 status code
        ? res.status(200).json(_module) 
        // If the module does not exist, return a 404 status code with an error message
        : res.status(404).json({message:"Module not found"})
    } catch (error) {
        console.log(error);
        // If there was an error, return a 500 status code with an error message
        res.status(500).json({message:"Internal Server Error"})
    }
}

// --------------------------------------------------------------------
exports.getModulesWithPagination = async(req,res) =>{
     const page = parseInt(req.query.page);
     const size = parseInt(req.query.size);
     const {facilityId} = req.params;
    try {
        const facility = await Facility.findById(facilityId);
        if(!facility){
            return res.status(404).json({message:"Facility not found"})
        }
        if(size === 0){
            return res.status(200).json([]);
        }
        const modules = await _Module.find({facilityId}).populate("subjects levelId")
        .limit(size)
        .skip(page)
        return res.status(200).json(modules);
        
    } catch (error) {
        console.log(error);
        // If there was an error, return a 500 status code with an error message
        res.status(500).json({message:"Internal Server Error"})
    }
}
