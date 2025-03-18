const { CollegeConfig } = require('../../../../global/models/ScholarityConfig');
const Periode = require('../../../models/PlanDetude/parametre/Periode');
const PeriodService = new (require("../../../../services/lycee-college/periodService"))(Periode, CollegeConfig, "college");


exports.addPeriode = async (req, res) => {
    await PeriodService.addPeriode(req, res);
}

exports.getAllPeriodes = async (req, res) => {
    await PeriodService.getAllPeriodes(req, res);
}

exports.getAllPeriodesPagination = async (req, res) => {
    await PeriodService.getAllPeriodesPagination(req, res);
}

exports.getOnePeriode = async (req, res) => {
    await PeriodService.getOnePeriode(req, res);
}

exports.updatePeriode = async (req, res) => {
    await PeriodService.updatePeriod(req, res);
}

exports.deletePeriode = async (req, res) => {
    await PeriodService.deletePeriod(req, res);
}