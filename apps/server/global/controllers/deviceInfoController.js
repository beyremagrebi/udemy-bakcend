const DeviceInfo = require("../models/devceInfo");

const User = require('../models/User')

exports.saveOrCheckDeviceInfo = async (req, res) => {
  try {
    const {
      email,
      androidId,
      serialNumber,
      fingerprint,
      device,
      hardware,
      host,
      androidVersionCodename,
    } = req.body;

    if (!email || !androidId) {
      return res.status(400).json({ message: "Email et androidId sont requis." });
    }

    const user = await User.findOne({ email }); 
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    let existingDevice = await DeviceInfo.findOne({ email });

    if (existingDevice) {
      if (existingDevice.androidId !== androidId) {
        return res.status(403).json({
          message: "Appareil non reconnu. Connexion bloquée.",
        });
      }

      existingDevice.lastActiveAt = new Date();
      await existingDevice.save();

      return res.status(200).json({
        message: "Appareil reconnu. Connexion autorisée.",
        deviceInfo: existingDevice,
      });
    }

    const newDevice = new DeviceInfo({
      email,
      androidId,
      serialNumber,
      fingerprint,
      device,
      hardware,
      host,
      androidVersionCodename,
      lastActiveAt: new Date(),
    });

    await newDevice.save();

    return res.status(201).json({
      message: "Nouvel appareil enregistré. Connexion autorisée.",
      deviceInfo: newDevice,
    });
  } catch (error) {
    console.error("Error in saveOrCheckDeviceInfo:", error);
    res.status(500).json({ message: "Erreur du serveur." });
  }
};


