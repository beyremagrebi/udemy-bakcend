const Meet = require("../models/Meet");

exports.createMeet = async (req, res) => {
  try {
    const { name, instructorId, classeId } = req.body;
    const existingMeetName = await Meet.findOne({ name: { $regex: new RegExp('^' + name.toLowerCase() + '$', 'i') } });
    if (existingMeetName) {
      return res.status(400).json({ error: "Meet name already exists" });
    }
    const meet = new Meet({ name: name.toLowerCase(), instructorId, classeId });
    await meet.save();
    res.status(201).json(meet);
  } catch (error) {
    res.status(400).json({ error: error.message });
    console.log(error);
  }
}
exports.getMeetById = async (req, res) => {
  try {
    const meet = await Meet.findById(req.params.id);
    if (!meet) {
      return res.status(404).json({ error: "Meet not found" });
    }
    res.status(200).json(meet);
  } catch (error) {
    res.status(400).json({ error: error.message });
    console.log(error);
  }
}

exports.getMeetByName = async (req, res) => {
  try {
    const { name } = req.body;
    const meet = await Meet.findOne({ name: { $regex: new RegExp('^' + name.toLowerCase() + '$', 'i') } });
    if (!meet) {
      return res.status(404).json({ error: "Meet not found" });
    }
    res.status(200).json(meet);
  } catch (error) {
    res.status(400).json({ error: error.message });
    console.log(error);
  }
}

exports.deleteMeet = async (req, res) => {
  const user = req.user
  try {

    const meet = await Meet.findById(req.params.id);
    if (!meet) {
      return res.status(404).json({ error: "Meet not found" });
    }
    if (user.role === "student") {
      return res.status(200).json(meet);
    }
    await meet.deleteOne();
    res.status(200).json(meet);
  } catch (error) {
    res.status(400).json({ error: error.message });
    console.log(error);
  }
}
