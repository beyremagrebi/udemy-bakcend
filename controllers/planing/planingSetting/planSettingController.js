const Facility = require('../../../models/Facility');
const PlaningSettings = require('../../../models/planing/planingSettings');

module.exports = {
  // Create a new PlaningSetting
  async createPlaningSetting(req, res) {
    try {
      const { name,startTime, endTime, morningStart, morningEnd, afternoonStart, afternoonEnd, pause, facility } = req.body;
      
      // Check if the facility field is provided
      if (!facility) {
        return res.status(400).json({ message: "Facility ID is required" });
      }
  
      // Check if the provided facility ID is valid
      const isValidFacility = await Facility.findById(facility);
      if (!isValidFacility) {
        return res.status(404).json({ message: "Facility not found" });
      }
  
      // Create a new PlaningSettings instance with the provided details
      const planingSetting = new PlaningSettings({
        name,
        startTime,
        endTime,
        morningStart,
        morningEnd,
        afternoonStart,
        afternoonEnd,
        pause,
        facility
      });
  
      // Save the newly created PlaningSettings document
      await planingSetting.save();
  
      // Respond with a success message and the created PlaningSettings data
      res.status(201).json({ message: "Planing setting created successfully", data: planingSetting });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },

  // Get a single PlaningSetting by ID
  async getOnePlaningSetting(req, res) {
    const { settingId } = req.params;
    try {
      const planingSetting = await PlaningSettings.findById(settingId);
      if (!planingSetting) {
        return res.status(404).json({ message: 'PlaningSetting not found' });
      }
      res.status(200).json(planingSetting);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  },

  // Get all PlaningSettings
  async getAllPlaningSettings(req, res) {
    const { facilityId } = req.params;
    
    try {
        // Check if facilityId is provided
        if (!facilityId) {
            return res.status(400).json({ message: 'Facility ID is required' });
        }
        
        // Check if the provided facility ID is valid
        const isValidFacility = await Facility.findById(facilityId);
        if (!isValidFacility) {
            return res.status(404).json({ message: 'Facility not found' });
        }
        
        // Retrieve all planing settings for the specified facility
        const allPlaningSettings = await PlaningSettings.find({ facility: facilityId });
        res.status(200).json(allPlaningSettings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
},

  // Update a PlaningSetting by ID
  async updatePlaningSetting(req, res) {
    const { settingId } = req.params;
    try {
      const updatedPlaningSetting = await PlaningSettings.findByIdAndUpdate(settingId, req.body, { new: true });
      if (!updatedPlaningSetting) {
        return res.status(404).json({ message: 'PlaningSetting not found' });
      }
      res.status(200).json({ message: 'PlaningSetting updated successfully', data: updatedPlaningSetting });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  },

  // Delete a PlaningSetting by ID
  async deletePlaningSetting(req, res) {
    const { settingId } = req.params;
    try {
      const deletedPlaningSetting = await PlaningSettings.findByIdAndDelete(settingId);
      if (!deletedPlaningSetting) {
        return res.status(404).json({ message: 'PlaningSetting not found' });
      }
      res.status(200).json({ message: 'PlaningSetting deleted successfully' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  },
};
