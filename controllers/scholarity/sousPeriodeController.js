const ScholarityConfigModels = require('../../models/scholarity/ScholarityConfig');
const SousPeriode = require('../../models/scholarity/faculty/SousPeriode');





module.exports = {
    async CreateSousPeriode(req, res) {
        const sp = req.body; // Assuming the request body is an array of sp objects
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

            //for each sp object, create a new sp
            let newSp = await SousPeriode.create({ ...sp, scholarityConfigId });

            //update the scholarityConfig
            await ScholarityConfigModels.ScholarityConfig.updateOne(
                { _id: scholarityConfigId },
                { $push: { sousPeriodes: newSp._id } }
            );

            return res.status(200).json({ message: 'Sous periode created successfully', newSp });
            
            

        } catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
}