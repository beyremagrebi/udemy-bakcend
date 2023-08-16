const Speciality = require("../../../models/Speciality.js");
const Departement = require('../../../models/Departement.js')
const Enterprise = require('../../../models/Enterprise.js')
const Classe = require('../../../models/Classe.js');
const Facility = require("../../../models/Facility.js");
const { default: mongoose } = require("mongoose");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-specialities
/**
 * Adds new specialities to a department of an enterprise
 * @author Aziz Guennichi
 * @param {object} req - Request object
 * @param {object} res - Response object
 * @param {Function} next - Next middleware function
 */
exports.addSpecialities = async (req, res, next) => {
    try {
        const user = req.user;
        if(!user){
            return res.status(403).json({message:"you should be logged in"})
        }
       let facilityId;
       if(user.role === "company-admin"){
        if(!req.query.facilityId){
            return res.status(400).json({message:"FacilityId is required"})
        }
        const ownedFacilities = user.ownedFacilities;
        facilityId = req.query.facilityId
        const matchsIds = ownedFacilities.find(
            (facility)=>facility._id.toString() === facilityId
        )
        if(!matchsIds){
            return res.status(400).json({message:"facilityId does not match any of the user's facilities"})
        }
       }else{
        facilityId = user.facility;
       }
       const facility = await Facility.findById(facilityId)
     
        
        // Add new specialities
        const specialitiesData = req.body;
        const specialities = [];
        for (const specialityData of specialitiesData) {
            const classes = await Classe.find({ _id: { $in: specialityData.classes } }); // Find classes by their IDs
            let departement;
            if(facility.type === "faculty"){
                if(!mongoose.isValidObjectId(specialitiesData.departementId)){
                    return res.status(404).json({message:"Departement not found"})
                }
                departement = await Departement.findById(specialitiesData.departementId)
                if(!departementId){
                    return res.status(404).json({message:"Departement not found"})
                }
            }
            
            const speciality = new Speciality({
                name: specialityData.name,
                departmentId: departement && departement._id,
                facilityId:facility._id
            });
            speciality.classes = classes && classes.map(cls => cls._id); // Assign the IDs of the classes to the speciality
            specialities.push(speciality);
            if(classes){
               // Update the speciality ID in each class
            for (const cls of classes) {
                cls.specialitie = speciality._id;
                await cls.save();
            } 
         }else{
            continue;
         }
            
        }
        
        // Save specialities to the database
        const savedSpecialities = await Speciality.insertMany(specialities);
        
        // Add new specialities to department
       departement && departement.specialities.push(...savedSpecialities.map(speciality => speciality._id));
        await departement.save();
        
        facility.specialities.push(...savedSpecialities.map(speciality=> speciality._id));
        await facility.save();
        
        // Return success response
        res.status(201).json(savedSpecialities);
    } catch (error) {
        // Handle errors
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};