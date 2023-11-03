const _Module = require("../../../models/_Module");
const Enterprise = require('../../../models/Enterprise')
const Level = require('../../../models/Level')
const Subject = require('../../../models/Subject')
const Speciality = require('../../../models/Speciality')
const Departement = require('../../../models/Departement');
const Classe = require("../../../models/Classe");
const { globalFunction } = require("../resourseHelp");

/**
 * Update a module by its ID.
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @returns {Object} - The response object.
 */
exports.updateModuleById = async (req, res) => {
  try {
      const moduleId = req.params.moduleId;
      const module = await _Module.findById(moduleId);
      if (!module) {
          return res.status(404).json({ message: "Module not found" });
      }

      const subjects = req.body.matiers || [];
      const levels = req.body.level || [];

      if (subjects.length > 0 || subjects.length === 0) {
          // Clear previous subjects and credits if there are new subjects or if subjects are being removed.
          if (module.subjectId.length > 0) {
              module.subjectId = [];
              module.credit = 0;
              await module.save();
              const updatedSubjects = await Subject.find({ _id: { $in: module.subjectId } });
              for (const subject of updatedSubjects) {
                  subject.module = null;
                  await subject.save();
              }
          }

          if (levels.length === 0) {
              // Clear related level, departement, and speciality information.
              module.departementIds = [];
              module.levelId = [];
              module.specialities = [];
              await module.save();
          } else if (levels.length > 0) {
              // Clear related information and update with new data.
              module.departementIds = [];
              module.levelId = [];
              module.specialities = [];
              await module.save();
              const levelExists = await Level.find({ _id: { $in: levels } });
              const specialityIds = levelExists.map(cls => cls.speciality);
              const departementIds = levelExists.map(cls => cls.departementId);
              module.specialities = specialityIds;
              module.departementIds = departementIds;
              module.levelId.push(...levels);
              await module.save();
          }

          const subjectss = await Subject.find({ _id: { $in: subjects } });
          module.credit = subjectss ? subjectss.reduce((total, matier) => total + matier.credit, 0) : 0;
          module.subjectId.push(...subjects);
          await module.save();
      }

      // Update the module in the database.
      await _Module.findByIdAndUpdate(moduleId, req.body);
      res.status(200).json({ message: `Module with id ${moduleId} updated successfully...` });
  } catch (error) {
      // Log error message or details.
      console.log(error);
      return res.status(500).json({ message: "Internal Server Error" });
  }
}
