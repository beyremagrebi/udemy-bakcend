const ClassLMS = require("../model/class-lms"); // required for getModuleByClass
const CourseLms = require("../model/course-lms");


exports.addCourseLms = async (_req, _res) => {
    try {
        const body = _req.body;
        const role = _req.user.role;

        if (role === "student" || role === "responsable") {
            return _res.status(403).send({ message: "Access denied: insufficient permissions" });
        }

        const savedModule = await CourseLms.create(body);
        return _res.status(201).send(savedModule);
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
    }
};


exports.updateCourseLms = async (_req, _res) => {
    try {
        const role = _req.user.role;
        if (role === "student" || role === "responsable") {
            return _res.status(403).send({ message: "Access denied: insufficient permissions" });
        }

        const updatedModule = await CourseLms.findByIdAndUpdate(
            _req.params.courseId,
            _req.body,
            { new: true }
        );

        if (!updatedModule) {
            return _res.status(404).send({ message: "Course not found" });
        }

        return _res.status(200).send(updatedModule);
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
    }
};


exports.getCourseLmsByClass = async (_req, _res) => {
    try {
        const classId = _req.params.classId;

        const foundClass = await ClassLMS.findById(classId).populate("courses");

        if (!foundClass) {
            return _res.status(404).send({ message: "Class not found" });
        }

        return _res.status(200).send(foundClass.modules);
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
    }
};


exports.getAllCoursesLms = async (req, res) => {
  try {
    const { scholarityConfigId } = req.query;

    if (!scholarityConfigId) {
      return res.status(400).json({ message: "`scholarityConfigId` query parameter is required." });
    }

    const courses = await CourseLms.find({ scholarityConfigId }).sort({ createdAt: -1 }).populate('modules');;

    return res.status(200).json(courses);
  } catch (err) {
    console.error("Error fetching courses:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};


exports.deleteCourseLms = async (_req, _res) => {
    try {
        const role = _req.user.role;
        if (role === "student" || role === "responsable") {
            return _res.status(403).send({ message: "Access denied: insufficient permissions" });
        }

        const deletedModule = await CourseLms.findByIdAndDelete(_req.params.courseId);

        if (!deletedModule) {
            return _res.status(404).send({ message: "Course not found" });
        }


        await ClassLMS.updateMany(
            { courses: _req.params.courseId },
            { $pull: { modules: _req.params.courseId } }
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
