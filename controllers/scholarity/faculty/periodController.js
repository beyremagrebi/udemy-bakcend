const { UniversityScholarityConfig } = require("../../../models/scholarity/ScholarityConfig");
const Periode = require("../../../models/scholarity/faculty/Periode");

module.exports = {
  async addPeriode(req, res) {
    const periodes = req.body;
    try {
      let scholarityConfigId;
      if (!req.query.scholarityConfigId) return res.status(400).json({ message: "scholarityConfigId is required" });
      scholarityConfigId = req.query.scholarityConfigId;

      const existingPeriodName = new Set(
        (await Periode.find({ scholarityConfigId })).map((per) => per.name.toLowerCase())
      );

      const periodesToInsert = [];

      for (const period of periodes) {
        if (!period.name || !period.date) return res.status(400).json({ message: "Name and date is required" });
        if (existingPeriodName.has(period.name.toLowerCase())) return res.status(400).json({ message: `Le nom du periode exist deja : ${period.name}` });
        const newPeriode = new Periode({ name: period.name, date: period.date, scholarityConfigId: scholarityConfigId });
        periodesToInsert.push(newPeriode);
        existingPeriodName.add(period.name);
      }
      const config = await UniversityScholarityConfig.findById(scholarityConfigId);
      if (!config) return res.status(404).json({ message: "Scholarity config is not found" });
      const savedPeriodes = await Periode.insertMany(periodesToInsert);
      config.periodes.push(...savedPeriodes.map(per => per._id));
      await config.save();
      res.status(201).json({ message: "Periodes ajoutes avec succes", savedPeriodes });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getAllPeriodes(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      const periodes = await Periode.find({ scholarityConfigId });
      res.status(200).json(periodes);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getOnePeriode(req, res) {
    const { id } = req.params;
    try {
      const period = await Periode.findById(id);
      if (!period) return res.status(404).json({ message: "Periode not found" });
      res.status(200).json(period);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async updatePeriod(req, res) {
    const { id } = req.params;
    try {
      const period = await Periode.findById(id);
      if (!period) return res.status(404).json({ message: "Period not found" });
      if (req.body.name && req.body.name === "") return res.status(400).json({ message: "Name is required" });
      let dublicateNames = false;
      const otherPeriodes = await Periode.find({ scholarityConfigId: period.scholarityConfigId });
      otherPeriodes.forEach((per) => {
        if (per.name.toLowerCase() === req.body.name.toLowerCase() && per._id.toString() !== id) dublicateNames = true;
      });
      if (dublicateNames) return res.status(400).json({ message: `Le nom de la periode existant : ${req.body.name}` });
      if (req.body.date && req.body.date === "") return res.status(400).json({ message: "Date is required" });
      period.name = req.body.name && req.body.name;
      period.date = req.body.date && req.body.date;
      await period.save();
      res.status(200).json({ message: "Periode updated successfully", period });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async deletePeriod(req, res) {
    const { id } = req.params;
    try {
      const period = await Periode.findById(id);
      if (!period) return res.status(404).json({ message: "Period not found" });
      const config = await UniversityScholarityConfig.findById(period.scholarityConfigId);
      config && config.periodes.pull(period._id);
      config && await config.save();
      await period.deleteOne();
      res.status(200).json({ message: "Periode is deleted successfully" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
}
