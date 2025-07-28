const ClassLMS = require("../model/class-lms");

exports.addClassLms = async (_req, _res) => {
    try {
        const body = _req.body;
        const role = _req.user.role

        if (role === "student" || role === "instructor" || role === "responsable") {
            return _res.status(403).send("Access denied: insufficient permissions");
        }
        const savedClass = await ClassLMS.create(body);
        _res.status(201).send(savedClass);
    }
    catch (err) {
        return _res.status(500).send({ message: "Internal Server Error" });
    }


}

exports.updateClass = async (_req, _res) => {
    try {
        const body = _req.body;
        const role = _req.user.role

        if (role === "student" || role === "instructor" || role === "responsable") {
            return _res.status(403).send("Access denied: insufficient permissions");
        }
        const updated = await ClassLMS.findByIdAndUpdate(
            _req.params.classId,
            body,
            { new: true }
        );

        if (!updated) {
            return _res.status(404).send({ message: "Class not found" });
        }

        _res.status(200).send(updated);
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
    }
};


exports.getClassesByRole = async (_req, _res) => {
  try {
    const role = _req.user.role;
    const userId = _req.user._id;
    const { scholarityConfigId } = _req.query;

    if (!scholarityConfigId) {
      return _res.status(400).send({ message: "scholarityConfigId is required in query parameters." });
    }

    let filter = { scholarityConfigId };


    if (role === "student") {
      filter.students = userId;
    } else if (role === "instructor") {
      filter.instructors = userId;
    } else if (role === "responsable") {
      return _res.status(200).send([]);
    }

    const classes = await ClassLMS.find(filter);
    return _res.status(200).send(classes);
  } catch (err) {
    console.error("Error fetching classes:", err);
    return _res.status(500).send({ message: "Internal Server Error" });
  }
};

exports.getClassById = async (_req, _res) => {
  try {
    const classe = await ClassLMS.findById(_req.params.classId).populate([
      {
        path: "courses",
        populate: { path: "modules" }
      },
      {
        path: "students"
      }
    ]);

    if (!classe) {
      return _res.status(404).send("Class not found");
    }

    _res.status(200).send(classe);
  } catch (err) {
    console.error("Error fetching class:", err);
    return _res.status(500).send({ message: "Internal Server Error" });
  }
};




exports.deleteClassLms = async (_req, _res) => {
    try {
        const role = _req.user.role

        if (role === "student" || role === "instructor" || role === "responsable") {
            return _res.status(403).send("Access denied: insufficient permissions");
        }
        const classId = _req.params.classId;
        const deletedClass = await ClassLMS.findByIdAndDelete(classId);
        if (!deletedClass) {
            return _res.status(404).send("Class not found");
        }
        _res.status(200).send({
            message: "Class deleted successfully",
            class: deletedClass,
        });
    } catch (err) {
        console.error(err);
        return _res.status(500).send({ message: "Internal Server Error" });
    }
};

