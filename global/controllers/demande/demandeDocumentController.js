const DemandeDocument = require("../../models/DemandeDocument");
const User = require("../../models/User");
const { startOfDay, subMonths } = require("date-fns");
const { default: mongoose } = require("mongoose");
const cron = require("node-cron");

// Schedule the task to run every day at midnight
cron.schedule("0 0 * * *", async () => {
  // Calculate the date 3 months ago
  const threeMonthsAgo = subMonths(startOfDay(new Date()), 3);

  // Define an array of types to consider for deletion
  const typesToDelete = [
    "Révision de note",
    "Attestation de présence",
    "Carte étudiant",
    "Carte étudiant",
    "Réclamation",
    "Événement",
    "Autre",
  ]; // Add your specific types here

  // Delete demands with status "Terminer" and specific types
  await DemandeDocument.deleteMany({
    statut: "Terminer",
    type: { $in: typesToDelete },
    createdAt: { $lt: threeMonthsAgo }, // Check if dateDebut is more than 3 months ago
  });
});

exports.createDemandeDoc = async (req, res) => {
  try {
    console.log("Request Body:", req.body);  // Check the body content
    console.log("Request Files:", req.files); // Check the uploaded files

    let data = req.body;
    data.fichiers = [];  // Initialize the files array

    if (req.files) {
      req.files.forEach(file => {
        data.fichiers.push(file.filename);  // Assuming 'file.filename' holds the saved file name
      });
    }

    const userId = req.user._id;
    data.userId = userId;

    // Validation checks
    if (!data.type) {
      return res.status(400).json({ message: "Type de demande not found" });
    }
    if (!data.description) {
      return res.status(400).json({ message: "Description de demande not found" });
    }

    // Create and save the DemandeDocument instance
    const demandeDoc = new DemandeDocument(data);
    const savedDemandeDoc = await demandeDoc.save();

    // Respond with the saved document
    res.status(200).json(savedDemandeDoc);
  } catch (err) {
    console.error("Error creating demande document:", err);
    res.status(500).json({ message: "Internal server error", error: err.message });
  }
};

exports.getDemandesDoc = async (req, res) => {
  try {
    const demandesDoc = await DemandeDocument.find();
    if (!demandesDoc) {
      return res.status(404).json({
        message: "Aucune demande trouvée",
      });
    }
    res.status(200).json(demandesDoc);
  } catch (err) {
    res.status(500).send("Internal Server Error");
  }
};

exports.getDemandeDoc = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }

    const demandeDoc = await DemandeDocument.findById(req.params.id);

    if (!demandeDoc) {
      return res.status(404).json({
        message: "Aucune demande trouvée",
      });
    }
    res.status(200).json(demandeDoc);
  } catch (err) {
    res.status(500).send("Internal Server Error");
  }
};

exports.getDemandesDocByUserIdAdminOuEditor = async (req, res) => {
  try {
    const facilityId = req.params.facilityId ;

    if (!mongoose.Types.ObjectId.isValid(req.user._id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }

    if (!req.user.role || !req.user.role) {
      return res.status(404).json({
        message: "Utilisateur non trouvé ou rôle non défini",
      });
    }

    let populateOptions;

    if (req.user.role === "company-admin") {
      populateOptions ={
          path: "ownedFacilities",
          select: "users type scholarityConfigId",
          populate:{
            path: "scholarityConfigId",
            select: "filieres niveaux",
            populate: [{
              path: "filieres",
              select: "name",
            }, {
              path: "niveaux",
              select: "name",
            }]
          }
      };
    } else if ( req.user.role === "utilisateur") {
      populateOptions = {
          path: "facility",
          select: "users type scholarityConfigId",
          populate:{
            path: "scholarityConfigId",
            select: "filieres niveaux",
            populate: [{
              path: "filieres",
              select: "name",
            }, {
              path: "niveaux",
              select: "name",
            }]
          }
      };
    } else {
      populateOptions={
        path:"facility",
        select: "users type",
      }
    }

    const userConnectedInfo = await User.findById(req.user._id).populate(populateOptions);

    let userIds = [];
    let facilityType ;
    if(req.user.role === "company-admin"){
      if (userConnectedInfo.ownedFacilities && userConnectedInfo.ownedFacilities.length > 0) {
        userConnectedInfo.ownedFacilities.forEach(facility=>{
          if (facility._id == facilityId) {
            userIds=facility.users 
            facilityType = facility.type;
          }
  
        })
      }

      // userIds = userConnectedInfo.ownedFacilities[0].users;
    }else if(req.user.role === "utilisateur"){
      if (userConnectedInfo.facility) {
        userIds = userConnectedInfo.facility.users;
        facilityType = userConnectedInfo.facility.type;

      }
    }

  let studentsName = ["Default"]; // Initialize with "Default"
  let filieres = ["Default"];
  let niveaux = ["Default"];
  
  const promises = userIds.map((userId) => {
    return User.findById(userId)
      .then(user => {
        if (user && user.role === "student") {
          return user.firstName + " " + user.lastName;
        } else {
          return null; // Return null for non-student users
        }
      })
      .catch(() => {
        return null;
      });
  });

  const names = await Promise.all(promises);

  studentsName = studentsName.concat(names.filter(name => name !== null));
  
  if(facilityType === "faculty"){  
  
    if (userConnectedInfo.facility.scholarityConfigId) {
      filieres = filieres.concat(userConnectedInfo.facility.scholarityConfigId.filieres.map(filiere => filiere.name).sort());
      niveaux = niveaux.concat(userConnectedInfo.facility.scholarityConfigId.niveaux.map(niveau => niveau.name).sort());
    }
  
  }      
    // Find demandesDocument documents where the userId matches any of the user IDs
    const demandesDocsByPersonneConnecter = await DemandeDocument.find({ userId: { $in: userIds } });
    
    if (!demandesDocsByPersonneConnecter) {
      return res.status(404).json({
        message: "Aucune demande trouvée",
      });
    }

    res.status(200).json({
      demandesDocsByPersonneConnecter , 
      studentsName , 
      filieres, 
      niveaux
    });

  } catch (err) {
    res.status(500).send(err);
  }
};

exports.getDemandesDocByUserEtudiant = async (req, res)=>{
  try{
    const userId = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }
    const demandesDocumentByStudent = await DemandeDocument.find({ userId : userId});

    if (!demandesDocumentByStudent) {
      return res.status(404).json({
        message: "Aucune demande trouvée",
      });
    }

    res.status(200).send(demandesDocumentByStudent);
  }catch(err){
    res.status(500).send(err);
  }
}
exports.updateDemandeDoc = async (req, res) => {
    try {

      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).send({
          message: "Id invalide"
        });
      }
    
      const newData = req.body;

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

      const updateDemandeDoc = await DemandeDocument.findByIdAndUpdate(req.params.id, newData, { new: true });
      
      if (!updateDemandeDoc) {
        return res.status(404).send({
          message: "Demande document not updated"
        });
      }
  
      res.status(200).send(updateDemandeDoc);
    } catch (err) {
      res.status(500).send(err);
    }
};

exports.deleteDemandeDoc = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide"
      });
    }
    const deleteDemandeDoc = await DemandeDocument.findByIdAndDelete(req.params.id);
    // cons4
    if (!deleteDemandeDoc) {
      return res.status(404).send({
        message: "Demande document not deleted"
      });
    }

    res.status(200).send(deleteDemandeDoc);
  } catch (err) {
    res.status(500).send(err);
  }
};
