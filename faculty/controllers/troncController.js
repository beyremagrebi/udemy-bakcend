const Tronc = require("../models/Tronc.js");
const {
  UniversityScholarityConfig,
} = require("../../global/models/ScholarityConfig.js");
const SousPeriode = require("../models/SousPeriode.js");
const Departement = require("../models/Departement.js");
const { comparerSansEspacesEtCases } = require("../../utils/nameCheck.js");
const Parcours = require("../models/Parcours.js");

module.exports = {
  async CreateTroncs(req, res) {
    const troncs = req.body; // Assuming the request body is an array of tronc objects*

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

        const otherTronc = (
          await Tronc.find({ departement: tronc.departement })
        ).map((spe) => spe.name);
        const isDublicated = comparerSansEspacesEtCases(
          tronc.name,
          otherTronc
        );
        if (isDublicated)
          return res
            .status(400)
            .json({
              message: `Le nom  du tronc commun "${tronc.name}" existe déjà dans le département "${departement.name}", merci de saisir un autre nom !`,
            });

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
  async getAllTroncsPagination(req, res) {
    const { scholarityConfigId } = req.params;
    const { name, departementId, sousPeriodeId } = req.query;
    const { page, limit } = req.pagination; // Destructure page and limit from req.pagination

    try {
      const filters = { scholarityConfigId };
      if (name) filters.name = { $regex: name, $options: "i" };
      if (departementId) filters.departement = departementId;
      if (sousPeriodeId) filters.sousPeriodes = sousPeriodeId;
      const Troncs = await Tronc.find(filters)
        .populate({
          path: 'parcours',
          populate: [{ path: 'niveau' }],
        })
        .populate('sousPeriodes departement')
        .skip((page - 1) * limit)
        .limit(limit);

      // Get total count for pagination info
      const totalTroncs = await Tronc.countDocuments({ scholarityConfigId });

      res.status(200).json({
        data: Troncs,
        totalPages: Math.ceil(totalTroncs / limit),
        currentPage: page,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  },
  async getOneTronc(req, res) {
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
   * Asynchronous function to update a tronc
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
      // Finding the tronc by its ID
      const tronc = await Tronc.findById(id);

      // If tronc is not found, return a 404 response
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
      // Updating tronc's departement if provided
      if (isDepartementUpdated) {
        // Handling the old and new departements
        oldDepartement && oldDepartement.troncs.pull(tronc._id);

        newDepartement = await Departement.findById(req.body.departement);
        if (!newDepartement)
          return res.status(400).json({ message: "Departement not found" });

        newDepartement.troncs.push(tronc._id);
        tronc.departement = newDepartement._id;
      }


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
          message: `Le nom de la Tronc commun "${req.body.name
            }" existe dejà dans le departement "${isDepartementUpdated ? newDepartement.name : oldDepartement.name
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
