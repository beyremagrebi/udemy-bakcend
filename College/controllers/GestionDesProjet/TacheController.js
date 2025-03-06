// const nodemailer = require("nodemailer");
const cron = require("node-cron");

const Mailer = require("../../../utils/mailer");

const moment = require("moment");
const { default: mongoose } = require("mongoose");
const Tache = require("../../../College/models/GestionDesProjet/tache");
const User = require ("../../../global/models/User")
const Projet = require("../../../College/models/GestionDesProjet/Projet");
// // Create a nodemailer transporter to send emails.
// const transporter = nodemailer.createTransport({
//   host: "smtp.proservices-training-company.com",
//   port: 25,
//   auth: {
//     user: "mohamed.chaouech@proservices-training-company.com",
//     pass: "Proservices@123",
//   },
//   secure: false,
//   tls: {
//     // Disable strict hostname checks
//     rejectUnauthorized: false,
//   },
// });

// // Function to send email reminders
// async function sendEmail(subject, text, to) {
//   try {
//     let info = await transporter.sendMail({
//       from: "devis@proservices-training-company.com",
//       to: to,
//       subject: subject,
//       text: text,
//     });
//     console.log("Email sent: " + info.response);
//   } catch (error) {
//     console.error("Error sending email:", error);
//   }
// }

// Function to retrieve tasks and send reminders
async function processTasks() {
  try {
    let taches = await Tache.find();
    for (let Tache of taches) {
      if (Tache.rappel && Tache.rappel.length > 0 && Tache.rappel[0] !== "") {
        for (let rap of Tache.rappel) {
          // Suppose rap is your date string
          let formattedDate = moment(rap, "DD/MM/YYYY HH:mm:ss").toDate();

          //verifier si formatedDate equal to the current date without the seconds
          if (
            Math.abs(formattedDate.getTime() - new Date().getTime()) <= 1000
          ) {
            // for (let observateur of Tache.observateurs) {
            //   await sendEmail(
            //     "Rappel Tâche",
            //     `Rappel pour la tâche de nom: ${Tache.nom}`,
            //     observateur
            //   );
            // }
            for(let observateur of Tache.observateurs){
              Mailer.sendMail(
                observateur,
              `[${Tache.tacheNum}] Tâche : Rappel de tâche ${Tache.nom} `,
                {
                  ticketTag: Tache.tacheNum,
                  title: Tache.nom,
                  priority: Tache.priorite,
                  limitDate: Tache.dateLimite,
                  responsable: Tache.responsable,
                  oldStatus: Tache.statut,
                  newStatus: Tache.statut,
                  updateDate: Tache.updatedAt,
                  description: Tache.description,
                  FullName: "",
                },
              )
            }
            Mailer.sendMail(
              Tache.responsable,
            `[${Tache.tacheNum}] Tâche : Rappel de tâche ${Tache.nom} `,
              {
                ticketTag: Tache.tacheNum,
                title: Tache.nom,
                priority: Tache.priorite,
                limitDate: Tache.dateLimite,
                responsable: Tache.responsable,
                oldStatus: Tache.statut,
                newStatus: Tache.statut,
                updateDate: Tache.updatedAt,
                description: Tache.description,
                FullName: "",
              },
            )
          }
        }
      }
    }
  } catch (error) {
    console.error("Error processing tasks:", error);
  }
}

// Schedule a task to run every minute for testing purposes
//* * * * * * : seconds munites hours days ... every or any
cron.schedule("* * * * * *", async () => {
  await processTasks();
});

exports.createTache = async (req, res) => {
  try {
    
    const data = req.body;
    const user = await User.findById(req.user._id);
    const { projectId } = req.params;
    if (!user || !user.role) {
      return res.status(404).json({
        message: "Utilisateur non trouvé ou rôle non défini",
      });
    }

    const prefix = "#";

    const lastTiquet = await Tache.findOne({ projectId })
      .sort({ tacheNum: -1 })
      .exec();

    let counter = 1;
    if (lastTiquet && lastTiquet.tacheNum) {
      const lastCounter = parseInt(lastTiquet.tacheNum.slice(-5)); // Get the last 5 digits
      counter = lastCounter + 1;
    }

    const tacheNumero = `${prefix}${counter.toString().padStart(5, "0")}`;
    data.tacheNum = tacheNumero;

    let arrayObservateur = new Set(data.observateurs ? data.observateurs.split(",") : []);

    if (user.role === "company-admin") {
      arrayObservateur.add(user.email);
    } else if (user.role === "admin" || user.role === "utilisateur") {
      let populateOptions = {
        path: "facility",
        select: "enterpriseId -_id",
        populate: {
          path: "enterpriseId",
          select: "enterpriseAdmin -_id",
          populate: {
            path: "enterpriseAdmin",
            select: "email -_id"
          }
        }
      };
      const userconnected = await User.findById(req.user._id).populate(populateOptions);
      arrayObservateur.add(userconnected.facility.enterpriseId.enterpriseAdmin.email);
    }

    data.creerPar = req.user._id;
    data.projectId = projectId;
    let Taches = new Tache(data);

    if (data.nom.length < 2) {
      return res.status(404).send({ message: "Nom doit contenir au moins 2 caractères" });
    }
    if (data.description.length < 5) {
      return res.status(404).send({ message: "Description doit contenir au moins 5 caractères" });
    }
    if (!data.responsable) {
      return res.status(404).send({ message: "Responsable est obligatoire" });
    }
    if (!data.dateLimite) {
      return res.status(404).send({ message: "Date limite est obligatoire" });
    }

    if (req.files) {
      for (let file of req.files) {
        Taches.fichiers.push(file.filename);
      }
    }

    Taches.observateurs = Array.from(arrayObservateur);
     

    if (!data.rappel) {
      Taches.rappel = [];
    } else if (typeof data.rappel === "string") {
      Taches.rappel = data.rappel.split(",");
    }
    const savedTask = await Taches.save();
    if (!savedTask) {
      return res.status(400).send({ message: "Task not added" });
    }
    

    // Update the project's tachesId array
    const project = await Projet.findByIdAndUpdate(
      projectId,
      { $push: { tachesId: savedTask._id } },
      { new: true, useFindAndModify: false }
    );

    if (!project) {
      return res.status(404).send({ message: 'Project not found' });
    }

    // Taches.observateurs.forEach((observateur) => {
    //   sendEmail(
    //     "Nouvelle Tâche Ajoutée",
    //     `Une nouvelle tâche avec le nom : '${Taches.nom}' a été ajoutée par ${req.user.firstName} ${req.user.lastName}.`,
    //     observateur
    //   );
    // });

    console.log(savedTask.observateurs, ": observateurs");
    console.log(savedTask.responsable, ": responsable");

    for(let observateur of savedTask.observateurs){
      Mailer.sendMail(
        observateur,
      `[${savedTask.tacheNum}] Tâche : ${savedTask.nom} a été Créé  `,
        {
          ticketTag: savedTask.tacheNum,
          title: savedTask.nom,
          priority: savedTask.priorite,
          limitDate: savedTask.dateLimite,
          responsable: savedTask.responsable,
          oldStatus: savedTask.statut,
          newStatus: savedTask.statut,
          updateDate: savedTask.updatedAt,
          description: savedTask.description,
          FullName: req?.user?.firstName + " " + req?.user?.lastName,
        },
      )
    }

    Mailer.sendMail(
      savedTask.responsable,
    `[${savedTask.tacheNum}] Tâche : ${savedTask.nom} a été Créé  `,
      {
        ticketTag: savedTask.tacheNum,
          title: savedTask.nom,
          priority: savedTask.priorite,
          limitDate: savedTask.dateLimite,
          responsable: savedTask.responsable,
          oldStatus: savedTask.statut,
          newStatus: savedTask.statut,
          updateDate: savedTask.updatedAt,
          description: savedTask.description,
          FullName: req?.user?.firstName + " " + req?.user?.lastName,
      },
    )

    res.status(200).send(savedTask);
  } catch (err) {
    res.status(500).send(err.message);
  }
};
exports.getAllTasksByProjectID = async (req, res) => {
    try {
      const projectId = req.params.projectId;
      const user = await User.findById(req.user._id);
      
      if (!user || !user.role) {
        return res.status(404).json({
          message: "Utilisateur non trouvé ou rôle non défini",
        });
      }
  
      let project;
      if (user.role === "company-admin") {
        project = await Projet.findOne({ _id: projectId }).populate("tachesId");
      } else if (user.role === "admin" || user.role === "utilisateur") {
        project = await Projet.findOne({ _id: projectId, collaborateursEmail: user.email }).populate("tachesId");
      } else {
        return res.status(403).json({
          message: "Accès non autorisé pour ce rôle",
        });
      }
  
      if (!project) {
        return res.status(404).json({
          message: "Projet non trouvé ou accès non autorisé",
        });
      }
  
      const tasks = project.tachesId;
      if (!tasks || tasks.length === 0) {
        return res.status(404).json({
          message: "Aucune tâche trouvée pour ce projet",
        });
      }
  
      res.status(200).json(tasks);
    } catch (error) {
      res.status(500).send(error);
    }
  };

exports.updateTask = async (req, res) => {
  try {
    const newData = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }

    const user = await User.findById(req.user._id);
    if (!user || !user.role) {
      return res.status(404).json({
        message: "Utilisateur non trouvé ou rôle non défini",
      });
    }

    // Initialize arrayObservateur to ensure it's always defined
    let arrayObservateur = new Set(newData.observateurs ? newData.observateurs.split(",") : []);

    if (user.role === "company-admin") {
      arrayObservateur.add(user.email);
    } else if (user.role === "admin" || user.role === "utilisateur") {
      let populateOptions = {
        path: "facility",
        select: "enterpriseId -_id",
        populate: {
          path: "enterpriseId",
          select: "enterpriseAdmin -_id",
          populate: {
            path: "enterpriseAdmin",
            select: "email -_id"
          }
        }
      };
      const userconnected = await User.findById(req.user._id).populate(populateOptions);
      if (!arrayObservateur) {
        arrayObservateur = [];
      }
      arrayObservateur.push(userconnected.facility.enterpriseId.enterpriseAdmin.email);
    }

    // Validate fields
    if (newData.nom && newData.nom.length < 2) {
      return res.status(404).send({ message: "Nom doit contenir au moins 2 caractères" });
    }
    if (newData.description && newData.description.length < 5) {
      return res.status(404).send({ message: "Description doit contenir au moins 5 caractères" });
    }

    // Initialize fichiers array if not defined
    if (newData.fichiers === undefined) {
      newData.fichiers = [];
    }
    if (typeof newData.fichiers === "string") {
      newData.fichiers = newData.fichiers.split(",");
    }
    if (req.files && req.files.length > 0) {
      for (let file of req.files) {
        newData.fichiers.push(file.filename);
      }
    }

    // Handle rappel field
    if (typeof newData.rappel === "string") {
      newData.rappel = newData.rappel.split(",");
    }

    // Handle observateurs field
    if (typeof newData.observateurs === "string") {
      newData.observateurs = newData.observateurs.split(",");
    }

    // Handle commentaires field
    if (typeof newData.commentaires === "string") {
      newData.commentaires = JSON.parse(newData.commentaires);
    }

    newData.observateurs = Array.from(arrayObservateur); 

    // Update the task
    const updatedTask = await Tache.findByIdAndUpdate(req.params.id, newData, { new: true });

    if (!updatedTask) {
      return res.status(404).send({
        message: "Task not updated",
      });
    }
   
    // // Send email notifications
    // updatedTask.observateurs.forEach((observateur) => {
    //   sendEmail(
    //     "Tâche Modifiée",
    //     `La tâche portant le nom : '${updatedTask.nom}' a été modifiée par ${req.user.firstName} ${req.user.lastName}.`,
    //     observateur
    //   );
    // });

    for(let observateur of updatedTask.observateurs){
      Mailer.sendMail(
        observateur,
      `[${updatedTask.tacheNum}] Tâche : ${updatedTask.nom} a été Modifiée  `,
        {
          ticketTag: updatedTask.tacheNum,
          title: updatedTask.nom,
          priority: updatedTask.priorite,
          limitDate: updatedTask.dateLimite,
          responsable: updatedTask.responsable,
          oldStatus: req.body.statut,
          newStatus: updatedTask.statut,
          updateDate: updatedTask.updatedAt,
          description: updatedTask.description,
          FullName: req?.user?.firstName + " " + req?.user?.lastName,
        },
      )
    }

    Mailer.sendMail(
      updatedTask.responsable,
    `[${updatedTask.tacheNum}] Tâche : ${updatedTask.nom} a été Modifiée  `,
      {
        ticketTag: updatedTask.tacheNum,
        title: updatedTask.nom,
        priority: updatedTask.priorite,
        limitDate: updatedTask.dateLimite,
        responsable: updatedTask.responsable,
        oldStatus: req.body.statut,
        newStatus: updatedTask.statut,
        updateDate: updatedTask.updatedAt,
        description: updatedTask.description,
        FullName: req?.user?.firstName + " " + req?.user?.lastName,
      },
    )

    res.status(200).json({
      message: "Task updated successfully!",
      Tache: updatedTask,
    });
  } catch (err) {
    res.status(500).json({ message: "Internal server error", error: err.message });
  }
};

exports.updateStatutTask = async (req, res) => {
  try {
    const { statut } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }

    const user = await User.findById(req.user._id);
    if (!user || !user.role) {
      return res.status(404).json({
        message: "Utilisateur non trouvé ou rôle non défini",
      });
    }

    const oldStatut =  await Tache.findById(req.params.id);
    // Update the task
    const updateStatutTask = await Tache.findByIdAndUpdate(req.params.id, { statut : statut }, { new: true });

    if (!updateStatutTask) {
      return res.status(404).send({
        message: "Statut task not updated",
      });
    }
   
    // // Send email notifications
    // updatedTask.observateurs.forEach((observateur) => {
    //   sendEmail(
    //     "Tâche Modifiée",
    //     `La tâche portant le nom : '${updatedTask.nom}' a été modifiée par ${req.user.firstName} ${req.user.lastName}.`,
    //     observateur
    //   );
    // });

    for(let observateur of updateStatutTask.observateurs){
      Mailer.sendMail(
        observateur,
      `[${updateStatutTask.tacheNum}] Tâche : ${updateStatutTask.nom} Statut a éte Modifier  `,
        {
          ticketTag: updateStatutTask.tacheNum,
          title: updateStatutTask.nom,
          priority: updateStatutTask.priorite,
          limitDate: updateStatutTask.dateLimite,
          responsable: updateStatutTask.responsable,
          oldStatus: oldStatut.statut,
          newStatus: updateStatutTask.statut,
          updateDate: updateStatutTask.updatedAt,
          description: updateStatutTask.description,
          FullName: updateStatutTask.responsable,
        },
      )
    }

    Mailer.sendMail(
      updateStatutTask.responsable,
    `[${updateStatutTask.tacheNum}] Tâche : ${updateStatutTask.nom} Statut a éte Modifier `,
      {
        ticketTag: updateStatutTask.tacheNum,
        title: updateStatutTask.nom,
        priority: updateStatutTask.priorite,
        limitDate: updateStatutTask.dateLimite,
        responsable: updateStatutTask.responsable,
        oldStatus: oldStatut.statut,
        newStatus: updateStatutTask.statut,
        updateDate: updateStatutTask.updatedAt,
        description: updateStatutTask.description,
        FullName: updateStatutTask.responsable,
      },
    )

    res.status(200).json({
      message: "Task statut updated successfully!",
      Tache: updateStatutTask,
    });
  } catch (err) {
    res.status(500).json({ message: "Internal server error", error: err.message });
  }
};


exports.deleteTask = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }

    const deletedTask = await Tache.findByIdAndDelete(req.params.id);

    if (!deletedTask) {
      return res.status(404).send({
        message: "Task not found",
      });
    }

    // // Send email notifications to relevant users
    // deletedTask.observateurs.forEach((observateur) => {
    //   sendEmail(
    //     "Tâche Supprimée",
    //     `La tâche nommée '${deletedTask.nom}' a été supprimée par ${req.user.firstName} ${req.user.lastName}.`,
    //     observateur
    //   );
    // });

    for(let observateur of deletedTask.observateurs){
      Mailer.sendMail(
        observateur,
      `[${deletedTask.tacheNum}] Tâche : ${deletedTask.nom} a été Supprimé  `,
        {
          ticketTag: deletedTask.tacheNum,
          title: deletedTask.nom,
          priority: deletedTask.priorite,
          limitDate: deletedTask.dateLimite,
          responsable: deletedTask.responsable,
          oldStatus: deletedTask.statut,
          newStatus: deletedTask.statut,
          updateDate: deletedTask.updatedAt,
          description: deletedTask.description,
          FullName: req?.user?.firstName + " " + req?.user?.lastName,
        },
      )
    }

    Mailer.sendMail(
      deletedTask.responsable,
    `[${deletedTask.tacheNum}] Tâche : ${deletedTask.nom} a été Supprimé  `,
      {
        ticketTag: deletedTask.tacheNum,
        title: deletedTask.nom,
        priority: deletedTask.priorite,
        limitDate: deletedTask.dateLimite,
        responsable: deletedTask.responsable,
        oldStatus: deletedTask.statut,
        newStatus: deletedTask.statut,
        updateDate: deletedTask.updatedAt,
        description: deletedTask.description,
        FullName: req?.user?.firstName + " " + req?.user?.lastName,
      },
    )

    res.status(200).send("task deleted ");
  } catch (error) {
    res.status(500).send(error);
  }
};

exports.getComments = async (req, res) => {
  try {
    const TacheId = req.params.id;

    // Retrieve the task from the database
    const tache = await Tache.findById({ _id: TacheId }).populate({
      path: "commentaires.userId",
      select: "firstName lastName imageUrl"
    })

    if (!tache) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Extract comments from the task and return them
    const comments = tache.commentaires || []; // If task.commentaires is undefined, default to an empty array
    res.status(200).json({ comments });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error: error });
  }
};

exports.commentTask = async (req, res) => {
  try {
    const TacheId = req.params.id;

    const newComment = req.body.comment; // Assuming the request body contains a single comment object

    newComment.userId = new mongoose.Types.ObjectId(req.user._id);

    // Retrieve the task from the database
    const tache = await Tache.findById({ _id: TacheId });
    

    if (!tache) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Add the new comment to the task's commentaires array
    if (!tache.commentaires) {
        tache.commentaires = [];
    }
    // Add the new comment to the beginning of the commentaires array
    tache.commentaires.unshift(newComment);

        // Save the updated task back to the database
        const updatedTache = await tache.save();

        if (!updatedTache) {
          return res.status(404).json({ message: "Failed to update task" });
        }
    
        res.status(200).json({ message: "Comment added successfully", tache: updatedTache });
      } catch (error) {
        res.status(500).json({ message: "Internal server error" });
      }
    };

exports.deleteComment = async (req, res) => {
  try {
    const {TacheId, commentId} = req.query;

    // Find the tache by ID and remove the comment by its ID
    const updatedTache = await Tache.findByIdAndUpdate(
      TacheId,
      {
        $pull: { commentaires: { _id: commentId } }, // Pull the comment with the specific ID
      },
      { new: true } // Return the updated document
    );

    if (!updatedTache) {
      return res.status(404).json({ message: "Tache not found" });
    }

    res.status(200).json({
      message: "Comment deleted successfully",
      updatedTache,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getTask = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }

    const tache = await Tache.findById(req.params.id);

    if (!tache) {
      return res.status(404).send({ message: "Task not found" });
    }

    res.status(200).send(tache);
  } catch (error) {
    res.status(500).send(error);
  }
};
exports.getEmails = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.user._id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }
    const facilityId = req.params.facilityId;
    const user = await User.findById(req.user._id);

    if (!user || !user.role) {
      return res.status(404).json({
        message: "Utilisateur non trouvé ou rôle non défini",
      });
    }

    let userIds = [];

    if (user.role === "company-admin") {
      const companyAdminInfo = await User.findById(req.user._id).populate({
        path: "ownedFacilities",
        select: "users",
      });
      companyAdminInfo.ownedFacilities.forEach((facility) => {
        if (facility._id == facilityId) {
          userIds = facility.users;
        }
      });
    } else if (user.role ==="utilisateur") {
      const adminEditorInfo = await User.findById(req.user._id).populate({
        path: "facility",
        select: "users",
      });
      userIds = adminEditorInfo.facility.users;
    } else {
      return res.status(403).json({
        message: "Accès non autorisé pour ce rôle",
      });
    }

    const emailObjectsAdminEditor = await User.find({
      _id: { $in: userIds },
      role: { $in: ["utilisateur"] },
    }).select("email -_id");

    const emailObjectsCompanyAdmin = await User.find({
      _id: { $in: userIds },
      role: { $in: ["company-admin"] },
    }).select("email -_id");

    const emailsAdminEditor = emailObjectsAdminEditor.map((user) => user.email);
    const emailsCompanyAdmin = emailObjectsCompanyAdmin.map((user) => user.email);


    const allEmails = [...emailsCompanyAdmin, ...emailsAdminEditor];

    res.status(200).send({ emails: allEmails,  emailCompanyAdmin : emailsCompanyAdmin , emailsAdminEditor });
  } catch (error) {
    console.log(error)
    res.status(500).send(error);
  }
};

exports.getUsersAvatarsAdminEditor = async (req, res) => {
  try {

    if (!mongoose.Types.ObjectId.isValid(req.user._id)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    const user = await User.findById(req.user._id);

    if (!user || !user.role) {
      return res.status(404).json({
        message: "Utilisateur non trouvé ou rôle non défini",
      });
    }
    const facilityId = req.params.facilityId;

    let userIds = [];
    if (user.role === "company-admin") {
      const companyAdminInfo = await User.findById(req.user._id).populate({
        path: "ownedFacilities",
        select: "users",
      });
      companyAdminInfo.ownedFacilities.forEach((facility) => {
        if (facility._id == facilityId) {
          userIds = facility.users;
        }
      });
    } else if (user.role === "utilisateur") {
      const adminEditorInfo = await User.findById(req.user._id).populate({
        path: "facility",
        select: "users",
      });
      userIds = adminEditorInfo.facility.users;
    } else {
      return res.status(403).json({
        message: "Accès non autorisé pour ce rôle",
      });
    }

    const usersAdminEditor = await User.find({
      _id: { $in: userIds },
      role: { $in: ["utilisateur", "company-admin"] },
    });

    // Respond with the filtered users from all owned facilities
    res.status(200).json(usersAdminEditor);
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};
