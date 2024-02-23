const Speciality = require("../../../models/scholarity/faculty/Speciality.js");
const {
  UniversityScholarityConfig,
} = require("../../../models/scholarity/ScholarityConfig.js");
const SousPeriode = require("../../../models/scholarity/faculty/SousPeriode.js");
const Departement = require("../../../models/scholarity/faculty/Departement.js");
const { comparerSansEspacesEtCases } = require("../../../utils/nameCheck.js");
const Parcours = require("../../../models/scholarity/faculty/Parcours.js");

module.exports = {
  async CreateSpecialities(req, res) {
    const specialities = req.body; // Assuming the request body is an array of speciality objects*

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

      const specialitiesToInsert = [];
      for (const speciality of specialities) {
        const sp = await SousPeriode.find({
          _id: { $in: speciality.sousPeriodes },
        });
        if (sp.length !== speciality.sousPeriodes.length) {
          return res
            .status(400)
            .json({ message: `L'une des sous-periodes n'existe pas` });
        }

        const departement = await Departement.findById(speciality.departement);
        if (!departement) {
          return res
            .status(400)
            .json({ message: `Le departement n'existe pas` });
        }

       /*  // Check if the speciality name already exists across all departments, excluding "Tronc commun"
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

        const newSpeciality = new Speciality({
          name: speciality.name,
          departement: speciality.departement,
          scholarityConfigId: scholarityConfigId,
          sousPeriodes: sp,
        });

        specialitiesToInsert.push(newSpeciality);

        if (sp.length > 0) {
          sp.forEach(async (sousPeriode) => {
            sousPeriode.specialities.push(newSpeciality._id);
            await sousPeriode.save();
          });
        }
      }
      //update the scholarityConfig
      const newSpecialities = await Speciality.insertMany(specialitiesToInsert);
      await Promise.all(
        departementsToUpadate.map(async (departement) => {
          departement.specialities.push(
            ...newSpecialities.map((speciality) => speciality._id)
          );
          await departement.save();
        })
      );
      const config = await UniversityScholarityConfig.findById(
        scholarityConfigId
      );
      config.specialities.push(...newSpecialities.map((spec) => spec._id));
      await config.save();

      return res.status(200).json({
        message: "Specialities created successfully",
        newSpecialities,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: error.message });
    }
  },
  async getAllSpecialities(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      const specialities = await Speciality.find({ scholarityConfigId })
        .populate({
          path: "parcours",
          populate: [{ path: "niveau" }],
        })
        .populate("sousPeriodes departement");
      res.status(200).json(specialities);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getOneSpeciality(req, res) {
    const { specialityId } = req.params;
    try {
      const speciality = await Speciality.findById(specialityId);
      res.status(200).json(speciality);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getSpecialitiesByDepartement(req, res) {
    const { departementId } = req.params;
    try {
      const departement = await Departement.findById(departementId);
      if (!departement)
        return res.status(404).json({ message: "Departement not found" });
      const specialities = await Speciality.find({
        departement: departement._id,
      });
      res.status(200).json(specialities);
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
  async updateSpeciality(req, res) {
    // Extracting parameters from request
    const { id } = req.params;
    console.log(req.body);
    try {
      // Finding the speciality by its ID
      const speciality = await Speciality.findById(id);

      // If speciality is not found, return a 404 response
      if (!speciality)
        return res.status(404).json({ message: "Speciality not found" });

      // Checking if the name is provided and not empty
      if (req.body.name && req.body.name === "")
        return res.status(400).json({ message: "The name is required" });
      if (req.body.sousPeriodes && req.body.sousPeriodes.length === 0)
        return res.status(400).json({
          message: `Vous devez selectionneé au moins une sous periode`,
        });

      // Updating speciality's name
      // speciality.name = req.body.name;
      const oldDepartement = await Departement.findById(speciality.departement);
      const isDepartementUpdated =
        req.body.departement && req.body.departement !== speciality.departement;
      let newDepartement;
      // Updating speciality's departement if provided
      if (isDepartementUpdated) {
        // Handling the old and new departements
        oldDepartement && oldDepartement.specialities.pull(speciality._id);

        newDepartement = await Departement.findById(req.body.departement);
        if (!newDepartement)
          return res.status(400).json({ message: "Departement not found" });

        newDepartement.specialities.push(speciality._id);
        speciality.departement = newDepartement._id;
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

      
      // Updating speciality's sousPeriodes if provided
      if (req.body.sousPeriodes && req.body.sousPeriodes.length > 0) {
        // Handling the old and new sousPeriodes
        const oldSousPeriodes = await SousPeriode.find({
          specialities: speciality._id,
        });
        oldSousPeriodes.forEach(async (sousPeriode) => {
          sousPeriode.specialities.pull(speciality._id);
          await sousPeriode.save();
          speciality.sousPeriodes.pull(sousPeriode._id);
        });

        const newSousPeriodes = await SousPeriode.find({
          _id: { $in: req.body.sousPeriodes },
        });
        for (const sp of newSousPeriodes) {
          sp.specialities.push(speciality._id);
          await sp.save();
          speciality.sousPeriodes.push(sp._id);
          await speciality.save();
        }
      }
      let otherSpecialitis;
      if (isDepartementUpdated) {
        otherSpecialitis = await Speciality.find({
          departement: newDepartement._id,
        });
      } else {
        otherSpecialitis = await Speciality.find({
          departement: oldDepartement._id,
        });
      }

      const isDublicatedSpecialityNames = comparerSansEspacesEtCases(
        req.body.name,
        otherSpecialitis.map((spec) => {
          if (spec._id.toString() !== id) {
            return spec.name;
          }
        })
      );
      if (isDublicatedSpecialityNames) {
        return res.status(400).json({
          message: `Le nom de la specialité "${
            req.body.name
          }" existe dejà dans le departement "${
            isDepartementUpdated ? newDepartement.name : oldDepartement.name
          }", merci de saisir un autre nom !`,
        });
      }
      speciality.name = req.body.name;
      // Saving the updated speciality
      await speciality.save();

      // Update the associated Parcours names
      const parcours = await Parcours.find({
        speciality: speciality._id,
      }).populate("niveau");
      for (const parcour of parcours) {
        parcour.name = `${parcour.niveau.name}- ${speciality.name}`;
        await parcour.save();
      }
      res.status(200).json(speciality);
    } catch (error) {
      // Logging the error
      console.log(error);

      // Returning a 500 internal server error response
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async deleteSpeciality(req, res) {
    const { id } = req.params;
    try {
      const speciality = await Speciality.findById(id);
      if (!speciality)
        return res.status(404).json({ message: "Speciality not found" });
      const config = await UniversityScholarityConfig.findById(
        speciality.scholarityConfigId
      );
      config && config.specialities.pull(speciality._id);
      config && (await config.save());
      await speciality.deleteOne();
      res.status(200).json({ message: "Speciality deleted" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
};
