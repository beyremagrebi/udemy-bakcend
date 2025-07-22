const ModuleLms = require("../model/module-lms");
const ClassLMS = require("../model/class-lms"); // required for getModuleByClass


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


exports.getModuleByClass = async (_req, _res) => {
    try {
        const classId = _req.params.classId;

        const foundClass = await ClassLMS.findById(classId).populate("modules");

        if (!foundClass) {
            return _res.status(404).send({ message: "Class not found" });
        }

        return _res.status(200).send(foundClass.modules);
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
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

        return _res.status(200).send({
            message: "Module deleted successfully",
            module: deletedModule
        });
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
    }
};
