const AppVersion = require('../models/mobile/AppVersion');

exports.getLatestVersion = async (req, res) => {
    try {
        const [latestVersion] = await AppVersion.find().sort({ date: -1 }).limit(1);
        if (latestVersion) {
            res.status(200).json(latestVersion);
        } else {
            res.status(404).json({ message: "No version found" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}