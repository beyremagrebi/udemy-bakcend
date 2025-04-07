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
      return res.status(400).json({ message: "Email and androidId are required." });
    }

    const user = await User.findOne({ email }); 
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }


    let existingDevice = await DeviceInfo.findOne({ email });

    if (existingDevice) {
      if (existingDevice.androidId !== androidId) {
        return res.status(403).json({
          message: "Device mismatch. Login blocked.",
        });
      }

      existingDevice.lastActiveAt = new Date();
      await existingDevice.save();

      return res.status(200).json({
        message: "Device match. Login allowed.",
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
      message: "New device registered. Login allowed.",
      deviceInfo: newDevice,
    });
  } catch (error) {
    console.error("Error in saveOrCheckDeviceInfo:", error);
    res.status(500).json({ message: "Server error" });
  }
};

