const { UniversityScholarityConfig } = require("../../global/models/ScholarityConfig");
const Periode = require("../models/Periode");
const Classe = require('../models/Classe');

/**
 * Module handling operations related to periods in a university scholarity system.
 * @module periodeController
 */
module.exports = {

  /**
   * Adds new periods.
   * @author Med Aziz Guennichi
   * @async
   * @param {Object} req - The request object.
   * @param {Object} res - The response object.
   * @returns {Object} JSON response indicating success or failure.
   */
  async addPeriode(req, res) {
    const periodes = req.body; // Extracting periods from request body
    try {
      let scholarityConfigId;
      // Check if scholarityConfigId is provided
      if (!req.query.scholarityConfigId) return res.status(400).json({ message: "scholarityConfigId is required" });
      scholarityConfigId = req.query.scholarityConfigId; // Getting scholarityConfigId from query parameters

      // Retrieving existing period names for validation
      const existingPeriodName = new Set(
        (await Periode.find({ scholarityConfigId })).map((per) => per.name.toLowerCase())
      );

      const periodesToInsert = []; // Array to hold periods to be inserted

      for (const period of periodes) {
        // Checking if name and date are provided
        if (!period.name) return res.status(400).json({ message: "Name is required" });
        // Checking for duplicate period names
        if (existingPeriodName.has(period.name.toLowerCase())) return res.status(400).json({ message: `Le nom du periode exist deja : ${period.name}` });
        // Creating new periode instance
        const newPeriode = new Periode({ name: period.name, startDate: period.startDate, endDate: period.endDate, scholarityConfigId: scholarityConfigId });
        periodesToInsert.push(newPeriode); // Adding new periode to insert array
        existingPeriodName.add(period.name);
      }

      // Retrieving scholarity config and updating periods
      const config = await UniversityScholarityConfig.findById(scholarityConfigId);
      if (!config) return res.status(404).json({ message: "Scholarity config is not found" });
      // Inserting periods into database
      const savedPeriodes = await Periode.insertMany(periodesToInsert);
      config.periodes.push(...savedPeriodes.map(per => per._id));
      await config.save(); // Saving config changes

      // Responding with success message and saved periodes
      res.status(201).json({ message: "Periodes ajoutes avec succes", savedPeriodes });
    } catch (error) {
      console.error(error); // Logging error
      res.status(500).json({ message: "Internal Server Error" }); // Responding with internal server error
    }
  },

  /**
   * Retrieves all periods.
   * @async
   * @param {Object} req - The request object.
   * @param {Object} res - The response object.
   * @returns {Object} JSON response containing the list of periods.
   */
  async getAllPeriodes(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      const periodes = await Periode.find({ scholarityConfigId }).populate("classes");
      res.status(200).json(periodes);
    } catch (error) {
      console.error(error); // Logging error
      res.status(500).json({ message: "Internal Server Error" }); // Responding with internal server error
    }
  },

  async getAllPeriodesPagination(req, res) {
    const { scholarityConfigId } = req.params;
    const { page, limit } = req.pagination; // Extract pagination parameters
    const { name, startDate, endDate } = req.query;
    try {
      const filters = { scholarityConfigId };
      if (name) filters.name = { $regex: name, $options: "i" };
      if (startDate) filters.startDate = { $gte: startDate };
      if (endDate) filters.endDate = { $lte: endDate };
      // Query periodes with pagination
      const periodes = await Periode.find(filters)
        .skip((page - 1) * limit)
        .limit(limit);

      // Get total count for pagination info
      const totalPeriodes = await Periode.countDocuments(filters);

      res.status(200).json({
        data: periodes,
        totalPages: Math.ceil(totalPeriodes / limit),
        currentPage: page,
      });
    } catch (error) {
      console.error(error); // Log error to console
      res.status(500).json({ message: "Internal Server Error" }); // Respond with internal server error
    }
  },

  /**
   * Retrieves details of a specific period.
   * @author Med Aziz Guennichi
   * @async
   * @param {Object} req - The request object.
   * @param {Object} res - The response object.
   * @returns {Object} JSON response containing period details.
   */
  async getOnePeriode(req, res) {
    const { id } = req.params;
    try {
      const period = await Periode.findById(id);
      if (!period) return res.status(404).json({ message: "Periode not found" });
      res.status(200).json(period);
    } catch (error) {
      console.error(error); // Logging error
      res.status(500).json({ message: "Internal Server Error" }); // Responding with internal server error
    }
  },

  /**
   * Updates details of a specific period.
   * @author Med Aziz Guennichi
   * @async
   * @param {Object} req - The request object.
   * @param {Object} res - The response object.
   * @returns {Object} JSON response containing updated period details.
   */
  async updatePeriod(req, res) {
    const { id } = req.params;
    try {
      // Find the period by ID
      const period = await Periode.findById(id);
      if (!period) return res.status(404).json({ message: "Period not found" });
      // Check if name is provided
      if (req.body.name && req.body.name === "") return res.status(400).json({ message: "Name is required" });

      let duplicateNames = false;
      // Find other periods with the same scholarityConfigId
      const otherPeriodes = await Periode.find({ scholarityConfigId: period.scholarityConfigId });
      // Check for duplicate period names
      otherPeriodes.forEach((per) => {
        if (per.name.toLowerCase() === req.body.name.toLowerCase() && per._id.toString() !== id) duplicateNames = true;
      });
      if (duplicateNames) return res.status(400).json({ message: `Le nom de la periode existant : ${req.body.name}` });

      // Update period details
      period.name = req.body.name || period.name;
      period.startDate = req.body.startDate || period.startDate;
      period.endDate = req.body.endDate || period.endDate;
      await period.save(); // Save updated period details

      // Respond with success message and updated period
      res.status(200).json({ message: "Periode updated successfully", period });
    } catch (error) {
      console.error(error); // Logging error
      res.status(500).json({ message: "Internal Server Error" }); // Responding with internal server error
    }
  },

  /**
   * Deletes a specific period.
   * @author Med Aziz Guennichi
   * @async
   * @param {Object} req - The request object.
   * @param {Object} res - The response object.
   * @returns {Object} JSON response indicating success or failure.
   */
  async deletePeriod(req, res) {
    const { id } = req.params;
    try {
      // Find the period by ID
      const period = await Periode.findById(id);
      if (!period) return res.status(404).json({ message: "Period not found" });

      // Find the associated config and remove period from periodes array
      const config = await UniversityScholarityConfig.findById(period.scholarityConfigId);
      config && config.periodes.pull(period._id);
      config && await config.save(); // Save config changes

      const classes = await Classe.find({ periode: period._id });
      for (const cls of classes) {
        cls.periode = null;
        await cls.save();
      }

      // Delete the period from database
      await period.deleteOne();
      // Respond with success message
      res.status(200).json({ message: "Periode is deleted successfully" });
    } catch (error) {
      console.error(error); // Logging error
      res.status(500).json({ message: "Internal Server Error" }); // Responding with internal server error
    }
  }
}
