const Speciality = require("../../../models/Speciality.js");
const Departement = require('../../../models/Departement.js')
const Enterprise = require('../../../models/Enterprise.js')
const Classe = require('../../../models/Classe.js')

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-specialities
/**
 * Adds new specialities to a department of an enterprise
 * @author Aziz Guennichi
 * @param {object} req - Request object
 * @param {object} res - Response object
 * @param {Function} next - Next middleware function
 */
exports.addSpecialities = async (req, res, next) => {
    const { departementId, enterpriseId } = req.params;
    try {
        // todo authorization part 
        // Find department
        const departement = await Departement.findById(departementId)
        
        if (!departement) {
            return res.status(404).json({ message: "Departement not found" })
        }
        // Find enterprise
        const enterprise = await Enterprise.findById(enterpriseId)
        if (!enterprise) {
            return res.status(404).json({ message: "Enterprise not found" })
        }
        
        // Add new specialities
        const specialitiesData = req.body;
        const specialities = [];
        for (const specialityData of specialitiesData) {
            const classes = await Classe.find({ _id: { $in: specialityData.classes } }); // Find classes by their IDs
            const speciality = new Speciality({
                name: specialityData.name,
                departmentId: departementId,
                enterpriseId: departement.enterprise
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
        departement.specialities.push(...savedSpecialities.map(speciality => speciality._id));
        await departement.save();
        
        // Add new specialities to enterprise
        enterprise.speciality.push(...savedSpecialities.map(speciality => speciality._id));
        await enterprise.save();
        
        // Return success response
        res.status(201).json(savedSpecialities);
    } catch (error) {
        // Handle errors
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};