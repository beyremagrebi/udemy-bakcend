const mongoose = require ("mongoose") ;

const SalaryManagement = require ("../../models/SalaryManagement")
const SalaryConfigHelper = require ("../ChargeConfig/helper/SalaryConfigHelper")
const Facility = require ("../../models/Facility")
const User = require ("../../models/User")
const moment = require('moment');
const Session = require("../../../faculty/models/timetable/Session");
const AttendanceInstructor = require("../../../faculty/models/timetable/AttendanceInstructor");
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
      const salaryManagement = await SalaryManagement.find({ facilityId: FacilityId }).populate('name._id', 'firstName lastName role');
      
      // if (salaryManagement.length === 0) {
      //     return res.status(404).send({ message: "No salaries found for this facility" });
      // }
      
      res.status(200).send(salaryManagement);
  } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to retrieve Salaries", error: error.message });
  }
};
exports.getAllSalaryPagination = async (req, res) => {
  try {
      const { FacilityId } = req.params;
      const { page, limit } = req.pagination; 
      const {typeValue} = req.query; 

      if (!FacilityId || !mongoose.Types.ObjectId.isValid(FacilityId)) {
          return res.status(400).send({ message: "Invalid FacilityId" });
      }

      // Populate the 'name' field with 'lastname' and 'firstname' from the User model
      const salaryManagement = await SalaryManagement.find({ facilityId: FacilityId, type: typeValue }).populate({
        path: 'nameId',
        select: 'firstName lastName',
      })
      .skip((page - 1) * limit)
      .limit(limit);

      console.log(salaryManagement, ": salary")

      const totalSalary = await SalaryManagement.countDocuments({ facilityId: FacilityId, type: typeValue });

      res.status(200).send({
        data: salaryManagement,
        totalPages: Math.ceil(totalSalary / limit),
        currentPage: page,
      });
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
         
        // Initialize the update object
        const updateObject = { $set: {}, $unset: {} };

        // Add fields to $set if they exist in the data
        if (data.name !== undefined) updateObject.$set.name = data.name;
        if (data.nameId !== undefined) {
          if (!mongoose.Types.ObjectId.isValid(data.nameId)) {
              return res.status(400).send({ message: "Invalid nameId" });
          }
          updateObject.$set.nameId = new mongoose.Types.ObjectId(data.nameId);
        }
        if (data.type !== undefined) updateObject.$set.type = data.type;
        if (data.hireDate !== undefined) updateObject.$set.hireDate = data.hireDate;
        if (data.fraisAbsence !== undefined) updateObject.$set.fraisAbsence = data.fraisAbsence;
        if (data.status !== undefined) updateObject.$set.status = data.status;

        // Conditional set or unset for salaryBrute and dateActivationPayment based on type
        if (data.type === 'Permanent') {
            if (data.salaryBrute !== undefined) updateObject.$set.salaryBrute = data.salaryBrute;
            // if (data.dateActivationPayment !== undefined) updateObject.$set.dateActivationPayment = data.dateActivationPayment;
            updateObject.$unset.seanceNumber = "";
            updateObject.$unset.fraisTotal = "";
        } else if (data.type === 'Vacataire') {
            if (data.seanceNumber !== undefined) updateObject.$set.seanceNumber = data.seanceNumber;
            if (data.fraisTotal !== undefined) updateObject.$set.fraisTotal = data.fraisTotal;
            updateObject.$unset.salaryBrute = "";
            // updateObject.$unset.dateActivationPayment = "";
        }

        // Remove empty $set or $unset from the final query
        if (Object.keys(updateObject.$set).length === 0) delete updateObject.$set;
        if (Object.keys(updateObject.$unset).length === 0) delete updateObject.$unset;
        // Perform the update
        const updatedSalary = await SalaryManagement.findByIdAndUpdate(id, updateObject, { new: true });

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
      // Populate the 'nameId' field with 'lastname' and 'firstname' from the User model
      const salaryManagement = await SalaryManagement.findById(id)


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

exports.updateStatus = async (req, res) => {
  const { id } = req.params;
  const data = req.body;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid ChargeType ID" });
    }

    // // Retrieve the existing ChargeType to compare status changes
    // const salary = await SalaryManagement.findById(id);


    // // Check if the status is changing
    // if (data.status && data.status !== salary.status) {
    //   // Push the new status and change date to the statusChanged array
    //   data.statusChanged = [...salary.statusChanged, { status: data.status, date: new Date() }];
    // }

    const updatedsalary = await SalaryManagement.findByIdAndUpdate(id, { status: data.status }, { new: true });

    if (!updatedsalary) {
      return res.status(404).send({ message: "Salary not found" });
    }
    res.status(200).send(updatedsalary);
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
        (user) => {
          return {
            label: `${user.firstName} ${user.lastName}`, 
            value: user._id
          }
        } 
      );
      const ListEnseignant = enseignants.map(
        (user) => {
          return {
            label: `${user.firstName} ${user.lastName}`, 
            value: user._id
          }
        } 
      );

      const Liste = [...ListeCollaborateurs, ...ListEnseignant];
  
      res.status(200).send({
        Listes: Liste,
        listCollaborateurs: ListeCollaborateurs,
        listEnseignant: ListEnseignat,
      });
    } catch (error) {
      res.status(500).send(error.message);
    }
  };

exports.getUserSalaryDetails = async (req, res) => {
    const { id } = req.params;
    const { date } = req.query; // ex: 2024-10-25
    const month = moment(date, "YYYY-MM-DD").format("MM/YYYY");

    try {
        const salary = await SalaryManagement.findById(id);

        if (!salary) {
            return res.status(404).json({ message: "Salary not found" });
        }

        const sessions = await Session.find({ instructor: salary.nameId });
        let presence = 0; // For "Vacataire"
        let absentDays = 0; // Track absent days for "Permanent"

        // Get all days in the specified month
        const daysInMonth = Array.from(
            { length: moment(date, "YYYY-MM-DD").daysInMonth() },
            (_, i) => moment(date, "YYYY-MM-DD").startOf("month").add(i, "days")
        );

        for (const day of daysInMonth) {
            const formattedDay = day.format("DD/MM/YYYY");
            let hasPresence = false;

            // Check all sessions to see if there is attendance for this day
            for (const session of sessions) {
                const attendances = await AttendanceInstructor.find({ session: session._id });

                for (const attendance of attendances) {
                    for (const stat of attendance.status) {
                        const updatedDate = moment(stat.exactTime, "DD/MM/YYYY").format("DD/MM/YYYY");

                        if (updatedDate === formattedDay) {
                            if (moment(updatedDate, "DD/MM/YYYY").format("DD/MM/YYYY") === moment(date, "DD/MM/YYYY").format("DD/MM/YYYY") && salary.type === "Permanent" && stat.presence === "Present") {
                                hasPresence = true; // Mark as present for this day and stop further checks
                                break;
                            } else if (moment(updatedDate, "DD/MM/YYYY").format("DD/MM/YYYY") === moment(date, "DD/MM/YYYY").format("DD/MM/YYYY") && salary.type === "Vacataire" && stat.presence === "Absent") {
                                presence++; // Count absences for "Vacataire" without day-level distinction
                            }
                        }
                    }
                    if (hasPresence) break; // Stop checking further if already marked present
                }
                if (hasPresence) break;
            }

            // If no "Present" status found for this day, count it as an absent day for "Permanent"
            if (salary.type === "Permanent" && !hasPresence) {
                absentDays++;
            }
        }

        // Update finalSalaries for the month
        let monthEntry = salary.finalSalaries?.months?.find(m => m.month === month);
        if (monthEntry) {
            // Update the existing month's data
            monthEntry.fraisAbsence = calculateFraisAbsence(absentDays, salary.fraisAbsence);
            monthEntry.joursAbsence = absentDays;
        } else {
            // Add new entry for the month if it doesn't exist
            salary.finalSalaries = salary.finalSalaries || { months: [] };
            salary.finalSalaries.months.push({
                month,
                fraisAbsence: calculateFraisAbsence(absentDays, salary.fraisAbsence),
                joursAbsence: absentDays,
            });
        }

        // Save the updated salary record
        await salary.save();
        res.status(200).json(salary);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Helper function to calculate absence fees
function calculateFraisAbsence(absences, fraisAbsence) {
    return absences * fraisAbsence;
}
