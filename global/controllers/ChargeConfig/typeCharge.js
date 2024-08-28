const ChargeType = require("../../models/ChargeType");
const { Types } = require("mongoose")

exports.createChargeType = async (req, res) => {
  try {
    const data = req.body;
    if (data.title.length < 2) {
      return res.status(404).send({ message: "title doit contenir au moins 2 caractères" });
    }
    const chargeType = new ChargeType(data);
       
    const newChargeType = await chargeType.save();

    // Return the newly created ChargeType with a 200 status
    res.status(200).send(newChargeType);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create charge configuration", error: error.message });
  }
};

exports.getAllChargeTypes = async (req, res) => {
    try {
      const chargeTypes = await ChargeType.find();
  
      if (!chargeTypes || chargeTypes.length === 0) {
        return res.status(404).send({ message: "No charge configurations found" });
      }
  
      res.status(200).send(chargeTypes);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to retrieve charge configurations", error: error.message });
    }
  };
  
  exports.getChargeTypeById = async (req, res) => {
    const { chargeTypeId } = req.params;
  
    try {
      if (!Types.ObjectId.isValid(chargeTypeId)) {
        return res.status(400).send({ message: "Invalid ChargeType ID" });
      }
  
      const chargeType = await ChargeType.findById(chargeTypeId);
  
      if (!chargeType) {
        return res.status(404).send({ message: "ChargeType not found" });
      }
  
      res.status(200).send(chargeType);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to retrieve charge configuration", error: error.message });
    }
  };
  exports.updateChargeType = async (req, res) => {
    const { chargeTypeId } = req.params;
    const data = req.body;
  
    try {
      if (!Types.ObjectId.isValid(chargeTypeId)) {
        return res.status(400).send({ message: "Invalid ChargeType ID" });
      }
  
      const updatedChargeType = await ChargeType.findByIdAndUpdate(chargeTypeId, data, { new: true });
  
      if (!updatedChargeType) {
        return res.status(404).send({ message: "ChargeType not found" });
      }
  
      res.status(200).send(updatedChargeType);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to update charge configuration", error: error.message });
    }
  };
  exports.deleteChargeType = async (req, res) => {
    const { chargeTypeId } = req.params;
  
    try {
      if (!Types.ObjectId.isValid(chargeTypeId)) {
        return res.status(400).send({ message: "Invalid ChargeType ID" });
      }
  
      const deletedChargeType = await ChargeType.findByIdAndDelete(chargeTypeId);
      
      if (!deletedChargeType) {
        return res.status(404).send({ message: "ChargeType not found" });
      }
  
      res.status(200).send({ message: "ChargeType deleted successfully" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to delete charge configuration", error: error.message });
    }
  };
  
  
  