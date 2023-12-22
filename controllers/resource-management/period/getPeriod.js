const Facility = require("../../../models/Facility");
const Level = require("../../../models/Level");
const Period = require("../../../models/Period");
const Speciality = require("../../../models/Speciality");
const { isValidObjectId } = require("mongoose");

exports.getAllPeriods = async (req, res) => {
  const { facilityId } = req.params;
  try {
    if (!isValidObjectId(facilityId) || !(await Facility.findById(facilityId))) return res.status(404).json({ message: "Facility not found" });
    const periods = await Period.find({ facility: facilityId }).populate("level classes subjects modules");
    for (const period of periods) {
      const speciality = await Speciality.findById(period.level.speciality).populate("departement");
      if (!speciality) break;
      period.level.speciality = speciality;
    }
    res.status(200).json(periods);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.getAllPeriodsByLevel = async (req, res) => {
  const { levelCode } = req.params;
  try {
    const periods = await Level.findOne({ code: levelCode }).populate("periods");
    res.status(200).json(periods);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.getOnePeriod = async (req, res) => {
  const { code } = req.params;
  try {
    const period = await Period.findOne({ code });
    if (!period) return res.status(404).json({ message: "Period not found" });
    res.status(200).json(period);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
