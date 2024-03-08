const {
  UniversityScholarityConfig,
} = require("../../../models/scholarity/ScholarityConfig");
const Subject = require("../../../models/scholarity/faculty/Subject");
const SubjectType = require("../../../models/scholarity/faculty/SubjectType");
const _Module = require("../../../models/scholarity/faculty/_Module");
const { comparerSansEspacesEtCases } = require("../../../utils/nameCheck");

/**
 * Module handling operations related to subjects in a university scholarity system.
 * @module subjectController
 */

module.exports = {
  /**
   * Adds new subjects to the scholarity configuration.
   * @author Ala Eddine Ben Rejab
   * @async
   * @param {Object} req - The request object.
   * @param {Object} res - The response object.
   * @returns {Object} JSON response indicating success or failure.
   */
  async addSubject(req, res) {
    const {
      name,
      code,
      coefficient,
      credit,
      categorie,
      types,
      configurations,
      module,
    } = req.body; // Extracting subjects from request body
    try {
      let scholarityConfigId;

      if (!req.query.scholarityConfigId)
        return res
          .status(400)
          .json({ message: "scholarityConfigId is required" });

      scholarityConfigId = req.query.scholarityConfigId; // Getting scholarityConfigId from query parameters

      // Retrieving existing subject names and codes for validation
      const existingSubjectName = new Set(
        (await Subject.find({ scholarityConfigId })).map((sub) =>
          sub.name.toLowerCase()
        )
      );
      const existingSubjectCode = new Set(
        (await Subject.find({ scholarityConfigId })).map((sub) =>
          sub.code.toLowerCase()
        )
      );
      const otherSubjectsCode = (
        await Subject.find({ scholarityConfigId })
      ).map((sub) => sub.code);

      const subjectsToInsert = []; // Array to hold subjects to be inserted

      // Checking for duplicate subject names and codes
      const isDublicated = comparerSansEspacesEtCases(code, otherSubjectsCode);
      if (isDublicated)
        return res.status(400).json({
          message: `Le code de la matière "${code}" existe dejà, merci de saisir un autre code !`,
        });
      const _module = await _Module.findById(module);
      if (!_module)
        return res.status(404).json({ message: "Module not found" });
      console.log(_module);
      // Creating new subject instance
      const newSubject = new Subject({
        name,
        code,
        coefficient,
        credit,
        categorie,
        scholarityConfigId: scholarityConfigId,
        module: _module._id,
      });
      _module.subjects.push(newSubject._id);
      _module.credit = _module.credit + credit;
      _module.coefficient = _module.coefficient + coefficient;
      await _module.save(); // Saving module changes

      existingSubjectCode.add(code);
      existingSubjectName.add(name);
      for (const subejctType of types) {
        const newSubjectType = new SubjectType({
          type: subejctType.type,
          duration: subejctType.duration,
          volumeHoraire: subejctType.volumeHoraire,
          bloc: subejctType.bloc,
          salles: subejctType.salles,
          subject: newSubject._id,
        });
        newSubject.type.push(newSubjectType._id);
        await newSubjectType.save();
      }

      for (const configuration of configurations) {
        if (!configuration.type) {
          res.status(400).send("type not found and it's required");
        }
        if (!configuration.pourcentage) {
          res.status(400).send("type not found and it's required");
        }
        newSubject.configurations.push({
          type: configuration.type,
          pourcentage: configuration.pourcentage,
        });
      }
      subjectsToInsert.push(newSubject);

      // Retrieving scholarity config and updating subjects
      const config = await UniversityScholarityConfig.findById(
        scholarityConfigId
      );
      if (!config)
        return res
          .status(404)
          .json({ message: "Scholarity config is not found" });

      // Inserting subjects into database
      const savedSubjects = await Subject.insertMany(subjectsToInsert);
      config.subjects.push(...savedSubjects.map((sub) => sub._id));
      await config.save(); // Saving config changes

      // Responding with success message and saved subjects
      res
        .status(201)
        .json({ message: "Matieres ajoutes avec succes", savedSubjects });
    } catch (error) {
      console.error(error); // Logging error
      res.status(500).json({ message: "Internal Server Error" }); // Responding with internal server error
    }
  },

  /**
   * Retrieves all subjects for a particular scholarity configuration.
   * @author Med Aziz Guennichi
   * @async
   * @param {Object} req - The request object.
   * @param {Object} res - The response object.
   * @returns {Object} JSON response containing the list of subjects.
   */
  async getAllSubjects(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      const subjects = await Subject.find({ scholarityConfigId }).populate({
        path: "module",
        populate: [{ path: "parcour", populate: [{ path: "niveau" }] }],
      });
      res.status(200).json(subjects);
    } catch (error) {
      console.error(error); // Logging error
      res.status(500).json({ message: "Internal Server Error" }); // Responding with internal server error
    }
  },

  /**
   * Retrieves details of a specific subject.
   * @author Med Aziz Guennichi
   * @async
   * @param {Object} req - The request object.
   * @param {Object} res - The response object.
   * @returns {Object} JSON response containing subject details.
   */
  async getOneSubject(req, res) {
    const { id } = req.params;
    try {
      const subject = await Subject.findById(id).populate("module");
      if (!subject)
        return res.status(404).json({ message: "Subject not found" });
      res.status(200).json(subject);
    } catch (error) {
      console.error(error); // Logging error
      res.status(500).json({ message: "Internal Server Error" }); // Responding with internal server error
    }
  },

  /**
   * Updates details of a specific subject.
   * It finds the subject by ID, checks for required fields and duplicates,
   * updates subject details, and updates associated module if applicable.
   * @author Ala Eddine Ben rejab
   * @async
   * @param {Object} req - The request object.
   * @param {Object} res - The response object.
   * @returns {Object} JSON response containing updated subject details.
   */
  async updateSubject(req, res) {
    const { id } = req.params;
    try {
      // Find the subject by ID
      const subject = await Subject.findById(id);
      if (!subject)
        return res.status(404).json({ message: "Subject not found" });

      // Check if required fields are provided
      if (req.body.name === "")
        return res.status(400).json({ message: "The name is required" });
      if (req.body.code === "")
        return res.status(400).json({ message: "Code is required" });

      // Find all subjects with the same scholarityConfigId
      const allSubjects = await Subject.find({
        scholarityConfigId: subject.scholarityConfigId,
      });
      const isDuplicateSubjectCode = comparerSansEspacesEtCases(
        req.body.code,
        allSubjects.map((sub) => {
          if (sub._id.toString() !== id) {
            return sub.code;
          }
        })
      );
      if (isDuplicateSubjectCode)
        return res.status(400).json({
          message: `Le code de la matière "${req.body.code}" existe déjà, merci de saisir un autre code !`,
        });

      // Update subject details
      subject.name = req.body.name;
      subject.code = req.body.code;
      const oldModule = await _Module.findById(subject.module);

      let newModule;

      // Update associated module if module ID is provided and different from current module
      if (req.body.module && req.body.module !== oldModule._id.toString()) {
        oldModule && oldModule.subjects.pull(subject._id);
        oldModule && (oldModule.credit -= subject.credit);
        oldModule && (oldModule.coefficient -= subject.coefficient);

        newModule = await _Module.findById(req.body.module);
        if (!newModule)
          return res.status(404).json({ message: "Module not found" });

        newModule.subjects.push(subject._id);
        newModule.credit += subject.credit;
        newModule.coefficient += subject.coefficient;
        await newModule.save();
        subject.module = newModule._id;
        oldModule && (await oldModule.save());
      }

      const coefficient = req.body.coefficient;
      const credit = req.body.credit;

      if (credit !== undefined && credit !== subject.credit) {
        subject.credit = credit;
      }
      if (coefficient !== undefined && coefficient !== subject.coefficient) {
        subject.coefficient = coefficient;
      }

      // Save updated subject details
      await subject.save();

      // Update subject types
      if (req.body.types && req.body.types.length > 0) {
        const types = req.body.types;
        await SubjectType.deleteMany({ subject: subject._id }); // Delete existing subject types
        for (const type of types) {
          const newSubjectType = new SubjectType({
            type: type.type,
            duration: type.duration,
            volumeHoraire: type.volumeHoraire,
            bloc: type.bloc,
            salles: type.salles,
            subject: subject._id,
          });
          await newSubjectType.save();
        }
      }

      // Update subject configurations
      if (req.body.configurations && req.body.configurations.length > 0) {
        const configurations = req.body.configurations;
        subject.configurations = configurations;
      }

      await subject.save();

      // Update module credit and coefficient
      const moduleToUpdate = newModule ?? oldModule;
      const otherSubjects = await Subject.find({ module: moduleToUpdate._id });
      let allCredits = 0;
      let allCoeff = 0;
      for (const sbj of otherSubjects) {
        allCredits += sbj.credit;
        allCoeff += sbj.coefficient;
      }
      moduleToUpdate.credit = allCredits;
      moduleToUpdate.coefficient = allCoeff;
      await moduleToUpdate.save();

      res.status(200).json(subject);
    } catch (error) {
      console.error(error); // Logging error
      res.status(500).json({ message: "Internal Server Error" }); // Responding with internal server error
    }
  },
  /**
   * Deletes a specific subject.
   * @author Med Aziz Guennichi
   * @async
   * @param {Object} req - The request object.
   * @param {Object} res - The response object.
   * @returns {Object} JSON response indicating success or failure.
   */
  async deleteSubject(req, res) {
    const { id } = req.params;
    try {
      const subject = await Subject.findById(id);
      if (!subject)
        return res.status(404).json({ message: "Subject not found" });
      const _module = await _Module.findById(subject.module);
      if (_module) {
        _module.subjects.pull(subject._id);
        _module.coefficient = _module.coefficient -= subject.coefficient;
        _module.credit = _module.credit -= subject.credit;
        await _module.save();
      }
      const config = await UniversityScholarityConfig.findById(
        subject.scholarityConfigId
      );
      if (config) {
        config.subjects.pull(subject._id);
        await config.save();
      }
      await subject.deleteOne();
      res.status(200).json({ message: "Subject deleted successfully" });
    } catch (error) {
      console.error(error); // Logging error
      res.status(500).json({ message: "Internal Server Error" }); // Responding with internal server error
    }
  },
};
