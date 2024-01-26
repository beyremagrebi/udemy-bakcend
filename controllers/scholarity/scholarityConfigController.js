const {UniversityScholarityConfig}  = require('../../models/scholarity/ScholarityConfig.js');



module.exports = {
    async getScholarity(req, res) {
        try {
            const user = req.user;
            let scholarityConfigId;
            if (user.role === 'company-admin') {
                if (!req.query.scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId is required' });
                }
                console.log(user.ownedFacilities)
                //check if the scholarityConfigId exists in one of the user.ownedfacilities.schoolarityConfigId
                const ownedFacility = user.ownedFacilities.find(facility => facility.scholarityConfigId === req.query.scholarityConfigId);
                if (!ownedFacility) {
                    return res.status(400).json({ message: 'You are not authorized to access this ressoruce' });
                }
                scholarityConfigId = req.query.scholarityConfigId;
            } else {
                scholarityConfigId = user.facilityInfo.scholarityConfigId;
                if (!scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId not found' });
                }
            }
                        //populate config.domaines
            const config = await UniversityScholarityConfig.findById(scholarityConfigId).populate("domaines");
            
            
            if (!config) {
                return res.status(400).json({ message: 'Scholarity config not found' });
            }
            return res.status(200).json({ message: 'Scholarity config found', config });
        } catch (error) {
            return res.status(500).json(error.message);
        }
    }   
}