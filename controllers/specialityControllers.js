const Speciality = require("../models/Speciality.js");
const Departement = require('../models/Departement.js')
const Enterprise = require('../models/Enterprise.js')
const Classe = require('../models/Classe.js')
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-specialities
/**
 * Adds new specialities to a department of an enterprise
 * @author Aziz Guennichi
 * @param {object} req - Request object
 * @param {object} res - Response object
 * @param {Function} next - Next middleware function
 */
const addSpecialities = async (req, res, next) => {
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


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-specialities/:enterpriseId
/**
 * Get all specialities for a given enterprise
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const getAllSpecialities = async (req, res, next) => {
    const {enterpriseId} = req.params // Get enterprise ID from request parameters
    try {
        const specialitie = await Speciality.find({enterpriseId})// Find all specialities for the given enterprise ID
        res.status(200).json(specialitie)// Respond with the specialities data
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-speciality/:specialitiId
/**
 * Retrieves a speciality by its ID from the database and sends it as a JSON response
 * @author Aziz Guennichi
 * @param {Object} req - The request object containing the speciality ID in the params
 * @param {Object} res - The response object to send the speciality as a JSON response or an error message
 */
const getSpecialitieById = async (req,res) =>{
    // Extract the speciality ID from the params of the request
    const {specialitiId} = req.params
    try {
        // Find the speciality in the database by its ID
        const specialitie = await Speciality.findById(specialitiId)
    // If the speciality exists, send it as a JSON response with a 200 status code
    // Otherwise, send a 404 status code with an error message
        specialitie 
        ? res.status(200).json(specialitie) 
        : res.status(404).json({message:"Speciality not found"})
    } catch (error) {
    // If there was an error while trying to retrieve the speciality, log the error message and send a 500 status code with an error message
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
}

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-speciality/:specialityId
/**
 * Update a speciality by ID.
 * @author Aziz Guennichi
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Next middleware function.
 */
const updateSpecialityById = async (req, res, next) => {
    // Extract specialityId from request parameters
    const {specialityId} = req.params
    try {
        // Find and update speciality by ID using req.body
       const specialitie = await Speciality.findByIdAndUpdate(specialityId,{
           $set: req.body
       },
       {
        new: true
       }
       )
       // If speciality is found, return it. Otherwise, return error message.
       specialitie 
       ? res.status(200).json(specialitie) 
       : res.status(404).json({message:"Speciality not found"})
    } catch (error) {
        // Return internal server error if there is an error
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-speciality/:specialityId
/**
 * Deletes a speciality by its ID
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {Object} - Express response object
 */

const deleteSpecialityById = async (req, res, next) => {
    // Extract specialityId from request params
    const {specialitiId} = req.params
    try {
        // Find speciality by ID
        const specialitie = await Speciality.findById(specialitiId)
         // If speciality not found, return 404
        if(!specialitie){
            return res.status(404).json({message:"Speciality not found"})
        }
        // Find enterprise associated with speciality
        const enterprise = await Enterprise.findById(specialitie.enterpriseId)
         // If enterprise not found, return 404
        if(!enterprise){
            return res.status(404).json({message:"Enterprise not found"})
        }
        // Find departement associated with speciality
        const departement = await Departement.findById(specialitie.departmentId)
      if(!departement){
        // If departement not found, return 404
        return res.status(404).json({message:"Deparatement not found"})
      }
      // Delete speciality and remove it from department and enterprise
      await specialitie.deleteOne()
      await departement.specialities.pull(specialitie._id)
      await departement.save()
      await enterprise.speciality.pull(specialitie._id)
      await enterprise.save()
      // Return success message
      res.status(200).json({message:"Speciality deleted succcessfully"})
    } catch (error) {
        // Return 500 error message
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};


module.exports = { addSpecialities,getSpecialitieById, getAllSpecialities, updateSpecialityById, deleteSpecialityById };