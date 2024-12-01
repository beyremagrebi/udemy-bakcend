const Parcours = require("../models/Parcours.js");
const {
  UniversityScholarityConfig,
} = require("../../global/models/ScholarityConfig.js");
const Speciality = require("../models/Speciality.js");
const Tronc = require("../models/Tronc.js");
const LevelAndFiliere = require("../models/Niveau.js");
const { comparerSansEspacesEtCases } = require("../../utils/nameCheck.js");
const Filiere = require("../models/Filiere.js");

module.exports = {

  async CreateParcours(req, res) {
    const parcoursArray = req.body; // Assuming the request body is an array of parcours objects
    let parcoursToAdd = [];
    let levelsIds = [];
    try {
      const user = req.user;
      let scholarityConfigId;

      if (user) {
        if (!req.query.scholarityConfigId) {
          return res
            .status(400)
            .json({ message: "scholarityConfigId is required" });
        }
        scholarityConfigId = req.query.scholarityConfigId;
      } else {
        scholarityConfigId = user.scholarityConfigId;
      }

      //check if the scholarityConfigId is valid
      const scholarityConfig = await UniversityScholarityConfig.findById(
        scholarityConfigId
      );
      if (!scholarityConfig) {
        return res
          .status(400)
          .json({ message: "scholarityConfigId is not valid" });
      }
      const otherParcoursNames = (
        await Parcours.find({ scholarityConfigId })
      ).map((p) => p.parcourName);
      const otherParcours = await Parcours.find({ scholarityConfigId });
      for (const par in parcoursArray) {
        //check if the specialityId is valid
        const speciality = await Speciality.findOne({
          _id: parcoursArray[par].speciality,
        });
        if (!speciality) {
          return res.status(400).json({ message: "specialityId is not valid" });
        }

        //check if the troncId is valid
        let tronc;
        if (parcoursArray[par].tronc) {
          tronc = await Tronc.findOne({ _id: parcoursArray[par].tronc });
          if (!tronc) {
            return res.status(400).json({ message: "troncId is not valid" });
          }
        }
        //check valid levels in parcoursArray[par].niveaux

        for (const level in parcoursArray[par].niveaux) {
          //check if specialityId is valid
          const speciality = await Speciality.findOne({
            _id: parcoursArray[par].speciality,
          });
          if (!speciality) {
            return res.status(400).json({ message: "niveauId is not valid" });
          }
          const levelAndFiliere = await LevelAndFiliere.findOne({
            _id: parcoursArray[par].niveaux[level],
          });
          if (!levelAndFiliere) {
            return res.status(400).json({ message: "niveauId is not valid" });
          }
          const isDublicated = comparerSansEspacesEtCases(
            speciality.name,
            otherParcoursNames
          );
          for (const pa of otherParcours) {
            if (
              isDublicated &&
              levelAndFiliere._id.toString() === pa.niveau.toString()
            ) {
              return res
                .status(400)
                .json({
                  message: `Le nom du parcours "${levelAndFiliere.name}- ${speciality.name}" existe dejà, merci de saisir un autre nom`,
                });
            }
          }

          levelsIds.push(levelAndFiliere._id);
          //for each parcours object, create a new parcours
          let newParcours = await Parcours.create({
            name: `${levelAndFiliere.name}- ${speciality.name}`,
            parcourName: speciality.name,
            speciality: speciality._id,
            tronc: tronc ? tronc._id : null,
            niveau: levelAndFiliere._id,
            scholarityConfigId: scholarityConfigId,
          });
          //update the speciality
          await Speciality.updateOne(
            { _id: speciality._id },
            { $push: { parcours: newParcours._id } }
          );
          if (tronc) {
            await Tronc.updateOne(
              { _id: tronc._id },
              { $push: { parcours: newParcours._id } }
            );
          }
          await LevelAndFiliere.updateOne(
            { _id: levelAndFiliere._id },
            { $push: { parcours: newParcours._id } }
          );
          //update the scholarityConfig
          scholarityConfig.parcours.push(newParcours);
          await scholarityConfig.save();
          parcoursToAdd.push(newParcours);
        }
      }
      return res
        .status(200)
        .json({ message: "Parcours created successfully", parcoursToAdd });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  },
  async getAllParcours(req, res) {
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
        },)
        .populate({
          path: "tronc",
          populate: [
            {
              path: "sousPeriodes",
              populate: [{ path: "modules" }],
            },
          ],
        },)
        .populate({
          path: "modules",
          populate: [{ path: "sousPeriode" }],
        })
        .populate("niveau");
      res.status(200).json(parcours);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getAllParcoursPagination(req, res) {
    const { scholarityConfigId } = req.params;
    const { page, limit } = req.pagination;

    try {
      const parcours = await Parcours.find({ scholarityConfigId })
        .populate({
          path: 'speciality',
          populate: [{ path: 'sousPeriodes', populate: [{ path: 'modules' }] }],
        })
        .populate({
          path: 'tronc',
          populate: [{ path: 'sousPeriodes', populate: [{ path: 'modules' }] }],
        })
        .populate({
          path: 'modules',
          populate: [{ path: 'sousPeriode' }],
        })
        .populate('niveau')
        .skip((page - 1) * limit)
        .limit(limit);

      // Get total count for pagination info
      const totalParcours = await Parcours.countDocuments({ scholarityConfigId });

      res.status(200).json({
        data: parcours,
        totalPages: Math.ceil(totalParcours / limit),
        currentPage: page,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  },

  async GetAllParcoursByFiltragePagination(req, res) {
    const { scholarityConfigId } = req.params;
    const { page, limit, niveau, parcours } = req.query; // Default values for pagination

    try {
      // Build the filter object
      let filter = { scholarityConfigId };
      if (niveau) filter.niveau = niveau; // Filter by niveau
      if (parcours) filter.name = { $regex: new RegExp(parcours, 'i') }; // Filter by parcous name

      // Fetching filtered Parcours with pagination
      let parcoursData = await Parcours.find(filter)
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
          path: "tronc",
          populate: [
            {
              path: "sousPeriodes",
              populate: [{ path: "modules" }],
            },
          ],
        })
        .populate({
          path: "modules",
          populate: [{ path: "sousPeriode" }],
        })
        .populate({
          path: "niveau",
          populate: [{ path: "sousPeriodes" }],
        })

      // Grouping Parcours by the dynamic part of their name
      const parcoursByDynamicPart = {};
      parcoursData.forEach((p) => {
        const dynamicPart = p.name.substring(4); // Assuming "Tronc commun" has 4 characters
        if (!parcoursByDynamicPart[dynamicPart]) {
          parcoursByDynamicPart[dynamicPart] = [];
        }
        parcoursByDynamicPart[dynamicPart].push(p);
      });

      // Convert grouped data to an array and apply pagination
      const groupedParcours = Object.entries(parcoursByDynamicPart).map(
        ([dynamicPart, parcours]) => ({
          name: dynamicPart,
          parcours: parcours.map((p) => ({ ...p.toObject() })),
        })
      );

      // Calculate start and end indices for pagination
      const startIndex = (page - 1) * limit;
      const endIndex = page * limit;

      // Slice the groupedParcours array based on pagination
      const paginatedParcours = groupedParcours.slice(startIndex, endIndex);

      // Fetch total count of Parcours
      const totalParcours = groupedParcours.length;

      // Return paginated response
      res.status(200).json({
        data: paginatedParcours,
        totalPages: Math.ceil(totalParcours / limit),
        currentPage: page,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
  /* async GetAllParcoursByFiltragePagination(req, res) {
     const { scholarityConfigId } = req.params;
     const { filiere, page = 1, limit = 10 } = req.query; // Add 'filiere' filter from the query
 
     try {
         // Build the filter object
         let filter = { scholarityConfigId };
 
         if (filiere) {
           const filiereData = await Filiere.findById(filiere).populate("niveaux");
           if (filiereData && filiereData.niveaux.length > 0) {
               const niveauxIds = filiereData.niveaux.map(niveau => niveau._id);
               console.log("Niveau IDs for filtering:", niveauxIds);  // Add this for debugging
               filter["niveau"] = { $in: niveauxIds }; // Filter Parcours by Niveaux IDs
           } else {
               return res.status(200).json({
                   data: [],
                   totalPages: 0,
                   currentPage: page,
               });
           }
       }
 
         // Fetching filtered Parcours with pagination
         let parcoursData = await Parcours.find(filter)
             .populate({
                 path: "niveau",
                 populate: {
                     path: "filiere", // Populate Filiere within Niveau
                 }
             })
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
                 path: "tronc",
                 populate: [
                     {
                         path: "sousPeriodes",
                         populate: [{ path: "modules" }],
                     },
                 ],
             })
             .populate({
                 path: "modules",
                 populate: [{ path: "sousPeriode" }],
             });
             console.log("Fetched Parcours Data:",filter, parcoursData);
         // Grouping Parcours by the dynamic part of their name
         const parcoursByDynamicPart = {};
         parcoursData.forEach((p) => {
             const dynamicPart = p.name.substring(4); // Assuming "Tronc commun" has 4 characters
             if (!parcoursByDynamicPart[dynamicPart]) {
                 parcoursByDynamicPart[dynamicPart] = [];
             }
             parcoursByDynamicPart[dynamicPart].push(p);
         });
 
         // Convert grouped data to an array and apply pagination
         const groupedParcours = Object.entries(parcoursByDynamicPart).map(
             ([dynamicPart, parcours]) => ({
                 name: dynamicPart,
                 parcours: parcours.map((p) => ({ ...p.toObject() })),
             })
         );
 
         // Calculate start and end indices for pagination
         const startIndex = (page - 1) * limit;
         const endIndex = page * limit;
 
         // Slice the groupedParcours array based on pagination
         const paginatedParcours = groupedParcours.slice(startIndex, endIndex);
 
         // Fetch total count of Parcours
         const totalParcours = groupedParcours.length;
 
         // Return paginated response
         res.status(200).json({
             data: paginatedParcours,
             totalPages: Math.ceil(totalParcours / limit),
             currentPage: page,
         });
     } catch (error) {
         console.log(error);
         res.status(500).json({ message: "Internal Server Error" });
     }
 }*/


  ,
  async GetAllParcoursByFiltrage(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      let parcours = await Parcours.find({ scholarityConfigId })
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
          path: "tronc",
          populate: [
            {
              path: "sousPeriodes",
              populate: [{ path: "modules" }],
            },
          ],
        },)
        .populate({
          path: "modules",
          populate: [{ path: "sousPeriode" }],
        })
        .populate("niveau");



      // Group other parcours by dynamic part of their name
      const parcoursByDynamicPart = {};
      parcours.forEach((p) => {
        const dynamicPart = p.name.substring(4); // Assuming "Tronc commun" has 4 characters
        if (!parcoursByDynamicPart[dynamicPart]) {
          parcoursByDynamicPart[dynamicPart] = [];
        }
        parcoursByDynamicPart[dynamicPart].push(p);
      });

      // Construct response object
      const response = Object.entries(parcoursByDynamicPart).map(
        ([dynamicPart, parcours]) => ({
          name: dynamicPart,
          parcours: parcours.map((p) => ({ ...p.toObject() })),

        })
      );

      res.status(200).json(response);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getOneParcours(req, res) {
    const { parcoursId } = req.params;
    try {
      const parcours = await Parcours.findById(parcoursId);
      if (!parcours)
        return res.status(404).json({ message: "Parcours non trouvé" });
      res.status(200).json(parcours);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getParcourByLevel(req, res) {
    const { levelId } = req.params;
    try {
      const level = await LevelAndFiliere.findById(levelId);
      if (!level) return res.status(404).json({ message: "Level not found" });
      const parcours = await Parcours.find({ niveau: levelId })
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
          path: "tronc",
          populate: [
            {
              path: "sousPeriodes",
              populate: [{ path: "modules" }],
            },
          ],
        })
        .populate({
          path: "modules",
          populate: [{ path: "sousPeriode" }],
        })
        .populate("niveau");
      res.status(200).json(parcours);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  /**
   * Updates a Parcour based on the provided request parameters and body.
   * @author Med Aziz Guennichi
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateParcour(req, res) {
    // Extracting the 'id' from request parameters
    const { id } = req.params;

    try {
      // Finding the existing Parcour by id
      const parcour = await Parcours.findById(id);

      // If Parcour is not found, return a 404 response
      if (!parcour) {
        return res.status(404).json({ message: "Parcour not found" });
      }
      const otherParcours = await Parcours.find({
        scholarityConfigId: parcour.scholarityConfigId,
      });

      // Fetching the old speciality and level related to the Parcour
      const oldSpeciality = await Speciality.findById(parcour.speciality);
      const oldTronc = await Tronc.findById(parcour.tronc);
      const oldLevel = await LevelAndFiliere.findById(parcour.niveau);

      // Checking if speciality and level are updated in the request body
      const isSpecialityUpdated =
        req.body.speciality && req.body.speciality !== parcour.speciality;
      const isTroncUpdated =
        req.body.tronc && req.body.tronc !== parcour.tronc;
      const isLevelUpdated =
        req.body.niveau && req.body.niveau !== parcour.niveau;

      // Variables to hold new speciality and level
      let newSpeciality;
      let newTronc;
      let newLevel;

      // Handling speciality update
      if (isSpecialityUpdated) {
        // Removing the Parcour from the old speciality's list
        oldSpeciality && oldSpeciality.parcours.pull(parcour._id);

        // Finding the new speciality by id
        newSpeciality = await Speciality.findById(req.body.speciality);

        // If new speciality is not found, return a 404 response
        if (!newSpeciality) {
          return res
            .status(404)
            .json({ message: "The new Speciality not found" });
        }

        // Adding the Parcour to the new speciality's list
        newSpeciality.parcours.push(parcour._id);

        // Saving changes to the old and new specialities
        parcour.speciality = newSpeciality._id;
      }
      if (isTroncUpdated) {
        // Removing the Parcour from the old tronc's list
        oldTronc && oldTronc.parcours.pull(parcour._id);

        // Finding the new tronc by id
        newTronc = await Tronc.findById(req.body.tronc);

        // If new tronc is not found, return a 404 response
        if (!newTronc) {
          return res
            .status(404)
            .json({ message: "The new Tronc not found" });
        }

        // Adding the Parcour to the new tronc's list
        newTronc.parcours.push(parcour._id);

        // Saving changes to the old and new specialities
        parcour.tronc = newTronc._id;
      }

      // Handling level update
      if (isLevelUpdated) {
        // Removing the Parcour from the old level's list
        oldLevel && oldLevel.parcours.pull(parcour._id);

        // Finding the new level by id
        newLevel = await LevelAndFiliere.findById(req.body.niveau);

        // If new level is not found, return a 404 response
        if (!newLevel) {
          return res
            .status(404)
            .json({ message: "The new level is not found" });
        }

        // Adding the Parcour to the new level's list
        newLevel.parcours.push(parcour._id);

        // Saving changes to the old and new levels
        await oldLevel.save();
        parcour.niveau = newLevel._id;
        await newLevel.save();
      }
      let newName;
      // Updating Parcour name based on speciality and level changes
      if (isSpecialityUpdated && isLevelUpdated) {
        parcour.name = `${newLevel.name}- ${newSpeciality.name}`;
        parcour.parcourName = `${newSpeciality.name}`;
        newName = `${newLevel.name}- ${newSpeciality.name}`;
      } else if (isSpecialityUpdated && !isLevelUpdated) {
        parcour.name = `${oldLevel.name}- ${newSpeciality.name}`;
        parcour.parcourName = `${newSpeciality.name}`;
        newName = `${oldLevel.name}- ${newSpeciality.name}`;
      } else if (!isSpecialityUpdated && isLevelUpdated) {
        parcour.name = `${newLevel.name}- ${oldSpeciality.name}`;
      }

      const isDublicateParcourNames = comparerSansEspacesEtCases(
        newName,
        otherParcours.map((p) => {
          if (p._id.toString() !== id) {
            return p.name;
          }
        })
      );
      if (isDublicateParcourNames) {
        return res
          .status(400)
          .json({
            message: `Le niveau "${newLevel.name}" existe dejà, merci de choisir un autre niveau`,
          });
      }

      oldSpeciality && oldSpeciality.save();
      newSpeciality && newSpeciality.save();

      oldTronc && oldTronc.save();
      newTronc && newTronc.save();
      // Saving the updated Parcour
      await parcour.save();

      // Sending a 200 response with the updated Parcour
      res.status(200).json(parcour);
    } catch (error) {
      // Logging the error and sending a 500 response in case of an error
      console.error(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async deleteParcour(req, res) {
    const { id } = req.params;
    try {
      const parcour = await Parcours.findById(id);
      if (!parcour)
        return res.status(404).json({ message: "Pacour not found" });
      const config = await UniversityScholarityConfig.findById(
        parcour.scholarityConfigId
      );
      config && config.parcours.pull(parcour._id);
      config && (await config.save());
      await parcour.deleteOne();
      res.status(200).json({ message: "Parcour deleted" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },

  async getSousPeriodByParcours(req, res) {
    const { parcoursId } = req.params;
    try {
      // Find the parcours by ID
      const parcours = await Parcours.findById(parcoursId)
        .populate({
          path: "speciality",
          populate: { path: "sousPeriodes" }, // Populate sousPeriodes under speciality
        })
        .populate({
          path: "tronc",
          populate: { path: "sousPeriodes" }, // Populate sousPeriodes under tronc
        });

      // If parcours is not found, return a 404 response
      if (!parcours) {
        return res.status(404).json({ message: "Parcours not found" });
      }

      // Extract sousPeriodes from the populated speciality and tronc
      const specialitySousPeriodes = parcours.speciality ? parcours.speciality.sousPeriodes : [];
      const troncSousPeriodes = parcours.tronc ? parcours.tronc.sousPeriodes : [];

      // Combine sousPeriodes from speciality and tronc if needed
      const allSousPeriodes = [...specialitySousPeriodes, ...troncSousPeriodes];

      // Return the sousPeriodes associated with the parcours
      res.status(200).json(allSousPeriodes);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getClassesByParcour(req, res) {
    const { parcoursId } = req.params;
    try {
      // Find the parcours by ID and populate the classes
      const parcours = await Parcours.findById(parcoursId).populate('classes');

      // If parcours is not found, return a 404 response
      if (!parcours) {
        return res.status(404).json({ message: "Parcours not found" });
      }

      // Return the classes associated with the parcours
      res.status(200).json(parcours.classes);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async GetPlanByUser(req, res) {
    const { userId, scholarityConfigId } = req.params;

    try {
      let parcours = await Parcours.find({
        scholarityConfigId,
        users: userId, // Filters Parcours where the user is associated
      })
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
          path: "tronc",
          populate: [
            {
              path: "sousPeriodes",
              populate: [{ path: "modules" }],
            },
          ],
        })
        .populate({
          path: "modules",
          populate: [{ path: "sousPeriode" }, { path: "subjects" }],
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

      // Group other parcours by the dynamic part of their name
      const parcoursByDynamicPart = {};
      parcours.forEach((p) => {
        const dynamicPart = p.name.substring(4); // Assuming "Tronc commun" has 4 characters
        if (!parcoursByDynamicPart[dynamicPart]) {
          parcoursByDynamicPart[dynamicPart] = [];
        }
        parcoursByDynamicPart[dynamicPart].push(p);
      });

      // Construct response object
      const response = Object.entries(parcoursByDynamicPart).map(
        ([dynamicPart, parcours]) => ({
          name: dynamicPart,
          parcours: parcours.map((p) => ({ ...p.toObject() })),
        })
      );

      res.status(200).json(response);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },

};
