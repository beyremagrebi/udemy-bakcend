const { default: mongoose } = require('mongoose');
const { UniversityScholarityConfig,CenterFormationConfig } = require('../../models/ScholarityConfig.js');



module.exports = {
    async getScholarity(req, res) {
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
                config = await UniversityScholarityConfig.findById(scholarityConfigId).populate({
                    path: "domaines",
                    populate: [
                        { path: "departements", select: "name" },
                    ]
                }).populate({
                    path: "departements",
                    populate: [
                        { path: "domaine", select: "name" },
                    ]
                }).populate({

                    path: "formations",
                    populate: [

                        { path: "filieres", select: "name" },
                    ]

                }).populate({
                    path: "filieres",
                    populate: [
                        { path: "departement", select: "name" },
                        { path: "formation", select: "name nbrNiveaux" },
                    ]
                }).populate({
                    path: "niveaux",
                    populate: [
                        { path: "filiere", select: "name" },
                    ]
                }).populate({
                    path: "parcours",
                    //puplate speciality and the sousPeriodes nested in parcours.speciality.sousPeriodes
                    populate:
                        [
                            {
                                path: "speciality",
                                select: "name sousPeriodes",
                                populate: [
                                    { path: "sousPeriodes", select: "name" }
                                ]
                            },
                            {
                                path: "tronc",
                                select: "name sousPeriodes",
                                populate: [
                                    { path: "sousPeriodes", select: "name" }
                                ]
                            },
                            //poulate niveau
                            {
                                path: "niveau",
                                select: "name level",
                            }
                        ]
                }).populate({
                    path: "specialities",
                    populate: [
                        { path: "parcours", select: "name" },
                        { path: "sousPeriodes", select: "name" },
                    ]
                }).populate({
                    //sousPeriodes
                    path: "sousPeriodes",
                    select: "name",
                    populate: [
                        { path: "specialities", select: "name" },
                        { path: "troncs", select: "name" },
                    ]
                });
            }
            else {
                config = await UniversityScholarityConfig.findById(scholarityConfigId);
            }

            if (!config) {
                return res.status(400).json({ message: 'Scholarity config not found' });
            }
            return res.status(200).json({ message: 'Scholarity config found', config });
        } catch (error) {
            return res.status(500).json(error.message);
        }
    },

    async getScholarityFilter(req, res) {
        try {
            const user = req.user;
            let scholarityConfigId;
            let config;
    
            // Determine scholarityConfigId based on user role
            if (user) {
                if (!req.query.scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId is required' });
                }
                scholarityConfigId = req.query.scholarityConfigId;
            } else {
                scholarityConfigId = user.facilityInfo.scholarityConfigId;
                if (!scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId not found' });
                }
            }
    
            // Fetch the config with all related fields
            config = await UniversityScholarityConfig.findById(scholarityConfigId)
                .populate({
                    path: "domaines",
                    select: "_id name"
                })
                .populate({
                    path: "departements",
                    select: "_id name"
                })
                .populate({
                    path: "formations",
                    select: "_id name"
                })
                .populate({
                    path: "filieres",
                    select: "_id name"
                })
                .populate({
                    path: "niveaux",
                    select: "_id name"
                })
                .populate({
                    path: "parcours",
                    select: "_id name"
                })
                .populate({
                    path: "specialities",
                    select: "_id name"
                })
                .populate({
                    path: "sousPeriodes",
                    select: "_id name"
                })
                .populate({
                    path: "modules",
                    select: "_id name"
                })
                .populate({
                    path: "subjects",
                    select: "_id name"
                });
    
            // Check if config exists
            if (!config) {
                return res.status(400).json({ message: 'Scholarity config not found' });
            }
    
            // Utility function to transform fields
            const transformFields = (items) => items.map(({ _id, name }) => ({
                value: _id,
                label: name
            }));
    
            // Create a response object
            const responseConfig = {};
    
            // Map requested fields to response based on query parameters
            const fieldsMapping = {
                domaine: 'domaines',
                departement: 'departements',
                formation: 'formations',
                filiere: 'filieres',
                niveau: 'niveaux',
                parcours: 'parcours',
                speciality: 'specialities',
                sousPeriode: 'sousPeriodes',
                module: 'modules',
                subject: 'subjects',
            };
    
            // Populate the responseConfig based on the query parameters
            Object.keys(fieldsMapping).forEach((key) => {
                if (req.query[key] && config[fieldsMapping[key]]) {
                    responseConfig[fieldsMapping[key]] = transformFields(config[fieldsMapping[key]]);
                }
            });
    
            // Return the response
            return res.status(200).json({ message: 'Scholarity config found', config: responseConfig });
        } catch (error) {
            return res.status(500).json(error.message);
        }
    }
    
    
    
    
    
,    
   
    async deleteScholarity(req, res) {
      const { scholarityConfigId } = req.params;
      try {
        const scholarity = await UniversityScholarityConfig.findById(scholarityConfigId);
        if (!scholarity) return res.status(404).json({ message: "Filière non trouvé" });
        await deleteFiliereParCascade(scholarity);
        await scholarity.deleteOne();
        res.status(200).json({ message: "Scholarity supprimé avec succès" });
      } catch (error) {

        console.log(error);
        res.status(500).json({ message: "Internal Server Error" });
      }
    },
// Center of Formation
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
                
                scholarityConfigId = req.query.scholarityConfigId;
            } else {
                scholarityConfigId = user.facilityInfo.scholarityConfigId;
                if (!scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId not found' });
                }
            }

            if (req.query.populate == 'true') {
             
                config = await CenterFormationConfig.findById(scholarityConfigId)
            }
            else {
                config = await CenterFormationConfig.findById(scholarityConfigId);
            }

            if (!config) {
                return res.status(400).json({ message: 'Scholarity config not found' });
            }
            return res.status(200).json({ message: 'Scholarity config found', config });
        } catch (error) {
            return res.status(500).json(error.message);
        }
    },
// Center of Formation
    async deleteScholarityCenter(req, res) {
        const { scholarityConfigId } = req.params;
        try {
          const scholarity = await CenterFormationConfig.findById(scholarityConfigId);
          if (!scholarity) return res.status(404).json({ message: "Filière non trouvé" });
          await deleteFiliereParCascade(scholarity);
          await scholarity.deleteOne();
          res.status(200).json({ message: "Scholarity supprimé avec succès" });
        } catch (error) {
  
          console.log(error);
          res.status(500).json({ message: "Internal Server Error" });
        }
      }
}
async function deleteFiliereParCascade(scholarity) {
  try {
    await mongoose.model("DomaineFaculty").deleteMany({_id:{$in:scholarity.domaines}}); 
  } catch (error) {
    console.log(error);
  }
}
