const DemandeEvent = require("../../models/DemandeEvent");

exports.addEvent = async (req, res) => {
  let data = req.body;
  data.creerPar = req.user._id;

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

  newEvent
    .save()
    .then((ajouterEvent) => {
      res.status(200).send(ajouterEvent);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
};

exports.getAllEvents = async (req, res) => {
  DemandeEvent.find()
    .then((events) => {
      res.status(200).send(events);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
<<<<<<< Updated upstream
=======
  }

  res.status(200).send(events);
}
catch(err) {
  res.status(500).send(err);
}
}

exports.getEventsByConnection = async (req, res) => {
  try {
    const facilityId = req.params.facilityId ;
    const userId = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }

    const user = await User.findById(userId).select("role");

    if (!user || !user.role) {
      return res.status(404).json({
        message: "Utilisateur non trouvé ou rôle non défini",
      });
    }

    let populateOptions;

    if (user.role === "company-admin") {
      populateOptions ={
          path: "ownedFacilities",
          select: "users",
      };
    } else if (user.role === "admin" || user.role === "editor" || user.role === "student") {
      populateOptions = {
          path: "facility",
          select: "users",
      };
    } else {
      populateOptions={
        path:"facility",
        select: "users",
      }
    }

    const userConnectedInfo = await User.findById({ _id : userId }).populate(populateOptions);

    let userIds = [];
    if (user.role === "company-admin") {
      const companyAdminInfo = await User.findById(req.user._id).populate({
        path: "ownedFacilities",
        select: "users"
      });
      companyAdminInfo.ownedFacilities.forEach(facility=>{
              if (facility._id === facilityId) {
                userIds=facility.users 
              }

      })
    }else if(user.role === "editor" || user.role === "admin" || user.role === "student"){
      userIds = userConnectedInfo.facility.users;
    }

  // Find demandesDocument documents where the userId matches any of the user IDs
    const eventsByPersonneConnecter = await DemandeEvent.find({ creerPar: { $in: userIds } });
    
    if (!eventsByPersonneConnecter) {
      return res.status(404).json({
        message: "Aucune demande trouvée",
      });
    }

    res.status(200).json({eventsByPersonneConnecter});
  } catch (err) {
    res.status(500).send(err);
  }
>>>>>>> Stashed changes
};

exports.getEventById = async (req, res) => {
  const id = req.params.id;
  DemandeEvent.findById({ _id: id })
    .then((event) => {
      res.status(200).send(event);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
};

exports.updateEvent = (req, res) => {
  const newData = req.body;
  const id = req.params.id;

  if (req.file) {
    newData.image = req.file.filename;
  }

  if (typeof newData.coOrganisateurs === "string") {
    newData.coOrganisateurs = newData.coOrganisateurs.split(",");
  }

  if (typeof newData.datesRecurrenceEvent === "string") {
    newData.datesRecurrenceEvent = newData.datesRecurrenceEvent.split(",");
  }

  DemandeEvent.findByIdAndUpdate({ _id: id }, newData, { new: true })
    .then((updatedEvent) => {
      res.status(200).send(updatedEvent);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
};

exports.deleteEvent = async (req, res) => {
  const id = req.params.id;
  DemandeEvent.findByIdAndDelete({ _id: id })
    .then((deletedEvent) => {
      res.status(200).send(deletedEvent);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
};

