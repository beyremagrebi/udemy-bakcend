const { default: mongoose } = require("mongoose");
const GestionProjet = require("../../models/CommercialCompany/GestionProjet");
const Tache = require ("../../models/CommercialCompany/Tache")
exports.createProject = async (req, res)=>{
    try{
        const data = req.body;

        let Projet = new GestionProjet(data);

        if (data.nom.length < 2) {
            return res.status(400).send({ message: "Nom doit contenir au moins 2 caractères" });
          }
          if (!data.responsable) {
            return res.status(400).send({ message: "Responsable est obligatoire" });
          }

        //   if (!data.tachesId) {
        //     Projet.tachesId = [];
        //   } else if (typeof data.tachesId === "string") {
        //     Projet.tachesId = data.tachesId.split(",");
        //   }

        if (!data.collaborateursEmail) {
          Projet.collaborateursEmail = [];
        } else if (typeof data.collaborateursEmail === "string") {
          Projet.collaborateursEmail = data.collaborateursEmail.split(",");
        }

        const savedProjet = await Projet.save();
        if (!savedProjet) {
          return res.status(400).send({ message: "Project not added" });
        }

        res.status(200).send(savedProjet);
    }catch(err){
        res.status(500).json({
            message: err.message
        })
    }
}
exports.getTasksByProjectID = async (req, res) => {
  try {
    const { projectID } = req.params;

    // Find the project by its ID and populate the tachesId field with the associated tasks
    const project = await GestionProjet.findById(projectID).populate('tachesId');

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

exports.updateProject = async (req, res)=>{
    try{
        const newData = req.body;

        if(!mongoose.Types.ObjectId.isValid(req.params.id)){
            return res.status(400).send({
                message: "Id invalide",
              });
        }
        let arraycollaborateursEmail = [];
        if (newData.collaborateursEmail) {
            const splitt = newData.collaborateursEmail.split(",");
            arraycollaborateursEmail.push(...splitt);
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


        // Update the task
        const updatedProject = await GestionProjet.findByIdAndUpdate(req.params.id, newData, { new: true });

        if (!updatedProject) {
          return res.status(404).send({
            message: "Project not updated",
          });
        }

        res.status(200).send(updatedProject)
    }catch(err){
        res.status(500).json({
            message: err.message
        })
    }
}

exports.deleteProject = async (req, res)=>{
  try{
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }
    const deletedProject = await GestionProjet.findByIdAndDelete(req.params.id);

    if (!deletedProject) {
      return res.status(404).send({
        message: "Project not found",
      });
    }
    res.status(200).send(deletedProject);
  }catch(err){
    res.status(500).send({
        message: err.message
    })
  }
}

exports.getProjects = async (req, res)=>{
  try{
    const projects = await GestionProjet.find();

    if (!projects) {
      return res.status(404).send({
        message: "Projects not found",
      });
    }
    res.status(200).send(projects);
  }catch(err){
    res.status(500).send({
        message: err.message
    })
  }
}

exports.getProject = async (req, res)=>{
  try{
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }
    const project = await GestionProjet.findById( req.params.id );

    if (!project) {
      return res.status(404).send({
        message: "Project not found",
      });
    }
    res.status(200).send(project);
  }catch(err){
    res.status(500).send({
        message: err.message
    })
  }
}