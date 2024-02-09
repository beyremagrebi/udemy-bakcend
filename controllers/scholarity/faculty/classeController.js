const User = require("../../../models/User");
const { UniversityScholarityConfig } = require("../../../models/scholarity/ScholarityConfig");
const Classe = require("../../../models/scholarity/faculty/Classe");
const Parcours = require("../../../models/scholarity/faculty/Parcours");
const Periode = require("../../../models/scholarity/faculty/Periode");

module.exports = {
  async addClasse(req, res) {
    const classes = req.body;
    try {
      let scholarityConfigId;
      if (!req.query.scholarityConfigId) return res.status(400).json({ message: "scholarityConfigId is required" });
      scholarityConfigId = req.query.scholarityConfigId;

      const existingClasseName = new Set((await Classe.find({ scholarityConfigId })).map((cls) => cls.name.toLowerCase()));

      const classesToInsert = [];

      for (const classe of classes) {
        if (!classe.name) return res.status(400).json({ message: "Name is required" });

        if (existingClasseName.has(classe.name.toLowerCase())) return res.status(400).json({ message: `Le nom du classe exist deja : ${classe.name}` });
        const periode = await Periode.findById(classe.periode);
        if (!periode) return res.status(404).json({ message: "Periode not found" });
        const parcour = await Parcours.findById(classe.parcour);
        if (!parcour || !parcour.niveau) return res.status(400).json({ message: "Parcour or level not found" });
        const students = await User.find({ _id: { $in: classe.students } });
        const newClasse = new Classe({ name: classe.name, parcour: parcour._id, abilityMaximum: classe.abilityMaximum, scholarityConfigId: scholarityConfigId, periode: periode._id, students: students.length > 0 && students.map(std => std._id) });
        classesToInsert.push(newClasse);
        existingClasseName.add(classe.name);
        if (students.length > 0) {
          for (const std of students) {
            std.classe = newClasse._id;
            await std.save();
          }
        }
        parcour.classes.push(newClasse._id);
        await parcour.save();
        periode.classes.push(newClasse._id);
        await periode.save();
      }

      const config = await UniversityScholarityConfig.findById(scholarityConfigId);
      if (!config) return res.status(404).json({ message: "Scholarity config is not found" });
      const savedClasses = await Classe.insertMany(classesToInsert);
      config.classes.push(...savedClasses.map(cls => cls._id));
      await config.save();

      res.status(201).json({ message: "Classes ajoutes avec succes", savedClasses });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getAllClasses(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      const classes = await Classe.find({ scholarityConfigId }).populate("parcour periode students instructors");
      res.status(200).json(classes);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getOneClasse(req, res) {
    const { id } = req.params;
    try {
      const classe = await Classe.findById(id);
      if (!classe) return res.status(404).json({ message: "Classe not found" });
      res.status(200).json(classe);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async updateClasse(req, res) {
    const { id } = req.params;
    try {
      const classe = await Classe.findById(id);
      if (!classe) return res.status(404).json({ message: "Classe not found" });
      if (req.body.name && req.body.name === "") return res.status(400).json({ message: "Name is required" });
      let dublicateNameFound = false;
      const otherClasses = await Classe.find({ scholarityConfigId: classe.scholarityConfigId });
      otherClasses.forEach((cls) => {
        if (cls.name.toLowerCase() === req.body.name.toLowerCase() && cls._id.toString() !== id) dublicateNameFound = true;
      });
      if (dublicateNameFound) return res.status(400).json({ message: `Le nom de la classe existant : ${req.body.name}` });
      classe.abilityMaximum = req.body.abilityMaximum || classe.abilityMaximum;
      classe.name = req.body.name;
      if (req.body.parcour && req.body.parcour !== classe.parcour) {
        const oldParcour = await Parcours.findById(classe.parcour);
        oldParcour && oldParcour.classes.pull(classe._id);
        const newParcour = await Parcours.findById(req.body.parcour);
        if (!newParcour) return res.status(400).json({ message: "New Parcour not found" });
        if (!newParcour.niveau) return res.status(400).json({ message: "Level is not found in this parcour" });
        newParcour.classes.push(classe._id);
        await newParcour.save();
        classe.parcour = newParcour._id;
        await oldParcour.save();
      }
      if (req.body.periode && req.body.periode !== classe.periode) {
        const oldPeriode = await Periode.findById(classe.periode);
        oldPeriode && oldPeriode.classes.pull(classe._id);
        const newPeriode = await Periode.findById(req.body.periode);
        if (!newPeriode) return res.status(404).json({ message: "New periode not found" });
        newPeriode.classes.push(classe._id);
        await newPeriode.save();
        classe.periode = newPeriode._id;
        await oldPeriode.save();
      }
      await classe.save();
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async updateStudentInClasse(req, res) {
    const { id } = req.params;
    const { studentsToAdd, studentToDelete } = req.body;
    try {
      const classe = await Classe.findById(id);
      if (!classe) return res.status(404).json({ message: "Classe not found" });

      if (studentToDelete && studentToDelete.length > 0) {
        for (let studentId of studentToDelete) {
          const student = await User.findById(studentId);
          if (student) {
            student.classe = null;
            await student.save();
            classe.students.pull(student._id);
            await classe.save();
          }
        }
      }

      if (studentsToAdd && studentsToAdd.length > 0) {
        for (const studentId of studentsToAdd) {
          const student = await User.findById(studentId);
          if (!student) return res.status(404).json({ message: "Student not foun" });
          student.classe = classe._id;
          await student.save();
          classe.students.push(student._id);
          await classe.save();
        }
      }
      res.status(200).json({ message: "Classe updated successfully", classe });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  // todo : refactoring this function
  async deleteClasse(req, res) {
    const { id } = req.params;
    try {
      const classe = await Classe.findById(id);
      if (!classe) return res.status(404).json({ message: "Classe not found" });
      const config = await UniversityScholarityConfig.findById(classe.scholarityConfigId);
      const periode = await Periode.findById(classe.periode);
      const parcour = await Parcours.findById(classe.parcour);
      const students = await User.find({ classe: classe._id });
      if (students.length > 0) {
        for (const std of students) {
          std.classe = null;
          await std.save();
        }
      }
      config && config.classes.pull(classe._id);
      config && await config.save();
      periode && periode.classes.pull(classe._id);
      periode && await periode.save();
      parcour && parcour.classes.pull(classe._id);
      parcour && await parcour.save();
      await classe.deleteOne();
      res.status(200).json({ message: "Classe is deleted successfully" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
}
