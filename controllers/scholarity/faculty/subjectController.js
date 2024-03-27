const User = require("../../../models/User");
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

      for (const subejctType of types) {
        const newSubjectType = new SubjectType({
          type: subejctType.type,
          duration: subejctType.duration,
          volumeHoraire: subejctType.volumeHoraire,
          bloc: subejctType.bloc,
          salles: subejctType.salles,
          profs: subejctType.profs,
          subject: newSubject._id,
        });
        newSubject.type.push(newSubjectType._id);
        await newSubjectType.save();
         // Update professors with the new SubjectType
      for (const professorId of newSubjectType.profs) {
          const professor = await User.findById(professorId);
             if (professor) {
                professor.subjects.push(newSubjectType._id);
             await professor.save();
           }
          }
      }

      for (const configuration of configurations) {
        if (!configuration.type) {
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
      res.status(500).json({ message: error });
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
      const subjects = await Subject.find({ scholarityConfigId })
        .populate({
          path: "module",
          populate: [{ path: "parcour", populate: [{ path: "niveau" }] }],
        })
        .populate({
          path:"type",
          populate: [{ path: "salles" },{ path: "profs" }]
        });
      res.status(200).json(subjects);
    } catch (error) {
      res.status(500).json({ message: "Internal Server Error" });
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
      const subject = await Subject.findById(id)
      .populate({path:"module",populate:[{path:"parcour",populate: [{ path: "niveau" }]}]})
      .populate({path:"type", populate: [{ path: "profs" },{path:"salles"}]})
      if (!subject)
        return res.status(404).json({ message: "Subject not found" });
      res.status(200).json(subject);
    } catch (error) {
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
        if (!req.body.name || req.body.name === "")
            return res.status(400).json({ message: "The name is required" });
        if (!req.body.code || req.body.code === "")
            return res.status(400).json({ message: "Code is required" });

        // Find all subjects with the same scholarityConfigId
        const allSubjects = await Subject.find({
            scholarityConfigId: subject.scholarityConfigId,
        });
        const isDuplicateSubjectCode = comparerSansEspacesEtCases(
            req.body.code,
            allSubjects.filter(sub => sub._id.toString() !== id).map(sub => sub.code)
        );
        if (isDuplicateSubjectCode)
            return res.status(400).json({
                message: `Le code de la matière "${req.body.code}" existe déjà, merci de saisir un autre code !`,
            });

        // Update subject details
        subject.name = req.body.name;
        subject.code = req.body.code;

        // Update module if provided
        if (req.body.module && req.body.module !== subject.module.toString()) {
            const oldModule = await _Module.findById(subject.module);
            if (!oldModule)
                return res.status(404).json({ message: "Old module not found" });

            oldModule.subjects.pull(subject._id);
            oldModule.credit -= subject.credit;
            oldModule.coefficient -= subject.coefficient;
            await oldModule.save();

            const newModule = await _Module.findById(req.body.module);
            if (!newModule)
                return res.status(404).json({ message: "New module not found" });

            newModule.subjects.push(subject._id);
            newModule.credit += subject.credit;
            newModule.coefficient += subject.coefficient;
            await newModule.save();

            subject.module = newModule._id;
        }

        // Update subject credits and coefficients if provided
        if (req.body.credit !== undefined && req.body.credit !== subject.credit)
            subject.credit = req.body.credit;
        if (req.body.coefficient !== undefined && req.body.coefficient !== subject.coefficient)
            subject.coefficient = req.body.coefficient;

        // Save updated subject details
        await subject.save();

        // Update subject types if provided
        if (req.body.types && req.body.types.length > 0) {
            const types = req.body.types;
            await SubjectType.deleteMany({ subject: subject._id });
            for (const type of types) {
                const newSubjectType = new SubjectType({
                    type: type.type,
                    duration: type.duration,
                    volumeHoraire: type.volumeHoraire,
                    bloc: type.bloc,
                    salles: type.salles,
                    profs: type.profs,
                    subject: subject._id,
                });
                await newSubjectType.save();
                for (const professorId of newSubjectType.profs) {
                    const professor = await User.findById(professorId);
                    if (professor) {
                        professor.subjects.push(newSubjectType._id);
                        await professor.save();
                    }
                }
            }
        }

        // Update subject configurations if provided
        if (req.body.configurations && req.body.configurations.length > 0)
            subject.configurations = req.body.configurations;

        await subject.save();

        // Update module credit and coefficient
        const moduleToUpdate = await _Module.findById(subject.module);
        if (!moduleToUpdate)
            return res.status(404).json({ message: "Module not found" });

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
        console.error(error);
        res.status(500).json({ message: "Internal Server Error" });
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
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
};
