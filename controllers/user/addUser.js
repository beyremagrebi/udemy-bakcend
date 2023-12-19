const path = require("path");
const nodemailer = require("nodemailer");
const User = require("../../models/User");
const Subject = require("../../models/Subject");
const { cacheHas, cacheUpdate } = require("../cacheController");
const {
  userValidatorDefinedValues,
} = require("../../utils/inputValidators");
const Enterprise = require("../../models/Enterprise");
const generatePasswordHashed = require("../../utils/generatePassword");
const { v4: uuidv4 } = require("uuid");
const { default: mongoose } = require("mongoose");
const { deleteFiles } = require("../../utils/fileUtils");
const Facility = require("../../models/Facility");

//----------------------------------------------------------Debrecated !
/**
Adds a new company admin user to the database
* @author Aziz guennichi
* @param {Object} req - The request object
* @param {Object} res - The response object
* @param {Function} next - The next middleware function 
* @throws {Error}  Handles any error occurred during execution.
*/
exports.addEntrepriseAdmin = async (req, res) => {
  // Extract route path from the request object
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
exports.addResponsable = async (req, res, next) => {
  const {
    firstName,
    lastName,
    email,
    responsableType,
    codeResponsable,
    ...user
  } = req.body;
  const filesPaths = {};
  try {
    
    console.log(req.files)
    const userLogged = req.user;
    var facilityId;
    const files = req.files;
    for(const key in files){
      filesPaths[key] = (files[key]).map(file=>file.path);
    }
    if(userLogged.role === "company-admin"){
      facilityId = req.query.facility;
      if (!req.query.facility) {
        deleteFiles(filesPaths)
        return res.status(400).json({ message: "facilityId is required" });
    };
    const ownedFacilities = userLogged.ownedFacilities;
    facilityId = req.query.facility
    const matchsIds = ownedFacilities.find(
      (facility) => facility._id.toString() === facilityId
    );

    if (!matchsIds) {
      deleteFiles(filesPaths)
      return res.status(400).json({
          message: "facilityId does not match any of the user's facilities",
      });
    }
    }else{
      facilityId = userLogged.facility;
    }
    
    // Check if email already exists
    if (cacheHas(email)) {
      const response = { message: "dublicate inputs" };
      if (cacheHas(email)) response["email"] = email;
      deleteFiles(filesPaths)
      return res.status(400).json(response);
    }
    const facilityExist = await Facility.findById(facilityId);
    if(!facilityExist){
      deleteFiles(filesPaths)
      return res.status(404).json({message:"facility not found"})
    }
    // Check if entreprise already exists
    // const entrepriseExists = await Enterprise.findById(enterprise);
    // if (!entrepriseExists) {
    //   return res
    //     .status(404)
    //     .json({ message: "The specified enterprise does not exist" });
    // }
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
      deleteFiles(filesPaths)
      return res.status(400).json({ message: "Invalid Code" });
    }
    // Create new responsable user
    const newResponsable = new User({
      firstName,
      lastName,
      email,
      responsableType,
      // enterprise: entrepriseExists,
      facility:facilityId,
      // password: hashedPassword,
      imageUrl:files && files['responsable.imageUrl'] && files['responsable.imageUrl'][0].filename,
      files:files && files['responsable.files'] && files['responsable.files'].map(file=>file.filename),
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
    cacheUpdate("ADD", [{ key: savedResponsable.email }]);

    // Send email to the responsible user
    const transporter = nodemailer.createTransport({
      // Configure your email provider settings
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASS,
      },
    });

    // const responsableMailOptions = {
    //   from: process.env.EMAIL_ADDRESS,
    //   to: savedResponsable.email,
    //   subject: "Welcome to the platform",
    //   html: `<html>
    //     <body>
    //       <p>Dear ${lastName},</p>
    //       <p>Welcome to our platform!</p>
    //       <p>Your account has been created successfully.</p>
    //       <p>Your password is: <strong>${plainPassword}</strong></p>
    //       <p>Your code is: <strong>${newResponsable.codeResponsable}</strong></p>
    //       <p>Thank you,</p>
    //       <p>The Platform Team</p>
    //     </body>
    //   </html>`,
    // };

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

    transporter.sendMail(responsableMailOptions, (error, info) => {
      if (error) {
        console.error("Error sending email to the responsible user:", error);
      } else {
        console.log("Email sent to the responsible user:", info.response);
      }
    });
    // If responsible type is B2C or B2B and students were provided, create student users
    if (responsableType === "B2C" || responsableType === "B2B") {
      const students = JSON.parse(req.body.students);
      console.log("blabla",files['student.files']);
      if (!students || students.length === 0) {
        cacheUpdate("DELETE", [{ key: savedResponsable.email }]);
        await savedResponsable.deleteOne();
        deleteFiles(filesPaths);
        return res.status(400).json({ message: "no students provided" });
      }
      if (Array.isArray(students) && students.length > 0) {
        const studentUsers = [];
        const existingEmails = [];
        // Loop through provided students and create new student users if email is not already in use
        await Promise.all(
          students.map(async(student,index) => {
            let studentsFiles;
            if(student.filesName && student.filesName.length > 0 && files['student.files'] && files['student.files'].length > 0){ 
              const fileName = files && files['student.files'] && files['student.files'].map(file=>file.originalname);
              const ownedFiles = fileName.filter((file)=>student.filesName.includes(file));

              studentsFiles = ownedFiles;
            }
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
                // password: hashedPassword,
                plainPassword: plainPassword,
                imageUrl: files && files['studentImage'] && files.studentImage[index]?.filename,
                // imageUrl:student.studentImage.name,
                files:files && files['student.files'] && files['student.files'].filter(file => studentsFiles.includes(file.originalname))
                .map(file => file.filename),
                enterprise: savedResponsable.enterprise,
                responsable: savedResponsable._id, // Assign the ID of the responsible to the student
                ...student,
              });
              await studentUser.save();
              studentUsers.push(studentUser);
            }
          
          })
        )
        
        // await User.insertMany(studentUsers);
        
          
        // Check if student emails already exist
        if (existingEmails.length > 0) {
          for(const student of students){
            savedResponsable && await savedResponsable.deleteOne();
            await User.deleteOne(student);
          }
          cacheUpdate("DELETE", [{ key: savedResponsable.email }]);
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
            cacheUpdate("ADD", [{ key: user.email }]);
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

          transporter.sendMail(studentMailOptions, (error, info) => {
            if (error) {
              console.error("Error sending email to student user:", error);
            } else {
              console.log("Email sent to student user:", info.response);
            }
          });
        });
        // Add the created responsible and student users to the enterprise's users array
        facilityExist.users.push(savedResponsable,...savedStudentUsers);
        await facilityExist.save();
        // entrepriseExists.users.push(savedResponsable, ...savedStudentUsers);
        // await entrepriseExists.save();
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
exports.addCollaborator = async (req, res, next) => {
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
    const facilitiesIds = users.map((user)=>user.facilityId.toString());
    const enterpriseIds = users.map((user) => user.enterprise.toString());

    for(let i = 0; i < facilitiesIds.length; i++){
      const facility = await Facility.findById(facilitiesIds[i]);
      if(!facility){
        return res.status(404).json({
          message:`the enterprise with ID ${enterpriseIds[i]} does not exist`
        })
      }
    }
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
/**
 * Add new user to the system
 * @author Aziz guennichi
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next middleware function
 *  @throws {Error}  Handles any error occurred during execution.
 */
exports.addOneUser = async (req, res, next) => {
  const { firstName, lastName, email, role, enterprise, subjects } = req.body;
  console.log(req.body)
  const filesPaths = {};
  try {
    const files = req.files;
    for (const key in files) {
      filesPaths[key] = files[key].map((file) => file.path);
    }
    const userLogged = req.user;
    let facilityId;
    if(userLogged.role === "company-admin"){
      if (!req.query.facilityId) {
        deleteFiles(filesPaths)
        return res.status(400).json({ message: "facilityId is required" });
    };
    const ownedFacilities = userLogged.ownedFacilities;
     facilityId = req.query.facilityId
    const matchsIds = ownedFacilities.find(
      (facility) => facility._id.toString() === facilityId
    );
    if (!matchsIds) {
      deleteFiles(filesPaths)
      return res.status(400).json({
          message: "facilityId does not match any of the user's facilities",
      });
    }
    }else{
      facilityId = userLogged.facility;
    }

   
    // Check for duplicate email
    if (cacheHas(email)) {
      deleteFiles(filesPaths);
      const response = { message: "dublicate inputs" };
      if (cacheHas(email)) response["email"] = email;
      return res.status(400).json(response);
    }
    const isUserValid = userValidatorDefinedValues(undefined,firstName,lastName,email);
    console.log(isUserValid)
    if(!isUserValid){
      deleteFiles(filesPaths);
      return res.status(400).json({message:"Invalid inputs"})
    }
 
    // Check for valid enterprise ID
      const facility = await Facility.findById(facilityId);
      if(role !== "commercial" && !facility){
        deleteFiles(filesPaths);
        return res.status(404).json({message:"Facility not found"});
      }
    
      // const enterprisee = await Enterprise.findById(enterprise);
      // if (role !== "commercial" && !enterprisee) {
      //   deleteFiles(filesPaths);
      //   return res.status(404).json({
      //     message: `The enterprise with ID ${enterprise} does not exist.`,
      //   });
      // }
  
    
   
    if (subjects) {
      // Check for valid subject IDs
      const subjectsIds = subjects.map(
        (subjectId) => new mongoose.Types.ObjectId(subjectId)
      );

      const existingSubjects = await Subject.find({
        _id: { $in: subjectsIds },
      });

      if (existingSubjects.length !== subjectsIds.length) {
        deleteFiles(filesPaths);
        return res.status(404).json({
          message: `One or more subjects do not exist.`,
        });
      }
    }

    const { hashedPassword, plainPassword } = await generatePasswordHashed(
      8,
      50
    );
    const code = uuidv4();

    let codeResponsableb;
    if (role === "student" || role === "responsable" && req.body.codeResponsable) {
      // Find and delete the user with the provided codeResponsable
      codeResponsableb = await User.findOneAndUpdate(
        { codeResponsable: req.body.codeResponsable },
        { $unset: { codeResponsable: 1 } },
        { new: true }
      );
    } else if (role === "student" || role === "responsable" && !req.body.codeResponsable) {
      // Generate a new code for student users
      codeResponsableb = code;
    }

    if (!codeResponsableb && req.body.codeResponsable) {
      // Check if codeResponsable exists
      return res.status(400).json({ message: "Invalid Code" });
    }
    // Create a new user
    const newUser = {
      ...req.body,
      firstName,
      lastName,
      email,
      facility:facilityId && facilityId,
      password:role === "student" ? "" : hashedPassword,
      plainPassword: plainPassword,
      imageUrl:req.files && req.files.imageUrl
        ? path.join(path.basename(req.files.imageUrl[0].filename))
        : "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg",
      files:
        files && files["files"] && files["files"].map((file) => file.filename),
      subjects: subjects,
      role,
      codeResponsable: req.body.codeResponsableb ? "" : code,
      ...(role === "student" && { responsableType: "B2C" }) // Conditionally include responsableType field
    };

    const savedUser = await User.create(newUser);
    // cache sync...
    cacheUpdate("ADD", [{ key: savedUser.email }]);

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
            ${savedUser.role === "student" ? "" : `<p>Your password is: <strong>${plainPassword}</strong></p>`}
            <p>Thank you,</p>
            <p>The Platform Team</p>
          </body>
        </html>`, // Email body
    };

    // Send the email
    await transporter.sendMail(mailOptions)

    // Update corresponding enterprise with new user ID
    // if (savedUser.role !== "commercial") {
    //   const updatedEnterprise = await Enterprise.findByIdAndUpdate(
    //     { _id: newUser.enterprise },
    //     { $push: { users: savedUser._id } },
    //     { new: true }
    //   );
    // }
    if(savedUser.role !== "commercial"){
      await Facility.findByIdAndUpdate(
        {_id:newUser.facility},
        {$push:{users:savedUser._id}},
        {new:true}
      )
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
    deleteFiles(filesPaths);
    console.log(error)
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
      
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
exports.addStudentInSpeceficResponsable = async (req, res, next) => {
  const filesPaths = {};
  try {
    const files = req.files;
    for(const key in files){
      filesPaths[key] = files[key].map((file)=>file.path);
    }
    const userLogged = req.user;
    let facilityId;
    if(userLogged === "company-admin"){
      if(!req.query.facilityId){
        deleteFiles(filesPaths)
        return res.status(400).json({message:"FacilityId is required"})
      };
      const ownedFacilities = userLogged.ownedFacilities;
      facilityId = req.query.facilityId
      const matchsIds = ownedFacilities.find(
        (facility)=>facility._id.toString() === facilityId
      );
      if(!matchsIds){
        deleteFiles(filesPaths);
        return res.status(400).json({message:"facilityId does not match any of the user's facilities"})
      }
    }else{
      facilityId = userLogged.facility;
    }
    // Retrieve the students and responsable id from the request
    const students = JSON.parse(req.body.students);
    const { responsableId } = req.params;
    // Find the responsable user by id
    const responsable = await User.findById(responsableId);
    if (!responsable) {
      deleteFiles(filesPaths)
      return res.status(404).json({ message: "Responsable not found" });
    }
    const facility = await Facility.findById(responsable.facility);
    if(!facility){
      deleteFiles(filesPaths)
      return res.status(404).json({message:"Facility not found"})
    }

    const studentObjects = [];

    // Iterate over each student
    for (const [index, student] of students.entries()) {
      let studentsFiles;
      if(student.filesName && student.filesName.length > 0 && files['student.files'] && files['student.files'].length > 0){
        const fileName = files && files['student.files'] && files['student.files'].map(file=>file.originalname);
        const ownedFiles = fileName.filter((file)=>student.filesName.includes(file));
        studentsFiles = ownedFiles;
      }
      const { firstName, lastName, email } = student;
      console.log(index,student);
      // Generate a new hashed password and plain password for the student
      const { hashedPassword, plainPassword } = generatePasswordHashed(8, 50);

      // Create a new student object with relevant properties
      const newStudent = {
        ...student,
        firstName,
        lastName,
        email,
        role: "student",
        imageUrl:files && files['student.imageUrl'] && files['student.imageUrl'][index].filename,
        files:files && files['student.files'] && files['student.files'].filter(file=>studentsFiles.includes(file.originalname))
        .map(file=>file.filename),
        // password: hashedPassword,
        password:"",
        // plainPassword: plainPassword,
        facility:responsable.facility,
        enterprise: responsable.enterprise,
        responsable: responsable._id,
      };
      // Assign the plainPassword to the newStudent object
      newStudent.plainPassword = plainPassword;

      studentObjects.push(newStudent); // Add the student object to the array
      if (cacheHas(email)) {
        const response = { message: "dublicate inputs" };
        if (cacheHas(email)) response["email"] = email;
        deleteFiles(filesPaths)
        return res.status(400).json(response);
      }
    }

    const savedStudents = await User.insertMany(studentObjects);

    // Update the password and plainPassword for each student
    for (const student of savedStudents) {
      const { hashedPassword, plainPassword } = await generatePasswordHashed(
        8,
        50
      );
      student.password = hashedPassword;
      student.plainPassword = plainPassword;
      cacheUpdate("ADD", [{ key: student.email }]);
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
{/* <p>Your password is: <strong>${student.plainPassword}</strong></p> */}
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
    facility.users.push(
      ...savedStudents.map((student)=>student._id)
    );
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

exports.addOneStudentInSpecificResponsable = async(req,res)=>{
  const {firstName,lastName,email,phoneNumber} = req.body;
  const {responsableId} = req.params;
  const filesPaths = {};
  try {
    const files = req.files;
    for(const key in files){
      filesPaths[key] = files[key].map(file=>file.path);
    }
    const userLogged = req.user;
    let facilityId;
    if(userLogged.role === "company-admin"){
      if(!req.query.facilityId){
        deleteFiles(filesPaths);
        return res.status(400).json({message:"Please specify a facilityId"})
      }
      const ownedFacilities = userLogged.ownedFacilities;
      facilityId = req.query.facilityId;
      const matchsIds = ownedFacilities.find(
        (facility)=>facility._id.toString() === facilityId
      );
      if(!matchsIds){
        deleteFiles(filesPaths);
        return res.status(403).json({message:"You are not allowed to add a student in this facility"});
      }
    }else {
      facilityId = userLogged.facility;
    }
    // check for the dublicate email
    if(cacheHas(email)){
      deleteFiles(filesPaths);
      const response = {message:"dublicate inputs"};
      if(cacheHas(email)) response["email"] = email;
      return res.status(400).json(response);
    }
    const isUserValid = userValidatorDefinedValues(undefined,firstName,lastName,email);
    if(!isUserValid || !phoneNumber){
      deleteFiles(filesPaths);
      return res.status(400).json({message:"Please enter valid values for the fields"});
    }
    const responsable = await User.findById(responsableId);
    if(!responsable){
      return res.status(404).json({message:"The responsible does not exist"});
    }
    // check for valid facility ID
    const facility = await Facility.findById(facilityId);
    if(!facility){
      deleteFiles(filesPaths);
      return res.status(404).json({message:"The facility does not exist"});
    }
    const newUser = {
      ...req.body,
      role:"student",
      phoneNumber:phoneNumber,
      facility:facilityId,
      responsable:responsable._id,
      password:"",
      plainPassword:"",
      files:files && files["files"] && files["files"].map((file) => file.filename),
      imageUrl:req.files && req.files.imageUrl
      ? path.join(path.basename(req.files.imageUrl[0].filename))
      : "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg",
    }
    const savedUser = await User.create(newUser);
    cacheUpdate("ADD",[{key:savedUser.email}]);
    facility.users.push(savedUser._id);
    await facility.save();
    responsable.responsableFor.push(savedUser._id);

    const transporter = nodemailer.createTransport({
      // Configure your email provider settings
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
            <p>Thank you,</p>
            <p>The Platform Team</p>
          </body>
        </html>`, // Email body
    };
    await transporter.sendMail(mailOptions);
    await responsable.save();
    res.status(201).json(savedUser);
  } catch (error) {
    console.log(error);
    res.status(400).json({message:"Internal Server Error"});
  }
}
