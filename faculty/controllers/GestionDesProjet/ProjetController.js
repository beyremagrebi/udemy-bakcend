const { default: mongoose } = require("mongoose");
const Projet = require("../../../faculty/models/GestionDesProjet/Projet");
const { UniversityScholarityConfig } = require('../../../global/models/ScholarityConfig');

exports.createProject = async (req, res) => {
  const { nom, description, responsable, collaborateursEmail } = req.body;

  try {


    const scholarityConfigId = req.query.scholarityConfigId;
    if (!scholarityConfigId) {
      return res.status(400).json({ message: 'scholarityConfigId is required' });
    }
    const nbCollaborateurs = collaborateursEmail?.length;

    // Create a new instance of Projet using the Projet model
    const projet = new Projet({
      nom,
      description,
      responsable,
      collaborateursEmail,
      nbCollaborateurs,
      scholarityConfigId

    });

    if (nom.length < 2) {
      return res.status(400).send({ message: "Nom doit contenir au moins 2 caractères" });
    }
    if (!responsable) {
      return res.status(400).send({ message: "Responsable est obligatoire" });
    }

    if (!collaborateursEmail) {
      projet.collaborateursEmail = [];
    } else if (typeof collaborateursEmail === "string") {
      projet.collaborateursEmail = collaborateursEmail.split(",");
    }


    // Update the UniversityScholarityConfig to include the newly created project
    const config = await UniversityScholarityConfig.findById(scholarityConfigId);
    if (!config) {
      return res.status(404).send({ message: "UniversityScholarityConfig not found" });
    }

    const savedProjet = await projet.save();
    config.projet.push(savedProjet._id);
    await config.save();

    if (!savedProjet) {
      return res.status(400).send({ message: "Project not added" });
    }



    res.status(200).send(savedProjet);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

exports.getTasksByProjectID = async (req, res) => {
  try {
    const { projectID } = req.params;

    const project = await Projet.findById(projectID).populate("tachesId")

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Extract the tasks from the populated project
    const tasks = project.tachesId;
    // Return the tasks
    res.status(200).json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getTasksByProjectPaginationID = async (req, res) => {
  try {
    const { projectID } = req.params;
    const { page, limit } = req.query; // Default values for page and limit

    // Convert page and limit to integers
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);

    // Find the project
    const project = await Projet.findById(projectID);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Calculate pagination parameters
    const startIndex = (pageNumber - 1) * limitNumber;

    // Fetch the total count of tasks
    const totalTasksCount = await Projet.findById(projectID)
      .populate('tachesId')
      .then(project => project.tachesId.length);

    // Fetch the paginated tasks
    const paginatedTasks = await Projet.findById(projectID)
      .populate({
        path: "tachesId",
        options: {
          skip: startIndex,
          limit: limitNumber,
        },
      });

    // Extract the paginated tasks
    const tasks = paginatedTasks.tachesId;

    // Return the paginated tasks along with pagination metadata
    res.status(200).json({
      data: tasks,
      totalPages: Math.ceil(totalTasksCount / limitNumber),
      currentPage: pageNumber,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


exports.updateProject = async (req, res) => {
  try {
    const newData = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }
    let arraycollaborateursEmail = [];
    if (newData.collaborateursEmail) {
      arraycollaborateursEmail = newData.collaborateursEmail;
    }

    // Validate fields
    if (newData.nom && newData.nom.length < 2) {
      return res.status(404).send({ message: "Nom doit contenir au moins 2 caractères" });
    }

    if (typeof newData.collaborateursEmail === "string") {
      newData.collaborateursEmail = newData.collaborateursEmail.split(",");
    }
    newData.observateurs = arraycollaborateursEmail;

    if (typeof newData.tachesId === "string") {
      newData.tachesId = newData.tachesId.split(",");
    }

    newData.nbCollaborateurs = newData.collaborateursEmail?.length


    // Update the task
    const updatedProject = await Projet.findByIdAndUpdate(req.params.id, newData, { new: true });

    if (!updatedProject) {
      return res.status(404).send({
        message: "Project not updated",
      });
    }

    res.status(200).send(updatedProject)
  } catch (err) {
    res.status(500).json({
      message: err.message
    })
  }
}

exports.deleteProject = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }
    const deletedProject = await Projet.findByIdAndDelete(req.params.id);

    if (!deletedProject) {
      return res.status(404).send({
        message: "Project not found",
      });
    }
    res.status(200).send(deletedProject);
  } catch (err) {
    res.status(500).send({
      message: err.message
    })
  }
}

exports.getProjects = async (req, res) => {
  try {
    const { scholarityConfigId } = req.params;
    const { email, role } = req.user; // Extracting user email from req.user

    // Validate scholarityConfigId
    if (!scholarityConfigId || !mongoose.Types.ObjectId.isValid(scholarityConfigId)) {
      return res.status(400).send({ message: "Invalid scholarityConfigId" });
    }


    let projects;

    // Check if the user is a company-admin
    if (role === "company-admin") {
      // Get all projects based on the scholarityConfigId
      projects = await Projet.find({ scholarityConfigId: scholarityConfigId });
    } else {
      // Query to find projects that match the scholarityConfigId and the user's email
      projects = await Projet.find({
        scholarityConfigId: scholarityConfigId,
        $or: [
          { responsable: email },
          { collaborateursEmail: { $in: [email] } } // Check if email is in the array
        ]
      });
    }


    // Check if projects were found
    if (!projects || projects.length === 0) {
      return res.status(404).send({
        message: "No projects found for this user in the specified facility",
      });
    }

    // Return the found projects
    res.status(200).send(projects);
  } catch (err) {
    res.status(500).send({
      message: err.message
    });
  }
};
/**
 * This method retrieves all lessons in the system.
 * @author kamel fardi
 */
exports.getProjectsPagination = async (req, res) => {
  try {
    const { scholarityConfigId } = req.params;
    const { page, limit } = req.pagination;
    const { projectName, email } = req.query;

    // Validate scholarityConfigId
    if (!scholarityConfigId || !mongoose.Types.ObjectId.isValid(scholarityConfigId)) {
      return res.status(400).send({ message: "Invalid scholarityConfigId" });
    }

    // Build the filter object
    const filter = { scholarityConfigId };

    if (projectName) {
      // Case-insensitive regex for partial match (contains or starts with the phrase)
      filter.nom = { $regex: `^.*${projectName}.*`, $options: "i" };
    }

    if (email) {
      // Partial match for email (contains or begins with the phrase)
      filter.collaborateursEmail = { $regex: `^.*${email}.*`, $options: "i" };
    }

    // Fetch the filtered projects with pagination
    const projects = await Projet.find(filter)
      .skip((page - 1) * limit)
      .limit(limit);

    // Count total projects with the same filter
    const totalProjects = await Projet.countDocuments(filter);

    // Check if projects are found
    if (!projects.length) {
      return res.status(404).send({
        message: "Projects not found",
      });
    }

    // Send paginated response
    res.status(200).send({
      data: projects,
      totalPages: Math.ceil(totalProjects / limit),
      currentPage: page,
    });
  } catch (err) {
    res.status(500).send({
      message: err.message,
    });
  }
};


exports.getProject = async (req, res) => {
  try {
    const { user } = req.user;
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }
    const project = await Projet.findById(req.params.id);

    if (!project) {
      return res.status(404).send({
        message: "Project not found",
      });
    }
    res.status(200).send(project);
  } catch (err) {
    res.status(500).send({
      message: err.message
    })
  }
}