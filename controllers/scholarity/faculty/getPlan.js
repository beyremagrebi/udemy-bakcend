const Parcours = require("../../../models/scholarity/faculty/Parcours.js");

module.exports = {
    async GetPlan(req, res) {
        const { scholarityConfigId } = req.params;
        try {
            const parcours = await Parcours.find({ scholarityConfigId })
              .populate({
                path: "speciality",
                populate: [
                  {
                    path: "sousPeriodes",
                    populate: [{ path: "modules" }],
                  },
                ],
              })
              .populate({
                path: "modules",
                populate: [
                    { path: "sousPeriode" },
                    { path: "subjects" }
                ],
              })
              .populate({
                path: "niveau",
                populate: [
                  {
                    path: "filiere",
                    populate: [
                      { path: "departement", populate: [{ path: "domaine" }] },
                      { path: "formation" },
                    ],
                  },
                ],
              });
            
    
            // Separate parcours with "Tronc commun" from others
            const troncCommunParcours = parcours.filter(p => p.name.includes("Tronc commun"));
            const otherParcours = parcours.filter(p => !p.name.includes("Tronc commun"));
    
            // Group other parcours by dynamic part of their name
            const parcoursByDynamicPart = {};
            otherParcours.forEach(p => {
                const dynamicPart = p.name.substring(4); // Assuming "Tronc commun" has 4 characters
                if (!parcoursByDynamicPart[dynamicPart]) {
                    parcoursByDynamicPart[dynamicPart] = [];
                }
                parcoursByDynamicPart[dynamicPart].push(p);
            });
    
            // Construct response object
            const response = Object.entries(parcoursByDynamicPart).map(([dynamicPart, parcours]) => ({
                name: dynamicPart,
                parcours: [ ...troncCommunParcours.map(p => ({ ...p.toObject() })), ...parcours.map(p => ({ ...p.toObject() })) ],
               
            }));
          /*    // Construct response object
        const response = Object.entries(parcoursByDynamicPart).map(([dynamicPart, parcours]) => ({
            name: dynamicPart,
            parcours: parcours.map(p => ({ ...p.toObject() })),
            troncCommun: troncCommunParcours.map(p => ({ ...p.toObject() })),
        })); */
    
            res.status(200).json(response);
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal Server Error' });
        }
    },
};
