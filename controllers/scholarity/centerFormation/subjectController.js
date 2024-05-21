/* const { CenterScholarityConfig } = require('../../../models/scholarity/centerFormation/ScholarityConfig');



module.exports = {
    async getScholarityCenter(req, res) {
        try {
            const user = req.user;
            let scholarityConfigId;
            let config;

            if (user) { // check for the user role
                if (!req.query.scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId is required' });
                }
                console.log(user.ownedFacilities)
                //check if the scholarityConfigId exists in one of the user.ownedfacilities.schoolarityConfigId
                // const ownedFacility = user.ownedFacilities.find(facility => facility.scholarityConfigId === req.query.scholarityConfigId);
                // if (!ownedFacility) {
                //     return res.status(400).json({ message: 'You are not authorized to access this ressoruce' });
                // }
                scholarityConfigId = req.query.scholarityConfigId;
            } else {
                scholarityConfigId = user.facilityInfo.scholarityConfigId;
                if (!scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId not found' });
                }
            }

            if (req.query.populate == 'true') {
                //populate config.domaines
                config = await CenterScholarityConfig.findById(scholarityConfigId)
            }
            else {
                config = await CenterScholarityConfig.findById(scholarityConfigId);
            }

            if (!config) {
                return res.status(400).json({ message: 'Scholarity config not found' });
            }
            return res.status(200).json({ message: 'Scholarity config found', config });
        } catch (error) {
            return res.status(500).json(error.message);
        }
    },
    async deleteScholarityCenter(req, res) {
      const { scholarityConfigId } = req.params;
      try {
        const scholarity = await CenterScholarityConfig.findById(scholarityConfigId);
        await scholarity.deleteOne();
        res.status(200).json({ message: "Scholarity supprimé avec succès" });
      } catch (error) {

        console.log(error);
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
}

 */