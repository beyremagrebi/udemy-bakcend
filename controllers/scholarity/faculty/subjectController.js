const { UniversityScholarityConfig } = require("../../../models/scholarity/ScholarityConfig");
const Subject = require("../../../models/scholarity/faculty/Subject");
const _Module = require("../../../models/scholarity/faculty/_Module");

/**
 * Module handling operations related to subjects in a university scholarity system.
 * @module subjectController
 */

module.exports = {

  /**
   * Adds new subjects to the scholarity configuration.
   * @author Med Aziz Guennichi
   * @async
   * @param {Object} req - The request object.
   * @param {Object} res - The response object.
   * @returns {Object} JSON response indicating success or failure.
   */
  async addSubject(req, res) {
    const subjects = req.body; // Extracting subjects from request body
    try {
      let scholarityConfigId;

      if (!req.query.scholarityConfigId) return res.status(400).json({ message: "scholarityConfigId is required" });

      scholarityConfigId = req.query.scholarityConfigId; // Getting scholarityConfigId from query parameters

      // Retrieving existing subject names and codes for validation
      const existingSubjectName = new Set(
        (await Subject.find({ scholarityConfigId })).map((sub) => sub.name.toLowerCase())
      );
      const existingSubjectCode = new Set(
        (await Subject.find({ scholarityConfigId })).map((sub) => sub.code.toLowerCase())
      );

      const subjectsToInsert = []; // Array to hold subjects to be inserted

      for (const subject of subjects) {
        // Checking for duplicate subject names and codes
        if (existingSubjectName.has(subject.name.toLowerCase())) return res.status(400).json({ message: `Le nom du matiere existe deja : ${subject.name}` });
        if (existingSubjectCode.has(subject.code.toLowerCase())) return res.status(400).json({ message: `Le code du matiere existe deja : ${subject.code}` });

        const _module = await _Module.findById(subject.module);
        if (!_module) return res.status(404).json({ message: "Module not found" });

        // Creating new subject instance
        const newSubject = new Subject({ ...subject, scholarityConfigId: scholarityConfigId, module: _module._id });
        _module.subjects.push(newSubject._id);
        _module.credit = _module.credit + subject.credit;
        _module.coefficient = _module.coefficient + subject.coefficient;
        await _module.save(); // Saving module changes
        subjectsToInsert.push(newSubject); // Adding new subject to insert array
        existingSubjectCode.add(subject.code);
        existingSubjectName.add(subject.name);
      }

      // Retrieving scholarity config and updating subjects
      const config = await UniversityScholarityConfig.findById(scholarityConfigId);
      if (!config) return res.status(404).json({ message: "Scholarity config is not found" });

      // Inserting subjects into database
      const savedSubjects = await Subject.insertMany(subjectsToInsert);
      config.subjects.push(...savedSubjects.map(sub => sub._id));
      await config.save(); // Saving config changes

      // Responding with success message and saved subjects
      res.status(201).json({ message: "Matieres ajoutes avec succes", savedSubjects });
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
        populate: [{ path: "parcour", populate: [{ path: "niveau" }] }]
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
      if (!subject) return res.status(404).json({ message: "Subject not found" });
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
  * @author Med Aziz Guennichi
  * @async
  * @param {Object} req - The request object.
  * @param {Object} res - The response object.
  * @returns {Object} JSON response containing updated subject details.
  */
  async updateSubject(req, res) {
    const { id } = req.params;
    try {
      console.log(req.body)
      // Find the subject by ID
      const subject = await Subject.findById(id);
      if (!subject) return res.status(404).json({ message: "Subject not found" });
      // Check if required fields are provided
      if (req.body.name && req.body.name === "") return res.status(400).json({ message: "The name is required" });
      if (req.body.code && req.body.code === "") return res.status(400).json({ message: "Code is required" });

      // Find all subjects with the same scholarityConfigId
      const allSubjects = await Subject.find({ scholarityConfigId: subject.scholarityConfigId });
      let duplicateNameFound = false;
      let duplicateCodeFound = false;

      // Check for duplicate subject names and codes
      allSubjects.forEach((sub) => {
        if (sub.name.toLowerCase() === req.body.name.toLowerCase() && sub._id.toString() !== id) duplicateNameFound = true;
      });
      allSubjects.forEach((sub) => {
        if (sub.code.toLowerCase() === req.body.code.toLowerCase() && sub._id.toString() !== id) duplicateCodeFound = true;
      });
      if (duplicateNameFound) return res.status(400).json({ message: `Le nom de la matiere existe deja : ${req.body.name}` });
      if (duplicateCodeFound) return res.status(400).json({ message: `Le code de la matiere existe deja : ${req.body.code}` });

      // Update subject details
      subject.name = req.body.name;
      subject.code = req.body.code;
      let oldModule = await _Module.findById(subject.module);
      let newModule;
      // Update associated module if module ID is provided and different from current module
      if (req.body.module && req.body.module !== subject.module) {
        oldModule && oldModule.subjects.pull(subject._id);
        oldModule && (oldModule.credit -= subject.credit);
        oldModule && (oldModule.coefficient -= subject.coefficient);

        newModule = await _Module.findById(req.body.module);
        if (!newModule) return res.status(404).json({ message: "Module not found" });
        newModule.subjects.push(subject._id);
        newModule.credit += subject.credit;
        newModule.coefficient += subject.coefficient;
        await newModule.save();
        subject.module = newModule._id;
        oldModule && await oldModule.save();
      }

      const coefficient = req.body.coefficient;
      const credit = req.body.credit;

      if (credit !== undefined && credit !== subject.credit) {

        subject.credit = credit;
      }
      if (coefficient !== undefined && coefficient !== subject.coefficient) {
        subject.coefficient = coefficient;
      }

      try {
        // Update related modules
        const modulesToUpdate = await _Module.find({ subjects: { $in: [subject._id] } });

        // Prepare bulk update operations
        const bulkOperations = modulesToUpdate.map(_module => {
          if (credit !== undefined && credit !== subject.credit) {
            const previousCredit = _module.credit - subject.credit;
            const newCredit = previousCredit + credit;
            _module.credit = newCredit;
          }
          if (coefficient !== undefined && coefficient !== subject.coefficient) {
            const previousCoeff = _module.coefficient - subject.coefficient;
            const newCoeff = previousCoeff + coefficient;
            _module.coefficient = newCoeff;
          }
          return _module.save();
        });

        // Execute bulk update operations concurrently
        await Promise.all(bulkOperations);
      } catch (error) {
        console.log(error)
        res.status(500).json(error.message);
      }

      // Save updated subject details
      await subject.updateOne({ $set: req.body });
      await subject.save();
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
      if (!subject) return res.status(404).json({ message: "Subject not found" });
      const _module = await _Module.findById(subject.module);
      if (_module) {
        _module.subjects.pull(subject._id);
        _module.coefficient = _module.coefficient -= subject.coefficient;
        _module.credit = _module.credit -= subject.credit;
        await _module.save();
      }
      const config = await UniversityScholarityConfig.findById(subject.scholarityConfigId);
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
  }
}
