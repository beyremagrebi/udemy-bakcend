const AppVersion = require('../models/mobile/AppVersion');

exports.getLatestVersion = async (req, res) => {
    try {
        const latestVersion = await AppVersion.find().sort({date: -1}).limit(1);
        res.status(200).json(latestVersion);
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
}