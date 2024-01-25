const Departement = require('../../models/scholarity/faculty/Departement');
const ScholarityConfigModels = require('../../models/scholarity/ScholarityConfig');
const Domaine = require('../../models/scholarity/faculty/Domaine');



module.exports = {
    async createDepartement(req, res) {
        const departments = req.body; // Assuming the request body is an array of department objects
        try {
            const user = req.user;
            let scholarityConfigId;

            if (user.role === 'company-admin') {
                if (!req.query.scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId is required' });
                }
                scholarityConfigId = req.query.scholarityConfigId;
                const existingDepatementName = new Set(
                    (await Departement.find({ scholarityConfigId })).map((departement) => departement.name.toLowerCase())
                );
        
                const departementsToInsert = [];
                for (const departement of departments) {
                    
                    if(existingDepatementName.has(departement.name.toLowerCase())){
                        return res.status(400).json({ message: `Le nom du departement existe dejà :${departement.name}, merci de saisir un autre nom !` });
                    }
        
                    const newDepartement = new Departement({
                        name: departement.name,
                        domaine: departement.domaine,
                        scholarityConfigId: scholarityConfigId,
                    });
                    //update the domaine
                    const domaine = await Domaine.findOne({ _id: departement.domaine });
                    if (!domaine) {
                        return res.status(400).json({ message: `Le domaine n'existe pas` });
                    }
                    domaine.departements.push(newDepartement._id);
                    await domaine.save();
                    
                    departementsToInsert.push(newDepartement);
                    existingDepatementName.add(departement.name);
                }
                // Insert departements into the database
                const savedDepartements = await Departement.insertMany(departementsToInsert);

                //update the domaine
               
                //update the scholarityConfig
                ScholarityConfigModels.UniversityScholarityConfig.updateOne(
                    { _id: scholarityConfigId },
                    { $push: { departements: savedDepartements.map((departement) => departement._id) } }
                );
               return  res.status(200).json({ message: 'Departements ajoutés avec succès', savedDepartements });

            } else {
                return  res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
            }
            
            
        } catch (error) {
            res.status(500).json({ message: "Internal server error", error: error.message });
        }
        
    },

    async getOneDepartement(req, res) {
        try {
            const { departementId } = req.params;
            const departement = await Departement.find({ _id: departementId });
            res.status(200).json({ departement });        
        } catch (error) {
            res.status(500).json({ message: "Internal server error", error: error.message });

        }
    },

    async getAllDepartement(req, res) {
        const { scholarityConfigId } = req.params;
        try {
            // Retrieve all departements with the specified facility ID
            const departements = await Departement.find({ scholarityConfigId })

            // Return the departements as a JSON response with a status code of 200
            res.status(200).json(departements);
        } catch (error) {
            console.log(error);

            // Return an error message as a JSON response with a status code of 500
            res.status(500).json({ message: 'Internal server error' });
        }
    }
}