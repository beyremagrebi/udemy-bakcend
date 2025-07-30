const path = require("path");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const User = require("../../models/User");
const { cacheUpdate } = require("../cacheController");
const { userValidatorDefinedValues } = require("../../../utils/inputValidators");
const { deleteFiles, deleteFile } = require("../../../utils/fileUtils");
const jwt = require("jsonwebtoken")
const fs = require('fs');
const Parcours = require("../../../faculty/models/Parcours");
const UserRefreshToken = require("../../models/UserRefreshToken");
const Facility = require("../../models/Facility");
const DeviceInfo = require('../../models/devceInfo');
const { sendNotif } = require("../notifController");

//------------------------------------------------------------------------------------------------------------------------------------PUT /api/password/:id
/**
 * Adds one or multiple new students to a specific responsible user.
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.updateUserPassword = async (req, res) => {
  // update user password
  const { id } = req.params; //* TODO (it will be retrived from the json web token in the future...)
  const { currentPassword, newPassword } = req.body;

  try {
    // Get the user from the database
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Verify the current password
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid current password" });
    }
    if (!userValidatorDefinedValues(newPassword)) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update the password
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

exports.changeStatusUser = async (req, res) => {
  const { userId } = req.params;
  try {
    const user = await User.findById(userId);
    const transporter = nodemailer.createTransport({
      // Configure your email provider settings
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASS,
      },
    });
    if (user.etat === "active") {
      user.etat = "desactive";
      await user.save();
      const sendMail = {
        from: process.env.EMAIL_ADDRESS,
        to: user.email,
        subject: "Welcome to the platform",
        html: `<html>
            <body>
              <p>Dear ${user.lastName},</p>
              <p>Welcome to our platform!</p>
              <p>Your account has been Desactivated</p>
              <p>please talk to the admin!</p>
            </body>
          </html>`,
      };
      await transporter.sendMail(sendMail);
    } else if (user.etat === "desactive") {
      user.etat = "active";
      await user.save();
      const sendMail = {
        from: process.env.EMAIL_ADDRESS,
        to: user.email,
        subject: "Welcome to the platform",
        html: `<html>
            <body>
              <p>Dear ${user.lastName},</p>
              <p>Welcome to our platform!</p>
              <p>Your account has been Activated</p>
              <p>Enjoy!</p>
            </body>
          </html>`,
      };
      await transporter.sendMail(sendMail);
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/enterprises/:enterpriseId/userUpdate/:userId
/**
 * Update user
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.updateUser = async (req, res) => {
  try {
    // Extract the enterpriseId and userId from the request parameters
    const { userId } = req.params;
    // Extract the updates from the request body
    const updates = req.body;
    // Extract the uploaded files
    const files = req.files;
    // // Find the enterprise by ID
    // const enterprise = await Enterprise.findById(enterpriseId);
    // if (!enterprise) {
    //   // If the enterprise is not found
    //   return res.status(404).json({ message: "Enterprise not found" });
    // }
    const user = await User.findById(userId).populate("facility");
    if (!user) {
      // If the user is not found
      return res.status(404).json({ message: "User not found " });
    }

    // Extract parcour and cin from updates
    const { parcour, cin } = updates;
    let facility;
    if (user.facility) {
      facility = await Facility.findById(user.facility._id).populate("users");
    }

    // Check if parcour and cin are provided
    if (user.role === "student" && (!user.facility || user.facility.type !== "centreDeFormation") && (!user.facility || user.facility.type !== "lycee") && (!user.facility || user.facility.type !== "college") && !parcour) {
      return res.status(400).json({ message: "Parcour est obligatoire" });
    }
    if (user.role === "student" && !cin && facility.type !== "lycee" && facility.type !== "college") {
      return res.status(400).json({ message: "CIN est obligatoire" });
    }

    const oldParcourId = user.parcour; // Store the old parcour ID

    const filesToDelete = JSON.parse(req.body.filesToDelete || "[]");

    const imageUrlToDelete = updates["imageUrlToDelete"];
    if (imageUrlToDelete) {
      deleteFiles(path.join(process.env.UPLOADS_FOLDER, imageUrlToDelete));
      deleteFiles(process.env.UPLOADS_FOLDER, `enterprise-${user.facility ? user.facility.enterpriseId : user.enterprise}`, 'images', imageUrlToDelete);
      user.imageUrl = "default-avatar-icon.jpg";
      await user.save();
    }

    for (const filename of filesToDelete) {
      user.files.pull(filename);
      await user.save();
    }
    deleteFiles(filesToDelete.map((filename) => path.resolve(process.env.UPLOADS_FOLDER, filename)));
    deleteFiles(filesToDelete.map((filename) => path.join(process.env.UPLOADS_FOLDER, `enterprise-${user.facility ? user.facility.enterpriseId : user.enterprise}`, 'storage', filename)));
    if (files && files.imageUrl) {
      user.imageUrl = files.imageUrl && files.imageUrl[0].filename;
      await user.save();
      fs.copyFileSync(path.join(process.env.UPLOADS_FOLDER, files.imageUrl[0].filename), path.join(process.env.UPLOADS_FOLDER, `enterprise-${user.facility ? user.facility.enterpriseId : user.enterprise}`, 'images', files.imageUrl[0].filename));
      if(user.role != 'super-admin'){
      deleteFile(path.join(process.env.UPLOADS_FOLDER, files.imageUrl[0].filename));
      }
    }

    // Check if files were uploaded
    if (files && files.files) {
      files["files"].forEach((file) => {
        user.files.push(file.filename);
        fs.copyFileSync(
          path.join(process.env.UPLOADS_FOLDER, file.filename),
          path.join(process.env.UPLOADS_FOLDER, `enterprise-${user.facility ? user.facility.enterpriseId : user.enterprise}`, 'storage', file.filename)
        );
            if(user.role != 'super-admin'){
              deleteFile( path.join(process.env.UPLOADS_FOLDER, file.filename),)
            }
     
      });
      // Handle any additional operations related to the uploaded files
      // For example, resizing the images or performing any required processing
      await user.save();
    }

    if (!["company-admin", "super-admin", "commercial"].includes(user.role)) {
      for (const userFinds of facility.users) {
        if (updates["email"] !== user.email && userFinds.email.toLowerCase() === updates["email"].toLowerCase() && userFinds._id.toString() !== userId) {
          return res.status(400).json({ message: `the new email ${updates["email"]} exist already in our database` });
        }
        if (updates["cin"] !== user.cin && userFinds.cin === updates["cin"] && userFinds._id.toString() !== userId) {
          return res.status(400).json({ message: "Ce cin est déjà utilisé" })
        }
      }
    }
    let validationError = false;
    let errorMessage = '';
    // Update other fields based on the updates object
    Object.keys(updates).forEach((key) => {
      // If the key is not "files" or "imageUrl"
      if (key !== "files" && key !== "imageUrl") {
        if (key === "email") {
          const cacheUpdates = [];
          cacheUpdates.push({ oldKey: user.email.toLowerCase(), newKey: updates["email"].toLowerCase() });
          cacheUpdate("REPLACE", cacheUpdates);
          if (!userValidatorDefinedValues(undefined, undefined, undefined, updates["email"])) {
            validationError = true;
            errorMessage = "Invalid email";
          }
        }
        else if (key === "firstName") {
          // Validate the first name
          if (!userValidatorDefinedValues(undefined, updates["firstName"], undefined, undefined)) {
            validationError = true;
            errorMessage = "Invalid first name";
          }
        }
        else if (key === "lastName") {
          // Validate the last name
          if (!userValidatorDefinedValues(undefined, undefined, updates["lastName"], undefined)) {
            validationError = true;
            errorMessage = "Invalid last name";
          }
        }


        // Update the user
        user[key] = updates[key];
      }
    });
    if (validationError) {
      return res.status(400).json({ message: errorMessage });
    }

    // Update the user's parcour and cin
    user.parcour = (user.role === "student" && (!user.facility || user.facility.type !== "centreDeFormation")) ? parcour : null;
    user.cin = cin;

    // Save the user
    await user.save();

    // Update the users array in the old parcour
    user.role === "student" && await Parcours.findByIdAndUpdate(
      oldParcourId,
      { $pull: { users: userId } }
    );

    // Update the users array in the new parcour
    user.role === "student" && await Parcours.findByIdAndUpdate(
      parcour,
      { $addToSet: { users: userId } }
    );
    // Return the updated user
    res.status(200).json({ message: "User updated successfully", user });
  } catch (error) {
    console.log(error);
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

exports.updateUserMobile = async (req, res) => {
  try {
    const { userId } = req.params;
    const updates = req.body;
    const files = req.files;

    const user = await User.findById(userId).populate("facility");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const updateObj = { ...updates };
    
    if (updateObj.ownedFacilities) {
      updateObj.ownedFacilities = updateObj.ownedFacilities.map(facility => 
        facility._id ? facility._id : facility
      );
    }

    let facilitiesToCheck = [];
    if (['company-admin', 'super-admin'].includes(user.role)) {
      const ownedFacilitiesIds = updateObj.ownedFacilities || user.ownedFacilities;
      const ownedFacilities = await Facility.find({ _id: { $in: ownedFacilitiesIds } }).populate("users");
      facilitiesToCheck = ownedFacilities;
    } else if (user.facility) {
      const facility = await Facility.findById(user.facility._id).populate("users");
      if (facility) {
        facilitiesToCheck.push(facility);
      }
    }

    for (const facility of facilitiesToCheck) {
      for (const otherUser of facility.users) {
        if (updates.email && updates.email.toLowerCase() !== user.email.toLowerCase() &&
          otherUser.email.toLowerCase() === updates.email.toLowerCase() &&
          otherUser._id.toString() !== userId) {
          return res.status(400).json({ message: `Email ${updates.email} already exists` });
        }

        if (updates.cin && updates.cin !== user.cin &&
          otherUser.cin === updates.cin &&
          otherUser._id.toString() !== userId) {
          return res.status(400).json({ message: "CIN already in use" });
        }
      }
    }

    if (files?.files) {
      const oldImage = user.imageUrl;
      updateObj.imageUrl = files.files[0].filename;
      
      let enterpriseId;
      if (user.facility) {
        enterpriseId = user.facility.enterpriseId;
      } else if (user.ownedFacilities && user.ownedFacilities.length > 0) {
        const firstFacility = await Facility.findById(user.ownedFacilities[0]);
        enterpriseId = firstFacility?.enterpriseId || user.enterprise;
      } else {
        enterpriseId = user.enterprise;
      }

      const destDir = path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterpriseId}`, 'images');
      if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
      }

      fs.copyFileSync(
        path.join(process.env.UPLOADS_FOLDER, files.files[0].filename),
        path.join(destDir, files.files[0].filename)
      );

      if (oldImage && oldImage.toString() !== 'default-avatar-icon') {
        try {
          deleteFiles([
            path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterpriseId}`, 'images', oldImage),
            path.join(process.env.UPLOADS_FOLDER, files.files[0].filename)
          ]);
        } catch (deleteError) {
          console.error("Error deleting old image:", deleteError);
        }
      }
    } else if (updates.imageUrl) {
      updateObj.imageUrl = updates.imageUrl;
    }

    delete updateObj.files;
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateObj,
      { new: true, runValidators: true }
    ).populate({
  path: "ownedFacilities",
  select: "_id name type logoUrl" // Adjust fields as needed
});

    res.status(200).json({ message: "User updated successfully", user: updatedUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};
exports.resetPasswordVerification = async (req, res) => {
  try {
    const { activation_Token } = req.params;
    const { newPassword } = req.body;
    const verifiedUser = jwt.verify(activation_Token, process.env.JWT_ACCESS_KEY)
    if (!verifiedUser) {
      return res.status(400).json({ message: "Invalid Token" });
    }
    const { userEmail, userId } = verifiedUser;
    if (!userEmail) {
      return res.status(400).json({ message: "Activation token is fake" });
    }
    const user = await User.findById(userId);
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }
    if (user.password !== '') { // guard
      return res.status(400).json({ message: "You have already set your password " });
    }
    const hashPassword = await bcrypt.hash(newPassword, 12);
    user.password = hashPassword;
    await user.save();
    res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      // Handle invalid token
      return res.status(400).json({ message: "Invalid Token" });
    } else {
      // Handle other errors (e.g., token expired)
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }
}

exports.updateStudentResponsable = async (req, res) => {
  const { student } = req.params;
  const { responsable } = req.body;
  try {
    const user = await User.findById(student);
    if (!user) return res.status(404).json({ message: "Student not found" });
    const newResponsable = await User.findById(responsable);
    if (!newResponsable) return res.status(404).json({ message: "the new responsable is not found" });
    const oldResponsable = await User.findById(user.responsable);
    if (oldResponsable) {
      oldResponsable.responsableFor.pull(user._id);
      await oldResponsable.save();
    }
    await user.updateOne({ $unset: { responsableType: 1 } });
    newResponsable.responsableFor.push(user._id);
    await newResponsable.save();
    user.responsable = newResponsable._id;
    await user.save();
    res.status(200).json({ message: "Student is updated successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.removeResponsableFromUser = async (req, res) => {
  const { student } = req.params;
  try {
    const user = await User.findById(student);
    if (!user) return res.status(404).json({ message: "Student not found" });
    const responsable = await User.findById(user.responsable);
    if (responsable) {
      responsable.responsableFor.pull(user._id);
      await responsable.save();
      await user.updateOne({ $unset: { responsable: 1 } });
    }
    user.responsableType = "B2C";
    await user.save();
    res.status(200).json({ message: "Student updated successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal Server error" })
  }
}

exports.revokeUser = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    const userRefreshToken = await UserRefreshToken.findOne({ userId: user._id });
    if (userRefreshToken) {
      await userRefreshToken.deleteOne();
    }
    const deviceInfo = DeviceInfo.findOne({email});
    if(deviceInfo){
      await deviceInfo.deleteOne();
      sendNotif(
        'Session Expired',
        'Your session has expired. Please log in again.',
        process.env.EXPIRED_CHANNEL_ID,
        user.fcmToken,
        '',
        ''
      );
    }
    user.firstLogin = 0;
    await user.save();
    res.status(200).json({ message: "User Revoked successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.revokeAllUsers = async (_req, res) => {
  try {
    const users = await User.find({ role: { $in: ["instructor", "student"] } });
    for (const user of users) {
      const userRefreshToken = await UserRefreshToken.findOne({ userId: user._id });
      if (userRefreshToken) {
        await userRefreshToken.deleteOne();
      }
      user.firstLogin = 0;
      await user.save();
    }
    res.status(200).json({ message: "Users revoked successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
