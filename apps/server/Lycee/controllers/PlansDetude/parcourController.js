const { LyceeConfig } = require("../../../global/models/ScholarityConfig");
const Parcour = require("../../models/PlanDetude/Parcours");
const ParcourService = new (require("../../../services/lycee-college/plansDetude/parcourService"))(Parcour, LyceeConfig, "lycee");

exports.createParcour = async (req, res) => {
    await ParcourService.createParcour(req, res);
}

exports.getOneParcour = async (req, res) => {
    await ParcourService.getOneParcour(req, res);
}

exports.getAllParcours = async (req, res) => {
    await ParcourService.getAllParcours(req, res);
}

exports.getAllParcoursPagination = async (req, res) => {
    await ParcourService.getAllParcoursPagination(req, res);
}

exports.updateParcour = async (req, res) => {
    await ParcourService.updateParcour(req, res);
}

exports.deleteParcour = async (req, res) => {
    await ParcourService.deleteParcour(req, res);
}

exports.getLevelsByParcour = async (req, res) => {
  await ParcourService.getLevelsByParcour(req, res);
};
exports.getParcoursByLevel = async (req, res) => {
  await ParcourService.getParcoursByLevel(req, res);
};

