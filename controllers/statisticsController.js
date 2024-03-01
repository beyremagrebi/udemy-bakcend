const User = require("../models/User");

exports.count = async (req, res) => {
    try {
        res.status(200).json({
            studentCount: await User.count({}),
        });
    } catch (error) {
        console.log(error)
        res.status(500).json({message: error.message})
    }
}