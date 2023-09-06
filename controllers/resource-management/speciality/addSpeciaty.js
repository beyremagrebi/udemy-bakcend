const Speciality = require("../../../models/Speciality.js");
const Departement = require('../../../models/Departement.js')
const Classe = require('../../../models/Classe.js');
const Facility = require("../../../models/Facility.js");
const { globalFunction } = require("../resourseHelp.js");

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
     
       let departement;
        // Add new specialities
        const specialitiesData = req.body;
        const specialityName = specialitiesData.map(spec=>spec.name);
        const validateName = await globalFunction(specialityName);
        const specialities = [];
        for (const specialityData of specialitiesData) {
            const classes = await Classe.find({ _id: { $in: specialityData.classes } }); // Find classes by their IDs
            const modules = specialitiesData.modules && await _Module.find({_id:{$in:specialitiesData.modules}});
            // console.log("spec",specialityData.departementId)
            const departementFind = await Departement.findById(specialityData.departementId);
            // console.log(departementFind)

            if(facility.type === "faculty" && !departementFind){
                return res.status(404).json({message:"Departement not found"})
            }
            
            const speciality = new Speciality({
                name: specialityData.name,
                facilityId:facility._id,
                departementId:departementFind && departementFind._id
            });
            // speciality.departmentId = departementFind && departementFind._id;
            if(departementFind){
                departementFind.specialities.push(speciality._id);
                await departementFind.save();
            }
            speciality.modules = modules && modules.map(mod=>mod._id);
            speciality.classes = classes && classes.map(cls => cls._id); // Assign the IDs of the classes to the speciality
            specialities.push(speciality);
            if(modules){
                for(const mod of modules){
                    mod.specialities.push(speciality._id)
                    await mod.save();
                }
            }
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
    //    departementFind && departementFind.specialities.push(...savedSpecialities.map(speciality => speciality._id));
    //    departementFind && await departementFind.save();
        
        facility.specialities.push(...savedSpecialities.map(speciality=> speciality._id));
        await facility.save();
        
        // Return success response
        res.status(201).json(savedSpecialities);
    } catch (error) {
        // Handle errors
        console.log(error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};