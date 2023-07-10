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
const Subject = require("../models/Subject.js");
const { deleteFiles } = require("../utils/fileUtils.js");
const { userValidator } = require("../utils/inputValidators.js");
const {cacheUpdate, cacheHas} = require("./cacheController.js")

let responseSent = false;

//----------------------------------------------------------Debrecated !
/**
Adds a new company admin user to the database
* @author Aziz guennichi
* @param {Object} req - The request object
* @param {Object} res - The response object
* @param {Function} next - The next middleware function 
* @throws {Error}  Handles any error occurred during execution.
*/
const addEntrepriseAdmin = async (req, res, next) => {
  // Extract route path from the request object
  let route = req.route.path;
  // Extract user input from the request body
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
    // Check if email already exists
    if (isEmailExist) {
      return res.status(400).json({ message: "the email is already used" });
    }
    // Chek if the entreprise is exisits
    const entrepriseExists = await Enterprise.findById(enterprise);
    if (!entrepriseExists) {
      return res
        .status(404)
        .json({ message: "The specified enterprise does not exist" });
    }
    // Generate a hashed password and a plain password
    const { hashedPassword, plainPassword } = await generatePasswordHashed(
      8,
      50
    );
    // Create a new User instance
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

    // Save the new user instance to the database
    const savedUser = await newUser.save();
    const userId = savedUser._id;

    // Send a welcome email to the new user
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
    // Update the enterprise instance with the new company admin's user ID
    const updatedEnterprise = await Enterprise.findByIdAndUpdate(
      entrepriseExists,
      { enterpriseAdmin: userId }
    );
    // Send the new user information and the plain password as the response
    res.status(201).json({ ...savedUser._doc, password: plainPassword });
    responseSent = true;
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error: error });
  }
};
//-----------------------------------------------------------------------------------------------------------------------------------POST /api/add-responsable
/**
 * Create a new responsable and related users
 * @author Aziz guennichi
 * @param {Request} req - The HTTP request object
 * @param {Response} res - The HTTP response object
 * @param {function} next - The Express next middleware function
 * @returns {Promise<Response>} The HTTP response object
 * @throws {Error}  Handles any error occurred during execution.
 */
const addResponsable = async (req, res, next) => {
  const {
    firstName,
    lastName,
    email,
    responsableType,
    enterprise,
    codeResponsable,
    ...user
  } = req.body;
  try {
    // Check if email already exists
    const isEmailExist = await User.findOne({ email });
    if (isEmailExist) {
      return res.status(400).json({ message: "The email is already used" });
    }
    // Check if entreprise already exists
    const entrepriseExists = await Enterprise.findById(enterprise);
    if (!entrepriseExists) {
      return res
        .status(404)
        .json({ message: "The specified enterprise does not exist" });
    }
    // Generate a hashed password and a plain password
    const { hashedPassword, plainPassword } = await generatePasswordHashed(
      8,
      50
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
    // Check if code exists
    if (!codeResponsableb && req.body.codeResponsable) {
      return res.status(400).json({ message: "Invalid Code" });
    }
    // Create new responsable user
    const newResponsable = new User({
      firstName,
      lastName,
      email,
      responsableType,
      enterprise: entrepriseExists,
      password: hashedPassword,
      coporationName:
        responsableType === "B2B" ? req.body.coporationName : null,
      coporationSerialNumber:
        responsableType === "B2B" ? req.body.coporationSerialNumber : null,
      role: "responsable",
      codeResponsable: codeResponsableb,
      ...user,
    });
    if (
      responsableType === "B2B" &&
      !req.body.coporationSerialNumber &&
      !req.body.coporationName
    ) {
      return res.status(400).json({ message: "Invalid coporation" });
    }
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
    // If responsible type is B2C or B2B and students were provided, create student users
    if (responsableType === "B2C" || responsableType === "B2B") {
      const { students } = req.body;
      if (!students || students.length === 0) {
        savedResponsable.deleteOne();
        return res.status(400).json({ message: "no students provided" });
      }
      if (Array.isArray(students) && students.length > 0) {
        const studentUsers = [];
        const existingEmails = [];
        // Loop through provided students and create new student users if email is not already in use
        for (const student of students) {
          const isStudentEmailExist = await User.findOne({
            email: student.email,
          });
          if (isStudentEmailExist) {
            existingEmails.push(student.email);
          } else {
            const { hashedPassword, plainPassword } =
              await generatePasswordHashed(8, 50);
            const studentUser = new User({
              firstName: student.firstName,
              lastName: student.lastName,
              email: student.email,
              role: "student",
              password: hashedPassword,
              plainPassword: plainPassword,
              enterprise: savedResponsable.enterprise,
              responsable: savedResponsable._id, // Assign the ID of the responsible to the student
              ...student,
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
              await generatePasswordHashed(8, 50);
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
        // Add the created responsible and student users to the enterprise's users array
        entrepriseExists.users.push(savedResponsable, ...savedStudentUsers);
        await entrepriseExists.save();
      }
    }
    // Return the saved responsible user
    res.status(201).json(savedResponsable);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
    console.log(error);
  }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-user
/**
 * Add new collaborators to the system
 * @author Aziz guennichi
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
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
      return res.status(400).json({
        message: `Emails already used: ${duplicates.join(", ")}`,
      });
    }

    // Check for valid enterprise IDs
    const enterpriseIds = users.map((user) => user.enterprise.toString());

    for (let i = 0; i < enterpriseIds.length; i++) {
      const enterprise = await Enterprise.findById(enterpriseIds[i]);
      if (!enterprise) {
        return res.status(404).json({
          message: `The enterprise with ID ${enterpriseIds[i]} does not exist.`,
        });
      }
    }

    const subjectsIds = users
      .filter((user) => user.subjects) // Filter out users without subjects
      .map((user) => user.subjects.toString());

    for (let i = 0; i < subjectsIds.length; i++) {
      const subject = await Subject.findById(subjectsIds[i]);
      if (!subject) {
        continue;
      }
    }

    // Create user objects and save to database
    const savedUsers = await Promise.all(
      users.map(async (user) => {
        const { hashedPassword, plainPassword } = await generatePasswordHashed(
          8,
          50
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
          // Check if codeResponsable exists
          return res.status(400).json({ message: "Invalid Code" });
        }

        // Create a new user
        const newUser = {
          ...user,
          enterprise: new mongoose.Types.ObjectId(
            enterpriseIds.find((ent) => ent === user.enterprise).toString()
          ),
          password: hashedPassword,
          plainPassword: plainPassword,
          codeResponsable: user.codeResponsableb ? "" : code,
          responsableType: user.role === "student" ? "B2C" : null,
          subjects: user.subjects || null,
        };

        return newUser;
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
    if (subjectsIds.length > 0) {
      for (let i = 0; i < subjectsIds.length; i++) {
        await Subject.findByIdAndUpdate(
          { _id: subjectsIds[i] },
          { $push: { instructors: data[i]._id } },
          { new: true }
        );
      }
    }

    res.status(201).json({ data });
  } catch (error) {
    // console.error(error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

//----------------------------------------------------------------

const addOneUser = async (req, res, next) => {
  const { firstName, lastName, email, role, enterprise, subjects } = req.body;
  try {
    const files = req.files;

    // Check for duplicate email
    if(cacheHas(email)){
      const response = {message:"dublicate inputs"}
      if(cacheHas(email)) response["email"] = email
      return res.status(400).json(response)
    }

    // Check for valid enterprise ID
    const enterprisee = await Enterprise.findById(enterprise);
    if (role !== "commercial" && !enterprisee) {
      return res.status(404).json({
        message: `The enterprise with ID ${enterprisee} does not exist.`,
      });
    }

    if (subjects) {
      // Check for valid subject IDs
      const subjectsIds = subjects.map(
        (subjectId) => new mongoose.Types.ObjectId(subjectId)
      );

      const existingSubjects = await Subject.find({
        _id: { $in: subjectsIds },
      });

      if (existingSubjects.length !== subjectsIds.length) {
        return res.status(404).json({
          message: `One or more subjects do not exist.`,
        });
      }
    }

    const { hashedPassword, plainPassword } = await generatePasswordHashed(
      8,
      50
    );
    console.log(req.files);
    // Create a new user
    const newUser = {
      ...req.body,
      firstName,
      lastName,
      email,
      enterprise: enterprise,
      password: hashedPassword,
      plainPassword: plainPassword,
      imageUrl: req.files.imageUrl
        ? path.join(path.basename(req.files.imageUrl[0].filename))
        : "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg",
      files:
        files && files["files"] && files["files"].map((file) => file.filename),
      subjects: subjects,
    };

    const savedUser = await User.create(newUser);
    cacheUpdate("ADD",[{key:savedUser.email}])

    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_ADDRESS,
      to: savedUser.email,
      subject: "Welcome to Our Platform",
      html: `<html>
        <body>
          <p>Dear ${savedUser.lastName},</p>
          <p>Welcome to our platform!</p>
          <p>Your account has been created successfully.</p>
          <p>Your password is: <strong>${plainPassword}</strong></p>
          <p>Thank you,</p>
          <p>The Platform Team</p>
        </body>
      </html>`, // Email body
    };

    // Send the email
    await transporter.sendMail(mailOptions);

    // Update corresponding enterprise with new user ID
    if (savedUser.role !== "commercial") {
      const updatedEnterprise = await Enterprise.findByIdAndUpdate(
        { _id: newUser.enterprise },
        { $push: { users: savedUser._id } },
        { new: true }
      );
    }

    if (subjects) {
      // Update corresponding subjects with new instructor ID
      await Subject.updateMany(
        { _id: { $in: newUser.subjects } },
        { $push: { instructors: savedUser._id } }
      );
    }

    res.status(201).json({ data: savedUser });
  } catch (error) {
    // console.error(error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

/**
 * Sends an email to the user with the given userId.
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @returns {Promise<void>}
 */
const sendMailToUser = async (req, res) => {
  // Extract userId from request params
  const { userId } = req.params;
  try {
    // Find user by userId
    const user = await User.findById(userId);
    if (!user) {
      // If user not found, return 404 error
      return res.status(404).json({ message: "User not found" });
    }
    // Get user's email
    const userEmail = user.email;
    // Redirect to Gmail compose email page with user's email pre-filled
    res.redirect(
      `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        userEmail
      )}`
    );
  } catch (error) {
    // If there is an error, return 500 error with error message
    res.status(500).json(error.message);
  }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-student-in-specific-responsable/:responsableId
/**
 * Adds one or multiple new students to a specific responsible user.
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - The saved student objects.
 * @throws {Error}  Handles any error occurred during execution.
 */
const addStudentInSpeceficResponsable = async (req, res, next) => {
  try {
    // Retrieve the students and responsable id from the request
    const students = Array.isArray(req.body) ? req.body : req.body.students;
    const { responsableId } = req.params;
    // Find the responsable user by id
    const responsable = await User.findById(responsableId);
    if (!responsable) {
      return res.status(404).json({ message: "Responsable not found" });
    }

    const existingEmails = [];
    const studentObjects = [];

    // Iterate over each student
    for (const student of students) {
      const { firstName, lastName, email } = student;

      // Generate a new hashed password and plain password for the student
      const { hashedPassword, plainPassword } = generatePasswordHashed(8, 50);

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
    // If there are existing emails, return an error
    if (existingEmails.length > 0) {
      return res
        .status(400)
        .json({ message: `Emails already used: ${existingEmails.join(", ")}` });
    }
    // Save the new student objects to the database
    const savedStudents = await User.insertMany(studentObjects);

    // Update the password and plainPassword for each student
    for (const student of savedStudents) {
      const { hashedPassword, plainPassword } = await generatePasswordHashed(
        8,
        50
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
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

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
const updateUserPassword = async (req, res, next) => {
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
    if(!userValidator(newPassword)){
      return res.status(400).json({message:"Invalid password"});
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

const changeStatusUser = async (req, res) => {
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
      transporter.sendMail(sendMail, (error, info) => {
        if (error) {
          console.error("Error sending email to student user:", error);
        } else {
          console.log("Email sent to student user:", info.response);
        }
      });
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
      transporter.sendMail(sendMail, (error, info) => {
        if (error) {
          console.error("Error sending email to student user:", error);
        } else {
          console.log("Email sent to student user:", info.response);
        }
      });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/enterprise/users/:enterpriseId
/**
 * get All users in a specefic enterprise
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
const getAllUsers = catchAsyncError(async (req, res, next) => {
  // Extract the enterpriseId from the request parameters
  const enterpriseId = req.params.enterpriseId;
  try {
    // Use the Enterprise model to find an enterprise by ID
    const enterprise = await Enterprise.findById(enterpriseId);

    // If no enterprise is found, send a 404 response with a JSON body indicating the enterprise was not found
    if (!enterprise) {
      return res.status(404).json({
        success: false,
        message: "Enterprise not found",
      });
    }

    // Use the User model to find all users associated with the enterprise ID
    const users = await User.find({ enterprise: enterpriseId })
      // Populate the users with their corresponding enterprise data
      .populate("enterprise");

    // If the user search is successful, send a 200 response with a JSON body containing the found users
    res.status(200).json(users);
  } catch (error) {
    // If an error occurs, send a 500 response with the error as the JSON body
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
});

//--------------------------------------------------------------------------------------------------------------------------------------GET /api/get-all-users-by-role/:enterpriseId?role=
/**
 * Get all users by role
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
const getAllUsersByRole = catchAsyncError(async (req, res, next) => {
  // Extract the enterpriseId from the request parameters
  const enterpriseId = req.params.enterpriseId;
  // Create a regular expression from the query parameter 'role' to match user roles case-insensitively
  const role = req.query.role.toLowerCase();

  try {
    // Use the Enterprise model to find an enterprise by ID and populate its user data
    const enterprise = await Enterprise.findById(enterpriseId).populate(
      "users"
    );
    if (!enterprise) {
      return res.status(404).json({ message: "Enterprise not found" });
    }
    // Filter the enterprise's users array to include only those with a matching role
    const data = enterprise.users.filter((user) => {
      // If the user has no role, exclude them from the results
      if (!user.role) {
        return false;
      }
      // Test the user's role against the regular expression, returning true if it matches
      return user.role.toLowerCase() === role;
    });

    // If the user search is successful, send a 200 response with a JSON body containing the found users
    res.status(200).json(data);
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
});

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user/:id
/**
 * Get one user
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
const getOneUser = catchAsyncError(async (req, res, next) => {
  // Extract the User Id from the request parameters
  const id = req.params.id;
  const populatePosts = req.query.posts === "true"; // Check if posts=true in the query

  try {
    let query = User.findById(id);

    if (populatePosts) {
      //populate posts, userid of posts and comments of posts
      query = query.populate({
        path: "posts",
        populate: [
          { path: "userId", select: "firstName lastName imageUrl" },
          {
            path: "comments",
            populate: {
              path: "userId",
              select: "firstName lastName imageUrl",
            },
          },
        ],
      });
    }

    const user = await query.exec();

    const {password,...others} = user._doc;
    res.status(200).json(others);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
});

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user-by-role/:enterpriseId
/**
 * Get users.etat === active || desactive by role
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */

const getUserByRole = catchAsyncError(async (req, res, next) => {
  // Extract the enterpriseId from the request parameters
  const enterpriseId = req.params.enterpriseId;
  // Convert the query parameter 'role' to lowercase
  const role = req.query.role.toLowerCase();

  try {
    // Use the Enterprise model to find an enterprise by ID and populate its user data
    const enterprise = await Enterprise.findById(enterpriseId).populate(
      "users"
    );
    if (!enterprise) {
      return res.status(404).json({ message: "Enterprise not found" });
    }

    // Filter the enterprise's users array to include only those with a matching role and an 'active' or 'desactive' etat
    const data = enterprise.users.filter((user) => {
      // If the user has no role or etat, exclude them from the results
      if (!user.role || !user.etat) {
        return false;
      }
      // Compare the user's role to the desired role (case-insensitive)
      return (
        user.role.toLowerCase() === role &&
        (user.etat === "active" || user.etat === "desactive")
      );
    });

    // If the user search is successful, send a 200 response with a JSON body containing the found users
    res.status(200).json(data);
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
});
/**
 * Get users by role
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} - JSON response with users matching the given role or error message
 */
const getUsersByRole = async (req, res) => {
  // Extract role from query parameters
  const role = req.query.role;
  try {
    // Find users with the given role
    const users = await User.find({ role: role });
    // Respond with the matching users
    res.status(200).json(users);
  } catch (error) {
    // Respond with error message if there was an issue
    res.status(500).json(error.message);
  }
};
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user-by-role/enAttente/:enterpriseId
/**
 * Get users.etat === enAttente by role
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
const getUserByRoleStatus = catchAsyncError(async (req, res, next) => {
  // get the users have status enAttente
  const enterpriseId = req.params.enterpriseId;
  const role = req.query.role; // Assuming the role value is passed in the query parameter
  const status = "enAttente"; // Constant for status

  try {
    // Use the Enterprise model to find an enterprise by ID and populate its user data
    const enterprise = await Enterprise.findById(enterpriseId).populate(
      "users"
    );
    // console.log(enterprise);
    if (!enterprise || !enterprise.users) {
      // if enterprise or users not found
      return res.status(404).json({ message: "Enterprise or users not found" });
    }
    // Filter the enterprise's users array to include only those with a matching role
    const data = enterprise.users.filter((user) => {
      if (user.role === role && user.etat === status) {
        // Test the user's role against the regular expression, returning true if it matches
        return true;
      }
      // If the user has no role or etat, exclude them from the results
      return false;
    });
    // If the user search is successful, send a 200 response with a JSON body containing the found users
    res.status(200).json(data);
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
});

//----------------------------------------------------------------------------------------------------------------------------------GET /api/get-responsable-by-type/:enterpriseId
/**
 * Get all responsable by responsableType (B2B,B2C)
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
// Define an asynchronous function called getResponsableByType
const getResponsableByType = async (req, res) => {
  // Extract the responsableType from the query parameters
  const responsableType = req.query.responsableType.toUpperCase();
  try {
    // Use the Enterprise model to find an enterprise by ID and populate its user data
    const enterprise = await Enterprise.findById(
      req.params.enterpriseId
    ).populate("users");

    // If the enterprise is not found, return a 404 response with a JSON body indicating that the enterprise was not found
    if (!enterprise) {
      return res.status(404).json({ message: "Enterprise not found" });
    }

    // Filter the enterprise's users array to include only those with a matching responsableType
    const data = enterprise.users.filter((user) => {
      // Check that user.responsableType is defined before comparing it to responsableType
      if (user.responsableType && user.responsableType === responsableType) {
        // BTC || BTB
        return true;
      } else {
        return false;
      }
    });

    // If the user search is successful, send a 200 response with a JSON body containing the found users
    res.status(200).json(data);
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/entreprise/:id/users
/**
 * Get all users by pagination
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
const getUsers = catchAsyncError(async (req, res, next) => {
  // Extract the page and size from the request parameters
  const page = parseInt(req.query.page);
  const size = parseInt(req.query.size);
  // Extract the enterpriseId from the request parameters
  const enterpriseId = req.params.id;

  try {
    if (size === 0) {
      // If the size is 0, return an empty array
      res.status(200).json([]);
    }
    const users = await User.find({ enterprise: enterpriseId })
      .skip(page * size) // skip the page * size
      .limit(size); // limit the size
    // If the user search is successful, send a 200 response with a JSON body containing the found users
    if (enterpriseId !== mongoose.isValidObjectId(enterpriseId)) {
      res.status(404).json({ message: "Enterprise not found" });
    }
    res.status(200).json(users);
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
});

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
const updateUser = catchAsyncError(async (req, res, next) => {
  try {
    // Extract the enterpriseId and userId from the request parameters
    const { enterpriseId, userId } = req.params;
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
    const user = await User.findById(userId);
    if (!user) {
      // If the user is not found
      return res.status(404).json({ message: "User not found " });
    }
    const filesToDelete = JSON.parse(req.body.filesToDelete || "[]");
    for (const filename of filesToDelete) {
      user.files.pull(filename);
      await user.save();
    }
    deleteFiles(
      filesToDelete.map((filename) => path.resolve("uploads", filename))
    );
    if (files && files.imageUrl) {
      user.imageUrl = files.imageUrl && files.imageUrl[0].filename;
      await user.save();
    }
    // Check if files were uploaded
    if (files && files.files) {
      // Get the filenames of the uploaded files
      const fileUrls = files.files.map((file) =>
        path.join(path.basename(file.filename))
      );
      // Update the user's files field with the fileUrls
      user.files.push(fileUrls.toString());
      // Handle any additional operations related to the uploaded files
      // For example, resizing the images or performing any required processing
      await user.save();
    }
    // Update other fields based on the updates object
    Object.keys(updates).forEach((key) => {
      // If the key is not "files" or "imageUrl"
      if (key !== "files" && key !== "imageUrl") {
        if(key === "email"){
          const cacheUpdates = []
          cacheUpdates.push({oldKey:user.email,newKey:updates["email"]})
          cacheUpdate("REPLACE",cacheUpdates)
        }
        // Update the user
        user[key] = updates[key];
      }
    });
    // Save the user
    await user.save();
    // Return the updated user
    res.status(200).json({ message: "User updated successfully", user });
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
});

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/enterprises/:enterpriseId/users/:userId
/**
 * Delete user
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
const deleteUser = catchAsyncError(async (req, res, next) => {
  // Extract the userId
  const userId = req.params.userId;
  try {
    // Check if the user exists
    const user = await User.findById(userId);
    if (!user) {
      // If the user is not found
      return res.status(404).json({
        // return error with statusCode 404 if the user not found
        success: false,
        message: "User not found",
      });
    }
    // Check if the enterprise exists
    const enterprise = await Enterprise.findById(req.params.enterpriseId);
    if (!enterprise) {
      // return error with statusCode 404 if the enterprise not found
      return res.status(404).json({
        success: false,
        message: "Enterprise not found",
      });
    }
    // Check if the user belongs to the enterprise
    if (enterprise._id.toString() !== user.enterprise.toString()) {
      // return error with statusCode 403 if the user does not belong to the enterprise
      return res.status(403).json({
        success: false,
        message: "You are not authorized to perform this action",
      });
    }
    // Delete the user
    await user.deleteOne();
    // Delete the user from the enterprise
    await Enterprise.findByIdAndUpdate(
      req.params.enterpriseId,
      { $pull: { users: user._id } },
      { new: true }
    );
    cacheUpdate("DELETE",[{key:user.email}])
    // return success with statusCode 200
    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
});

const deletCommercial = async (req, res) => {
  const { userId } = req.params;
  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    await user.deleteOne();
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/send-invitation
/**
 * Sends an invitation from a sender to a receiver.
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - The response object.
 * @throws {Error}  Handles any error occurred during execution.
 */
const sendInvitation = async (req, res, next) => {
  // Extract the senderId and receiverId
  const { senderId, receiverId } = req.body;

  try {
    // Check if the sender and receiver exist in the database
    const sender = await User.findById(senderId);
    const receiver = await User.findById(receiverId);
    // Check if the sender and receiver exist
    if (!sender || !receiver) {
      // If the sender or receiver are not found
      return res.status(404).json({ message: "Sender or receiver not found" });
    }

    // Check if the sender and receiver are already friends
    const areFriends = sender.friends.includes(receiverId);

    if (areFriends) {
      // If the sender and receiver are already friends
      return res.status(400).json({ message: "Users are already friends" });
    }

    // Check if an invitation already exists between the sender and receiver
    const existingInvitation = sender.invitations.find(
      (invitation) =>
        invitation.receiver.toString() === receiverId &&
        invitation.status === "pending"
    );
    // If an invitation already exists
    if (existingInvitation) {
      return res.status(400).json({ message: "Invitation already sent" });
    }

    // Create a new invitation for the sender and receiver
    const invitation = {
      sender: senderId,
      receiver: receiverId,
      status: "pending",
    };
    // Add the invitation to the sender and receiver
    sender.invitations.push(invitation);
    // Add the invitation to the receiver
    receiver.invitations.push(invitation);
    // Save the sender and receiver
    await sender.save();
    // Save the receiver
    await receiver.save();
    // Return success
    res.status(200).json({ message: "Invitation sent successfully" });
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
//------------------------------------------------------------------------------------------------------------------------------------POST /api/accept-invitation
/**
 * Accepts a friend invitation between two users.
 * @author Aziz guennichi
 * @param {Object} req - The request object containing the sender and receiver IDs.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} The JSON response indicating whether the invitation was accepted successfully.
 * @throws {Error}  Handles any error occurred during execution.
 */
const acceptInvitation = async (req, res, next) => {
  // Extract the sender and receiver IDs from the request body
  const { senderId, receiverId } = req.body;

  try {
    // Check if the sender and receiver exist in the database
    const sender = await User.findById(senderId);
    const receiver = await User.findById(receiverId);
    // Return an error response if either the sender or receiver was not found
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
    // Return an error response if the invitation was not found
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
    // Return a success response
    res.status(200).json({ message: "Invitation accepted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
//------------------------------------------------------------------------------------------------------------------------------------POST /api/reject-invitation
/**
 * Rejects an invitation from a sender to a receiver.
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @throws {Error} Will throw an error if there is a server error.
 */
const rejectInvitation = async (req, res, next) => {
  // Extract sender and receiver IDs from request body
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
    // Find the index of the receiver's invitation from the sender that is still pending
    const receiverInvitationIndex = receiver.invitations.findIndex(
      (invitation) =>
        invitation.sender.toString() === senderId &&
        invitation.status === "pending"
    );
    // If either invitation was not found, return a 404 error
    if (senderInvitationIndex === -1 || receiverInvitationIndex === -1) {
      return res.status(404).json({ message: "Invitation not found" });
    }

    sender.invitations.pull(sender.invitations[senderInvitationIndex]._id); // Remove the invitation from the sender's list of invitations
    receiver.invitations.pull(
      // Remove the invitation from the receiver's list of invitations
      receiver.invitations[receiverInvitationIndex]._id
    );

    await sender.save();
    await receiver.save();

    res.status(200).json({ message: "Invitation rejected successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
// ------------------------------------------------------------------------------------------------------------------------------------GET /api/invitation/sender/:id
/**
 * Retrieves all invitations for a given user ID.
 * @author Aziz guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
const getAllIvitation = async (req, res, next) => {
  // Extract the user ID from the request parameters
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
    // If user does not exist, return 404 error
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    // Extract the user's invitations
    const invitations = user.invitations;
    // Return the invitations as JSON response
    res.status(200).json({ invitations });
  } catch (error) {
    // Call the error handling middleware
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
//------------------------------------------------------------------------------------------------------------------------------------GET /api/invitation/receiver/:id
/**
 * Retrieves invitations for a given receiver ID.
 * @author Aziz guennichi
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Express middleware function.
 * @returns {Promise<void>} - Promise that resolves when the function completes.
 * @throws {Error}  Handles any error occurred during execution.
 */
const getInvitationsByReceiver = async (req, res, next) => {
  // Extract the user ID from the request parameters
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
    // Send the invitations in the response
    res.status(200).json({ invitations });
  } catch (error) {
    // Pass the error to the next middleware function
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
//------------------------------------------------------------------------------------------------------------------------------------POST /api/friends/remove
/**
 * Remove a friend relationship between two users.
 * @author Aziz guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
const removeFriend = async (req, res, next) => {
  // Extract the user ID and friend ID from the request body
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
    // Return a success response
    res.status(200).json({ message: "Friend removed successfully" });
  } catch (error) {
    // Call the error handling middleware
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/fcm/store-token
/**
 * Stores the FCM token for a given user ID in the database.
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {Promise<void>} - Promise that resolves when the function completes.
 * @throws {ErrorHandler}  Handles any error occurred during execution.
 * @async
 * @function
 * @name storeFCMToken
 * @description Stores the FCM token for a given user ID in the database.
 * @example
 * storeFCMToken(req, res, next);
 * @summary Stores the FCM token for a given user ID in the database.
 * @returns {Object} - The response object.
 * @throws {ErrorHandler}  Handles any error occurred during execution.
 **/
const storeFCMToken = async (req, res, next) => {
  // Extract the user ID and FCM token from the request body
  const { userId, token } = req.body;

  try {
    // Check if the user exists in the database
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    // Store the FCM token in the user's document
    user.fcmToken = token;
    await user.save();
    // Return a success response
    console.log(token);
    res.status(200).json({ message: "FCM token stored successfully" });
  } catch (error) {
    // Call the error handling middleware
    console.log(error);
    res.status(500).json({ message: "Internal server error", error: error });
  }
};

/**
 * add a post in the array posts in user
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
const addPost = async (req, res) => {
  try {
    const { userId } = req.params;

    // Find the user by ID and enterprise reference
    const user = await User.findOne({
      _id: userId,
    });

    if (!user) {
      return res
        .status(404)
        .json({ message: "User not found in this enterprise" });
    }

    // Update the user's posts field
    user.posts = [...user.posts, req.body.posts];

    // Save the updated user
    await user.save();

    // Send a response with the updated user
    res.status(200).json({ message: "User posts updated successfully", user });
  } catch (error) {
    // Handle any error that occurs during the process
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
/**
 * add a postId in array likes in the user document
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
const addLike = async (req, res) => {
  try {
    const { userId } = req.params;

    // Find the user by ID and enterprise reference
    const user = await User.findOne({
      _id: userId,
    });

    if (!user) {
      return res
        .status(404)
        .json({ message: "User not found in this enterprise" });
    }

    // Update the user's posts field
    user.likes = [...user.likes, req.body.likes];

    // Save the updated user
    await user.save();

    // Send a response with the updated user
    res.status(200).json({ message: "User posts updated successfully", user });
  } catch (error) {
    // Handle any error that occurs during the process
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
/**
 * delete a like from array posts in the user document
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
const deleteLike = async (req, res) => {
  // retrive a postId in the params
  const { postId } = req.params;
  try {
    // find the user and delete the exist id post from the likes array
    const user = await User.findOneAndUpdate(
      { likes: postId },
      { $pull: { likes: postId } },
      { new: true }
    );
    // if the user not exist return a 404 error
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    // Return a success response
    res.status(200).json({ message: "Post deleted" });
  } catch (error) {
    // if an error return a 500 error
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

/**
 * delete a post from array posts in the user document
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
const deletePostInUser = async (req, res) => {
  // retrive a postId in the params
  const { postId } = req.params;
  try {
    // find the user and delete the exist id post
    const user = await User.findOneAndUpdate(
      { posts: postId },
      { $pull: { posts: postId } },
      { new: true }
    );
    // if the user not exist return a 404 error
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    // find the enterprise and delete the exist post
    const enterprise = await Enterprise.findOneAndUpdate(
      { posts: postId },
      { $pull: { posts: postId } },
      { new: true }
    );
    // if the enterprise not exist return a 404 error
    if (!enterprise) {
      return res.status(404).json({ message: "Enterprise not found" });
    }
    // return a success message
    res.status(200).json({ message: "Post deleted successfully" });
  } catch (error) {
    // if an error return a 500 error
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
/**
 * add a comment to the comment array in the user
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
const addCommentToUser = async (req, res) => {
  // send the commentId in the req.body
  const { comment } = req.body;
  // send the userId in the req.params
  const { userId } = req.params;
  try {
    // find the user and push the comment id in the comments array
    const user = await User.findOneAndUpdate(
      { _id: userId },
      { $push: { comments: comment } },
      { new: true }
    );
    // if the user not found return 404 error
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    // return a success message
    res.status(200).json({ message: "Comment added successfully" });
  } catch (error) {
    // if an error return a 500 error
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
/**
 * Delete a comment
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
const deleteComment = async (req, res) => {
  // send the comment id in the params
  const { commentId } = req.params;
  try {
    // find the user and delete the comment id from the comments array
    const user = await User.findOneAndUpdate(
      { comments: commentId },
      { $pull: { comments: commentId } },
      { new: true }
    );
    // return a success response
    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (error) {
    // if an error return a 500 error
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
/**
 * retrive all invitation by sender
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
const getInvitationBySender = async (req, res) => {
  // send the sender id in the params
  const { senderId } = req.params;

  try {
    // find the sender and populate the receiver information
    const sender = await User.findById(senderId)
      .populate("invitations.receiver", "firstName lastName email imageUrl")
      .exec();
    // if the sender not found return 404
    if (!sender) {
      return res.status(404).json({ message: "Sender not found" });
    }
    // filter the invitations
    const senderInvitations = sender.invitations.filter(
      (invitation) => invitation.sender.toString() === senderId
    );
    // return the invitations
    res.status(200).json(senderInvitations);
  } catch (error) {
    // if an error return a 500 error
    res.status(500).json({ message: error.message });
    console.log(error);
  }
};
/**
 * retrive all invitation by receiver
 * @author Aziz guennichi
 * @async
 * @param {object} req
 * @param {object} res
 * @returns {json}
 */
const getAllInvitationbyReceiver = async (req, res) => {
  // send the receiverId in params
  const { receiverId } = req.params;

  try {
    // find the receiver and populate the sender information
    const receiver = await User.findById(receiverId)
      .populate("invitations.sender", "firstName lastName email imageUrl")
      .exec();
    // if the receiver not found return a 404 error
    if (!receiver) {
      return res.status(404).json({ message: "Receiver not found" });
    }
    // filter the invitations
    const receiverInvitations = receiver.invitations.filter(
      (invitation) => invitation.receiver.toString() === receiverId
    );
    // return the invitations
    res.status(200).json(receiverInvitations);
  } catch (error) {
    // if an error return a 500 error
    res.status(500).json({ message: error.message });
  }
};
const getUserFriends = async (req, res) => {
  const { userId } = req.params;
  try {
    // Find the user by ID and populate the 'friends' field with additional information
    const user = await User.findById(userId)
      .populate({
        path: "friends",
        select: "firstName lastName email imageUrl",
      })
      .exec();

    // If the user is not found, return a 404 error
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Return the user's friends
    res.status(200).json(user.friends);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
/**
 * Adds a post to an enterprise's posts array
 * @author Aziz guennichi
 * @param {Object} req - Express request object with enterpriseId and post data in the body
 * @param {Object} res - Express response object
 */
const addPostInEnterprise = async (req, res) => {
  try {
    // Get the enterpriseId from the request params
    const { enterpriseId } = req.params;

    // Find the user by ID and enterprise reference
    const enterpise = await Enterprise.findOne({
      _id: enterpriseId,
    });
    // If the enterprise is not found, return a 404 response with an error message
    if (!enterpise) {
      return res
        .status(404)
        .json({ message: "User not found in this enterprise" });
    }

    // Update the user's posts field
    enterpise.posts = [...enterpise.posts, req.body.posts];

    // Save the updated user
    await enterpise.save();

    // Send a response with the updated user
    res.status(200).json({ message: "post created successfully", enterpise });
  } catch (error) {
    // If an error occurs during the process, return a 500 response with an error message
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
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
  getResponsableByType,
  storeFCMToken,
  addPost,
  deletePostInUser,
  addLike,
  deleteLike,
  addCommentToUser,
  deleteComment,
  getInvitationBySender,
  getAllInvitationbyReceiver,
  addPostInEnterprise,
  getUserFriends,
  changeStatusUser,
  sendMailToUser,
  getUsersByRole,
  addOneUser,
  deletCommercial,
};
