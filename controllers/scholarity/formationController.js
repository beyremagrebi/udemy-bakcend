const Formation = require('../../models/scholarity/faculty/Formation');
const ScholarityConfigModels = require('../../models/scholarity/ScholarityConfig');


module.exports = {
 async createFormation(req, res) {
        const formations = req.body; // Assuming the request body is an array of formation objects
    
        try {
            const user = req.user;
            let scholarityConfigId;
            let savedFormations;
    
            if (user.role === 'company-admin') {
                if (!req.query.scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId is required' });
                }
                scholarityConfigId = req.query.scholarityConfigId;
                const existingFormationName = new Set(
                    (await Formation.find({ scholarityConfigId })).map((formation) => formation.name.toLowerCase())
                );
        
                const formationsToInsert = [];
                for (const formation of formations) {
                    
                    if(existingFormationName.has(formation.name.toLowerCase())){
                        return res.status(400).json({ message: `Le nom de la formation existe dejà :${formation.name}, merci de saisir un autre nom !` });
                    }
        
                    const newFormation = new Formation({
                        name: formation.name,
                        nbrNiveaux: formation.nbrNiveaux,
                        scholarityConfigId: scholarityConfigId,
                    });
        
                    formationsToInsert.push(newFormation);
                    existingFormationName.add(formation.name);
                }
                // Insert formations into the database
                savedFormations = await Formation.insertMany(formationsToInsert);
                //update the scholarityConfig
                ScholarityConfigModels.UniversityScholarityConfig.updateOne(
                    { _id: scholarityConfigId },
                    { $push: { formations: savedFormations.map((formation) => formation._id) } }
                );
            } else {
                return res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
            }
            
            res.status(200).json({ message: 'Formations ajoutés avec succès', savedFormations });
            
        } catch (error) {
            res.status(500).json({ message: "Internal server error", error: error.message });
        }
        
    },

    async getAllFormation(req, res) {
        const { scholarityConfigId } = req.params;
        try {
            // Retrieve all formations with the specified
            const formations = await Formation.find({ scholarityConfigId });
            res.status(200).json({ formations });
        } catch (error) {
            res.status(500).json({ error });
        }
    },

    async getOneFormation(req, res) {
        try {
            const { formationId } = req.params;
            const formation = await Formation.find({ _id: formationId });
            res.status(200).json({ formation });        
        } catch (error) {
            res.status(500).json({ message: "Internal server error", error: error.message });

        }
    }

}