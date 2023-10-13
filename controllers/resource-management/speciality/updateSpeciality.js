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
        console.log(req.body)
        const speciality = await Speciality.findById(specialityId);
        if(!speciality){
            return res.status(404).json({message:"Speciaality not found"})
        }
        if(req.body.departementId && req.body.departementId  !== speciality.departementId){
            const oldDepartement = await Departement.findById(speciality.departementId);
           oldDepartement && oldDepartement.specialities.pull(speciality._id);
           oldDepartement && await oldDepartement.save();
            const newDepartement = await Departement.findById(req.body.departementId);
            newDepartement && newDepartement.specialities.push(speciality._id);
            await newDepartement.save();
            speciality.departementId = newDepartement && newDepartement._id
            await speciality.save();
        }
        // if(req.body.name){
        //     const validateName = await globalFunction({specialityName:req.body.name});
        //     if(!validateName){
        //         return res.status(400).json({message:"this name already used"})
        //     }
        // }
        // Find and update speciality by ID using req.body
       const updatedSpeciality =  await Speciality.findByIdAndUpdate(specialityId,req.body,{new:true})
       // If speciality is found, return it. Otherwise, return error message.
        
       res.status(200).json({message:"Speciality updated successfully",data:updatedSpeciality}) 
    } catch (error) {
        // Return internal server error if there is an error
        console.log(error)
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};