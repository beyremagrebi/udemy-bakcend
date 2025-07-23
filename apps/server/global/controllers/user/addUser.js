const path = require("path");
const nodemailer = require("nodemailer");
const User = require("../../models/User");
const { cacheHas, cacheUpdate } = require("../cacheController");
const { userValidatorDefinedValues } = require("../../../utils/inputValidators");
const generatePasswordHashed = require("../../../utils/generatePassword");
const { v4: uuidv4 } = require("uuid");
const { deleteFiles } = require("../../../utils/fileUtils");
const Facility = require("../../models/Facility");
const Licence = require("../../models/Licence");
const { checkForTheRemainingUsers, createChangePasswordLink, generateUniqueNumber } = require("./userHelper");
const fs = require('fs');
const xlsx = require('xlsx');
const Parcours = require("../../../faculty/models/Parcours");
const bwipjs = require('bwip-js');

//-----------------------------------------------------------------------------------------------------------------------------------POST /api/add-responsable
/**
 * Adds a new responsable user to the system.
 *
 * This function handles creating a new responsable user, generating credentials,
 * saving to the database, sending a welcome email, and returning the new user object.
 *
 * It takes a request and response object, validates input, checks for duplicates,
 * associates the user with a facility, and handles errors.
 * @author Aziz guennichi
 * @param {Request} req - The HTTP request object
 * @param {Response} res - The HTTP response object
 * @returns {Promise<Response>} The HTTP response object
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.addResponsable = async (req, res) => {
  /**
   * Destructure the request body to get user input values.
   *
   * Extract the firstName, lastName, email, responsableType and spread any remaining
   * properties into the user object.
   */
  const { firstName, lastName, email, responsableType, ...user } = req.body;
  const filesPaths = {};
  try {
    /**
     * Gets the facility ID to associate the new user with.
     *
     * If the logged in user is a company admin, get the facility ID from the query parameter.
     * Validate that the company admin owns that facility.
     *
     * If the logged in user is not a company admin, use their associated facility ID.
     *
     * Also initializes a filesPaths object to store uploaded file paths for cleanup.
     */
    const userLogged = req.user;
    var facilityId;
    const files = req.files;
    for (const key in files) {
      filesPaths[key] = files[key].map((file) => file.path);
    }
    if (userLogged.role === "company-admin") {
      facilityId = req.query.facility;
      if (!req.query.facility) {
        deleteFiles(filesPaths);
        return res.status(400).json({ message: "facilityId is required" });
      }
      const ownedFacilities = userLogged.ownedFacilities;
      facilityId = req.query.facility;
      const matchsIds = ownedFacilities.find(
        (facility) => facility._id.toString() === facilityId
      );

      if (!matchsIds) {
        deleteFiles(filesPaths);
        return res.status(400).json({
          message: "facilityId does not match any of the user's facilities",
        });
      }
    } else {
      facilityId = userLogged.facility;
    }

    // Check if email already exists
    if (cacheHas(email.toLowerCase())) {
      const response = { message: "dublicate inputs" };
      if (cacheHas(email)) response["email"] = email;
      deleteFiles(filesPaths);
      return res.status(400).json(response);
    }
    const facilityExist = await Facility.findById(facilityId);
    if (!facilityExist) {
      deleteFiles(filesPaths);
      return res.status(404).json({ message: "facility not found" });
    }
    const isHaveStorage = await checkForTheRemainingUsers(
      facilityExist.enterpriseId
    );
    if (!isHaveStorage) {
      deleteFiles(filesPaths);
      return res
        .status(400)
        .json({ message: "You have reached the maximum number of users" });
    }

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
      deleteFiles(filesPaths);
      return res.status(400).json({ message: "Invalid Code" });
    }
    // Create new responsable user
    const newResponsable = new User({
      firstName,
      lastName,
      email,
      responsableType,
      // enterprise: entrepriseExists,
      facility: facilityId,
      // password: hashedPassword,
      imageUrl:
        files &&
        files["responsable.imageUrl"] &&
        files["responsable.imageUrl"][0].filename,
      files:
        files &&
        files["responsable.files"] &&
        files["responsable.files"].map((file) => file.filename),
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
    cacheUpdate("ADD", [{ key: savedResponsable.email.toLowerCase() }]);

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
          <p>Your code is: <strong>${newResponsable.codeResponsable}</strong></p>
          <p>Thank you,</p>
          <p>The Platform Team</p>
        </body>
      </html>`,
    };

    await transporter.sendMail(responsableMailOptions);
    // If responsible type is B2C or B2B and students were provided, create student users
    if (responsableType === "B2C" || responsableType === "B2B") {
      const students = JSON.parse(req.body.students);
      if (!students || students.length === 0) {
        cacheUpdate("DELETE", [{ key: savedResponsable.email.toLowerCase() }]);
        await savedResponsable.deleteOne();
        deleteFiles(filesPaths);
        return res.status(400).json({ message: "no students provided" });
      }
      if (Array.isArray(students) && students.length > 0) {
        const studentUsers = [];
        const existingEmails = [];
        // Loop through provided students and create new student users if email is not already in use
        await Promise.all(
          students.map(async (student, index) => {
            let studentsFiles;
            if (
              student.filesName &&
              student.filesName.length > 0 &&
              files["student.files"] &&
              files["student.files"].length > 0
            ) {
              const fileName =
                files &&
                files["student.files"] &&
                files["student.files"].map((file) => file.originalname);
              const ownedFiles = fileName.filter((file) =>
                student.filesName.includes(file)
              );

              studentsFiles = ownedFiles;
            }
            const isStudentEmailExist = await User.findOne({
              email: student.email,
            });
            if (isStudentEmailExist) {
              existingEmails.push(student.email);
            } else {
              const { plainPassword } = await generatePasswordHashed(8, 50);
              const studentUser = new User({
                firstName: student.firstName,
                lastName: student.lastName,
                email: student.email,
                role: "student",
                // password: hashedPassword,
                plainPassword: plainPassword,
                imageUrl:
                  files &&
                  files["studentImage"] &&
                  files.studentImage[index]?.filename,
                // imageUrl:student.studentImage.name,
                files:
                  files &&
                  files["student.files"] &&
                  files["student.files"]
                    .filter((file) => studentsFiles.includes(file.originalname))
                    .map((file) => file.filename),
                enterprise: savedResponsable.enterprise,
                responsable: savedResponsable._id, // Assign the ID of the responsible to the student
                ...student,
              });
              await studentUser.save();
              studentUsers.push(studentUser);
            }
          })
        );
        // Check if student emails already exist
        if (existingEmails.length > 0) {
          for (const student of students) {
            savedResponsable && (await savedResponsable.deleteOne());
            await User.deleteOne(student);
          }
          cacheUpdate("DELETE", [{ key: savedResponsable.email.toLowerCase() }]);
          deleteFiles(filesPaths);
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
            cacheUpdate("ADD", [{ key: user.email.toLowerCase() }]);
            return user.save();
          })
        );

        // Update the responsableFor field in the newResponsable object
        savedResponsable.responsableFor = savedStudentUsers.map(
          (studentUser) => studentUser._id
        );
        await savedResponsable.save();
        // <p>Your password is: <strong>${studentUser.plainPassword}</strong></p> to be deleted
        // Send email to each created user
        savedStudentUsers.forEach(async (studentUser) => {
          const studentMailOptions = {
            from: process.env.EMAIL_ADDRESS,
            to: studentUser.email,
            subject: "Welcome to the platform",
            html: `<html>
              <body>
                <p>Dear ${studentUser.lastName},</p>
                <p>Welcome to our platform!</p>
                <p>Your account has been created successfully.</p>
                <p>Thank you,</p>
                <p>The Platform Team</p>
              </body>
            </html>`,
          };

          await transporter.sendMail(studentMailOptions);
        });
        // Add the created responsible and student users to the enterprise's users array
        facilityExist.users.push(savedResponsable, ...savedStudentUsers);
        await facilityExist.save();
      }
    }
    // Return the saved responsible user
    res.status(201).json(savedResponsable);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
//----------------------------------------------------------------------------------------------------------------------------------POST /api/add-One-user
/**
 * @author Med Aziz Guennichi
 * Add new user to the system
 * This function allows creating a new user with the provided details like
 * firstName, lastName, email, role etc.
 *
 * It handles all the steps needed for complete user creation:
 * - Input validation
 * - Password hashing
 * - Setting role based fields
 * - Saving user document
 * - Updating related collections
 * - Sending notifications
 * - API response
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.addOneUser = async (req, res) => {
  // Destructure user fields from request body
  const { firstName, lastName, email, role, subjects, parcour, cin } = req.body;

  // Initialize empty filesPaths object
  const filesPaths = {};

  try {
    // Get uploaded files from request
    const files = req.files;

    // Loop through files and extract file paths
    for (const key in files) {
      filesPaths[key] = files[key].map((file) => file.path);
    }

    // Get currently logged in user data
    const userLogged = req.user;

    // Initialize facilityId variable
    let facilityId;

    // If logged user is company admin, validate provided facilityId
    if (userLogged.role === "company-admin") {
      // Check if facilityId is provided
      if (!req.query.facilityId) {
        deleteFiles(filesPaths);
        return res.status(400).json({ message: "facilityId is required" });
      }

      // Get array of owned facilities from user document
      const ownedFacilities = userLogged.ownedFacilities;

      // Assign provided facilityId
      facilityId = req.query.facilityId;

      // Find matching facility in owned facilities array
      const matchsIds = ownedFacilities.find(
        (facility) => facility._id.toString() === facilityId
      );

      // If no match found, return error response
      if (!matchsIds) {
        deleteFiles(filesPaths);
        return res.status(400).json({
          message: "facilityId does not match any of the user's facilities",
        });
      }

      // If not company admin, set facilityId to user's facility field
    } else {
      facilityId = userLogged.facility;
    }

    // // Check for duplicate email
    // if (cacheHas(email.toLowerCase())) {
    //   deleteFiles(filesPaths);
    //   const response = { message: "dublicate inputs" };
    //   if (cacheHas(email.toLowerCase())) response["email"] = email;
    //   return res.status(400).json(response);
    // }
    const isUserValid = userValidatorDefinedValues(
      undefined,
      firstName,
      lastName,
      email
    );
    if (!isUserValid) {
      deleteFiles(filesPaths);
      return res.status(400).json({ message: "Invalid inputs" });
    }
    const otherUsers = await User.find({ email: { $regex: new RegExp('^' + email.toLowerCase() + '$', 'i') } });
    if (otherUsers.length > 0) {
      for (const us of otherUsers) {
        if (["super-admin", "commercial", "company-admin"].includes(us.role)) {
          deleteFiles(filesPaths);
          return res.status(400).json({ message: "You don't allowed to use this email" });
        }
      }
    }
    // Check for valid enterprise ID
    const facility = await Facility.findById(facilityId).populate("users");
    if (!facility) return res.status(404).json({ message: "Facility not found" })
    for (const use of facility.users) {
      if (use.email.toLowerCase() === email.toLowerCase()) {
        deleteFiles(filesPaths);
        return res.status(400).json({ message: "This email is exist" });
      }
      if (["utilisateur", "student", "instructor"].includes(role) && use.cin === cin) {
        deleteFiles(filesPaths);
        return res.status(400).json({ message: "Ce cin est déjà utilisé" });
      }
    }
    if (role !== "commercial" && !facility) {
      deleteFiles(filesPaths);
      return res.status(404).json({ message: "Facility not found" });
    }
    const licence = await Licence.findOne({ enterpriseId: req.user?.enterprise });
    if (licence && licence.remainingUser === 0) {
      deleteFiles(filesPaths);
      return res
        .status(400)
        .json({
          message: "Vous avez atteint le nombre maximum d'utilisateurs",
        });
    }

    const { plainPassword } = await generatePasswordHashed(
      8,
      50
    );
    const code = uuidv4();

    let codeResponsableb;
    if (
      role === "student" ||
      (role === "responsable" && req.body.codeResponsable)
    ) {
      // Find and delete the user with the provided codeResponsable
      codeResponsableb = await User.findOneAndUpdate(
        { codeResponsable: req.body.codeResponsable },
        { $unset: { codeResponsable: 1 } },
        { new: true }
      );
    } else if (
      role === "student" ||
      (role === "responsable" && !req.body.codeResponsable)
    ) {
      // Generate a new code for student users
      codeResponsableb = code;
    }

    if (!codeResponsableb && req.body.codeResponsable) {
      // Check if codeResponsable exists
      return res.status(400).json({ message: "Invalid Code" });
    }
    // Check if parcour is required for student role
    if (role === "student" && facility.type !== "centreDeFormation" && facility.type !== "lms" && facility.type !== "lycee" && facility.type !== "college"  && !parcour) {
      return res
        .status(400)
        .json({ message: "Parcour est obligatoire " });
    }
    // Check if cin is required for student role
    if (role === "student" && !cin && facility.type !== "lycee" && facility.type !== "college") {
      return res.status(400).json({ message: "CIN est obligatoire" });
    }
    const uniqueNumber = await generateUniqueNumber();
    // Create a new user
    const newUser = {
      ...req.body,
      firstName,
      lastName,
      enterprise: facility && facility.enterpriseId,
      email,
      facility: facilityId && facilityId,
      password: "",
      plainPassword: plainPassword,
      imageUrl:
        req.files && req.files.imageUrl
          ? path.join(path.basename(req.files.imageUrl[0].filename))
          : "default-avatar-icon.jpg",
      files:
        files && files["files"] && files["files"].map((file) => file.filename),
      subjects: subjects,
      role,
      uniqueNumber: uniqueNumber,
      codeResponsable: req.body.codeResponsableb ? "" : code,
      ...(role === "student"
        ? { responsableType: "B2C", parcour: parcour, cin: cin }
        : role === "responsable" && {
          responsableType: req.body.responsableType,
        }), // Conditionally include responsableType field
    };

    const savedUser = await User.create(newUser);

    // Generate barcode for user ID after the user has been saved
    let barcodeBase64;
    try {
      const barcodeBuffer = await bwipjs.toBuffer({
        bcid: 'code128',
        text: savedUser.uniqueNumber.toString(),
        scale: 3,
        height: 8,
        includetext: false,
        textxalign: 'center',
      });
      barcodeBase64 = `data:image/png;base64,${barcodeBuffer.toString('base64')}`;
    } catch (error) {
      console.error('Barcode generation error:', error);
      deleteFiles(filesPaths);
      return res.status(500).json({ message: "Error generating barcode" });
    }

    // Update user with barcode
    savedUser.barcode = "";
    await savedUser.save();

    // cache sync...
    cacheUpdate("ADD", [{ key: savedUser.email.toLowerCase() }]);
    await createChangePasswordLink(savedUser._id);
    // const transporter = nodemailer.createTransport({
    //   service: "Gmail",
    //   auth: {
    //     user: process.env.EMAIL_ADDRESS,
    //     pass: process.env.EMAIL_PASS,
    //   },
    // });

    // const mailOptions = {
    //   from: process.env.EMAIL_ADDRESS,
    //   to: savedUser.email,
    //   subject: "Welcome to Our Platform",
    //   html: `<html>
    //       <body>
    //         <p>Dear ${savedUser.lastName},</p>
    //         <p>Welcome to our platform!</p>
    //         <p>Your account has been created successfully.</p>
    //         ${savedUser.role === "student" || savedUser.role === "responsable"
    //       ? ""
    //       : `<p>Your password is: <strong>${plainPassword}</strong></p>`
    //     }
    //         <p>Thank you,</p>
    //         <p>The Platform Team</p>
    //       </body>
    //     </html>`, // Email body
    // };

    // // Send the email
    // await transporter.sendMail(mailOptions);

    if (savedUser.role !== "commercial") {
      await Facility.findByIdAndUpdate(
        { _id: newUser.facility },
        { $push: { users: savedUser._id } },
        { new: true }
      );
    }

    // Add the user to the parcour
    if (parcour) {
      await Parcours.findByIdAndUpdate(
        parcour,
        { $push: { users: savedUser._id } },
        { new: true }
      );
    }

    // decrement the remainingUser counter field in the enterprise licence by one
    if (licence) {
      licence.remainingUser -= 1;
      await licence.save();
    }
    if (facility && (req.files.imageUrl || savedUser.files.length > 0)) {
      const filesCategories = { images: [savedUser.imageUrl], otherFiles: [...savedUser.files] };
      for (const key in filesCategories) {
        const fileNames = filesCategories[key];
        if (key === 'images') {
          for (const fileName of fileNames) {
            fs.copyFileSync(path.join(process.env.UPLOADS_FOLDER, fileName), path.join(process.env.UPLOADS_FOLDER, `enterprise-${facility.enterpriseId}`, 'images', fileName));
          }
        } else {
          for (const fileName of fileNames) {
            fs.copyFileSync(path.join(process.env.UPLOADS_FOLDER, fileName), path.join(process.env.UPLOADS_FOLDER, `enterprise-${facility.enterpriseId}`, 'storage', fileName));
          }
        }
      }
    }
    res.status(201).json({ data: savedUser });
  } catch (error) {
    deleteFiles(filesPaths);
    console.log(error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-student-in-specific-responsable/:responsableId
//! This function is Debricated
/**
 * Adds one or multiple new students to a specific responsible user.
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - The saved student objects.
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.addStudentInSpeceficResponsable = async (req, res) => {
  const filesPaths = {};
  try {
    const files = req.files;
    for (const key in files) {
      filesPaths[key] = files[key].map((file) => file.path);
    }
    const userLogged = req.user;
    let facilityId;
    if (userLogged === "company-admin") {
      if (!req.query.facilityId) {
        deleteFiles(filesPaths);
        return res.status(400).json({ message: "FacilityId is required" });
      }
      const ownedFacilities = userLogged.ownedFacilities;
      facilityId = req.query.facilityId;
      const matchsIds = ownedFacilities.find(
        (facility) => facility._id.toString() === facilityId
      );
      if (!matchsIds) {
        deleteFiles(filesPaths);
        return res
          .status(400)
          .json({
            message: "facilityId does not match any of the user's facilities",
          });
      }
    } else {
      facilityId = userLogged.facility;
    }
    // Retrieve the students and responsable id from the request
    const students = JSON.parse(req.body.students);
    const { responsableId } = req.params;
    // Find the responsable user by id
    const responsable = await User.findById(responsableId);
    if (!responsable) {
      deleteFiles(filesPaths);
      return res.status(404).json({ message: "Responsable not found" });
    }
    const facility = await Facility.findById(responsable.facility);
    if (!facility) {
      deleteFiles(filesPaths);
      return res.status(404).json({ message: "Facility not found" });
    }

    // decrement the remainingUser counter field in the enterprise licence by one
    const licence = await Licence.findOne({ enterpriseId: req.user?.enterprise });
    if (licence && licence.remainingUser === 0) {
      deleteFiles(filesPaths);
      return res
        .status(400)
        .json({
          message: "Vous avez atteint le nombre maximum d'utilisateurs",
        });
    }

    const studentObjects = [];

    // Iterate over each student
    for (const [index, student] of students.entries()) {
      let studentsFiles;
      if (
        student.filesName &&
        student.filesName.length > 0 &&
        files["student.files"] &&
        files["student.files"].length > 0
      ) {
        const fileName =
          files &&
          files["student.files"] &&
          files["student.files"].map((file) => file.originalname);
        const ownedFiles = fileName.filter((file) =>
          student.filesName.includes(file)
        );
        studentsFiles = ownedFiles;
      }
      const { firstName, lastName, email } = student;
      // Generate a new hashed password and plain password for the student
      const { plainPassword } = generatePasswordHashed(8, 50);

      // Create a new student object with relevant properties
      const newStudent = {
        ...student,
        firstName,
        lastName,
        email,
        role: "student",
        imageUrl:
          files &&
          files["student.imageUrl"] &&
          files["student.imageUrl"][index].filename,
        files:
          files &&
          files["student.files"] &&
          files["student.files"]
            .filter((file) => studentsFiles.includes(file.originalname))
            .map((file) => file.filename),
        // password: hashedPassword,
        password: "",
        // plainPassword: plainPassword,
        facility: responsable.facility,
        enterprise: responsable.enterprise,
        responsable: responsable._id,
      };
      // Assign the plainPassword to the newStudent object
      newStudent.plainPassword = plainPassword;

      studentObjects.push(newStudent); // Add the student object to the array
      if (cacheHas(email)) {
        const response = { message: "dublicate inputs" };
        if (cacheHas(email)) response["email"] = email;
        deleteFiles(filesPaths);
        return res.status(400).json(response);
      }

      licence.remainingUser -= 1;
    }

    await licence.save();

    const savedStudents = await User.insertMany(studentObjects);

    // Update the password and plainPassword for each student
    for (const student of savedStudents) {
      const { hashedPassword, plainPassword } = await generatePasswordHashed(
        8,
        50
      );
      student.password = hashedPassword;
      student.plainPassword = plainPassword;
      cacheUpdate("ADD", [{ key: student.email.toLowerCase() }]);
      await student.save();
    }

    await createChangePasswordLink(savedStudents.map((student) => student._id));
    facility.users.push(...savedStudents.map((student) => student._id));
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

/**
 * Adds a new student user to a specific responsible user
 * @author Med Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} res - Express response object
 */

exports.addOneStudentInSpecificResponsable = async (req, res) => {
  // Destructure user input
  const { firstName, lastName, email, phoneNumber, parcour, cin} = req.body;

  // Destructure route params
  const { responsableId } = req.params;

  // Initialize empty object to store file paths
  const filesPaths = {};

  try {
    // Get uploaded files
    const files = req.files;

    // Loop through files and store paths
    for (const key in files) {
      filesPaths[key] = files[key].map((file) => file.path);
    }

    // Get currently logged in user
    const userLogged = req.user;

    // Initialize facility ID variable
    let facilityId;

    // If logged in user is company admin
    if (userLogged.role === "company-admin") {
      // Validate facility ID
      if (!req.query.facilityId) {
        deleteFiles(filesPaths);
      //hello
        return res.status(400).json({ message: "Please specify a facilityId" });
      }

      // Get facilities owned by company admin
      const ownedFacilities = userLogged.ownedFacilities;

      // Set facility ID
      facilityId = req.query.facilityId;

      // Check if company admin owns specified facility
      const matchsIds = ownedFacilities.find(
        (facility) => facility._id.toString() === facilityId
      );

      // If no match, return error
      if (!matchsIds) {
        deleteFiles(filesPaths);
        return res
          .status(403)
          .json({
            message: "You are not allowed to add a student in this facility",
          });
      }

      // If regular user, set their facility ID
    } else {
      facilityId = userLogged.facility;
    }

    // Check for duplicate email
    if (cacheHas(email)) {
      deleteFiles(filesPaths);
      const response = { message: "Duplicate input" };
      if (cacheHas(email)) response["email"] = email;
      return res.status(400).json(response);
    }

    // Validate user input
    const isUserValid = userValidatorDefinedValues(
      undefined,
      firstName,
      lastName,
      email
    );

    // Validate phone number
    if (!isUserValid || !phoneNumber) {
      deleteFiles(filesPaths);
      return res
        .status(400)
        .json({ message: "Please enter valid values for the fields" });
    }

    // Get specified responsible user
    const responsable = await User.findById(responsableId);

    // Handle if responsible doesn't exist
    if (!responsable) {
      return res
        .status(404)
        .json({ message: "The responsible user does not exist" });
    }

    // Get specified facility
    const facility = await Facility.findById(facilityId);

    // Handle if facility doesn't exist
    if (!facility) {
      deleteFiles(filesPaths);
      return res.status(404).json({ message: "The facility does not exist" });
    }
    const licence = await Licence.findOne({ enterpriseId: req.user?.enterprise });
    if (licence && licence.remainingUser === 0) {
      deleteFiles(filesPaths);
      return res
        .status(400)
        .json({
          message: "Vous avez atteint le nombre maximum d'utilisateurs",
        });
    }

    // Check if cin and parcour are provided
    if (!cin && facility.type !== "lycee" && facility.type !== "college") {
      return res
        .status(400)
        .json({ message: "CIN est obligatoire" });
    }
    if (facility.type !== "centreDeFormation" && facility.type !== "lycee" && facility.type !== "college"  && !parcour) {
      return res
        .status(400)
        .json({ message: "Parcour est obligatoire " });
    }
    // Create new student user object
    const newUser = {
      ...req.body,
      role: "student",
      phoneNumber,
      parcour: parcour,
      cin: cin,
      facility: facilityId,
      responsable: responsable._id,
      enterprise: facility && facility.enterpriseId,
      password: "",
      plainPassword: "",
      //uniqueNumber,
      files:
        files && files["files"] && files["files"].map((file) => file.filename),
      imageUrl:
        req.files && req.files.imageUrl
          ? path.join(path.basename(req.files.imageUrl[0].filename))
          : "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg",
    };
    // Save new user to db
    const savedUser = await User.create(newUser);

    // Update cache
    cacheUpdate("ADD", [{ key: savedUser.email.toLowerCase() }]);

    // Add student to facility users
    facility.users.push(savedUser._id);

    // Save facility
    await facility.save();

    // Add student to responsible user
    responsable.responsableFor.push(savedUser._id);

    // Add the user to the parcour
    if (parcour) {
      await Parcours.findByIdAndUpdate(
        parcour,
        { $push: { users: savedUser._id } },
        { new: true }
      );
    }

    // Configure email transport
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Configure welcome email
    const mailOptions = {
      from: process.env.EMAIL_ADDRESS,
      to: savedUser.email,
      subject: "Welcome to Our Platform",
      html: `<html>
          <body>
            <p>Dear ${savedUser.lastName},</p>
            <p>Welcome to our platform!</p>
            <p>Your account has been created successfully.</p>
            <p>Thank you,</p>
            <p>The Platform Team</p>
          </body>
        </html>`, // Email body
    };

    // Send the email
    await transporter.sendMail(mailOptions);

    // save responsable
    await responsable.save();

    // decrement the remainingUser counter field in the enterprise licence by one
    if (licence) {
      licence.remainingUser -= 1;
      await licence.save();
    }

    // return response
    res.status(201).json(savedUser);
  } catch (error) {
    // delete the files
    deleteFiles(filesPaths);

    // return a 500 internal server error with a message
    res.status(400).json({ message: "Internal Server Error" ,error});
  }
};


exports.createUsersFromExcel = async (req, res) => {
  try {
    const file = req.file;
    const role = req.query.role;
    const parcourId = req.query.parcourId;
    const responsableType = req.query.responsableType;

    if (!file) {
      return res.status(400).json({ message: 'Le fichier est requis' });
    }

    const workbook = xlsx.read(file.buffer, { type: 'buffer' });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const usersData = xlsx.utils.sheet_to_json(worksheet);

    const createdUsers = [];
    const userLogged = req.user;

    let facilityId;
    if (userLogged.role === "company-admin") {
      facilityId = req.query.facilityId;
      if (!facilityId) {
        return res.status(400).json({ message: "facilityId is required" });
      }
      const ownedFacilities = userLogged.ownedFacilities;
      const matchIds = ownedFacilities.find(
        (facility) => facility._id.toString() === facilityId
      );
      if (!matchIds) {
        return res.status(400).json({
          message: "facilityId does not match any of the user's facilities",
        });
      }
    } else {
      facilityId = userLogged.facility;
    }
    const facility = await Facility.findById(facilityId).populate("users");
    if (!facility) return res.status(404).json({ message: "Facility not found" })


    const licence = await Licence.findOne({ enterpriseId: req.user?.enterprise });
    if (licence && licence.remainingUser === 0) {
      return res.status(400).json({
        message: "Vous avez atteint le nombre maximum d'utilisateurs",
      });
    }

    for (const userData of usersData) {
      let { firstName, lastName, email, cin, gender, phoneNumber } = userData;

      for (const use of facility.users) {
        if (use.email.toLowerCase() === email.toLowerCase()) {
          return res.status(400).json({ message: `L'email ${email} existe déjà` });
        }
      }

      // Validate required fields
      if (!firstName || !lastName || !email || !cin || !gender || !phoneNumber) {
        return res.status(400).json({ message: 'Tous les champs (Nom, Prénom, Email, Cin, Genre, Téléphone) sont obligatoires pour chaque utilisateur' });
      }

      if (String(firstName).length < 2 || String(firstName).length > 30 || String(lastName).length < 2 || String(lastName).length > 30) {
        return res.status(400).json({ message: 'Les champs Nom et Prénom doivent contenir entre 2 et 30 caractères' });
      }

      // Validate CIN length and format
      if (String(cin).length === 7) {
        cin = '0' + cin; // prepend '0' if CIN length is 7
      } else if (String(cin).length < 7) {
        return res.status(400).json({ message: 'Le numéro de CIN doit contenir 8 caractères' });
      }

      // Validate gender
      if (!["homme", "femme"].includes(gender)) {
        return res.status(400).json({ message: 'Le genre doit être "homme" or "femme" ' });
      }

      // Validate phone number length
      if (String(phoneNumber).length < 8 || String(phoneNumber).length > 16) {
        return res.status(400).json({ message: 'Le numéro de téléphone doit contenir entre 8 et 16 caractères' });
      }
      // Validate user data
      const isUserValid = userValidatorDefinedValues(
        undefined,
        firstName,
        lastName,
        email
      );

      if (!isUserValid) {
        return res.status(400).json({ message: 'Données utilisateur invalides ( firstName, lastName, email )' });
      }
    }

    for (const userData of usersData) {
      try {
        let { firstName, lastName, email, subjects, cin, gender, phoneNumber, birthday, address, zipCode, comment, country, city, companyName, serialNumber } = userData;

        const { plainPassword } = await generatePasswordHashed(8, 50);
        const uniqueNumber = await generateUniqueNumber();

        // Prepend '0' to CIN if its length is 7
        if (String(cin).length === 7) {
          cin = '0' + cin;
        }

        const newUser = {
          ...req.body,
          firstName,
          lastName,
          email,
          gender,
          facility: facilityId && facilityId,
          password: "",
          plainPassword,
          subjects: subjects ? subjects.split(',').map(subject => subject.trim()) : [],
          birthday,
          role: role || "student",
          responsableType: role === "student" ? "B2C" : responsableType,
          cin,
          phoneNumber,
          codeResponsable: "",
          address,
          zipCode,
          comment,
          country,
          city,
          parcour: parcourId && parcourId,
          coporationName: companyName && companyName,
          coporationSerialNumber: serialNumber && serialNumber,
          uniqueNumber: uniqueNumber
        };

        const savedUser = await User.create(newUser);


        // Update facility with the new user's ID if the role is not "commercial"
        if (savedUser.role !== "commercial") {
          await Facility.findByIdAndUpdate(
            { _id: savedUser.facility },
            { $push: { users: savedUser._id } },
            { new: true }
          );
        }

        // Decrement the remainingUser counter in the enterprise's licence
        if (licence) {
          licence.remainingUser -= 1;
          await licence.save();
        }
        if (parcourId) {
          await Parcours.findByIdAndUpdate({ _id: parcourId }, { $push: { users: savedUser._id } }, { new: true });
        }
        cacheUpdate("ADD", [{ key: savedUser.email.toLowerCase() }]);
        await createChangePasswordLink(savedUser._id);

        createdUsers.push(savedUser);
      } catch (error) {
        console.error('Error creating user:', error.message);
        return res.status(500).json({ message: error.message || 'Erreur interne du serveur' });
      }
    }
    res.status(200).json({ message: 'Utilisateurs créés avec succès', createdUsers });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || 'Erreur interne du serveur' });
  }
};

exports.updateStudentsResponsable = async (req, res) => {
  const students = req.body;
  const updatedStudents = [];

  for (const student of students) {
    const { studentId, responsableId } = student;

    if (responsableId === undefined || responsableId === "" || responsableId === null) {
      continue;
    }

    try {
      const user = await User.findById(studentId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const responsable = await User.findById(responsableId);
      if (!responsable) {
        return res.status(404).json({ message: "Responsable not found" });
      }

      user.responsable = responsableId;
      await user.save();
      await responsable.updateOne({ $push: { responsableFor: user._id } });

      updatedStudents.push(user);
    } catch (error) {
      return res.status(500).json({ message: "Could not update responsable: " + error.message });
    }
  }

  res.status(200).json({ message: "Responsable updated successfully", updatedStudents });
}
