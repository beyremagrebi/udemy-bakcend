const Speciality = require("../../../models/Speciality.js");
const Departement = require('../../../models/Departement.js')
const Classe = require('../../../models/Classe.js');
const Facility = require("../../../models/Facility.js");
const { globalFunction, generateUniqueCode } = require("../resourseHelp.js");
const _Module = require("../../../models/_Module.js");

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
        facilityId = req.query.facilityId;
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
     
       if(!facility){
        return res.status(404).json({message:"Facility not found"})
       }
       // Fetch existing domain codes and names for the facility
       const existingDomainCodes = new Set(
        (await Speciality.find({ facilityId })).map((speciality) => speciality.code)
    );
    const existingDomainName = new Set(
        (await Speciality.find({ facilityId })).map((speciality) => speciality.name)
    );
       // Add new specialities
        const specialitiesData = req.body;
        const specialities = [];
        for (const specialityData of specialitiesData) {
            let code = generateUniqueCode();
            const departementFind = await Departement.findOne({code:specialityData.departement});
            if(facility.type === "faculty" && !departementFind){
                return res.status(404).json({message:"Departement not found"})
            }
            // Ensure the generated code is unique within the facility
            while (existingDomainCodes.has(code)) {
                code = generateUniqueCode();
            }
            while(existingDomainName.has(specialityData.name)){
                return res.status(400).json({ message: `Le nom du specialite existant :${specialityData.name}, merci de saisir un autre nom !` });
            }
            const speciality = new Speciality({
                name: specialityData.name,
                facilityId:facility._id,
                code:code,
                departementId:departementFind && departementFind._id
            });
            // speciality.departmentId = departementFind && departementFind._id;
            if(departementFind){
                departementFind.specialities.push(speciality._id);
                await departementFind.save();
            }
            specialities.push(speciality);
            existingDomainCodes.add(code);
            existingDomainName.add(specialityData.name);
            
        }
        
        // Save specialities to the database
        const savedSpecialities = await Speciality.insertMany(specialities);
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