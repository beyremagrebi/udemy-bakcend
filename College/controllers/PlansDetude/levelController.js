const { CollegeConfig } = require("../../../global/models/ScholarityConfig");
const Level = require("../../models/PlanDetude/Level");
const LevelService = new (require("../../../services/lycee-college/plansDetude/levelService"))(Level, CollegeConfig, "college");

exports.addLevel = async (req, res) => {
    await LevelService.createLevel(req, res);
}

exports.getOneLevel = async (req, res) => {
    await LevelService.getOneLevel(req, res);
}

exports.getAllLevels = async (req, res) => {
    await LevelService.getAllLevels(req, res);
}

exports.getAllLevelsPagination = async (req, res) => {
    await LevelService.getAllLevelsPagination(req, res);
}

exports.updateLevel = async (req, res) => {
    await LevelService.updateLevel(req, res);
}

exports.deleteLevel = async (req, res) => {
    await LevelService.deleteLevel(req, res);
}