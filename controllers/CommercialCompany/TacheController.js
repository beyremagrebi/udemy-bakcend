//model

const nodemailer = require("nodemailer");
const cron = require("node-cron");

const moment = require("moment");

const { default: mongoose } = require("mongoose");
const Tache = require("../../models/CommercialCompany/Tache");

const User = require("../../models/User")
// Create a nodemailer transporter to send emails.
const transporter = nodemailer.createTransport({
  host: "smtp.proservices-training-company.com",
  port: 25,
  auth: {
    user: "mohamed.chaouech@proservices-training-company.com",
    pass: "Proservices@123",
  },
  secure: false,
  tls: {
    // Disable strict hostname checks
    rejectUnauthorized: false,
  },
});

// Function to send email reminders
async function sendEmail(subject, text, to) {
  try {
    let info = await transporter.sendMail({
      from: "devis@proservices-training-company.com",
      to: to,
      subject: subject,
      text: text,
    });
    console.log("Email sent: " + info.response);
  } catch (error) {
    console.error("Error sending email:", error);
  }
}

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
            for (let observateur of Tache.observateurs) {
              await sendEmail(
                "Rappel Tâche",
                `Rappel pour la tâche de nom: ${Tache.nom}`,
                observateur
              );
            }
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
    if (!user || !user.role) {
      return res.status(404).json({
        message: "Utilisateur non trouvé ou rôle non défini",
      });
    } 

    if (user.role === "company-admin") {
      if (!data.observateurs) {
        data.observateurs = [];
      }

       data.observateurs.push(user.email) 
    }  else if (user.role === "admin" || user.role === "editor") {

      let populateOptions = {
        path : "facility",
        select:"enterpriseId -_id",
        populate:{
          path: "enterpriseId",
          select : "enterpriseAdmin -_id",
          populate :{
            path:"enterpriseAdmin",
            select :"email -_id" 
          }
        } 
      };
      const userconnected = await User.findById(req.user._id).populate(populateOptions);

      if (!data.observateurs) {
        data.observateurs = [];
      }
      data.observateurs.push(userconnected.facility.enterpriseId.enterpriseAdmin.email)
    };

    data.creerPar = req.user._id;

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

    if (!data.rappel) {
      Taches.rappel = [];
    }
    if (typeof data.rappel === "string") {
      Taches.rappel = data.rappel.split(",");
    }
    if (typeof data.observateurs === "string") {
      Taches.observateurs = data.observateurs.split(",");
    }
    const savedTask = await Taches.save();
    if (!savedTask) {
      return res.status(400).send({ message: "Task not added" });
    }

    Taches.observateurs.forEach((observateur) => {
      sendEmail(
        "Nouvelle Tâche Ajoutée",
        `Une nouvelle tâche avec le nom : '${Taches.nom}' a été ajoutée par ${req.user.firstName} ${req.user.lastName}.`,
        observateur
      );
    });

    res.status(200).send(savedTask);
  } catch (err) {
    res.status(500).send(err);
  }
};

exports.getTasks = async (req, res) => {
  try {
    const facilityId = req.params.facilityId ;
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
        select: "users"
      });
      companyAdminInfo.ownedFacilities.forEach(facility=>{

              if (facility._id == facilityId) {

                userIds=facility.users 
              }

      })
     } else if (user.role === "admin" || user.role === "editor") {
      const adminEditorInfo = await User.findById(req.user._id).populate({
        path: "facility",
        select: "users"
      });
      userIds = adminEditorInfo.facility.users;
    } else {
      return res.status(403).json({
        message: "Accès non autorisé pour ce rôle",
      });
    }

    const tasks = await Tache.find({ creerPar: { $in: userIds } });
    if (!tasks.length) {
      return res.status(404).send({
        message: "Aucune tâche trouvée",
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

    if (newData.nom?.length < 2) {
      return res.status(404).send({ message: "Nom doit contenir au moins 2 caractères" });
    }
    if (newData.description?.length < 5) {
      return res.status(404).send({ message: "Description doit contenir au moins 5 caractères" });
    }

    // Assurez que newData est initialisé avec la propriété 'fichiers' qui est un tableau
    if (newData.fichiers === undefined) {
      newData.fichiers = [];
    }
    if (typeof newData.fichiers === "string") {
      // Si newData.fichiers est une chaîne, divisez-la en tableau
      newData.fichiers = newData.fichiers.split(",");
    }
    if (req.files && req.files.length > 0) {
      for (let file of req.files) {
        newData.fichiers.push(file.filename);
      }
    }

    if (typeof newData.rappel === "string") {
      newData.rappel = newData.rappel.split(",");
    }

    if (typeof newData.observateurs === "string") {
      newData.observateurs = newData.observateurs.split(",");
    }

    if (typeof newData.commentaires === "string") {
      // Si newData.commentaires est une chaîne de caractères, convertissez-la en tableau
      newData.commentaires = JSON.parse(newData.commentaires);
    }

    // Update the task
    const updatedTask = await Tache.findByIdAndUpdate(req.params.id, newData, { new: true });

    if(!updatedTask){
      return res.status(404).send({
        message: "Task not updated",
      });
    }

    // Send email notifications
    updatedTask.observateurs.forEach((observateur) => {
      sendEmail(
        "Tâche Modifiée",
        `La tâche portant le nom : '${updatedTask.nom}' a été modifiée par ${req.user.firstName} ${req.user.lastName}.`,
        observateur
      );
    });

    res.status(200).json({
      message: "Task updated successfully!",
      Tache: updatedTask,
    });
  } catch (err) {
    res.status(500).json({ message: "Internal server error", error: err });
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

    // Send email notifications to relevant users
    deletedTask.observateurs.forEach((observateur) => {
      sendEmail(
        "Tâche Supprimée",
        `La tâche nommée '${deletedTask.nom}' a été supprimée par ${req.user.firstName} ${req.user.lastName}.`,
        observateur
      );
    });

    res.status(200).send("task deleted ");
  } catch (error) {
    res.status(500).send(error);
  }
};

exports.getComments = async (req, res) => {
  try {
    const TacheId = req.params.id;

    // Retrieve the task from the database

    const tache = await Tache.findById({ _id: TacheId });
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
    await Tache.save();

    res.status(200).json({ message: "Comment added successfully", Tache });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error: error });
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
    const facilityId = req.params.facilityId ;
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
        select: "users"
      });
      companyAdminInfo.ownedFacilities.forEach(facility=>{
        if (facility._id == facilityId) {
          userIds=facility.users ;
        }
      })
    } else if (user.role === "admin" || user.role === "editor") {
      const adminEditorInfo = await User.findById(req.user._id).populate({
        path: "facility",
        select: "users"
      });
      userIds = adminEditorInfo.facility.users;
    } else {
      return res.status(403).json({
        message: "Accès non autorisé pour ce rôle",
      });
    }

    const emailObjects = await User.find({ 
      _id: { $in: userIds }, 
      role: { $in: ["admin", "editor"] } 
    }).select('email -_id');
  
    const emails = emailObjects.map(user => user.email);

    const emailObjectComapnyAdmin = await User.find({ 
      _id: { $in: userIds }, 
      role: { $in: ["company-admin"] } 
    }).select('email -_id');
  
    const emailCompanyAdmin = emailObjectComapnyAdmin.map(user => user.email);

    if (!emails) {
      return res.status(404).send({ message: "emails not found" });
    }

    if (!emailCompanyAdmin) {
      return res.status(404).send({ message: "email company-admin not found" });
    }

    res.status(200).send({emails , emailCompanyAdmin});
  } catch (error) {
    res.status(500).send(error);
  }
};
