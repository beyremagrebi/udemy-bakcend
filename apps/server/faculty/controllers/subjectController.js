const User = require("../../global/models/User");
const {
  UniversityScholarityConfig,
} = require("../../global/models/ScholarityConfig");
const Subject = require("../models/Subject");
const Parcours = require("../models/Parcours");
const SubjectType = require("../models/SubjectType");
const _Module = require("../models/_Module");
const Classe = require('../models/Classe');
const { comparerSansEspacesEtCases } = require("../../utils/nameCheck");
const Formule = require("../models/Formule");
const Teaching = require("../models/Teaching");
const Bloc = require ("../models/Bloc")
/**
 * Module handling operations related to subjects in a university scholarity system.
 * @module subjectController
 */

module.exports = {
  /**
   * @author Jamel Bouassida
   */
  async getByClass(req, res) {
    return res.json(await Subject.find({ classe: req.params.classe }).populate('types'))
  },

  /**
   * Adds new subjects.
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
      module,
      formuleId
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
      const formule = await Formule.findById(formuleId);
      if (!formule) return res.status(404).json({ message: "Formule not found" });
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
        icon: req.body.icon,
        color: req.body.color,
        formule: formule._id
      });
      _module.subjects.push(newSubject._id);
      _module.credit = _module.credit + credit;
      _module.coefficient = _module.coefficient + coefficient;
      await _module.save(); // Saving module changes
      formule.subjects.push(newSubject._id);
      await formule.save();
      for (const subejctType of types) {
        const newSubjectType = new SubjectType({
          type: subejctType.type,
          numberOfSessions: subejctType.numberOfSessions,
          totalNumberOfSessions: subejctType.totalNumberOfSessions,
          timePreference: subejctType.timePreference,
          hasPerFortnightSessions: subejctType.hasPerFortnightSessions,
          hasSuccessiveSessions: subejctType.hasSuccessiveSessions,
          bloc: subejctType.bloc,
          salles: subejctType.salles,
          profs: subejctType.profs,
          subject: newSubject._id,
        });
        newSubject.types.push(newSubjectType._id);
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
   * Retrieves all subjects.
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
          path: "types",
          populate: [{ path: "salles" }, { path: "profs" }, { path: "subject" }]
        }).populate({
          path: "formule",
          populate: [{ path: "formules", populate: [{ path: "examType" }] }],
        });
        console.log("Subjects:", subjects); // Log the results
      res.status(200).json(subjects);
    } catch (error) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  },

  async getAllSubjectsByParcour(req, res) {
    const { scholarityConfigId, parcourId } = req.params;
    try {
      const subjects = await Subject.find({ scholarityConfigId })
        .populate({
          path: "module",
          match: { parcour: parcourId },
          populate: [{ path: "parcour", populate: { path: "niveau" } }]
        })
        .populate({
          path: "types",
          populate: [{ path: "salles" }, { path: "profs" }, { path: "subject" }]
        })
        .populate({
          path: "formule",
          populate: [{ path: "formules", populate: [{ path: "examType" }] }]
        });

      const filteredSubjects = subjects.filter(subject => subject.module !== null);

      console.log("Subjects:", filteredSubjects);
      res.status(200).json(filteredSubjects);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },




  async getByInstructor(req, res) {
    res.status(200).json(
      await Subject.find({ instructors: req.params.instructorId })
        .populate("instructors"),
    )
  },

  async getAllSubjectsPagination(req, res) {
    const { scholarityConfigId } = req.params;
    const { page, limit } = req.pagination; // Destructure page and limit from req.pagination
    const { parcourId, moduleId, name, instructorId, subejctTypeId } = req.query;

    try {
      const filters = { scholarityConfigId };
      if (name) filters.name = { $regex: name, $options: "i" };
      if (moduleId) filters.module = moduleId;
      if (subejctTypeId) filters.types = subejctTypeId;
      if (instructorId) {
        const subjecttypes = await SubjectType.find({ profs: instructorId });
        filters.types = { $in: subjecttypes.map((st) => st._id) };
      }
      if (parcourId) {
        const modules = await _Module.find({ parcour: parcourId });
        console.log(modules.map((m) => m._id));
        filters.module = { $in: modules.map((m) => m._id) };
      }
      const subjects = await Subject.find(filters)
        .populate({
          path: 'module',
          populate: [{ path: 'parcour', populate: [{ path: 'niveau' }] }],
        })
        .populate({
          path: 'types',
          populate: [{ path: 'salles' }, { path: 'profs' }, { path: 'subject' }],
        })
        .skip((page - 1) * limit)
        .limit(limit);

      // Get total count for pagination info
      const totalSubjects = await Subject.countDocuments(filters);

      res.status(200).json({
        data: subjects,
        totalPages: Math.ceil(totalSubjects / limit),
        currentPage: page,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Internal Server Error' });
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
        .populate({ path: "module", populate: [{ path: "parcour", populate: [{ path: "niveau" }] }] })
        .populate({ path: "types", populate: [{ path: "profs" }, { path: "salles" }] })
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
      if (req.body.icon) subject.icon = req.body.icon;
      if (req.body.color) subject.color = req.body.color;

      if (req.body.formule && req.body.formule !== subject.formule.toString()) {
        const oldFormule = await Formule.findById(subject.formule);
        if (!oldFormule) return res.status(404).json({ message: "old formule not found" });
        oldFormule.subjects.pull(subject._id);
        await oldFormule.save();
        const newFormule = await Formule.findById(req.body.formule);
        newFormule.subjects.push(subject._id);
        await newFormule.save();
        subject.formule = newFormule._id;
        await subject.save();
      }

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

      // Fetch existing subject types associated with the subject
      const existingSubjectTypes = await SubjectType.find({ subject: subject._id });

      // Create an array to store the IDs of subject types present in the request body
      const requestSubjectTypeIds = req.body.types ? req.body.types.map(type => type._id) : [];

      // Iterate through existing subject types
      for (const existingSubjectType of existingSubjectTypes) {
        // Check if the ID of the existing subject type is included in the request body
        const isExistingSubjectTypeInRequestBody = requestSubjectTypeIds.includes(existingSubjectType._id.toString());

        // If the existing subject type is not included in the request body, delete it
        if (!isExistingSubjectTypeInRequestBody) {
          // Remove the subject type from the subject's types array
          subject.types.pull(existingSubjectType._id);
          await subject.save();

          // Delete the subject type from the database
          await SubjectType.deleteOne({ _id: existingSubjectType._id });
          await Teaching.deleteMany({ subjectType: existingSubjectType._id });

          // Update professors to remove the deleted SubjectType
          for (const professorId of existingSubjectType.profs) {
            const professor = await User.findById(professorId);
            if (professor) {
              // Remove the deleted SubjectType from professor's subjects
              professor.subjects.pull(existingSubjectType._id);
              await professor.save();
            }
          }
        }
      }
      // Update subject types if provided
      if (req.body.types && req.body.types.length > 0) {
        for (const subejctType of req.body.types) {
          if (subejctType._id) {
            // If _id is present, update existing subject type
            const existingSubjectType = await SubjectType.findById(subejctType._id);
            if (!existingSubjectType) {
              return res.status(404).json({ message: "Subject type not found" });
            }

            // Update existing subject type details
            existingSubjectType.type = subejctType.type;
            existingSubjectType.numberOfSessions = subejctType.numberOfSessions;
            existingSubjectType.timePreference = subejctType.timePreference;
            existingSubjectType.totalNumberOfSessions = subejctType.totalNumberOfSessions;
            existingSubjectType.hasPerFortnightSessions = subejctType.hasPerFortnightSessions;
            existingSubjectType.hasSuccessiveSessions = subejctType.hasSuccessiveSessions;
            existingSubjectType.bloc = subejctType.bloc;
            existingSubjectType.salles = subejctType.salles;
            existingSubjectType.profs = subejctType.profs;
            await existingSubjectType.save();

            // Update professors with the updated SubjectType
            for (const professorId of existingSubjectType.profs) {
              const professor = await User.findById(professorId);
              if (professor) {
                // Remove the old SubjectType from professor's subjects
                professor.subjects.pull(existingSubjectType._id);
                // Add the updated SubjectType to professor's subjects
                professor.subjects.push(existingSubjectType._id);
                await professor.save();
              }
            }
          } else {
            // If _id is not present, create a new subject type
            const newSubjectType = new SubjectType({
              type: subejctType.type,
              numberOfSessions: subejctType.numberOfSessions,
              timePreference: subejctType.timePreference,
              totalNumberOfSessions: subejctType.totalNumberOfSessions,
              hasPerFortnightSessions: subejctType.hasPerFortnightSessions,
              hasSuccessiveSessions: subejctType.hasSuccessiveSessions,
              bloc: subejctType.bloc,
              salles: subejctType.salles,
              profs: subejctType.profs,
              subject: subject._id,
            });
            subject.types.push(newSubjectType._id);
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
        }
      }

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

      // Find subject types related to the subject
      const subjectTypes = await SubjectType.find({ subject: subject._id });

      // Extract the IDs of the subject types
      const subjectTypeIds = subjectTypes.map(subjectType => subjectType._id);

      // Remove the subject types from users who have them associated with their "subjects" array
      await User.updateMany({ "subjects": { $in: subjectTypeIds } }, { $pull: { "subjects": { $in: subjectTypeIds } } });

      // Find and delete all subject types related to the subject
      await SubjectType.deleteMany({ subject: subject._id });
      const formule = await Formule.findById(subject.formule);
      if (formule) {
        formule.subjects.pull(subject._id);
        await formule.save();
      }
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
      res.status(500).json({ message: "Internal Server Error" });
    }
  },

  /**
   * Retrieves subject types associated with the given instructor.
   * @author [ghayeth bouraoui]
   * @async
   * @param {Object} req - The request object.
   * @param {Object} res - The response object.
   * @returns {Object} JSON response containing subject types.
   */
  async getSubjectTypesByInstructor(req, res) {
    try {
      // Find the instructor by their ID
      const { instructorId } = req.params; // Assuming you pass the instructor ID in the request parameters

      // Find the instructor document by ID
      const instructor = await User.findById(instructorId);
      if (!instructor) {
        return res.status(404).json({ message: "Instructor not found" });
      }

      // Extract the subject type IDs associated with the instructor
      const subjectTypeIds = instructor.subjects;

      // Query the SubjectType model to find subject types with the extracted IDs
      const subjectTypes = await SubjectType.find({ _id: { $in: subjectTypeIds } })
      .populate({
        path: "subject",
       // Fetch subject name and types array
        populate: {
          path: "types",
          select: "type", // Populate types and fetch only name
        },
      })
      .populate({
        path: "salles",
        select: "name", // Fetch only salle name
      })
      .populate({
        path: "profs",
        select: "name", // Fetch only prof name
      });
    

      res.status(200).json(subjectTypes);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },

  async getSubjectTypesByClass(req, res) {
    try {
      const { classId } = req.params;

      // Find the class and populate the parcour field
      const classe = await Classe.findById(classId).populate('parcour');

      if (!classe) {
        return res.status(404).json({ message: 'Class not found' });
      }

      // Find the parcours associated with the class and populate modules
      const parcours = await Parcours.findById(classe.parcour).populate({
        path: 'modules',
        populate: {
          path: 'subjects',
          populate: {
            path: 'types'
          }
        }
      });

      if (!parcours) {
        return res.status(404).json({ message: 'Parcours not found' });
      }

      // Collect all subject types from the modules
      const subjectTypes = [];
      for (const module of parcours.modules) {
        for (const subject of module.subjects) {
          const types = await SubjectType.find({ subject: subject._id });
          subjectTypes.push(...types);
        }
      }

      res.status(200).json(subjectTypes);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  },

  async getSubjectTypesByClassAndInstructor(req, res) {
    try {
      const { classId, instructorId } = req.params;

      // Find the class and populate the parcour field
      const classe = await Classe.findById(classId).populate('parcour');

      if (!classe) {
        return res.status(404).json({ message: 'Class not found' });
      }

      // Find the parcours associated with the class and populate modules
      const parcours = await Parcours.findById(classe.parcour).populate({
        path: 'modules',
        populate: {
          path: 'subjects',
          populate: {
            path: 'types'
          }
        }
      });

      if (!parcours) {
        return res.status(404).json({ message: 'Parcours not found' });
      }

      // Collect all subject types from the modules, filtering by the instructor
      const subjectTypes = [];
      for (const module of parcours.modules) {
        for (const subject of module.subjects) {
          const types = await SubjectType.find({
            subject: subject._id,
            profs: instructorId
          }).populate('subject');

          subjectTypes.push(...types);
        }
      }

      res.status(200).json(subjectTypes);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  },
  async getSubjectsByClassByRole(req, res) {
    const { classId, userId } = req.params;
    const { sousPeriodeId } = req.query; // Récupérer sousPeriodeId depuis les paramètres de requête

    try {
        // Récupérer l'utilisateur pour vérifier son rôle
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Récupérer la classe et peupler les enseignements avec les sujets et les instructeurs
        const classe = await Classe.findById(classId)
            .populate({
                path: 'sousPeriodes.sousPeriodeId',
            })
            .populate({
                path: 'sousPeriodes.teachings',
                populate: [
                    { path: 'instructor' },
                    {
                        path: 'subjectType',
                        populate: {
                          path: 'subject',
                          populate: {
                            path: 'types'
                          }
                        }
                    },
                ],
            })
            .exec();

        if (!classe) {
            return res.status(404).json({ message: 'Class not found' });
        }

        // Trouver la sous-période spécifique
        const sousPeriode = classe.sousPeriodes.find(
            (sp) => sp.sousPeriodeId._id.toString() === sousPeriodeId
        );

        if (!sousPeriode) {
            return res.status(404).json({ message: 'Sous-période not found' });
        }

        let subjects = [];

        // Filtrer les enseignements en fonction du rôle de l'utilisateur
        if (user.role === 'instructor') {
            // Pour les instructeurs, retourner uniquement les sujets qu'ils enseignent
            subjects = sousPeriode.teachings
                .filter((teaching) => teaching.instructor && teaching.instructor._id.equals(userId))
                .map((teaching) => teaching.subjectType.subject);
        } else {
            // Pour les autres rôles, retourner tous les sujets de la sous-période
            subjects = sousPeriode.teachings.map((teaching) => teaching.subjectType.subject);
        }

        // Supprimer les doublons
        const uniqueSubjects = Array.from(
            new Map(subjects.map((subject) => [subject._id.toString(), subject])).values()
        );

        return res.status(200).json(uniqueSubjects);
    } catch (error) {
        console.error('Error fetching subjects by class and role:', error.message);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
,



async getBlocBySubjectType(req, res) {

  try {
    const {id} = req.params;

    const subjectType = await SubjectType.findById(id)
      .populate("subject profs avaibility bloc salles teaching")


    if (!subjectType) {
      return res.status(404).json({ message: "SubjectType not found" });
    }

    const bloc = await Bloc.findById(subjectType.bloc)



    return res.json({
      bloc,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
},
async getInstructorBySubjectType(req, res) {
  try {
    const {id} = req.params;


    const subjectType = await SubjectType.findById(id)
    .populate({
      path: "profs",
      select: "firstName lastName _id"
    })

    if (!subjectType) {
      return res.status(404).json({ message: "SubjectType not found" });
    }

    const instructors = subjectType.profs;

    return res.json({
      instructors,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
}

}
