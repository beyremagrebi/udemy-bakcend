const CategorieLms = require("../model/categorie-lms");

exports.addCategorie = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({ message: "Category name is required." });
        }

        const existing = await CategorieLms.findOne({ name });
        if (existing) {
            return res.status(409).json({ message: "Category already exists." });
        }

        const newCategorie = new CategorieLms({ name });
        await newCategorie.save();

        return res.status(201).json(newCategorie);
    } catch (err) {
        console.error("Error adding category:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
};

exports.updateCategorie = async (req, res) => {
    try {
        const { categorieId } = req.params;
        const { name } = req.body;

        const updated = await CategorieLms.findByIdAndUpdate(
            categorieId,
            { name },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Category not found" });
        }

        return res.status(200).json(updated);
    } catch (err) {
        console.error("Error updating category:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
};

exports.getAllCategorie = async (_req, res) => {
    try {
        const categories = await CategorieLms.find().sort({ createdAt: -1 });
        return res.status(200).json(categories);
    } catch (err) {
        console.error("Error fetching categories:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
};

exports.getOneCategorie = async (req, res) => {
    try {
        const { categorieId } = req.params;

        const categorie = await CategorieLms.findById(categorieId);
        if (!categorie) {
            return res.status(404).json({ message: "Category not found" });
        }

        return res.status(200).json(categorie);
    } catch (err) {
        console.error("Error fetching category:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
};

exports.deleteCategorie = async (req, res) => {
    try {
        const { categorieId } = req.params;
        const role = _req.user.role;

        if (role === "student" || role === "responsable") {
            return _res.status(403).send({ message: "Access denied: insufficient permissions" });
        }

        const deleted = await CategorieLms.findByIdAndDelete(categorieId);
        if (!deleted) {
            return res.status(404).json({ message: "Category not found" });
        }

        return res.status(200).json({ message: "Category deleted successfully" });
    } catch (err) {
        console.error("Error deleting category:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
};
