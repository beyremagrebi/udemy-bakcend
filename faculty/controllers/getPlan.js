const Parcours = require("../models/Parcours.js");

module.exports = {
//   async GetPlan(req, res) {
//     const { scholarityConfigId } = req.params;
//     try {
//       let parcours = await Parcours.find({ scholarityConfigId })
//         .populate({
//           path: "speciality",
//           populate: [
//             {
//               path: "sousPeriodes",
//               populate: [{ path: "modules" }],
//             },
//           ],
//         })
//         .populate({
//           path: "tronc",
//           populate: [
//             {
//               path: "sousPeriodes",
//               populate: [{ path: "modules" }],
//             },
//           ],
//         })
//         .populate({
//           path: "modules",
//           populate: [{ path: "sousPeriode" }, { path: "subjects" }],
//         })
//         .populate({
//           path: "niveau",
//           populate: [
//             {
//               path: "filiere",
//               populate: [
//                 { path: "departement", populate: [{ path: "domaine" }] },
//                 { path: "formation" },
//               ],
//             },
//           ],
//         });

     

//       // Group other parcours by dynamic part of their name
//       const parcoursByDynamicPart = {};
//       parcours.forEach((p) => {
//         const dynamicPart = p.name.substring(4); // Assuming "Tronc commun" has 4 characters
//         if (!parcoursByDynamicPart[dynamicPart]) {
//           parcoursByDynamicPart[dynamicPart] = [];
//         }
//         parcoursByDynamicPart[dynamicPart].push(p);
//       });

//       // Construct response object
//       const response = Object.entries(parcoursByDynamicPart).map(
//         ([dynamicPart, parcours]) => ({
//           name: dynamicPart,
//           parcours: parcours.map(p => ({ ...p.toObject() })),
//         })
//       );
//       console.log(response)
      
//       res.status(200).json(response);
//     } catch (error) {
//       console.log(error);
//       res.status(500).json({ message: "Internal Server Error" });
//     }
//   },





async GetPlan(req, res) {
  const { scholarityConfigId } = req.params;
  try {
    let parcours = await Parcours.find({ scholarityConfigId })
      .populate({
        path: "speciality",
        populate: [
          {
            path: "sousPeriodes",
            populate: [{ path: "modules", populate: { path: "subjects" } }],
          },
        ],
      })
      .populate({
        path: "tronc",
        populate: [
          {
            path: "sousPeriodes",
            populate: [{ path: "modules", populate: { path: "subjects" } }],
          },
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

    const response = {
      troncCommun: [],
      specialite: [],
    };

    parcours.forEach((p) => {
      if (p.tronc) {
        const troncSousPeriodes = p.tronc.sousPeriodes.map((sousPeriode) => ({
          name: sousPeriode.name,
          modules: sousPeriode.modules.map((module) => ({
            name: module.name,
            subjects: module.subjects.map((subject) => ({
              name: subject.name,
              coefficient: subject.coefficient,
              credit: subject.credit,
            })),
          })),
        }));

        response.troncCommun.push({
          parcoursName: p.name,
          sousPeriodes: troncSousPeriodes,
        });
      }

      if (p.speciality) {
        p.speciality.forEach((speciality) => {
          const specialitySousPeriodes = speciality.sousPeriodes.map((sousPeriode) => ({
            name: sousPeriode.name,
            modules: sousPeriode.modules.map((module) => ({
              name: module.name,
              subjects: module.subjects.map((subject) => ({
                name: subject.name,
                coefficient: subject.coefficient,
                credit: subject.credit,
              })),
            })),
          }));

          response.specialite.push({
            specialityName: speciality.name,
            sousPeriodes: specialitySousPeriodes,
          });
        });
      }
    });

    console.log(response);
    res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching plan details:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

};


