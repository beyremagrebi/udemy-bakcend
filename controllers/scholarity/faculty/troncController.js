const Tronc = require("../../../models/scholarity/faculty/Tronc.js");
const {
  UniversityScholarityConfig,
} = require("../../../models/scholarity/ScholarityConfig.js");
const SousPeriode = require("../../../models/scholarity/faculty/SousPeriode.js");
const Departement = require("../../../models/scholarity/faculty/Departement.js");
const { comparerSansEspacesEtCases } = require("../../../utils/nameCheck.js");
const Parcours = require("../../../models/scholarity/faculty/Parcours.js");

module.exports = {
  async CreateTroncs(req, res) {
    const troncs = req.body; // Assuming the request body is an array of speciality objects*

    try {
      const user = req.user;
      let scholarityConfigId;
      const departementsToUpadate = [];

      if (user) {
        // check for the user role
        if (!req.query.scholarityConfigId) {
          return res
            .status(400)
            .json({ message: "scholarityConfigId is required" });
        }
        scholarityConfigId = req.query.scholarityConfigId;
      } else {
        scholarityConfigId = user.scholarityConfigId;
      }

      const troncsToInsert = [];
      for (const tronc of troncs) {
        const sp = await SousPeriode.find({
          _id: { $in: tronc.sousPeriodes },
        });
        if (sp.length !== tronc.sousPeriodes.length) {
          return res
            .status(400)
            .json({ message: `L'une des sous-periodes n'existe pas` });
        }

        const departement = await Departement.findById(tronc.departement);
        if (!departement) {
          return res
            .status(400)
            .json({ message: `Le departement n'existe pas` });
        }

        /* // Check if the speciality name already exists across all departments, excluding "Tronc commun"
        const existingSpecialities = await Speciality.find({
          name: { $ne: "Tronc commun" },
        });
        const existingSpecialityNames = existingSpecialities.map(
          (speciality) => speciality.name
        );
        const isDuplicated = comparerSansEspacesEtCases(
          speciality.name,
          existingSpecialityNames
        );
        if (isDuplicated) {
          return res.status(400).json({
            message: `Le nom de la spécialité "${speciality.name}" existe déjà, veuillez saisir un autre nom !`,
          });
        }

        // Check if the new speciality name is "Tronc commun" and if it already exists in the same department
        if (comparerSansEspacesEtCases(speciality.name, ["Tronc commun"])) {
          const existingTroncCommunSpeciality = await Speciality.findOne({
            name: "Tronc commun",
            departement: speciality.departement,
          });
          if (existingTroncCommunSpeciality) {
            return res.status(400).json({
              message: `La spécialité "Tronc commun" existe déjà dans ce département, veuillez saisir un autre nom !`,
            });
          }
        } */

        departementsToUpadate.push(departement);

        const newTronc = new Tronc({
          name: tronc.name,
          departement: tronc.departement,
          scholarityConfigId: scholarityConfigId,
          sousPeriodes: sp,
        });

        troncsToInsert.push(newTronc);

        if (sp.length > 0) {
          sp.forEach(async (sousPeriode) => {
            sousPeriode.troncs.push(newTronc._id);
            await sousPeriode.save();
          });
        }
      }
      //update the scholarityConfig
      const newTroncs = await Tronc.insertMany(troncsToInsert);
      await Promise.all(
        departementsToUpadate.map(async (departement) => {
          departement.troncs.push(
            ...newTroncs.map((tronc) => tronc._id)
          );
          await departement.save();
        })
      );
      const config = await UniversityScholarityConfig.findById(
        scholarityConfigId
      );
      config.troncs.push(...newTroncs.map((spec) => spec._id));
      await config.save();

      return res.status(200).json({
        message: "Troncs created successfully",
        newTroncs,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: error.message });
    }
  },
  async getAllTroncs(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      const Troncs = await Tronc.find({ scholarityConfigId })
        .populate({
          path: "parcours",
          populate: [{ path: "niveau" }],
        })
        .populate("sousPeriodes departement");
      res.status(200).json(Troncs);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async  getOneTronc(req, res) {
    const { TroncId } = req.params;
    try {
        const tronc = await Tronc.findOne(TroncId);
        if (!tronc) {
            return res.status(404).json({ message: "Tronc not found" });
        }
        res.status(200).json(tronc);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
},

  async getTroncsByDepartement(req, res) {
    const { departementId } = req.params;
    try {
      const departement = await Departement.findById(departementId);
      if (!departement)
        return res.status(404).json({ message: "Departement not found" });
      const Troncs = await Tronc.find({
        departement: departement._id,
      });
      res.status(200).json(Troncs);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },

  /**
   * Asynchronous function to update a speciality
   * @author Med Aziz Guennichi
   * @param {object} req
   * @param {object} res
   * @returns
   */
  async updateTronc(req, res) {
    // Extracting parameters from request
    const { id } = req.params;
    console.log(req.body);
    try {
      // Finding the speciality by its ID
      const tronc = await Tronc.findById(id);

      // If speciality is not found, return a 404 response
      if (!tronc)
        return res.status(404).json({ message: "Tronc not found" });

      // Checking if the name is provided and not empty
      if (req.body.name && req.body.name === "")
        return res.status(400).json({ message: "The name is required" });
      if (req.body.sousPeriodes && req.body.sousPeriodes.length === 0)
        return res.status(400).json({
          message: `Vous devez selectionneé au moins une sous periode`,
        });

      // Updating tronc's name
      
      const oldDepartement = await Departement.findById(tronc.departement);
      const isDepartementUpdated =
        req.body.departement && req.body.departement !== tronc.departement;
      let newDepartement;
      // Updating speciality's departement if provided
      if (isDepartementUpdated) {
        // Handling the old and new departements
        oldDepartement && oldDepartement.troncs.pull(tronc._id);

        newDepartement = await Departement.findById(req.body.departement);
        if (!newDepartement)
          return res.status(400).json({ message: "Departement not found" });

        newDepartement.troncs.push(tronc._id);
        tronc.departement = newDepartement._id;
      }

     /*  // Check if the speciality name already exists across all departments, excluding "Tronc commun"
      const existingSpecialities = await Speciality.find({
        name: { $ne: "Tronc commun" },
      });
      const existingSpecialityNames = existingSpecialities.map(
        (spec) => spec.name
      );

      // Remove the current name from the list of existing names
      const currentSpecialityIndex = existingSpecialityNames.indexOf(
        speciality.name
      );
      if (currentSpecialityIndex !== -1) {
        existingSpecialityNames.splice(currentSpecialityIndex, 1);
      }

      // Check for duplication of the new name
      const isDuplicatedSpecialityNames = comparerSansEspacesEtCases(
        req.body.name,
        existingSpecialityNames
      );

      if (isDuplicatedSpecialityNames) {
        return res.status(400).json({
          message: `Le nom de la spécialité "${req.body.name}" existe déjà dans un autre département, veuillez saisir un autre nom !`,
        });
      }

      // Check if the new speciality name is "Tronc commun" and if it already exists in the same department
      if (comparerSansEspacesEtCases(req.body.name, ["Tronc commun"])) {
        const existingTroncCommunSpeciality = await Speciality.findOne({
          name: "Tronc commun",
          departement: speciality.departement,
        });
        if (
          existingTroncCommunSpeciality &&
          existingTroncCommunSpeciality._id.toString() !== id
        ) {
          return res.status(400).json({
            message: `La spécialité "Tronc commun" existe déjà dans ce département, veuillez saisir un autre nom !`,
          });
        }
      } */
      // Updating tronc's sousPeriodes if provided
      if (req.body.sousPeriodes && req.body.sousPeriodes.length > 0) {
        // Handling the old and new sousPeriodes
        const oldSousPeriodes = await SousPeriode.find({
          troncs: tronc._id,
        });
        oldSousPeriodes.forEach(async (sousPeriode) => {
          sousPeriode.troncs.pull(tronc._id);
          await sousPeriode.save();
          tronc.sousPeriodes.pull(sousPeriode._id);
        });

        const newSousPeriodes = await SousPeriode.find({
          _id: { $in: req.body.sousPeriodes },
        });
        for (const sp of newSousPeriodes) {
          sp.troncs.push(tronc._id);
          await sp.save();
          tronc.sousPeriodes.push(sp._id);
          await tronc.save();
        }
      }
      let otherTroncs;
      if (isDepartementUpdated) {
        otherTroncs = await Tronc.find({
          departement: newDepartement._id,
        });
      } else {
        otherTroncs = await Tronc.find({
          departement: oldDepartement._id,
        });
      }

      const isDublicatedTroncNames = comparerSansEspacesEtCases(
        req.body.name,
        otherTroncs.map((spec) => {
          if (spec._id.toString() !== id) {
            return spec.name;
          }
        })
      );
      if (isDublicatedTroncNames) {
        return res.status(400).json({
          message: `Le nom de la Tronc commun "${
            req.body.name
          }" existe dejà dans le departement "${
            isDepartementUpdated ? newDepartement.name : oldDepartement.name
          }", merci de saisir un autre nom !`,
        });
      }
      tronc.name = req.body.name;
      // Saving the updated tronc
      await tronc.save();

      // Update the associated Parcours names
      const parcours = await Parcours.find({
        tronc: tronc._id,
      }).populate("niveau");
      for (const parcour of parcours) {
        parcour.name = `${parcour.niveau.name}- ${tronc.name}`;
        await parcour.save();
      }
      res.status(200).json(tronc);
    } catch (error) {
      // Logging the error
      console.log(error);

      // Returning a 500 internal server error response
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async deleteTronc(req, res) {
    const { id } = req.params;
    try {
      const tronc = await Tronc.findById(id);
      if (!tronc)
        return res.status(404).json({ message: "Tronc not found" });
      const config = await UniversityScholarityConfig.findById(
        tronc.scholarityConfigId
      );
      config && config.specialities.pull(tronc._id);
      config && (await config.save());
      await tronc.deleteOne();
      res.status(200).json({ message: "Tronc deleted" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
};
