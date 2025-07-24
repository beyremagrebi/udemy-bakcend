const ModuleLms = require("../model/module-lms");
const CourseLms = require("../model/course-lms");


exports.addModuleLms = async (_req, _res) => {
    try {
        const body = _req.body;
        const role = _req.user.role;

        if (role === "student" || role === "responsable") {
            return _res.status(403).send({ message: "Access denied: insufficient permissions" });
        }

        const savedModule = await ModuleLms.create(body);
        return _res.status(201).send(savedModule);
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
    }
};


exports.updateModuleLms = async (_req, _res) => {
    try {
        const role = _req.user.role;
        if (role === "student" || role === "responsable") {
            return _res.status(403).send({ message: "Access denied: insufficient permissions" });
        }

        const updatedModule = await ModuleLms.findByIdAndUpdate(
            _req.params.moduleId,
            _req.body,
            { new: true }
        );

        if (!updatedModule) {
            return _res.status(404).send({ message: "Module not found" });
        }

        return _res.status(200).send(updatedModule);
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
    }
};


exports.getModuleByCourses = async (_req, _res) => {
    try {
        const courseId = _req.params.courseId;

        const foundCourses = await CourseLms.findById(courseId).populate("modules");

        if (!foundCourses) {
            return _res.status(404).send({ message: "courses not found" });
        }

        return _res.status(200).send(foundCourses.modules);
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
    }
};


exports.getAllModules = async (req, res) => {
    try {
        const { scholarityConfigId } = req.query;

        if (!scholarityConfigId) {
            return res.status(400).json({ message: "`scholarityConfigId` query parameter is required." });
        }

        const foundModules = await ModuleLms.find({ scholarityConfigId }).sort({ createdAt: -1 });

        return res.status(200).json(foundModules);
    } catch (err) {
        console.error("Error fetching modules:", err);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};


exports.deleteModuleLms = async (_req, _res) => {
    try {
        const role = _req.user.role;
        if (role === "student" || role === "responsable") {
            return _res.status(403).send({ message: "Access denied: insufficient permissions" });
        }

        const deletedModule = await ModuleLms.findByIdAndDelete(_req.params.moduleId);

        if (!deletedModule) {
            return _res.status(404).send({ message: "Module not found" });
        }
        await CourseLms.updateMany(
            { modules: _req.params.moduleId },
            { $pull: { modules: _req.params.moduleId } }
        );
        return _res.status(200).send({
            message: "Module deleted successfully",
            module: deletedModule
        });
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
    }
};
