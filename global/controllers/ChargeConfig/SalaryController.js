const mongoose = require ("mongoose") ;

const SalaryManagement = require ("../../models/SalaryManagement")
const SalaryConfigHelper = require ("../ChargeConfig/helper/SalaryConfigHelper")
const Facility = require ("../../models/Facility")
const User = require ("../../models/User")
exports.createSalary = async (req,res) => {
    try {  

        const data = req.body ; 
          
        const validator = new SalaryConfigHelper(data, res);

        const validationError = validator.validate();
        if (validationError) {
          return validationError;
        }
       const salaryManagement = new SalaryManagement(data) ;
       const newSalaryManagement = await salaryManagement.save() ; 
       res.status(200).send(newSalaryManagement) ;
    } catch (error) {
        console.error(error) ;
        res.status(500).json({message : "failed to create a Salary",error : error.message})


    }
};



exports.getAllSalary = async (req, res) => {
  try {
      const { FacilityId } = req.params;

      if (!FacilityId || !mongoose.Types.ObjectId.isValid(FacilityId)) {
          return res.status(400).send({ message: "Invalid FacilityId" });
      }

      // Populate the 'name' field with 'lastname' and 'firstname' from the User model
      const salaryManagement = await SalaryManagement.find({ facilityId: FacilityId }).populate('name', 'lastName firstName role');
      
      if (salaryManagement.length === 0) {
          return res.status(404).send({ message: "No salaries found for this facility" });
      }
      
      res.status(200).send(salaryManagement);
  } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to retrieve Salaries", error: error.message });
  }
};


exports.updateSalary = async (req,res) => {
    const {id} = req.params ; 
    const data = req.body ; 
    try {
         if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send({message : "Invalid Salary ID"});
         }
         const updatedSalary = await SalaryManagement.findByIdAndUpdate(id,data,{new : true}) ;
         if (!updatedSalary) {
            return res.status(404).send({ message: "Salary not found" });
          }
        res.status(200).send(updatedSalary) ;

    }catch (error) {
        console.error(error) ; 
        res.status(500).json ({message : "failed to update Salary", error : error.message})
    }
}

exports.getSalaryById = async (req, res) => {
  const { id } = req.params;
  try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
          return res.status(400).send({ message: "Invalid Salary ID" });
      }
      // Populate the 'name' field with 'lastname' and 'firstname' from the User model
      const salaryManagement = await SalaryManagement.findById(id).populate('name', 'firstName lastName role');
      if (!salaryManagement) {
          return res.status(404).send({ message: "Salary not found" });
      }
      res.status(200).send(salaryManagement);
  } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to retrieve Salary" });
  }
};
exports.deleteSalary = async (req,res) => {

    const {id} = req.params ; 
       try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send({messge : "Invalid Salary ID"})  ;}
        const deleteSalary = await SalaryManagement.findByIdAndDelete(id) ; 
        if (!deleteSalary) {
            return res.status(400).send({message : "Salary not found"})
        }
        res.status(200).send({ message: "Expense deleted successfully" });

    
       }catch (error){
        console.error(error) ;
        res.status(500).json({message : "Failed to delete Salary Status",error : error.message})
       }
 
}

exports.updateChargeType = async (req, res) => {
  const { chargeTypeId } = req.params;
  const data = req.body;

  try {
    if (!mongoose.Types.ObjectId.isValid(chargeTypeId)) {
      return res.status(400).send({ message: "Invalid ChargeType ID" });
    }

    // Retrieve the existing ChargeType to compare status changes
    const chargeType = await ChargeType.findById(chargeTypeId);
    
    if (!chargeType) {
      return res.status(404).send({ message: "ChargeType not found" });
    }

    // Check if the status is changing
    if (data.status && data.status !== chargeType.status) {
      // Push the new status and change date to the statusChanged array
      data.statusChanged = [...chargeType.statusChanged, { status: data.status, date: new Date() }];
    }

    const updatedChargeType = await ChargeType.findByIdAndUpdate(chargeTypeId, data, { new: true });

    res.status(200).send(updatedChargeType);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update charge configuration", error: error.message });
  }
};


  exports.getSalaries = async (req, res) => {
    const facilityId = req.params.facilityId;
    const role = req.query.role;
                            
    try {
        const facility = await Facility.findById(facilityId).populate(
        "users"
      );
      if (!facility) {
        return res.status(404).json({ message: "Facility not found" });
      }
      console.log(facility) ;
      const data = facility.users.filter((user) => {
        if (!user.role) {
          return false;
        }
        return user.role === role;
      });
  
      res.status(200).json(data);

    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal server error", error: error.message });
    }
  };

  exports.getUsers = async (req, res) => {
    try {
 
      const {FacilityId} = req.params;
    
      let userIds = [];
      if (req.user.role === "company-admin") {
        const companyAdminInfo = await User.findById(req.user._id).populate({
          path: "ownedFacilities",
          select: "users",
        });
  
        companyAdminInfo.ownedFacilities.forEach((facility) => {
          if (facility._id.toString() === FacilityId) {
            userIds = facility.users;
          }
        });
        
      } else if (req.user.role === "utilisateur" || req.user.role === "instructor") {
        const utilisateurInfo = await User.findById(req.user._id).populate({
          path: "facility",
          select: "users",
        });
        userIds = utilisateurInfo.facility.users;
      } else {
        return res.status(403).json({
          message: "Accès non autorisé pour ce rôle",
        });
      }
  
      const collaborateurs = await User.find({
        _id: { $in: userIds },
        role: "utilisateur",
      }).select("firstName lastName");
  
      const enseignants = await User.find({
        _id: { $in: userIds },
        role: "instructor",
      }).select("firstName lastName");
  
      const ListeCollaborateurs = collaborateurs.map(
        (user) => `${user.firstName} ${user.lastName}`
      );
      const ListEnseignant = enseignants.map(
        (user) => `${user.firstName} ${user.lastName}`
      );
      const Liste = [...ListeCollaborateurs, ...ListEnseignant];
  
      res.status(200).send({
        Listes: Liste,
        listCollaborateurs: ListeCollaborateurs,
        listEnseignant: ListEnseignant,
      });
    } catch (error) {
      res.status(500).send(error);
    }
  };
