const path = require("path");

const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const { default: mongoose } = require("mongoose");
const crypto = require("crypto");
const User = require("../models/User.js");
const Enterprise = require("../models/Enterprise.js");
const catchAsyncError = require("../middlewares/catchAsyncError.js");
const ErrorHandler = require("../utils/ErrorHandler.js");
const generatePasswordHashed = require("../utils/generatePassword.js");
const { upload } = require("../utils/multer.js");
const { v4: uuidv4 } = require("uuid");

let responseSent = false;

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise-admin
const addEntrepriseAdmin = async (req, res, next) => {
  let route = req.route.path;

  const {
    firstName,
    lastName,
    email,
    phoneNumber,
    address,
    imageUrl,
    stateZip,
    enterprise,
    siteWeb,
    datePaiement,
    dateProchainPaiment,
    montant,
    referenceFacture,
    matriculeFiscal,
    etat,
    city,
    cin,
    bank,
    cnssNumber,
    rib,
  } = req.body;

  try {
    const isEmailExist = await User.findOne({ email: email });
    if (isEmailExist) {
      return next(new ErrorHandler("the email is already used", 400));
    }

    const entrepriseExists = await Enterprise.findById(enterprise);
    if (!entrepriseExists) {
      return next(
        new ErrorHandler("The specified enterprise does not exist", 404)
      );
    }

    const { hashedPassword, plainPassword } = await generatePasswordHashed(
      8,
      20
    );

    const newUser = new User({
      firstName,
      lastName,
      email,
      phoneNumber,
      address,
      imageUrl,
      password: hashedPassword,
      stateZip,
      enterprise: entrepriseExists,
      role: "company-admin",
      siteWeb,
      datePaiement,
      dateProchainPaiment,
      montant,
      referenceFacture,
      matriculeFiscal,
      etat,
      city,
      cin,
      bank,
      cnssNumber,
      rib,
    });

    const savedUser = await newUser.save();
    const userId = savedUser._id;

    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_ADDRESS,
      to: email,
      subject: "Welcome to Our Platform",
      html: `<html>
          <body>
            <p>Dear ${lastName},</p>
            <p>Welcome to our platform!</p>
            <p>Your account has been created successfully.</p>
            <p>Your password is: <strong>${plainPassword}</strong></p>
            <p>Thank you,</p>
            <p>The Platform Team</p>
          </body>
        </html>`,
    });
    const updatedEnterprise = await Enterprise.findByIdAndUpdate(
      entrepriseExists,
      { enterpriseAdmin: userId }
    );
    res.status(201).json({ ...savedUser._doc, password: plainPassword });
    responseSent = true;
  } catch (error) {
    console.log(error.message);
    return next(new ErrorHandler(error.message, 500));
  }
};
//--------------------------------------------Add Responsable
const addResponsable = async (req, res, next) => {
  const {
    firstName,
    lastName,
    email,
    responsableType,
    enterprise,
    codeResponsable,
  } = req.body;
  try {
    const isEmailExist = await User.findOne({ email });
    if (isEmailExist) {
      return res.status(400).json({ message: "The email is already used" });
    }
    const entrepriseExists = await Enterprise.findById(enterprise);
    if (!entrepriseExists) {
      console.log(enterprise);
      return next(
        new ErrorHandler("The specified enterprise does not exist", 404)
      );
    }

    const { hashedPassword, plainPassword } = await generatePasswordHashed(
      8,
      20
    );
    const code = uuidv4();

    let codeResponsableb;
    if (req.body.codeResponsable) {
      // Find and delete the user with the provided codeResponsable
      codeResponsableb = await User.findOneAndUpdate(
        { codeResponsable: req.body.codeResponsable },
        { $unset: { codeResponsable: 1 } },
        { new: true }
      );
      codeResponsableb = code;
    } else if (!req.body.codeResponsable) {
      // Generate a new code
      codeResponsableb = code;
    }

    if (!codeResponsableb && req.body.codeResponsable) {
      return res.status(400).json({ message: "Invalid Code" });
    }

    const newResponsable = new User({
      firstName,
      lastName,
      email,
      responsableType,
      enterprise: entrepriseExists,
      password: hashedPassword,
      role: "responsable",
      codeResponsable: codeResponsableb,
    });

    const savedResponsable = await newResponsable.save();

    // Send email to the responsible user
    const transporter = nodemailer.createTransport({
      // Configure your email provider settings
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASS,
      },
    });

    const responsableMailOptions = {
      from: process.env.EMAIL_ADDRESS,
      to: savedResponsable.email,
      subject: "Welcome to the platform",
      html: `<html>
      <body>
        <p>Dear ${lastName},</p>
        <p>Welcome to our platform!</p>
        <p>Your account has been created successfully.</p>
        <p>Your password is: <strong>${plainPassword}</strong></p>
        <p>Your code is: <strong>${newResponsable.codeResponsable}</strong></p>
        <p>Thank you,</p>
        <p>The Platform Team</p>
      </body>
    </html>`,
    };

    transporter.sendMail(responsableMailOptions, (error, info) => {
      if (error) {
        console.error("Error sending email to the responsible user:", error);
      } else {
        console.log("Email sent to the responsible user:", info.response);
      }
    });

    if (responsableType === "B2C" || responsableType === "B2B") {
      const { students } = req.body;
      if (Array.isArray(students) && students.length > 0) {
        const studentUsers = [];
        const existingEmails = [];

        for (const student of students) {
          const isStudentEmailExist = await User.findOne({
            email: student.email,
          });
          if (isStudentEmailExist) {
            existingEmails.push(student.email);
          } else {
            const { hashedPassword, plainPassword } =
              await generatePasswordHashed(8, 20);
            const studentUser = new User({
              firstName: student.firstName,
              lastName: student.lastName,
              email: student.email,
              role: "student",
              password: hashedPassword,
              plainPassword: plainPassword,
              enterprise: savedResponsable.enterprise,
              responsable: savedResponsable._id, // Assign the ID of the responsible to the student
            });

            studentUsers.push(await studentUser.save());
          }
        }
        // Check if student emails already exist
        if (existingEmails.length > 0) {
          return res.status(400).json({
            message: `Emails already used: ${existingEmails.join(", ")}`,
          });
        }

        const savedStudentUsers = await Promise.all(
          studentUsers.map(async (user) => {
            const { hashedPassword, plainPassword } =
              await generatePasswordHashed(8, 20);
            user.password = hashedPassword;
            user.plainPassword = plainPassword;
            return user.save();
          })
        );

        // Update the responsableFor field in the newResponsable object
        savedResponsable.responsableFor = savedStudentUsers.map(
          (studentUser) => studentUser._id
        );
        await savedResponsable.save();

        // Send email to each created user
        savedStudentUsers.forEach(async (studentUser, index) => {
          const studentMailOptions = {
            from: process.env.EMAIL_ADDRESS,
            to: studentUser.email,
            subject: "Welcome to the platform",
            html: `<html>
            <body>
              <p>Dear ${studentUser.lastName},</p>
              <p>Welcome to our platform!</p>
              <p>Your account has been created successfully.</p>
              <p>Your password is: <strong>${studentUser.plainPassword}</strong></p>
              <p>Thank you,</p>
              <p>The Platform Team</p>
            </body>
          </html>`,
          };

          transporter.sendMail(studentMailOptions, (error, info) => {
            if (error) {
              console.error("Error sending email to student user:", error);
            } else {
              console.log("Email sent to student user:", info.response);
            }
          });
        });

        entrepriseExists.users.push(savedResponsable, ...savedStudentUsers);
        await entrepriseExists.save();
      }
    }

    res.status(201).json(savedResponsable);
  } catch (error) {
    console.error(error);
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-user
const addCollaborator = async (req, res, next) => {
  try {
    const users = req.body;

    // Check for duplicate emails
    const userEmails = users.map((user) => user.email);
    const existingEmails = await User.find({
      email: { $in: userEmails },
    }).distinct("email");
    const duplicates = existingEmails.filter((email) =>
      userEmails.includes(email)
    );
    if (duplicates.length > 0) {
      return next(
        new ErrorHandler(
          `The following email addresses are already in use: ${duplicates.join(
            ", "
          )}`,
          400
        )
      );
    }

    // Check for valid enterprise IDs
    const enterpriseIds = users.map((user) => user.enterprise.toString());
    for (let i = 0; i < enterpriseIds.length; i++) {
      const enterprise = await Enterprise.findById(enterpriseIds[i]);
      if (!enterprise) {
        return next(
          new ErrorHandler(
            `The enterprise with ID ${enterpriseIds[i]} does not exist.`,
            404
          )
        );
      }
    }

    // Create user objects and save to database
    const savedUsers = await Promise.all(
      users.map(async (user) => {
        const { hashedPassword, plainPassword } = await generatePasswordHashed(
          8,
          20
        );
        const code = uuidv4();

        let codeResponsableb;
        if (user.role === "student" && user.codeResponsable) {
          // Find and delete the user with the provided codeResponsable
          codeResponsableb = await User.findOneAndUpdate(
            { codeResponsable: user.codeResponsable },
            { $unset: { codeResponsable: 1 } },
            { new: true }
          );
        } else if (user.role === "student" && !user.codeResponsable) {
          // Generate a new code for student users
          codeResponsableb = code;
        }

        if (!codeResponsableb && user.codeResponsable) {
          return res.status(400).json({ message: "Invalid Code" });
        }

        return {
          ...user,
          enterprise: new mongoose.Types.ObjectId(
            enterpriseIds.find((ent) => ent === user.enterprise).toString()
          ),
          password: hashedPassword,
          plainPassword: plainPassword,
          codeResponsable: user.codeResponsableb ? "" : code,
          responsableType: user.role === "student" ? "B2C" : undefined,
        };
      })
    );
    const data = await User.insertMany(savedUsers);
    const usersWithPassword = savedUsers.map((user) => ({
      password: user.plainPassword,
    })); // add plain text password to the response

    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASS,
      },
    });
    const emailPromises = savedUsers.map(async (user) => {
      const mailOptions = {
        from: process.env.EMAIL_ADDRESS,
        to: user.email,
        subject: "Welcome to Our Platform",
        html: `<html>
        <body>
          <p>Dear ${user.lastName},</p>
          <p>Welcome to our platform!</p>
          <p>Your account has been created successfully.</p>
          <p>Your password is: <strong>${user.plainPassword}</strong></p>
         ${
           user.role === "student" && !req.body.codeResponsable
             ? `
      <p>
        Your code is: <strong>${user.codeResponsable}</strong>
      </p>
      `
             : ""
         }
          <p>Thank you,</p>
          <p>The Platform Team</p>
        </body>
      </html>`, // Email body
      };

      // Send the email
      return transporter.sendMail(mailOptions);
    });

    // Wait for all emails to be sent
    await Promise.all(emailPromises);
    // Update corresponding enterprises with new user IDs
    for (let i = 0; i < enterpriseIds.length; i++) {
      const ent = await Enterprise.findByIdAndUpdate(
        { _id: enterpriseIds[i] },

        { $push: { users: data[i]._id } },
        { new: true }
      );
    }

    res.status(201).json({ data });
  } catch (error) {
    // console.error(error);
    return next(new ErrorHandler(error.message, 500));
  }
};

//-------------------------------------------add student && update responsable---------------------------
const addStudentInSpeceficResponsable = async (req, res, next) => {
  try {
    const students = Array.isArray(req.body) ? req.body : req.body.students;
    const { responsableId } = req.params;
    const responsable = await User.findById(responsableId);
    if (!responsable) {
      return res.status(404).json({ message: "Responsable not found" });
    }

    const existingEmails = [];
    const studentObjects = [];

    // Iterate over each student
    for (const student of students) {
      const { firstName, lastName, email } = student;

      const { hashedPassword, plainPassword } = generatePasswordHashed(8, 20);

      // Create a new student object with relevant properties
      const newStudent = {
        firstName,
        lastName,
        email,
        role: "student",
        password: hashedPassword,
        plainPassword: plainPassword,
        enterprise: responsable.enterprise,
        responsable: responsable._id,
      };
      // Assign the plainPassword to the newStudent object
      newStudent.plainPassword = plainPassword;

      studentObjects.push(newStudent); // Add the student object to the array
      const isEmailExist = await User.findOne({ email });
      if (isEmailExist) {
        existingEmails.push(email); // Add the email to existingEmails array
        continue; // Continue the loop to check the next student
      }
    }

    if (existingEmails.length > 0) {
      return res
        .status(400)
        .json({ message: `Emails already used: ${existingEmails.join(", ")}` });
    }

    const savedStudents = await User.insertMany(studentObjects);

    // Update the password and plainPassword for each student
    for (const student of savedStudents) {
      const { hashedPassword, plainPassword } = await generatePasswordHashed(
        8,
        20
      );
      student.password = hashedPassword;
      student.plainPassword = plainPassword;
      await student.save();
    }

    // Send email to each created student
    const transporter = nodemailer.createTransport({
      // Configure your email provider settings
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASS,
      },
    });

    for (const student of savedStudents) {
      const studentMailOptions = {
        from: process.env.EMAIL_ADDRESS,
        to: student.email,
        subject: "Welcome to the platform",
        html: `<html>
          <body>
            <p>Dear ${student.lastName},</p>
            <p>Welcome to our platform!</p>
            <p>Your account has been created successfully.</p>
            <p>Your password is: <strong>${student.plainPassword}</strong></p>
            <p>Thank you,</p>
            <p>The Platform Team</p>
          </body>
        </html>`,
      };

      transporter.sendMail(studentMailOptions, (error, info) => {
        if (error) {
          console.error("Error sending email to student user:", error);
        } else {
          console.log("Email sent to student user:", info.response);
        }
      });
    }

    // Update the responsableFor field in the responsible object
    responsable.responsableFor.push(
      ...savedStudents.map((student) => student._id)
    );
    await responsable.save();

    res.status(201).json(savedStudents);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------PUT /api/password/:id
const updateUserPassword = async (req, res, next) => {
  // update user password
  const { id } = req.params; // todo (it will be retrived from the json web token in the future...)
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

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update the password
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/enterprise/users/:enterpriseId

const getAllUsers = catchAsyncError(async (req, res, next) => {
  const enterpriseId = req.params.enterpriseId;
  try {
    const enterprise = await Enterprise.findById(enterpriseId);
    if (!enterprise) {
      return res.status(404).json({
        success: false,
        message: "Enterprise not found",
      });
    }

    const users = await User.find({ enterprise: enterpriseId }).populate(
      "enterprise"
    );

    res.status(200).json(users);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

//-----------------------------------------------------------------------------------------------------------
const getAllUsersByRole = catchAsyncError(async (req, res, next) => {
  const enterpriseId = req.params.enterpriseId;
  const role = new RegExp(req.query.role, "i");
  try {
    const enterprise = await Enterprise.findById(enterpriseId).populate(
      "users"
    );
    const data = enterprise.users.filter((user) => {
      if (!user.role) {
        return false;
      }
      return role.test(user.role);
    });
    res.status(200).json(data);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user/:id
const getOneUser = catchAsyncError(async (req, res, next) => {
  const id = req.params.id;
  const populatePosts = req.query.posts === "true"; // Check if posts=true in the query

  try {
    let query = User.findById(id);

    if (populatePosts) {
      query = query.populate({
        path: "posts",
        populate: {
          path: "userId",
          select: "firstName lastName imageUrl",
        },
      });
    }

    const user = await query.exec();

    user
      ? res.status(200).json(user)
      : res.status(404).json({ message: "invalid user id" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

// get single user by ID
// const getUserById = catchAsyncError(async (req, res, next) => {
//   const userId = req.params.userId;
//   try {
//     const user = await User.findById(userId).populate("enterprise");
//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found",
//       });
//     }

//     res.status(200).json(user);
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       error: error.message,
//     });
//   }
// });
// -------------------------------------------------find user with populate and without-------------------------------------------------------------

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user-by-role/:enterpriseId
const getUserByRole = catchAsyncError(async (req, res, next) => {
  const enterpriseId = req.params.enterpriseId;
  const role = new RegExp(req.query.role, "i");

  try {
    const enterprise = await Enterprise.findById(enterpriseId).populate(
      "users"
    );

    const data = enterprise.users.filter((user) => {
      if (!user.role || !user.etat) {
        return false;
      }
      return (
        role.test(user.role) &&
        (user.etat === "active" || user.etat === "desactive")
      );
    });

    res.status(200).json(data);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user-by-role/enAttente/:enterpriseId
const getUserByRoleStatus = catchAsyncError(async (req, res, next) => {
  // get the users have status enAttente

  const enterpriseId = req.params.enterpriseId;
  const role = req.query.role; // Assuming the role value is passed in the query parameter
  const status = "enAttente"; // Constant for status

  try {
    const enterprise = await Enterprise.findById(enterpriseId).populate(
      "users"
    );
    // console.log(enterprise);
    if (!enterprise || !enterprise.users) {
      return res.status(404).json({ message: "Enterprise or users not found" });
    }
    const data = enterprise.users.filter((user) => {
      if (user.role === role && user.etat === status) {
        return true;
      }
      return false;
    });

    res.status(200).json(data);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

//------------------------------------------------------------------------------------------------------------------------------------GET /api/entreprise/:id/users
const getUsers = catchAsyncError(async (req, res, next) => {
  // get users by pagination
  const page = parseInt(req.query.page);
  const size = parseInt(req.query.size);
  console.log("page number", page);
  console.log("page size ", size);
  const enterpriseId = req.params.id; // the ID of the enterprise
  console.log(enterpriseId);
  try {
    if (size === 0) {
      res.status(200).json([]);
    }
    const users = await User.find({ enterprise: enterpriseId })
      .skip(page * size)
      .limit(size);
    // populate the enterprise field for each user

    res.status(200).json(users);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/enterprises/:enterpriseId/userUpdate/:userId
const updateUser = catchAsyncError(async (req, res, next) => {
  // update user
  try {
    const { enterpriseId, userId } = req.params;
    const updates = req.body;

    // Find the enterprise by ID
    const enterprise = await Enterprise.findById(enterpriseId);
    if (!enterprise) {
      return res.status(404).json({ message: "Enterprise not found" });
    }

    // Find the user by ID and enterprise reference
    const user = await User.findOne({
      _id: userId,
      enterprise: enterpriseId,
    });
    if (!user) {
      return res
        .status(404)
        .json({ message: "User not found in this enterprise" });
    }

    // Check if a file was uploaded<
    if (req.file) {
      const filename = path.basename(req.file.filename);
      const fileUrl = path.join(filename);
      user.imageUrl = fileUrl;

      // Handle any additional operations related to the uploaded file
      // For example, resizing the image or performing any required processing

      await user.save();
    }
    // Update other fields based on the updates object
    Object.keys(updates).forEach((key) => {
      if (key !== "image") {
        user[key] = updates[key];
      }
    });
    await user.save();

    res.status(200).json({ message: "User updated successfully", user });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/enterprises/:enterpriseId/users/:userId
const deleteUser = catchAsyncError(async (req, res, next) => {
  // delete user
  const userId = req.params.userId;
  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const enterprise = await Enterprise.findById(req.params.enterpriseId);
    if (!enterprise) {
      return res.status(404).json({
        success: false,
        message: "Enterprise not found",
      });
    }

    if (enterprise._id.toString() !== user.enterprise.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to perform this action",
      });
    }

    await user.deleteOne();
    await Enterprise.findByIdAndUpdate(
      req.params.enterpriseId,
      { $pull: { users: user._id } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

//------------------------------------------------------------------------------------------------------------------------------------SOCIAL-MEDIA-CONTROLLERS
const sendInvitation = async (req, res, next) => {
  const { senderId, receiverId } = req.body;

  try {
    // Check if the sender and receiver exist in the database
    const sender = await User.findById(senderId);
    const receiver = await User.findById(receiverId);

    if (!sender || !receiver) {
      return res.status(404).json({ message: "Sender or receiver not found" });
    }

    // Check if the sender and receiver are already friends
    const areFriends = sender.friends.includes(receiverId);

    if (areFriends) {
      return res.status(400).json({ message: "Users are already friends" });
    }

    // Check if an invitation already exists between the sender and receiver
    const existingInvitation = sender.invitations.find(
      (invitation) =>
        invitation.receiver.toString() === receiverId &&
        invitation.status === "pending"
    );

    if (existingInvitation) {
      return res.status(400).json({ message: "Invitation already sent" });
    }

    // Create a new invitation for the sender and receiver
    const invitation = {
      sender: senderId,
      receiver: receiverId,
      status: "pending",
    };

    sender.invitations.push(invitation);
    receiver.invitations.push(invitation);

    await sender.save();
    await receiver.save();

    res.status(200).json({ message: "Invitation sent successfully" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

const acceptInvitation = async (req, res, next) => {
  const { senderId, receiverId } = req.body;

  try {
    // Check if the sender and receiver exist in the database
    const sender = await User.findById(senderId);
    const receiver = await User.findById(receiverId);

    if (!sender || !receiver) {
      return res.status(404).json({ message: "Sender or receiver not found" });
    }

    // Find the invitation and update its status to "accepted"
    const invitation = sender.invitations.find(
      (invitation) =>
        invitation.receiver &&
        invitation.receiver.toString() === receiverId &&
        invitation.status === "pending"
    );

    if (!invitation) {
      return res.status(404).json({ message: "Invitation not found" });
    }

    invitation.status = "accepted";
    await sender.save();

    // Add each user to the other user's friends list
    sender.friends.push(receiverId);
    receiver.friends.push(senderId);

    await sender.save();
    await receiver.save();

    res.status(200).json({ message: "Invitation accepted successfully" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

const rejectInvitation = async (req, res, next) => {
  const { senderId, receiverId } = req.body;

  try {
    // Check if the sender and receiver exist in the database
    const sender = await User.findById(senderId);
    const receiver = await User.findById(receiverId);

    if (!sender || !receiver) {
      return res.status(404).json({ message: "Sender or receiver not found" });
    }

    // Find the invitation and remove it from both sender and receiver
    const senderInvitationIndex = sender.invitations.findIndex(
      (invitation) =>
        invitation.receiver.toString() === receiverId &&
        invitation.status === "pending"
    );

    const receiverInvitationIndex = receiver.invitations.findIndex(
      (invitation) =>
        invitation.sender.toString() === senderId &&
        invitation.status === "pending"
    );

    if (senderInvitationIndex === -1 || receiverInvitationIndex === -1) {
      return res.status(404).json({ message: "Invitation not found" });
    }

    sender.invitations.pull(sender.invitations[senderInvitationIndex]._id);
    receiver.invitations.pull(
      receiver.invitations[receiverInvitationIndex]._id
    );

    await sender.save();
    await receiver.save();

    res.status(200).json({ message: "Invitation rejected successfully" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};
// get invitation by sender
const getAllIvitation = async (req, res, next) => {
  const { id } = req.params;

  try {
    // Check if the user exists in the database
    const user = await User.findById(id).populate({
      path: "invitations",
      populate: {
        path: "sender receiver",
        model: "User",
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const invitations = user.invitations;

    res.status(200).json({ invitations });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};
const getInvitationsByReceiver = async (req, res, next) => {
  const { id } = req.params;

  try {
    // Check if the receiver exists in the database
    const receiver = await User.findById(id).populate({
      path: "invitations",
      populate: {
        path: "receiver sender",
        model: "User",
      },
    });

    if (!receiver) {
      return res.status(404).json({ message: "Receiver not found" });
    }

    // Find the receiver's invitations
    const invitations = receiver.invitations;

    res.status(200).json({ invitations });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};
// remove friend from friends list
const removeFriend = async (req, res, next) => {
  const { userId, friendId } = req.body;

  try {
    // Check if the user and friend exist in the database
    const user = await User.findById(userId);
    const friend = await User.findById(friendId);

    if (!user || !friend) {
      return res.status(404).json({ message: "User or friend not found" });
    }

    // Check if the friend is present in the user's friends list
    const isFriend = user.friends.includes(friendId);

    if (!isFriend) {
      return res.status(400).json({ message: "Friend relationship not found" });
    }

    // Remove the friend from the user's friends list
    user.friends.pull(friendId);
    await user.save();

    // Remove the user from the friend's friends list
    friend.friends.pull(userId);
    await friend.save();

    res.status(200).json({ message: "Friend removed successfully" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

module.exports = {
  addEntrepriseAdmin,
  getAllUsers,
  getOneUser,
  getUserByRole,
  getUsers,
  updateUser,
  deleteUser,
  addCollaborator,
  rejectInvitation,
  acceptInvitation,
  sendInvitation,
  getAllIvitation,
  getInvitationsByReceiver,
  removeFriend,
  updateUserPassword,
  getUserByRoleStatus,
  addResponsable,
  getAllUsersByRole,
  addStudentInSpeceficResponsable,
};
