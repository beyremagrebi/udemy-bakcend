const _Module = require("../../../models/_Module");
const Enterprise = require('../../../models/Enterprise')
const Level = require('../../../models/Level')
const Subject = require('../../../models/Subject')
const Speciality = require('../../../models/Speciality')
const Departement = require('../../../models/Departement')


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
exports.updateModuleById = async (req, res, next) => {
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