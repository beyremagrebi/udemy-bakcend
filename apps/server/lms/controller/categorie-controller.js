const CategorieLms = require("../model/categorie-lms");
exports.addCategories = async (req, res) => {
    try {
        const { names, scholarityConfigId } = req.body;

        if (!scholarityConfigId) {
            return res.status(400).json({ message: "`scholarityConfigId` is required." });
        }

        if (!Array.isArray(names) || names.length === 0) {
            return res.status(400).json({ message: "An array of category names is required." });
        }

        const cleanedNames = names.map(name => name?.trim()).filter(Boolean);

        const existingCategories = await CategorieLms.find({
            name: { $in: cleanedNames },
            scholarityConfigId,
        });
        const existingNames = existingCategories.map(cat => cat.name);

        const newNames = cleanedNames.filter(name => !existingNames.includes(name));

        if (newNames.length === 0) {
            return res.status(409).json({ message: "All categories already exist for this scholarityConfigId." });
        }

        const newCategories = newNames.map(name => ({
            name,
            scholarityConfigId,
        }));

        const insertedCategories = await CategorieLms.insertMany(newCategories);

        return res.status(201).json(insertedCategories);
    } catch (err) {
        console.error("Error adding categories:", err);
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

exports.getAllCategorie = async (req, res) => {
    try {
        const { scholarityConfigId } = req.query;

        if (!scholarityConfigId) {
            return res.status(400).json({ message: "`scholarityConfigId` query parameter is required." });
        }

        const categories = await CategorieLms.find({ scholarityConfigId }).sort({ createdAt: -1 });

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
        const role = req.user.role;

        if (role === "student" || role === "responsable") {
            return res.status(403).send({ message: "Access denied: insufficient permissions" });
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
