const Parcours = require('../../models/scholarity/faculty/Parcours');
const ScholarityConfigModels = require('../../models/scholarity/ScholarityConfig');
const Speciality = require('../../models/scholarity/faculty/Speciality');





module.exports = {
    //associating a levelAndFiliere to a speciality
    //req.body = {specialityId,levelAndFiliereId}
    async CreateParcours(req, res) {
       const  parcoursArray = req.body; // Assuming the request body is an array of parcours objects
       let parcoursToAdd = [];
        try {
            const user = req.user;
            let scholarityConfigId;

            if (user.role === 'company-admin') {
                if (!req.query.scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId is required' });
                }
                scholarityConfigId = req.query.scholarityConfigId;
            } else {
                scholarityConfigId = user.scholarityConfigId;
            }


            //check if the scholarityConfigId is valid
            const scholarityConfig = await ScholarityConfigModels.ScholarityConfig.findOne({ _id: scholarityConfigId });
            if (!scholarityConfig) {
                return res.status(400).json({ message: 'scholarityConfigId is not valid' });
            }

        for(const par in parcoursArray) {
            //check if the specialityId is valid
            const speciality = await Speciality.findOne({ _id: parcoursArray[par].speciality });
            if (!speciality) {
                return res.status(400).json({ message: 'specialityId is not valid' });
            }

            //for each parcours object, create a new parcours
            let newParcours = await Parcours.create({ ...parcoursArray[par], scholarityConfigId });

            //update the speciality
            await Speciality.updateOne(
                { _id: parcoursArray[par].specialityId },
                { $push: { parcours: newParcours._id } }
            );

            //update the scholarityConfig
            await ScholarityConfigModels.ScholarityConfig.updateOne(
                { _id: scholarityConfigId },
                { $push: { parcours: newParcours._id } }
            );
            parcoursToAdd.push(newParcours);

        }
            return res.status(200).json({ message: 'Parcours created successfully', parcoursToAdd });
        

        } catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
}