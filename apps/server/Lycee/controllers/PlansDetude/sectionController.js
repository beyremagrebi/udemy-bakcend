const { LyceeConfig } = require("../../../global/models/ScholarityConfig");
const Section = require("../../models/PlanDetude/Section");
const SectionService = new (require("../../../services/lycee-college/plansDetude/sectionService"))(Section, LyceeConfig, "lycee");

exports.createSection = async (req, res) => await SectionService.createSections(req, res);
exports.getAllSections = async (req, res) => await SectionService.getAllSections(req, res);
exports.getAllSectionsPagination = async (req, res) => await SectionService.getAllSectionsPagination(req, res);
exports.getOneSection = async (req, res) => await SectionService.getOneSection(req, res);
exports.updateSection = async (req, res) => await SectionService.updateSection(req, res);
exports.deleteSection = async (req, res) => await SectionService.deleteSection(req, res);
exports.getSectionsByLevel = async (req, res) => {await SectionService.getSectionsByLevel(req, res);};
exports.getSectionsByParcour = async (req, res) => {await SectionService.getSectionsByParcour(req, res);};
