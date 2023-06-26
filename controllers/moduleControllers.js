const _Module = require("../models/_Module");
const Enterprise = require('../models/Enterprise')
const Level = require('../models/Level')
const Subject = require('../models/Subject')
const Speciality = require('../models/Speciality')
const Departement = require('../models/Departement')
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-modules
/**
 * @desc Adds modules for an enterprise
 * @author Aziz Guennichi
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @param {Function} next - The next middleware function
 * @returns {Object} Returns a JSON object with message and addedModules properties
 */
const addModules = async (req, res, next) => {
    // Extract enterpriseId from request parameters
    const { enterpriseId } = req.params;
    try {
      // Check if the enterprise exists
      const enterprise = await Enterprise.findById(enterpriseId);
      if (!enterprise) {
        return res.status(404).json({ message: 'Enterprise not found' });
      }
      // Extract modules array from request body
      const modules = req.body;
  
      // Data validation loop
      if (!modules || !Array.isArray(modules) || modules.length === 0) {
        return res.status(400).json({ message: 'Please provide a valid array of modules' });
      }
       // Loop through each module
      for (const module of modules) {
        // Check if module data is valid
        if (!module.name || !module.coefficient || !module.credit) {
          return res.status(400).json({ message: 'Invalid module data' });
        }
  
        // Retrieve the subject based on subjectId
        const subject = await Subject.findById(module.subjectId);
        if (!subject) {
          return res.status(404).json({ message: 'Subject not found' });
        }
  
        // Retrieve the level based on levelId
        const level = await Level.findById(module.levelId);
        if (!level) {
          return res.status(404).json({ message: 'Level not found' });
        }
  
        // Retrieve the speciality based on specialityId
        const speciality = await Speciality.findById(module.specialityId);
        if (!speciality) {
          return res.status(404).json({ message: 'Speciality not found' });
        }
        const departement = await Departement.findById(module.departementId)
        if(!departement){
            continue;
        }
      }
  
      const addedModules = [];
      // Loop through each module and save it in the database
      for (const module of modules) {
        const newModule = new _Module(module);
        newModule.enterpriseId = enterpriseId;
        newModule.subjectId = module.subjectId;
        newModule.levelId = module.levelId;
        newModule.specialityId = module.specialityId;
        newModule.departementId = module?.departementId
        addedModules.push(await newModule.save());
      }
      // Return success response with added modules
      return res.status(200).json({ message: 'Modules added successfully', addedModules });
    } catch (error) {
      console.log(error.message);
      return res.status(500).json({ message: 'Internal Server Error' });
    }
  };
  


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-module/:enterpriseId
/**
 * Retrieve all modules for a given enterprise ID
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const getAllModules = async (req, res, next) => {
    try {
        // Get enterprise ID from request parameters
        const enterpriseId = req.params.enterpriseId;
        // Find all modules for the given enterprise ID
        const modules = await _Module.find({ enterpriseId });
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
const getOneModule = async (req,res) =>{
    const {moduleId} = req.params;
    try {
        // Find the module by its ID
        const _module = await _Module.findById(moduleId);
        _module 
        // If the module exists, return it with a 200 status code
        ? res.status(200).json(_module) 
        // If the module does not exist, return a 404 status code with an error message
        : res.status(404).json({message:"Module not found"})
    } catch (error) {
        // If there was an error, return a 500 status code with an error message
        res.status(500).json({message:"Internal Server Error"})
    }
}

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-module/:moduleId
/**
 * Update a module by ID.
 * @author Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} req.params - The parameters of the request, including the module ID.
 * @param {string} req.params.moduleId - The ID of the module to update.
 * @param {Object} req.body - The updated module object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 */
const updateModuleById = async (req, res, next) => {
    try {
        // Extract the module ID and updated module object from the request.
        const moduleId = req.params.moduleId;
        const module = req.body;
      // Update the module in the database.
        await _Module.findByIdAndUpdate(moduleId, module);
      // Respond with a success message.
        res.status(200).json({ message: `module with id ${moduleId} updated successfully...`});

    } catch (error) {
      // Handle any errors that occur during the update process.
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-module/:moduleId
/**
 * Deletes a module by its ID.
 * @author Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - The HTTP response object.
 */
const deleteModuleById = async (req, res, next) => {
    try {
      // Extract the module ID from the request parameters.
        const moduleId = req.params.moduleId;
      // Delete the module with the specified ID from the database.
        const { acknowledged, deletedCount } = await _Module.deleteOne({ '_id': moduleId });
        // If the module was successfully deleted, return a 201 response.
        if(acknowledged === true && deletedCount > 0) {
            return res.status(201).json({message: `level with id ${moduleId} deleted successfully`});
        } else {
          // If the module was not deleted, return a 400 response with an appropriate error message.
            return res.status(400).json({message: `level with id ${moduleId} does not deleted ${ deletedCount === 0 && 'becouse it does not exist in our database'}`});
        }

    } catch (error) {
        // Handle any errors that occur during the deletion process.
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};


module.exports = { addModules, getAllModules, updateModuleById, deleteModuleById,getOneModule };

