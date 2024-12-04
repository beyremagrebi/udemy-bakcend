const mongoose = require("mongoose");

const SalaryManagement = require("../../models/SalaryManagement")
const SalaryConfigHelper = require("../ChargeConfig/helper/SalaryConfigHelper")
const Facility = require("../../models/Facility")
const User = require("../../models/User")
const moment = require('moment');
const Session = require("../../../faculty/models/timetable/Session");
const AttendanceInstructor = require("../../../faculty/models/timetable/AttendanceInstructor");
exports.createSalary = async (req, res) => {
  try {

    const data = req.body;
   const Intructor = data.nameId;
    const validator = new SalaryConfigHelper(data, res);

    const validationError = validator.validate();
    if (validationError) {
      return validationError;
    }
    const salaryManagement = new SalaryManagement(data);
    console.log("SalaryManagementSalaryManagementSalaryManagementSalaryManagementSalaryManagement",SalaryManagement.nameId)
    const newSalaryManagement = await salaryManagement.save();
    res.status(200).send(newSalaryManagement);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "failed to create a Salary", error: error.message })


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
    const { typeValue } = req.query;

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

exports.updateSalary = async (req, res) => {
  const { id } = req.params;
  const data = req.body;
  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid Salary ID" });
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
    res.status(200).send(updatedSalary);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "failed to update Salary", error: error.message })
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

exports.deleteSalary = async (req, res) => {

  const { id } = req.params;
  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send({ messge: "Invalid Salary ID" });
    }
    const deleteSalary = await SalaryManagement.findByIdAndDelete(id);
    if (!deleteSalary) {
      return res.status(400).send({ message: "Salary not found" })
    }
    res.status(200).send({ message: "Expense deleted successfully" });


  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete Salary Status", error: error.message })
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

    const { FacilityId } = req.params;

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
    }).select("firstName lastName instructorType");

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
          value: user._id ,
          type : `${user?.instructorType}`
        }
      }
    );

    const Liste = [...ListeCollaborateurs, ...ListEnseignant];
      console.log("Liste",Liste)
    res.status(200).send({
      Listes: Liste,
      listCollaborateurs: ListeCollaborateurs,
      listEnseignant: ListEnseignant,
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
};
exports.getUserSalaryDetails = async (req, res) => {
  const { id } = req.params;

  try {
    const salary = await SalaryManagement.findById(id);
    // i wanna to get all the dates from the hireDate to the current date
    const hireDateFormat = new Date(salary.hireDate);
    const hireDate = moment(hireDateFormat);
    const currentDate = moment();
    console.log("current",currentDate, hireDate);
    const dates = [];
    // Loop through each month from hireDate to currentDate
    while (hireDate.isSameOrBefore(currentDate, 'day')) {
      dates.push(hireDate.format('DD/MM/YYYY'));
      hireDate.add(1, 'days');
    }

    if (!salary) {
      return res.status(404).json({ message: "Salary not found" });
    }

    const sessions = await Session.find({ instructor: salary.nameId });
    let presence = 0;
    let presencePermanant = 0;
    let absense = 0;
    const arrPermanant = [];
    const arrPresanse = [];

    // Calculate total absence days for the month specified
    for (const session of sessions) {
      const attendances = await AttendanceInstructor.find({ session: session._id });
      for (const attendance of attendances) {
        for (const stat of attendance.status) {
          const updatedDate = stat.exactTime
          for(const date of dates) {
            if (moment(updatedDate, "DD/MM/YYYY").format("DD/MM/YYYY") === moment(date, "DD/MM/YYYY").format("DD/MM/YYYY")) {
              if (salary.type === "Permanent") {
                if (stat.presence === "Present") {
                  let monthEntry = salary.finalSalaries?.months?.find(m => m.month === date);
                  if (monthEntry) {
                    // Update the existing month's data
                    monthEntry.fraisAbsence = calculateFraisAbsence(0, salary.fraisAbsence);
                    monthEntry.joursPresence = 1;
                    monthEntry.joursAbsence = 0;
                    break 
                  }else {
                  salary.finalSalaries?.months?.push({
                    month:date,
                    fraisAbsence: calculateFraisAbsence(0, salary.fraisAbsence),
                    joursAbsence : 0 ,
                    joursPresence: 1,
                  }
                )
                 break ; 
                };

                } else if (stat.presence==="Absent"){ 
                                           
                  monthEntry = salary.finalSalaries?.months?.find(m => m.month === date);
                    if (monthEntry?.joursPresence > 0) {
                       break ;

                    }
                  if (monthEntry) {
                    // Update the existing month's data
                    monthEntry.fraisAbsence = calculateFraisAbsence(1, salary.fraisAbsence);
                    monthEntry.joursAbsence = 1;
                  } else {
                    // Add new entry for the month if it doesn't exist
                    salary.finalSalaries?.months?.push({
                      month:date,
                      fraisAbsence: calculateFraisAbsence(1, salary.fraisAbsence),
                      joursAbsence: 1,
                    });
                  }
                }
  
              } else if (salary.type === "Vacataire" && stat.presence === "Absent") {
                arrPresanse.push({
                  month:date,
                  fraisAbsence: calculateFraisAbsence(1, salary.fraisAbsence),
                  joursAbsence: 1,
                })
                
              }else if ((salary.type==="Vacataire") && (stat.presence==="Present")) {
                arrPresanse.push({
                  month:date,
                  fraisAbsence: calculateFraisAbsence(0, salary.fraisAbsence),
                  joursPresence: 1,
                  joursAbsence : 0 ,
                })
 
              }
            }
          }
        
        }
      }
    }
    if(arrPresanse.length > 0) {
      salary.finalSalaries.months = arrPresanse;
    }

    // for(const date of dates) {
    //   let monthEntry = salary.finalSalaries?.months?.find(m => m.month === date);
    //   if (monthEntry) {
    //     // Update the existing date's data
    //     monthEntry.fraisAbsence = calculateFraisAbsence(monthEntry.joursAbsence + 1, salary.fraisAbsence);
    //     monthEntry.joursAbsence = monthEntry.joursAbsence + 1;
    //   } else {
    //     // Add new entry for the date if it doesn't exist
    //     salary.finalSalaries?.months?.push({
    //       month:date,
    //       fraisAbsence: calculateFraisAbsence(1,salary.fraisAbsence),
    //       joursAbsence :1,
    //     });
    //   }
    // }
   
    // console.log(dates)
   

    // Save the updated salary record
    await salary.save();
    res.status(200).json(salary);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
function calculateFraisAbsence(absences, fraisAbsence) {
  return absences * fraisAbsence;
}


module.exports.calculateNetSalary = async (req, res) => {
  try {
    const { salaryId } = req.params; // Expecting salaryId and month from the request parameters
    const {months} = req.query

    // Find the salary management document by ID
    const salaryManagement = await SalaryManagement.findById(salaryId);
    if (!salaryManagement) {
      return res.status(404).json({ message: "Salary management record not found" });
    }

        const monthData = salaryManagement.finalSalaries.months.find(m => m.month === months);
    console.log(monthData)
    if (!monthData) {
      return res.status(404).json({ message: "Month not found in final salaries" });
    }

    // Calculate the net salary
    const { fraisAbsence, joursAbsence } = monthData;
    const totalDeduction = fraisAbsence * joursAbsence;
    const netSalary = salaryManagement.salaryBrute - totalDeduction;

    // Update paymentDetails with the calculated amount and current date
    salaryManagement.paymentDetails.amount = netSalary; // Store the result
    salaryManagement.paymentDetails.datePaid = new Date(); // Current date

    // Save the updated document
    await salaryManagement.save();

    // Send the calculated net salary back to the client
    res.status(200).json({
      netSalary,
      details: {
        salaryBrute: salaryManagement.salaryBrute,
        totalDeduction,
        fraisAbsence,
        joursAbsence,
      },
      paymentDetails: salaryManagement.paymentDetails,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

exports.updatePaymentDetails = async (req, res) => {
  const {mois, amount } = req.body; 
  const {id} = req.params
  try {
    // Find the salary record by ID
    const salaryRecord = await SalaryManagement.findById(id);

    if (!salaryRecord) {
      return res.status(404).json({ message: "Salary record not found." });
    }

    // Create the new payment detail entry
    const newPaymentDetail = {
      Mois: mois,
      Paid: "Paid",
      amount: amount,
      datePaid: new Date(), 
    };


    salaryRecord.paymentDetails.push(newPaymentDetail);

    await salaryRecord.save();

    return res.status(200).json({ message: "Payment details updated successfully.", salaryRecord });
  } catch (error) {
    console.error("Error updating payment details:", error);
    return res.status(500).json({ message: "An error occurred while updating payment details.", error });
   console.log(error)
  }
};

