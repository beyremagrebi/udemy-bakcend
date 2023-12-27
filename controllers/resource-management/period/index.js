const { addPeriod } = require("./addPeriod");
const { getAllPeriods, getAllPeriodsByLevel, getOnePeriod } = require("./getPeriod");
const { updatePeriod, updatePeriodLevel } = require("./updatePeriod");
const { deletePeriod } = require("./deletePeriod");


module.exports = {
  addPeriod,
  getAllPeriods,
  getAllPeriodsByLevel,
  getOnePeriod,
  updatePeriod,
  updatePeriodLevel,
  deletePeriod
}
