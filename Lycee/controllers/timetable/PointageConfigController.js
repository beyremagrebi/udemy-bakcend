const PointageConfig = require("../../models/timetable/PointageConfig");

module.exports = {
  async createPointageConfig(req, res) {
    try {
      const { maxPauseDuration, maxTotalPauseTime, maxWorkHours, ScholarityConfigId } = req.body;

      const newConfig = new PointageConfig({
        maxPauseDuration,
        maxTotalPauseTime,
        maxWorkHours,
        ScholarityConfigId,
      });

      await newConfig.save();
      res.status(201).json({ success: true, data: newConfig, message: "Configuration created successfully." });
    } catch (error) {
      console.error("Error creating PointageConfig:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async updatePointageConfig(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const updatedConfig = await PointageConfig.findByIdAndUpdate(id, updates, { new: true });

      if (!updatedConfig) {
        return res.status(404).json({ success: false, message: "Configuration not found." });
      }

      res.status(200).json({ success: true, data: updatedConfig, message: "Configuration updated successfully." });
    } catch (error) {
      console.error("Error updating PointageConfig:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async deletePointageConfig(req, res) {
    try {
      const { id } = req.params;
      const deletedConfig = await PointageConfig.findByIdAndDelete(id);

      if (!deletedConfig) {
        return res.status(404).json({ success: false, message: "Configuration not found." });
      }

      res.status(200).json({ success: true, message: "Configuration deleted successfully." });
    } catch (error) {
      console.error("Error deleting PointageConfig:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async getAllPointageConfigs(req, res) {
    try {
      const { id } = req.params;
      const configs = await PointageConfig.find({ ScholarityConfigId: id });
      res.status(200).json({ success: true, data: configs });
    } catch (error) {
      console.error("Error fetching PointageConfigs:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async getPointageConfigById(req, res) {
    try {
      const { id } = req.params;
      const config = await PointageConfig.findById(id);

      if (!config) {
        return res.status(404).json({ success: false, message: "Configuration not found." });
      }

      res.status(200).json({ success: true, data: config });
    } catch (error) {
      console.error("Error fetching PointageConfig by ID:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async updateValidationPointageConfig(req, res) {
    try {
      const { id } = req.params;
      const { validation } = req.body;

      const currentConfig = await PointageConfig.findById(id);
      if (!currentConfig) {
        return res.status(404).json({ success: false, message: "Configuration not found." });
      }

      // If the validation is set to "Valide", invalidate all other configurations with the same ScholarityConfigId
      if (validation === "Valide") {
        await PointageConfig.updateMany(
          { ScholarityConfigId: currentConfig.ScholarityConfigId, _id: { $ne: id } },
          { validate: "Non valide" }
        );
      }

      // Update the validation status of the current configuration
      const updatedConfig = await PointageConfig.findByIdAndUpdate(
        id,
        { validate: validation },
        { new: true }
      );

      res.status(200).json({ success: true, data: updatedConfig, message: "Configuration validation updated successfully." });
    } catch (error) {
      console.error("Error updating validation status:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async getValidatePointage(req, res) {
    try {
      const validate = 'Valide';
      const configs = await PointageConfig.find({ validate });

      res.status(200).json({ success: true, data: configs });
    } catch (error) {
      console.error("Error fetching validated PointageConfigs:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  },
};