const ChargeConfig = require("../../models/ChargeConfig");
const Facility = require("../../models/Facility");

exports.createChargeConfig = async (req, res) => {
  try {
    const data = req.body;

   
 

    const chargeConfig = new ChargeConfig(data);

    const newChargeConfig = await chargeConfig.save();

    // Return the newly created ChargeConfig with a 200 status
    res.status(200).send(newChargeConfig);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create charge configuration", error: error.message });
  }
};

exports.getAllChargeConfigs = async (req, res) => {
    try {
      const chargeConfigs = await ChargeConfig.find();
  
      if (!chargeConfigs || chargeConfigs.length === 0) {
        return res.status(404).send({ message: "No charge configurations found" });
      }
  
      res.status(200).send(chargeConfigs);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to retrieve charge configurations", error: error.message });
    }
  };
  
  exports.getChargeConfigById = async (req, res) => {
    const { chargeConfigId } = req.params;
  
    try {
      if (!mongoose.Types.ObjectId.isValid(chargeConfigId)) {
        return res.status(400).send({ message: "Invalid ChargeConfig ID" });
      }
  
      const chargeConfig = await ChargeConfig.findById(chargeConfigId);
  
      if (!chargeConfig) {
        return res.status(404).send({ message: "ChargeConfig not found" });
      }
  
      res.status(200).send(chargeConfig);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to retrieve charge configuration", error: error.message });
    }
  };
  exports.updateChargeConfig = async (req, res) => {
    const { chargeConfigId } = req.params;
    const data = req.body;
  
    try {
      if (!mongoose.Types.ObjectId.isValid(chargeConfigId)) {
        return res.status(400).send({ message: "Invalid ChargeConfig ID" });
      }
  
      const updatedChargeConfig = await ChargeConfig.findByIdAndUpdate(chargeConfigId, data, { new: true });
  
      if (!updatedChargeConfig) {
        return res.status(404).send({ message: "ChargeConfig not found" });
      }
  
      res.status(200).send(updatedChargeConfig);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to update charge configuration", error: error.message });
    }
  };
  exports.deleteChargeConfig = async (req, res) => {
    const { chargeConfigId } = req.params;
  
    try {
      if (!mongoose.Types.ObjectId.isValid(chargeConfigId)) {
        return res.status(400).send({ message: "Invalid ChargeConfig ID" });
      }
  
      const deletedChargeConfig = await ChargeConfig.findByIdAndDelete(chargeConfigId);
      
      if (!deletedChargeConfig) {
        return res.status(404).send({ message: "ChargeConfig not found" });
      }
  
      res.status(200).send({ message: "ChargeConfig deleted successfully" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to delete charge configuration", error: error.message });
    }
  };
  
  
  