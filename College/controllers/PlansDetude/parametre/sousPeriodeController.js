const { CollegeConfig } = require('../../../../global/models/ScholarityConfig');
const SousPeriode = require('../../../models/PlanDetude/parametre/SousPeriode');
const SousPeriodeService = new (require("../../../../services/lycee-college/sousPeriodeService"))(SousPeriode, CollegeConfig, "college");


exports.addSousPeriode = async (req, res) => {
    await SousPeriodeService.CreateSousPeriode(req, res);
}

exports.getAllSousPeriodes = async (req, res) => {
    await SousPeriodeService.getAllSousPeriodes(req, res);
}

exports.getAllSousPeriodesPagination = async (req, res) => {
    await SousPeriodeService.getAllSousPeriodesPagination(req, res);
}

exports.getOneSousPeriode = async (req, res) => {
    await SousPeriodeService.getOneSousPeriode(req, res);
}

exports.updateSousPeriode = async (req, res) => {
    await SousPeriodeService.updateSousPeriode(req, res);
}

exports.deleteSousPeriode = async (req, res) => {
    await SousPeriodeService.deleteSousPeriode(req, res);
}