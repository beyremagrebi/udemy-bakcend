const { default: mongoose } = require("mongoose");
const DemandeEvent = require("../../models/DemandeEvent");
const DemandeDoc = require("../../models/DemandeDocument");

const User = require("../../models/User");
const moment = require("moment");

exports.addEvent = async (req, res) => {
  try {
    let data = req.body;
    data.creerPar = req.user._id;

    if (data.nom.length < 2) {
      return res.status(404).send({ message: "Nom doit contenir au moins 2 caractères" });
    }
    if (!data.description) {
      return res.status(404).send({ message: "Description est obligatoire" });
    }
    if (!data.categorie) {
      return res.status(404).send({ message: "Categorie est obligatoire" });
    }
    if (!data.dateDebut) {
      return res.status(404).send({ message: "Date debut est obligatoire" });
    }
    if (!data.heureDebut) {
      return res.status(404).send({ message: "Heure debut est obligatoire" });
    }
    if (!data.lieu) {
      return res.status(404).send({ message: "Lieu est obligatoire" });
    }
    if (!data.capacite) {
      return res.status(404).send({ message: "Capaciter est obligatoire" });
    }

    if (data.lieu === "En ligne" && !data.lien) {
      return res.status(404).send({ message: "Lien est obligatoire" });
    }

    if (data.lieu === "En présentiel" && !data.lieuPrecis) {
      return res.status(404).send({ message: "Lieu Precis est obligatoire" });
    }

    const newEvent = new DemandeEvent(data);

    if (req.file) {
      newEvent.image = req.file.filename;
    }

    if (!data.coOrganisateurs) {
      newEvent.coOrganisateurs = [];
    }

    if (typeof data.coOrganisateurs === "string") {
      newEvent.coOrganisateurs = data.coOrganisateurs.split(",");
    }

    if (!data.datesRecurrenceEvent) {
      newEvent.datesRecurrenceEvent = [];
    }
    if (typeof data.datesRecurrenceEvent === "string") {
      newEvent.datesRecurrenceEvent = data.datesRecurrenceEvent.split(",");
    }

    const ajouterEvent = await newEvent.save();

    if (!ajouterEvent) {
      return res.status(404).send({
        message: "Event not added"
      });
    }

    res.status(200).send(ajouterEvent);
  } catch (err) {
    res.status(500).send(err);
  }
};

exports.getAllEvents = async (req, res) => {
  try {
    const events = await DemandeEvent.find();

    if (!events) {
      return res.status(404).send({
        message: "Events not found"
      });

    }

    res.status(200).send(events);
  }
  catch (err) {
    res.status(500).send(err);
  }
}

exports.getEventAddedOrNot = async (req, res) => {
  try {

    const { demandeId } = req.params;

    const demandeById = await DemandeDoc.findById(demandeId);

    const event = await DemandeEvent.find({ creerPar: demandeById.userId, descriptionDemande: demandeById.description }).countDocuments();

    res.status(200).send({ result: event });
  }
  catch (err) {
    res.status(500).send(err);
  }
}

exports.getEventsByConnection = async (req, res) => {
  try {

    const facilityId = req.params.facilityId;

    // const userId = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(req.user._id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }

    const user = await User.findById(req.user._id).select("role -_id");

    if (!user || !user.role) {
      return res.status(404).json({
        message: "Utilisateur non trouvé ou rôle non défini",
      });
    }

    let populateOptions;

    if (user.role === "company-admin") {
      populateOptions = {
        path: "ownedFacilities",
        select: "users",
      };
    } else if (user.role === "utilisateur" || user.role === "student") {
      populateOptions = {
        path: "facility",
        select: "users",
      };
    } else {
      populateOptions = {
        path: "facility",
        select: "users",
      }
    }
    const userConnectedInfo = await User.findById(req.user._id).populate(populateOptions);

    let userIds = [];

    if (user.role === "company-admin") {
      const companyAdminInfo = await User.findById(req.user._id).populate({
        path: "ownedFacilities",
        select: "users"
      });
      companyAdminInfo.ownedFacilities.forEach(facility => {
        if (facility._id == facilityId) {
          userIds = facility.users
        }

      })
    } else if (user.role === "utilisateur" || user.role === "student") {
      userIds = userConnectedInfo.facility.users;
    }

    // Find demandesDocument documents where the userId matches any of the user IDs
    const eventsByPersonneConnecter = await DemandeEvent.find({ creerPar: { $in: userIds }, facilityId: facilityId });

    if (!eventsByPersonneConnecter) {
      return res.status(404).json({
        message: "Aucune demande trouvée",
      });
    }

    res.status(200).json({ eventsByPersonneConnecter });
  } catch (err) {
    res.status(500).send(err);
  }

};

exports.getStudentsNameByConnection = async (req, res) => {
  try {

    const facilityId = req.params.facilityId;

    if (!mongoose.Types.ObjectId.isValid(req.user._id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }

    const user = await User.findById(req.user._id).select("role");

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
    } else if (user.role === "utilisateur" || user.role === "student") {
      const adminOrStudentInfo = await User.findById(req.user._id).populate({
        path: "facility",
        select: "users",
      });
      userIds = adminOrStudentInfo.facility.users;
    } else {
      return res.status(403).json({
        message: "Accès non autorisé pour ce rôle",
      });
    }

    const namesObjectStudent = await User.find({
      _id: { $in: userIds },
      role: { $in: ["student"] },
    }).select("firstName lastName");

    // const nameStudents = namesObjectStudent.map((user) => user.firstName + " " + user.lastName);


    res.status(200).json(namesObjectStudent);
  } catch (err) {
    res.status(500).send(err);
  }

};
exports.getEventsByConnectionPagination = async (req, res) => {
  try {
    const facilityId = req.params.facilityId;
    const { type, selectedCategorie, dateDebut, datefin, name, isGratuit, lieu, prixMin, prixMax} = req.query;
    const { page, limit } = req.pagination;

    if (!mongoose.Types.ObjectId.isValid(req.user._id)) {
      return res.status(400).send({ message: "Id invalide" });
    }

    const user = await User.findById(req.user._id).select("role");
    if (!user || !user.role) {
      return res.status(404).json({ message: "Utilisateur non trouvé ou rôle non défini" });
    }

    let populateOptions = user.role === "company-admin"
      ? { path: "ownedFacilities", select: "users" }
      : { path: "facility", select: "users" };

    const userConnectedInfo = await User.findById(req.user._id).populate(populateOptions);
    let userIds = user.role === "company-admin"
      ? userConnectedInfo.ownedFacilities.find(f => f._id == facilityId).users
      : userConnectedInfo.facility.users;

    const currentDate = moment(); // Current date and time

    let query = { creerPar: { $in: userIds }, facilityId: facilityId, evaluation: "Valider" };


    if (name) query.nom = { $regex: name, $options: "i" };
    if (type === "past") {
      query.$or = [
        {
          dateDebut: { $lt: currentDate.format('YYYY-MM-DD') }  // Any date before today
        },
        {
          dateDebut: currentDate.format('YYYY-MM-DD'),  // Today, but check the time
          heureDebut: { $lt: currentDate.format('HH:mm') }
        }
      ];
    } else if (type === "upcoming") {
      query.$or = [
        {
          dateDebut: { $gt: currentDate.format('YYYY-MM-DD') }  // Any date after today
        },
        {
          dateDebut: currentDate.format('YYYY-MM-DD'),  // Today, but check the time
          heureDebut: { $gte: currentDate.format('HH:mm') }
        }
      ];
    }
    if (dateDebut) query.dateDebut = { $gte: dateDebut };
    if (datefin) query.dateDebut = { $lte: datefin };
    if (selectedCategorie) {
      query.categorie = selectedCategorie;
    }
 // New filters
 if (isGratuit !== undefined) {
  query.estGratuit = isGratuit === 'true'; // Convert string to boolean
}
if (lieu) {
  query.lieu = lieu;
}
if (prixMin !== undefined || prixMax !== undefined) {
  query.prix = {};
  if (prixMin !== undefined) query.prix.$gte = Number(prixMin);
  if (prixMax !== undefined) query.prix.$lte = Number(prixMax);
}
    const events = await DemandeEvent.find(query) 
      .sort({ dateDebut: -1, heureDebut: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));


    const totalEvents = await DemandeEvent.countDocuments(query);
    res.status(200).json({
      data: events,
      totalPages: Math.ceil(totalEvents / limit),
      currentPage: parseInt(page),
    });
  } catch (err) {
    res.status(500).send(err);
  }
};


exports.getEventById = async (req, res) => {
  try {

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide"
      });
    }

    const event = await DemandeEvent.findById(req.params.id);

    if (!event) {
      return res.status(404).send({
        message: "Event not found"
      });
    }

    res.status(200).send(event);
  }
  catch (err) {
    return res.status(500).send('internel server error')
  }


};

exports.updateEvent = async (req, res) => {

  try {
    const newData = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide"
      });
    }

    if (req.file) {
      newData.image = req.file.filename;
    }

    if (typeof newData.coOrganisateurs === "string") {
      newData.coOrganisateurs = newData.coOrganisateurs.split(",");
    }

    if (typeof newData.datesRecurrenceEvent === "string") {
      newData.datesRecurrenceEvent = newData.datesRecurrenceEvent.split(",");
    }

    const updatedEvent = await DemandeEvent.findByIdAndUpdate(req.params.id, newData, { new: true });

    if (!updatedEvent) {
      return res.status(404).send({
        message: "Event not updated"
      });
    }

    res.status(200).send(updatedEvent);
  } catch (err) {
    res.status(500).send(err);
  }
};

/**
 * Update an Event status for the KanBan view
 * @author Jamel Bouassida 
 */
exports.updateStatus = async (req, res) => {
  try {
    const event = await DemandeEvent.findByIdAndUpdate({ _id: req.params.id }, { statut: req.body.statut });
    if (!event) {
      return res.status(404).json({ message: "Event was not found" });
    }
    return res.status(201).json({ message: "Event status updated successfully" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

/**
 * Update an Event status for the KanBan view
 * @author Jamel Bouassida 
 */
exports.updateEvaluation = async (req, res) => {
  try {
    const event = await DemandeEvent.findByIdAndUpdate(
      { _id: req.params.id },
      { evaluation: req.body.evaluation, statut: 'Terminer' }
    );
    if (!event) {
      return res.status(404).json({ message: "Event was not found" });
    }
    return res.status(201).json({ message: "Event evaluation updated successfully" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

exports.deleteEvent = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide"
      });
    }

    const deletedEvent = await DemandeEvent.findByIdAndDelete(req.params.id);

    if (!deletedEvent) {
      return res.status(404).send({
        message: "Event not deleted"
      });
    }

    res.status(200).send(deletedEvent);
  } catch (err) {
    res.status(500).send(err);
  }
};

