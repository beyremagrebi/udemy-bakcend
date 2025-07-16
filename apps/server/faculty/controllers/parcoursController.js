const Parcours = require("../models/Parcours.js");
const {
  UniversityScholarityConfig,
} = require("../../global/models/ScholarityConfig.js");
const Speciality = require("../models/Speciality.js");
const Tronc = require("../models/Tronc.js");
const LevelAndFiliere = require("../models/Niveau.js");
const { comparerSansEspacesEtCases } = require("../../utils/nameCheck.js");
const Filiere = require("../models/Filiere.js");
const fs = require("fs");
const path = require("path");
const { moveFile, moveFileToMultipleDestinations, removeFileFromMultipleDestinations, removeFile } = require("../../utils/fileManager.js");
const mongoose = require('mongoose');
const User = require("../../global/models/User.js");
const { json } = require("body-parser");
module.exports = {

  async CreateParcours(req, res) {
    const parcoursArray = req.body;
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

      // Check if the scholarityConfigId is valid
      const scholarityConfig = await UniversityScholarityConfig.findById(
        scholarityConfigId
      );
      if (!scholarityConfig) {
        return res.status(400).json({ message: "scholarityConfigId is not valid" });
      }

      const existingParcours = await Parcours.find({ scholarityConfigId });
      const existingParcoursNames = existingParcours.map((p) => p.parcourName);

      for (const par of parcoursArray) {
        // Validate the specialities array
        const validSpecialities = [];
        for (const specialityId of par.speciality) {
          const speciality = await Speciality.findById(specialityId);
          if (!speciality) {
            return res.status(400).json({ message: "Invalid specialityId" });
          }
          validSpecialities.push(speciality);
        }

        // Check if the troncId is valid
        let tronc;
        if (par.tronc) {
          tronc = await Tronc.findById(par.tronc);
          if (!tronc) {
            return res.status(400).json({ message: "Invalid troncId" });
          }
        }

        // Validate and process niveaux
        for (const levelId of par.niveaux) {
          const levelAndFiliere = await LevelAndFiliere.findById(levelId);
          if (!levelAndFiliere) {
            return res.status(400).json({ message: "Invalid niveauId" });
          }

          const isDuplicated = validSpecialities.some((speciality) =>
            comparerSansEspacesEtCases(speciality.name, existingParcoursNames)
          );

          if (
            isDuplicated &&
            existingParcours.some(
              (pa) =>
                pa.niveau.toString() === levelAndFiliere._id.toString() &&
                pa.speciality.some((s) =>
                  validSpecialities.map((v) => v._id.toString()).includes(s.toString())
                )
            )
          ) {
            return res.status(400).json({
              message: `Le nom du parcours "${levelAndFiliere.name} - ${validSpecialities
                .map((s) => s.name)
                .join(", ")}" existe déjà, merci de saisir un autre nom.`,
            });
          }

          levelsIds.push(levelAndFiliere._id);

          // Create the parcours
          const newParcours = await Parcours.create({
            name: `${levelAndFiliere.name} - ${validSpecialities
              .map((s) => s.name)
              .join(", ")}`,
            parcourName: validSpecialities.map((s) => s.name).join(", "),
            speciality: validSpecialities.map((s) => s._id),
            tronc: tronc ? tronc._id : null,
            niveau: levelAndFiliere._id,
            scholarityConfigId,
          });

          // Update specialities
          for (const speciality of validSpecialities) {
            await Speciality.updateOne(
              { _id: speciality._id },
              { $push: { parcours: newParcours._id } }
            );
          }

          // Update tronc
          if (tronc) {
            await Tronc.updateOne(
              { _id: tronc._id },
              { $push: { parcours: newParcours._id } }
            );
          }

          // Update niveaux
          await LevelAndFiliere.updateOne(
            { _id: levelAndFiliere._id },
            { $push: { parcours: newParcours._id } }
          );

          // Update scholarityConfig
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
    const { page, limit, niveauRange, parcours,niveauId } = req.query; // Default values for pagination

    try {
      // Build the filter object
      let filter = { scholarityConfigId };
      if (parcours) filter.name = { $regex: new RegExp(parcours, 'i') }; // Filter by parcous name
      if (niveauId) filter.niveau = niveauId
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
      let groupedParcours = Object.entries(parcoursByDynamicPart).map(
        ([dynamicPart, parcours]) => ({
          name: dynamicPart,
          parcours: parcours.map((p) => ({ ...p.toObject() })),
          niveauCount: new Set(parcours.map(p => p.niveau?._id?.toString())).size
        })
      );
      if (niveauRange) {
        groupedParcours = groupedParcours.filter(group => {
            const count = group.niveauCount;
            switch(niveauRange) {
                case '1-2':
                    return count >= 1 && count <= 2;
                case '3-5':
                    return count >= 3 && count <= 5;
                case '>5':
                    return count > 5;
                default:
                    return true;
            }
        });
    }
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
      const parcours = await Parcours.findById(parcoursId).populate("niveau");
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
    const { id } = req.params;

    try {
      const parcour = await Parcours.findById(id);

      if (!parcour) {
        return res.status(404).json({ message: "Parcour not found" });
      }

      const otherParcours = await Parcours.find({
        scholarityConfigId: parcour.scholarityConfigId,
      });

      const oldSpecialities = await Speciality.find({ _id: { $in: parcour.speciality || [] } });
      const oldTronc = await Tronc.findById(parcour.tronc);
      const oldLevel = await LevelAndFiliere.findById(parcour.niveau);

      const isSpecialitiesUpdated =
        req.body.speciality &&
        JSON.stringify(req.body.speciality) !== JSON.stringify(parcour.speciality);

      const isTroncUpdated = req.body.tronc && req.body.tronc !== parcour.tronc;
      const isLevelUpdated = req.body.niveau && req.body.niveau !== parcour.niveau;

      let newSpecialities = [];
      let newTronc;
      let newLevel;

      if (isSpecialitiesUpdated) {
        oldSpecialities.forEach((oldSpeciality) => {
          oldSpeciality.parcours.pull(parcour._id);
        });

        newSpecialities = await Speciality.find({ _id: { $in: req.body.speciality } });

        if (newSpecialities.length !== req.body.speciality.length) {
          return res.status(404).json({ message: "One or more Specialities not found" });
        }

        newSpecialities.forEach((newSpeciality) => {
          newSpeciality.parcours.push(parcour._id);
        });

        parcour.speciality = req.body.speciality;
      }

      if (isTroncUpdated) {
        oldTronc && oldTronc.parcours.pull(parcour._id);

        newTronc = await Tronc.findById(req.body.tronc);

        if (!newTronc) {
          return res.status(404).json({ message: "The new Tronc not found" });
        }

        newTronc.parcours.push(parcour._id);
        parcour.tronc = newTronc._id;
      }

      if (isLevelUpdated) {
        oldLevel && oldLevel.parcours.pull(parcour._id);

        newLevel = await LevelAndFiliere.findById(req.body.niveau);

        if (!newLevel) {
          return res.status(404).json({ message: "The new level is not found" });
        }

        newLevel.parcours.push(parcour._id);
        parcour.niveau = newLevel._id;
      }

      let newName;

      if (isSpecialitiesUpdated && isLevelUpdated) {
        newName = `${newLevel.name}- ${newSpecialities.map(s => s.name).join(", ")}`;
        parcour.name = newName;
        parcour.parcourName = newSpecialities.map(s => s.name).join(", ");
      } else if (isSpecialitiesUpdated && !isLevelUpdated) {
        newName = `${oldLevel.name}- ${newSpecialities.map(s => s.name).join(", ")}`;
        parcour.name = newName;
        parcour.parcourName = newSpecialities.map(s => s.name).join(", ");
      } else if (!isSpecialitiesUpdated && isLevelUpdated) {
        newName = `${newLevel.name}- ${oldSpecialities.map(s => s.name).join(", ")}`;
        parcour.name = newName;
      }

      const isDuplicateParcourNames = comparerSansEspacesEtCases(
        newName,
        otherParcours.map((p) => {
          if (p._id.toString() !== id) {
            return p.name;
          }
        })
      );

      if (isDuplicateParcourNames) {
        return res
          .status(400)
          .json({ message: `Le niveau "${newLevel.name}" existe déjà, merci de choisir un autre niveau` });
      }

      await Promise.all(oldSpecialities.map(s => s.save()));
      await Promise.all(newSpecialities.map(s => s.save()));
      oldTronc && oldTronc.save();
      newTronc && newTronc.save();
      oldLevel && oldLevel.save();
      newLevel && newLevel.save();



      res.status(200).json(parcour);
    } catch (error) {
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

      // Extract sousPeriodes from speciality and tronc
      const specialitySousPeriodes = parcours.speciality
        ? Array.isArray(parcours.speciality)
          ? parcours.speciality.flatMap((spec) => spec.sousPeriodes || [])
          : parcours.speciality.sousPeriodes || []
        : [];

      const troncSousPeriodes = parcours.tronc
        ? parcours.tronc.sousPeriodes || []
        : [];

      // Combine sousPeriodes and remove duplicates
      const allSousPeriodes = [
        ...specialitySousPeriodes,
        ...troncSousPeriodes,
      ].reduce((unique, item) => {
        const alreadyExists = unique.some(
          (existing) => existing._id.toString() === item._id.toString()
        );
        if (!alreadyExists) {
          unique.push(item);
        }
        return unique;
      }, []);

      // Return the unique sousPeriodes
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
  async addFileToPlanEtude(req, res) {
    let { ParcourIds } = req.body;
    const file = req.file;

    try {
      ParcourIds = JSON.parse(ParcourIds);
      if (!file) {
        return res.status(400).json({ message: "No file uploaded." });
      }

      // Ensure ParcourIds is an array
      if (!Array.isArray(ParcourIds) || ParcourIds.length === 0) {
        return res.status(400).json({ message: "No Parcour IDs provided." });
      }

      const updatedParcours = [];
      const destinations = [];

      const user = req.user; // Assuming req.user contains the authenticated user info

      if (!user || !user.enterprise) {
        return res.status(400).json({ message: "User enterprise information is missing." });
      }

      console.log(req.body);

      for (const ParcourId of ParcourIds) {
        if (!mongoose.Types.ObjectId.isValid(ParcourId)) {
          return res.status(400).json({ error: "Invalid Parcour ID format" });
        }

        const parcours = await Parcours.findById(ParcourId);
        if (!parcours) {
          return res.status(400).json({ error: "Invalid Parcour ID format" });
        }

        // Define the PlanEtude directory based on the enterprise of the user
        const parcourFolder = path.join(`Plan-etude-${ParcourId}`);
        destinations.push(parcourFolder);

        // If there is an existing file in PlanEtude, schedule it for removal
        if (parcours.PlanEtude) {
          console.log(parcours.PlanEtude)
          await removeFile(parcourFolder, parcours.PlanEtude, user)

        }

        // Update PlanEtude with the new file name
        parcours.PlanEtude = file.filename;
        await parcours.save();
        updatedParcours.push(parcours);
      }

      const sourcePath = path.join(process.env.UPLOADS_FOLDER, file.filename);



      // Move the new file to the destination folders
      await moveFileToMultipleDestinations(sourcePath, destinations, user, file.filename);

      if (updatedParcours.length === 0) {
        return res.status(404).json({ message: "No Parcours found or updated." });
      }

      res.status(200).json({
        message: "File added to PlanEtude for the provided Parcours successfully.",
        data: updatedParcours,
      });
    } catch (error) {
      console.error("Error updating PlanEtude:", error);
      res.status(500).json({
        message: "An error occurred while updating PlanEtude.",
        error,
      });
    }
  },



  async downloadPlanEtudeFile(req, res) {
    try {
      const { ParcourId } = req.params;
      const user = req.user;

      // Validate ParcourId
      if (!mongoose.Types.ObjectId.isValid(ParcourId)) {
        return res.status(400).json({ message: "Invalid Parcour ID format." });
      }

      // Find the Parcour record
      const parcours = await Parcours.findById(ParcourId);
      if (!parcours || !parcours.PlanEtude) {
        return res.status(404).json({ message: "PlanEtude file not found for the given Parcour." });
      }


      // Construct the file path dynamically
      const parcourFolder = `Plan-etude-${ParcourId}`;
      const basePath = path.join(
        process.env.UPLOADS_FOLDER,
        `enterprise-${user.facilityInfo.enterpriseId}`,
        "storage",
        parcourFolder
      );
      const filePath = path.join(basePath, parcours.PlanEtude); // Append the file name


      // Check if the file exists
      if (!fs.existsSync(filePath)) {
        console.error("File does not exist:", filePath);
        return res.status(404).json({
          message: "File not found on the server. It may have been moved or deleted.",
        });
      }

      // Send the file for download
      res.download(filePath, (err) => {
        if (err) {
          console.error("Error sending file:", err);
          res.status(500).json({ message });
        }
      });
    } catch (error) {
      console.error("Error downloading PlanEtude file:", error);
      res.status(500).json({
        message,
        error,
      });
    }
  },


  async downloadPlanEtudeFileForStudent(req, res) {

    const user = req.user;
    const { StudentId } = req.params;
    try {

      if (!mongoose.Types.ObjectId.isValid(StudentId)) {
        return res.status(400).json({ message: "Invalid StudentId ID format." });
      }


      const student = await User.findById(StudentId);

      const ParcourId = student.parcour._id
      console.log(ParcourId)
      // Validate ParcourId
      if (!mongoose.Types.ObjectId.isValid(ParcourId)) {
        return res.status(400).json({ message: "Invalid Parcour ID format." });
      }

      // Find the Parcour record
      const parcours = await Parcours.findById(ParcourId);
      if (!parcours || !parcours.PlanEtude) {
        return res.status(404).json({ message: "PlanEtude file not found for the given Parcour." });
      }


      // Construct the file path dynamically
      const parcourFolder = `Plan-etude-${ParcourId}`;
      const basePath = path.join(
        process.env.UPLOADS_FOLDER,
        `enterprise-${user.facilityInfo.enterpriseId}`,
        "storage",
        parcourFolder
      );
      const filePath = path.join(basePath, parcours.PlanEtude); // Append the file name


      // Check if the file exists
      if (!fs.existsSync(filePath)) {
        console.error("File does not exist:", filePath);
        return res.status(404).json({
          message: "File not found on the server. It may have been moved or deleted.",
        });
      }

      // Send the file for download
      res.download(filePath, (err) => {
        if (err) {
          console.error("Error sending file:", err);
          res.status(500).json({ message });
        }
      });
    } catch (error) {
      console.error("Error downloading PlanEtude file:", error);
      res.status(500).json({
        message,
        error,
      });
    }
  }





};
''