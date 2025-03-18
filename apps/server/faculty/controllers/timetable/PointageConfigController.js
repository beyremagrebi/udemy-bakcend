const PointageConfig = require("../../models/timetable/PointageConfig");


exports.createPointageConfig = async (req, res) => {
  try {
      const { maxPauseDuration, maxTotalPauseTime, maxWorkHours, ScholarityConfigId } = req.body;

      // Check if all three values are "00:00:00"
      if (maxPauseDuration === "00:00:00" && maxTotalPauseTime === "00:00:00" && maxWorkHours === "00:00:00") {
          return res.status(400).json({ success: false, message: "All values cannot be 00:00:00." });
      }

      // Check for duplicates (same maxPauseDuration, maxTotalPauseTime, and maxWorkHours)
      const existingConfig = await PointageConfig.findOne({
          maxPauseDuration,
          maxTotalPauseTime,
          maxWorkHours,
          ScholarityConfigId
      });

      if (existingConfig) {
          return res.status(400).json({ success: false, message: "A configuration with the same values already exists." });
      }

      // Create new configuration
      const newConfig = new PointageConfig({
          maxPauseDuration,
          maxTotalPauseTime,
          maxWorkHours,
          ScholarityConfigId
      });

      await newConfig.save();
      res.status(201).json({ success: true, data: newConfig, message: "Configuration created successfully." });
  } catch (error) {
      console.log(error);
      res.status(500).json({ success: false, error: error.message });
  }
};

  exports.getAllPointageConfigs = async (req, res) => {
    try {
          const {id} = req.params ;
      const configs = await PointageConfig.find({ScholarityConfigId : id});
      res.status(200).json({ success: true, data: configs });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  };
  

  exports.getPointageConfigById = async (req, res) => {
    try {
      const { id } = req.params;
  
      const config = await PointageConfig.findById(id);
      if (!config) {
        return res.status(404).json({ success: false, message: "Configuration not found." });
      }
  
      res.status(200).json({ success: true, data: config });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  };
  
  exports.updatePointageConfig = async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      console.log("updates", updates);
  
      // If updating the time fields, validate them
      if (
        updates.maxPauseDuration !== undefined &&
        updates.maxTotalPauseTime !== undefined &&
        updates.maxWorkHours !== undefined
      ) {
        // Check if all three values are "00:00:00"
        if (
          updates.maxPauseDuration === "00:00:00" &&
          updates.maxTotalPauseTime === "00:00:00" &&
          updates.maxWorkHours === "00:00:00"
        ) {
          return res
            .status(400)
            .json({ success: false, message: "All values cannot be 00:00:00." });
        }
  
        // Check for duplicates: find a config with the same time values and ScholarityConfigId
        const existingConfig = await PointageConfig.findOne({
          maxPauseDuration: updates.maxPauseDuration,
          maxTotalPauseTime: updates.maxTotalPauseTime,
          maxWorkHours: updates.maxWorkHours,
          ScholarityConfigId: updates.ScholarityConfigId,
        });
  
        // If a duplicate exists and it's not the one we're updating, return an error
        if (existingConfig && existingConfig._id.toString() !== id) {
          return res
            .status(400)
            .json({ success: false, message: "A configuration with the same values already exists." });
        }
      }
  
      // Proceed with updating the configuration
      const updatedConfig = await PointageConfig.findByIdAndUpdate(id, updates, { new: true });
      console.log(updatedConfig);
  
      if (!updatedConfig) {
        return res.status(404).json({ success: false, message: "Configuration not found." });
      }
  
      res.status(200).json({ success: true, data: updatedConfig, message: "Configuration updated successfully." });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  };
  
  exports.updateValidationPointageConfig = async (req, res) => {
    try {
      const { id } = req.params; 
      const { validation } = req.body; 
  
    
      const currentConfig = await PointageConfig.findById(id);
      if (!currentConfig) {
        return res.status(404).json({
          success: false,
          message: "Configuration not found.",
        });
      }
  
   
      if (validation === "Valide") {
        await PointageConfig.updateMany(
          { 
            ScholarityConfigId: currentConfig.ScholarityConfigId, 
            _id: { $ne: id }, 
          },

          { validate: "Non valide" }

        );
      }
  
    
      const updatedConfig = await PointageConfig.findByIdAndUpdate(
        id, 

        { validate : validation }, 

        { new: true } 
      );


      res.status(200).json({
        success: true,
        data: updatedConfig,
        message: "Configuration updated successfully.",
      });
    } catch (error) {

      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  };

  exports.deletePointageConfig = async (req, res) => {
    try {
      const { id } = req.params;
  
      const deletedConfig = await PointageConfig.findByIdAndDelete(id);
      if (!deletedConfig) {
        return res.status(404).json({ success: false, message: "Configuration not found." });
      }
  
      res.status(200).json({ success: true, message: "Configuration deleted successfully." });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  };

  exports.getValidatePointage = async (req, res) => {
    try {

      const validate = 'Valide'
    
      const config = await PointageConfig.find({validate : validate});
      console.log(config)


      res.status(200).json({ success: true, data: config });
    } catch (error) {
      console.log(error);
      res.status(500).json({ success: false, error: error.message });
    }
  };
  
  
  
  
  