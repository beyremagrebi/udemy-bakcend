const AppVersion = require("../models/AppSettings")

exports.getAppSettings = async (req, res) => {
  try {
    const [latestVersion] = await AppVersion.find().sort({ date: -1 }).limit(1)
    if (latestVersion) {
      res.status(200).json(latestVersion)
    } else {
      res.status(200).json({ message: "No version found" })
    }
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}