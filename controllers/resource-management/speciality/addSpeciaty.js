const Speciality = require("../../../models/Speciality.js");
const Departement = require('../../../models/Departement.js')
const Enterprise = require('../../../models/Enterprise.js')
const Classe = require('../../../models/Classe.js');
const Facility = require("../../../models/Facility.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-specialities
/**
 * Adds new specialities to a department of an enterprise
 * @author Aziz Guennichi
 * @param {object} req - Request object
 * @param {object} res - Response object
 * @param {Function} next - Next middleware function
 */
exports.addSpecialities = async (req, res, next) => {
    const { departementId,facilityId } = req.params;
    try {
        const user = req.user;
        if(!user){
            return res.status(403).json({message:"you should be logged in"})
        }
        var facility;
        if(user.role === "company-admin"){
            facility = await Facility.findById(facilityId);
            if(!facility){
                return res.status(404).json({message:"Facility not found"})
            }
        }else{
            facility = await Facility.findById(user.facility)
            if(!facility){
               return res.status(404).json({message:"facility not found"})
            }
        }

        var departement;
        if(facility.type === "faculty"){
            // Find department
         departement = await Departement.findById(departementId)
        
        if (!departement) {
            return res.status(404).json({ message: "Departement not found" })
        }
    }
        
        // Add new specialities
        const specialitiesData = req.body;
        const specialities = [];
        for (const specialityData of specialitiesData) {
            const classes = await Classe.find({ _id: { $in: specialityData.classes } }); // Find classes by their IDs
            const speciality = new Speciality({
                name: specialityData.name,
                departmentId: departement && departement._id,
                facilityId:facility._id
            });
            speciality.classes = classes.map(cls => cls._id); // Assign the IDs of the classes to the speciality
            specialities.push(speciality);
            
            // Update the speciality ID in each class
            for (const cls of classes) {
                cls.specialitie = speciality._id;
                await cls.save();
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