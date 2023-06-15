const Speciality = require("../models/Speciality.js");


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-specialities
const addSpecialities = async (req, res, next) => {

    try {
        // todo authorization part 

        const specialities = req.body;
        // data validation loop
        if(!specialities || !Array.isArray(specialities) || specialities.length === 0) {
            return res.status(400).json({ message: 'please prived a valid array of specilities'});
        }

        for(const speciality of specialities) {
            console.log(speciality);
        }
        // end of the validation loop phase...

        const addedSpecialities = new Array();
        for(const speciality of specialities) {
            const newSpeciality = new Speciality(speciality);
            addedSpecialities.push(await newSpeciality.save());
        }

        return res.status(200).json({message: 'speciality added sucessfully', addedSpecialities});

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
    
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-specialities/:enterpriseId
const getAllSpecialities = async (req, res, next) => {
    try {
        const enterpriseId = req.params['enterpriseId'];
        const specialites = await Speciality.find({ enterpriseId });
        return res.status(200).json({ specialites });
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-speciality/:specialityId
const updateSpecialityById = async (req, res, next) => {
    try {
        const specialityId = req.params['specialityId'];
        const speciality = req.body;

        await Speciality.findByIdAndUpdate(specialityId, speciality);

        res.status(200).json({ message: `speciality with id ${specialityId} updated successfully...`});

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-speciality/:specialityId
const deleteSpecialityById = async (req, res, next) => {
    try {

        const specialityId = req.params['specialityId'];

        const { acknowledged, deletedCount } = await Speciality.deleteOne({ '_id': specialityId });
        
        if(acknowledged === true && deletedCount > 0) {
            return res.status(201).json({message: `speciality with id ${specialityId} deleted successfully`});
        } else {
            return res.status(400).json({message: `speciality with id ${specialityId} does not deleted ${ deletedCount === 0 && 'becouse it does not exist in our database'}`});
        }

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};


module.exports = { addSpecialities, getAllSpecialities, updateSpecialityById, deleteSpecialityById };