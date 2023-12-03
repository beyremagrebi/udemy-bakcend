const Speciality = require("../../../models/Speciality.js");
const Departement = require('../../../models/Departement.js')



//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-speciality/:specialityId
/**
 * Update a speciality by ID.
 * @author Aziz Guennichi
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Next middleware function.
 */
exports.updateSpecialityById = async (req, res, next) => {
    const {code} = req.params;
    try {
        if(req.body.name === ""){
            return res.status(400).json({message:"Name is required"});
        }
        const speciality = await Speciality.findOne({code});
        if(!speciality){
            return res.status(404).json({message:"Speciality not found"});
        }
        const otherSpecialities = await Speciality.find({facilityId:speciality.facilityId});
        let dublicateNameFound = false;
        otherSpecialities.forEach((s)=>{
            if(s.name.toUpperCase() === req.body.name.toUpperCase() && s.code !== code){
                dublicateNameFound = true;
            }
        });
        if(dublicateNameFound){
            return res.status(400).json({message:`Le nom de la spécialité existante :${req.body.name}, merci de saisir un autre nom !`});
        }
        speciality.name = req.body.name;
        await speciality.save();
        return res.status(200).json({message:"Speciality updated successfully"});
    } catch (error) {
        console.log(error);
        return res.status(500).json({message:"Internal server error"});
    }
};

exports.updateSpecialityDepartement = async(req,res) =>{
    const {code} = req.params;
    try {
        const speciality = await Speciality.findOne({code});
        if(!speciality){
            return res.status(404).json({message:"Speciality not found"});
        }
        const oldDepartement = await Departement.findById(speciality.departement);
        const departement = await Departement.findOne({code:req.body.departement});
        if(!departement){
            return res.status(404).json({message:"Departement not found"});
        }
        if(oldDepartement){
            oldDepartement.specialities.pull(speciality._id);
            await oldDepartement.save();
        }
        departement.specialities.push(speciality._id);
        await departement.save();
        speciality.departement = departement._id;
        await speciality.save();
        return res.status(200).json({message:"Speciality updated successfully"});
    } catch (error) {
        console.log(error);
        return res.status(500).json({message:"Internal Server Error"})
    }
}