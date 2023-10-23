const Speciality = require("../../../models/Speciality.js");
const Departement = require('../../../models/Departement.js')
const Enterprise = require('../../../models/Enterprise.js')
const Classe = require('../../../models/Classe.js');
const { globalFunction } = require("../resourseHelp.js");


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-speciality/:specialityId
/**
 * Update a speciality by ID.
 * @author Aziz Guennichi
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Next middleware function.
 */
exports.updateSpecialityById = async (req, res, next) => {
    // Extract specialityId from request parameters
    const {specialityId} = req.params
    try {
        const speciality = await Speciality.findById(specialityId);
        if(!speciality){
            return res.status(404).json({message:"Speciaality not found"})
        }
       // Check if the departementId in the request body is provided and different from the current departementId of the speciality
        if (req.body.departementId && req.body.departementId !== speciality.departementId) {
            // Find the old departement based on the current departementId of the speciality
            const oldDepartement = await Departement.findById(speciality.departementId);
            
            // Remove the speciality from the old departement's specialities array
            oldDepartement && oldDepartement.specialities.pull(speciality._id);
            oldDepartement && await oldDepartement.save();
            
            // Find the new departement based on the departementId in the request body
            const newDepartement = await Departement.findById(req.body.departementId);
            
            // Add the speciality to the new departement's specialities array
            newDepartement && newDepartement.specialities.push(speciality._id);
            await newDepartement.save();
            
            // Update the departementId of the speciality to the new departement's _id
            speciality.departementId = newDepartement && newDepartement._id;
            await speciality.save();
        }
        // Find and update speciality by ID using req.body
       const updatedSpeciality =  await Speciality.findByIdAndUpdate(specialityId,req.body,{new:true})
       // If speciality is found, return it. Otherwise, return error message.
        
       res.status(200).json({message:"Speciality updated successfully",data:updatedSpeciality}) 
    } catch (error) {
        // Return internal server error if there is an error
        console.log(error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};