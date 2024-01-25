const Speciality = require('../../models/scholarity/faculty/Speciality');
const ScholarityConfigModels = require('../../models/scholarity/ScholarityConfig');
const SousPeriode = require('../../models/scholarity/faculty/SousPeriode');


module.exports = {
    async CreateSpecialities(req, res) {

        const specialities = req.body; // Assuming the request body is an array of speciality objects
      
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
            const existingDepatementName = new Set(
                (await Speciality.find({ scholarityConfigId })).map((speciality) => speciality.name.toLowerCase())
            );
    

            const specialitiesToInsert = [];
            for (const speciality of specialities) {

                const sp = await SousPeriode.find({ _id: {$in: speciality.sousPeriodes} });
                
                if(existingDepatementName.has(speciality.name.toLowerCase())){
                    return res.status(400).json({ message: `Le nom de la specialité existe dejà :${speciality.name}, merci de saisir un autre nom !` });
                }
    
                const newSpeciality = new Speciality({
                    name: speciality.name,
                    domaine: speciality.domaine,
                    scholarityConfigId: scholarityConfigId,
                    sousPeriodes : sp
                });

                specialitiesToInsert.push(newSpeciality);

                if (sp.length > 0) {
                    sp.forEach(async (sousPeriode) => {
                        sousPeriode.specialities.push(newSpeciality._id);
                       await sousPeriode.save();
                    });
                }
           
            }
            //update the scholarityConfig
            const newSpecialities = await Speciality.insertMany(specialitiesToInsert);
            await ScholarityConfigModels.ScholarityConfig.updateOne(
                { _id: scholarityConfigId },
                { $push: { specialities: newSpecialities.map((speciality) => speciality._id) } }
            );


            return res.status(200).json({ message: 'Specialities created successfully', newSpecialities });
        } catch (error) {
            return res.status(500).json({ message: error.message });
        }
        
    }
}