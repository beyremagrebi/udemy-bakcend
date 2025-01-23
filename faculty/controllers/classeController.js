const Facility = require("../../global/models/Facility");
const User = require("../../global/models/User");
const { default: mongoose } = require("mongoose");
const { UniversityScholarityConfig } = require("../../global/models/ScholarityConfig");
const Classe = require("../models/Classe");
const Parcours = require("../models/Parcours");
const Periode = require("../models/Periode");
const Teaching = require("../models/Teaching");
const Filiere = require("../models/Filiere");
const LevelAndFiliere = require("../models/Niveau");
const Subject = require("../models/Subject");
const fs = require('fs');
const path = require('path');
const { moveFile, removeFile } = require("../../utils/fileManager");
module.exports = {
    /**
     * This method adds classes to the system.
     * @author Med Aziz Guennichi
     * @param {object} req
     * @param {object} res
     * @returns
     */
    async addClasse(req, res) {
        const classes = req.body; // Extracting classes data from the request body

        try {
            let scholarityConfigId;
            // Checking if scholarityConfigId is provided in the query parameters
            if (!req.query.scholarityConfigId) return res.status(400).json({ message: "scholarityConfigId is required" });
            scholarityConfigId = req.query.scholarityConfigId; // Assigning the provided scholarityConfigId

            // Retrieving existing class names for the given scholarityConfigId
            const existingClasseName = new Set((await Classe.find({ scholarityConfigId })).map((cls) => cls.name.toLowerCase()));

            const classesToInsert = []; // Array to store classes to be inserted

            // Iterating through each class data provided
            for (const classe of classes) {
                if (!classe.name) return res.status(400).json({ message: "Name is required" }); // Ensuring class name is provided
                if (!classe.speciality) return res.status(400).json({ message: "Speciality is required" });
                // Checking if the class name already exists for the given scholarityConfigId
                if (existingClasseName.has(classe.name.toLowerCase())) return res.status(400).json({ message: `Le nom de la classe "${classe.name}" existe déjà, merci de saisir un autre nom !` });
                if (classe.groupNumber && (classe.groupNumber < 1 || classe.groupNumber > 10)) {
                    return res.status(400).json({ message: "Le nombre de groupes doit être compris entre 1 et 10 " });
                }

                // Retrieving periode data for the class
                const periode = await Periode.findById(classe.periode);
                if (!periode) return res.status(404).json({ message: "Periode not found" }); // Handling if periode is not found

                // Retrieving parcour data for the class
                const parcour = await Parcours.findById(classe.parcour);
                if (!parcour || !parcour.niveau) return res.status(400).json({ message: "Parcour or level not found" }); // Handling if parcour or level is not found

                let students = [];
                if (classe.students && classe.students.length > 0) {
                    // Retrieving student data for the class if students are provided
                    students = await User.find({ _id: { $in: classe.students } });
                    // Updating students' class references
                    for (const std of students) {
                        std.classe = newClasse._id;
                        await std.save();
                    }
                }

                let teachings = [];
                for (const teaching of classe.teachings) {
                    if (!teaching.instructor) return res.status(400).json({ message: "Instructor is required" });
                    if (!teaching.subjectType) return res.status(400).json({ message: "Subject type is required" });

                    const newTeaching = new Teaching({
                        instructor: teaching.instructor,
                        subjectType: teaching.subjectType,
                    });

                    // Saving the new teaching instance
                    await newTeaching.save();
                    teachings.push(newTeaching._id);
                }

                // Creating a new instance of Classe
                const newClasse = new Classe({
                    name: classe.name,
                    parcour: parcour._id,
                    abilityMaximum: classe.abilityMaximum,
                    scholarityConfigId: scholarityConfigId,
                    periode: periode._id,
                    teachings: teachings,
                    students: students.length > 0 ? students.map(std => std._id) : [],
                    groupNumber: classe.groupNumber,
                    speciality: classe.speciality,
                    Time: classe.Time
                });

                // Adding the new class to the array for insertion
                classesToInsert.push(newClasse);
                existingClasseName.add(classe.name); // Adding the class name to the set of existing names

                // Updating parcour with the new class
                parcour.classes.push(newClasse._id);
                await parcour.save();

                // Updating periode with the new class
                periode.classes.push(newClasse._id);
                await periode.save();
            }

            // Retrieving the university
            const config = await UniversityScholarityConfig.findById(scholarityConfigId);
            if (!config) return res.status(404).json({ message: "Scholarity config is not found" });

            // Inserting the classes into the database
            const savedClasses = await Classe.insertMany(classesToInsert);
            config.classes.push(...savedClasses.map(cls => cls._id)); // Updating config with the newly added class IDs
            await config.save();

            // Sending success response with saved classes data
            res.status(201).json({ message: "Classes ajoutées avec succès", savedClasses });
        } catch (error) {
            console.log(error); // Logging any errors that occur
            res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
        }
    },

    /**
     * This method retrieves all classes associated with a specific scholarityConfigId.
     * @author Med Aziz Guennichi
     * @param {object} req
     * @param {object} res
     */
    async getAllClasses(req, res) {
        const { scholarityConfigId } = req.params; // Extracting scholarityConfigId from request parameters
        const { parcours, name, module, subject, instructor } = req.query;

        // Validate scholarityConfigId
        if (!scholarityConfigId || !mongoose.Types.ObjectId.isValid(scholarityConfigId)) {
            return res.status(400).send({ message: "Invalid scholarityConfigId" });
        }
        // Build the filter object
        const filter = { scholarityConfigId };// Assigning the provided scholarityConfigId
        if (parcours) {
            // Filtering classes by parcours name
            filter.parcours = { $regex: `^.*${parcours}.*`, $options: "i" };

        }
        if (name) {
            // Filtering classes by name
            filter.name = { $regex: `^.*${name}.*`, $options: "i" };
        }
        if (module) {
            filter.module = module;
        }
        if (subject) {
            filter.subject = subject;
        }
        if (instructor) {
            filter.instructor = instructor;
        }

        try {
            // Finding all classes associated with the provided scholarityConfigId and populating related fields
            const classes = await Classe.find(filter).populate({
                path: "parcour",
                populate: [
                    { path: "niveau" },
                    {
                        path: "speciality",
                        populate: [
                            { path: "departement" }
                        ]
                    },
                ]
            }).populate(
                {
                    path: "teachings",
                    populate: [
                        {
                            path: "instructor"
                        },
                        {
                            path: "subjectType",
                            populate: {
                                path: "subject"
                            }
                        },
                    ],
                }
            ).populate('periode students instructors');
            res.status(200).json(classes); // Sending the retrieved classes as a JSON response
        } catch (error) {
            console.log(error); // Logging any errors that occur
            res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
        }
    },
    async getAllClassesPagination(req, res) {
        const { scholarityConfigId } = req.params; // Extracting scholarityConfigId from request parameters
        const { page, limit } = req.pagination; // Destructure page and limit from req.pagination
        const { search, filiereId } = req.query; // Extract search, niveau, and filiereId from query parameters

        try {
            // Build the search criteria based on provided parameters
            const searchCriteria = { scholarityConfigId };
            const searchQueries = [];

            // Search by class name (Nom Classe)
            if (search) {
                searchQueries.push({ name: { $regex: search, $options: 'i' } }); // Case-insensitive search for class name
            }

            // Search by Parcours name
            if (search) {
                const matchingParcours = await Parcours.find({
                    name: { $regex: search, $options: 'i' } // Case-insensitive search on Parcours name
                }).select('_id');

                if (matchingParcours.length > 0) {
                    const parcoursIds = matchingParcours.map(parcour => parcour._id);
                    searchQueries.push({ parcour: { $in: parcoursIds } }); // Search classes with matching Parcours IDs
                }
            }
            // Combine all search criteria using $or for a flexible search
            if (searchQueries.length > 0) {
                searchCriteria.$or = searchQueries;
            }

            // Find classes based on search criteria with pagination
            const classes = await Classe.find(searchCriteria)
                .populate({
                    path: 'parcour',
                    populate: [
                        { path: 'niveau' },
                        {
                            path: 'speciality',
                            populate: [{ path: 'departement' }],
                        },
                    ],
                })
                .populate({
                    path: 'teachings',
                    populate: [
                        { path: 'instructor' },
                        {
                            path: 'subjectType',
                            populate: { path: 'subject' },
                        },
                    ],
                })
                .populate('periode students instructors')
                .skip((page - 1) * limit)
                .limit(limit);

            // Get total count for pagination info
            const totalClasses = await Classe.countDocuments(searchCriteria);

            // Send paginated response with total pages and current page info
            res.status(200).json({
                data: classes || [], // Default to an empty array if no classes are found
                totalPages: Math.ceil(totalClasses / limit),
                currentPage: page,
            });
        } catch (error) {
            console.error(error); // Log any errors
            res.status(500).json({ message: 'Internal Server Error' }); // Generic internal server error response
        }
    },
    // This method retrieves information about a specific class based on its ID.
    async getOneClasse(req, res) {
        const { id } = req.params; // Extracting class ID from request parameters
        try {
            // Finding the class by its ID
            const classe = await Classe.findById(id).populate({
                path: "parcour",
                populate: [{ path: "niveau" }]
            }).populate(
                {
                    path: "teachings",
                    populate: [
                        {
                            path: "instructor"
                        },
                        {
                            path: "subjectType",
                            populate: {
                                path: "subject"
                            }
                        },
                    ],
                }
            );
            if (!classe) return res.status(404).json({ message: "Classe not found" }); // Handling if the class is not found
            res.status(200).json(classe); // Sending the retrieved class as a JSON response
        } catch (error) {
            console.log(error); // Logging any errors that occur
            res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
        }
    },

    /**
     * This method updates information about a specific class.
     * @author Med Aziz Guennichi
     * @param {object} req
     * @param {object} res
     * @returns
     */
    async updateClasse(req, res) {
        const { id } = req.params; // Extracting class ID from request parameters
        try {
            console.log(req.body)
            // Finding the class by its ID
            const classe = await Classe.findById(id);
            if (!classe) return res.status(404).json({ message: "Classe not found" }); // Handling if the class is not found

            // Checking if the name is provided and not empty
            if (req.body.name && req.body.name === "") return res.status(400).json({ message: "Name is required" });
            if (req.body.speciality && req.body.speciality === "") return res.status(400).json({ message: "speciality is required" });

            let duplicateNameFound = false; // Flag to track duplicate class names
            // Finding other classes with the same scholarityConfigId to check for duplicate names
            const otherClasses = await Classe.find({ scholarityConfigId: classe.scholarityConfigId });
            otherClasses.forEach((cls) => {
                if (cls.name.toLowerCase() === req.body.name.toLowerCase() && cls._id.toString() !== id) duplicateNameFound = true;
            });
            if (duplicateNameFound) return res.status(400).json({ message: `Le nom de la classe "${req.body.name}" existe dejà, merci de saisir un autre nom !` }); // Handling if duplicate name is found

            // Updating class properties based on request body
            classe.abilityMaximum = req.body.abilityMaximum || classe.abilityMaximum;
            classe.Time = req.body.Time || classe.Time;

            // Checking if groupNumber is provided and within the range of 1 to 10
            if (req.body.groupNumber !== undefined && (req.body.groupNumber < 1 || req.body.groupNumber > 10)) {
                return res.status(400).json({ message: "Le nombre de groupes doit être compris entre 1 et 10 " });
            }

            // Updating groupNumber if provided
            classe.groupNumber = req.body.groupNumber !== undefined ? req.body.groupNumber : classe.groupNumber;

            classe.name = req.body.name;
            classe.speciality = req.body.speciality || classe.speciality;


            if (req.body.teachings && req.body.teachings.length > 0) {
                // Removing existing teachings
                await Teaching.deleteMany({ _id: { $in: classe.teachings } });
                let teachings = [];
                for (const teaching of req.body.teachings) {
                    if (!teaching.instructor) return res.status(400).json({ message: "Instructor is required" });
                    if (!teaching.subjectType) return res.status(400).json({ message: "Subject type is required" });

                    const newTeaching = new Teaching({
                        instructor: teaching.instructor,
                        subjectType: teaching.subjectType,
                    });

                    // Saving the new teaching instance
                    await newTeaching.save();
                    teachings.push(newTeaching._id);
                }
                classe.teachings = teachings;
            } else {
                await Teaching.deleteMany({ _id: { $in: classe.teachings } });
                classe.teachings = [];
            }

            // Updating parcour if provided and different from the current parcour
            if (req.body.parcour && req.body.parcour !== classe.parcour) {
                // Get the current (old) Parcour and remove this class from its classes list
                const oldParcour = await Parcours.findById(classe.parcour);
                if (oldParcour) {
                    oldParcour.classes.pull(classe._id);
                    await oldParcour.save();  // Save old parcours after removing the class
                }

                // Get the new Parcour and add this class to its classes list
                const newParcour = await Parcours.findById(req.body.parcour);
                if (!newParcour) {
                    return res.status(400).json({ message: "New Parcour not found" });
                }

                if (!newParcour.niveau) {
                    return res.status(400).json({ message: "Level is not found in this Parcour" });
                }

                // Ensure the class is added to the new Parcour's classes list
                if (!newParcour.classes.includes(classe._id)) {
                    newParcour.classes.push(classe._id);
                    await newParcour.save();  // Save the new Parcour after adding the class
                }

                // Update the class with the new Parcour's ID
                classe.parcour = newParcour._id;
            }

            // Updating periode if provided and different from the current periode
            if (req.body.periode && req.body.periode !== classe.periode) {
                const oldPeriode = await Periode.findById(classe.periode);
                // Remove the class ID from the old period if it exists
                if (oldPeriode) {
                    oldPeriode.classes.pull(classe._id);
                    await oldPeriode.save(); // Save only if there was a change
                }
                // oldPeriode && oldPeriode.classes.pull(classe._id);

                const newPeriode = await Periode.findById(req.body.periode);
                if (!newPeriode) return res.status(404).json({ message: "New periode not found" });
                // Add the class ID to the new period only if it doesn't already exist
                if (!newPeriode.classes.includes(classe._id)) {
                    newPeriode.classes.push(classe._id);
                    await newPeriode.save();
                }

                // Update the class with the new period ID
                classe.periode = newPeriode._id;

            }


            // Saving the updated class
            await classe.save();

            // Sending success response
            res.status(200).json(classe);
        } catch (error) {
            console.log(error); // Logging any errors that occur
            res.status(500).json({ message: error.message }); // Sending a generic internal server error response
        }
    },
    /**
     * This method updates the students associated with a specific class.
     * @author Med Aziz Guennichi
     * @param {object} req
     * @param {object} res
     * @returns
     */
    async updateStudentInClasse(req, res) {
        const { id } = req.params; // Extracting class ID from request parameters
        const { studentsToAdd, studentsToDelete } = req.body; // Extracting students to add and delete from request body
        try {
            // Finding the class by its ID
            const classe = await Classe.findById(id);
            if (!classe) return res.status(404).json({ message: "Classe not found" }); // Handling if the class is not found

            // Removing students from the class
            if (studentsToDelete && studentsToDelete.length > 0) {
                for (let studentId of studentsToDelete) {
                    const student = await User.findById(studentId);
                    if (student) {
                        student.classe = null;
                        await student.save();
                        classe.students.pull(student._id);
                        await classe.save();
                    }
                }
            }

            // Adding students to the class
            if (studentsToAdd && studentsToAdd.length > 0) {
                for (const studentId of studentsToAdd) {
                    const student = await User.findById(studentId);
                    if (!student) return res.status(404).json({ message: "Student not found" });
                    student.classe = classe._id;
                    await student.save();
                    classe.students.push(student._id);
                    await classe.save();
                }
            }

            // Sending success response
            res.status(200).json({ message: "Classe updated successfully", classe });
        } catch (error) {
            console.log(error); // Logging any errors that occur
            res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
        }
    },
    /**
     * This method deletes a specific class.
     * @todo refactoring this function
     * @author Med Aziz Guennichi
     * @param {object} req
     * @param {object} res
     * @returns
     */
    async deleteClasse(req, res) {
        const { id } = req.params; // Extracting class ID from request parameters
        try {
            // Finding the class by its ID
            const classe = await Classe.findById(id);
            if (!classe) return res.status(404).json({ message: "Classe not found" }); // Handling if the class is not found

            // Finding related university scholarity config, periode, parcour, and students
            const config = await UniversityScholarityConfig.findById(classe.scholarityConfigId);
            const periode = await Periode.findById(classe.periode);
            const parcour = await Parcours.findById(classe.parcour);
            const students = await User.find({ classe: classe._id });

            // Removing class reference from related objects and nullifying students' class references
            if (students.length > 0) {
                for (const std of students) {
                    std.classe = null;
                    await std.save();
                }
            }
            config && config.classes.pull(classe._id);
            config && await config.save();
            periode && periode.classes.pull(classe._id);
            periode && await periode.save();
            parcour && parcour.classes.pull(classe._id);
            parcour && await parcour.save();

            // Deleting the class
            await classe.deleteOne();

            // Sending success response
            res.status(200).json({ message: "Classe is deleted successfully" });
        } catch (error) {
            console.log(error); // Logging any errors that occur
            res.status(500).json({ message: "Internal Server Error" });
        }
    },

    async getStudentsByClasse(req, res) {
        const { id } = req.params; // Extracting class ID from request parameters
        try {
            // Finding the class by its ID
            const classe = await Classe.findById(id).populate([
                {
                    path: "students",
                    populate: [
                        { path: "classe" },
                        { path: "classes" }
                    ]
                }
            ]);
            if (!classe) return res.status(404).json({ message: "Classe non trouvée" });

            // Extracting students from the class
            let students = classe.students;

            // Sorting students alphabetically by first name
            students.sort((a, b) => a.lastName.localeCompare(b.lastName));

            // If group number is 1, return all students in one array
            if (classe.groupNumber === 1) {
                return res.status(200).json({ students });
            } else if (classe.groupNumber >= 2 && classe.groupNumber <= 10) {
                // Calculate the number of students per group and the number of leftover students
                const studentsPerGroup = Math.floor(students.length / classe.groupNumber);
                const leftoverStudents = students.length % classe.groupNumber;

                // Grouping students by their group numbers
                const groupedStudents = [];
                let startIndex = 0;
                for (let i = 0; i < classe.groupNumber; i++) {
                    let groupSize = studentsPerGroup;
                    // Distribute leftover students among the first groups
                    if (i < leftoverStudents) groupSize++;
                    const group = students.slice(startIndex, startIndex + groupSize);
                    groupedStudents.push(group);
                    startIndex += groupSize;
                }
                return res.status(200).json({ students, groupedStudents });
            } else {
                return res.status(400).json({ message: "Le nombre de groupes doit être compris entre 1 et 10" });
            }
        } catch (error) {
            console.log(error); // Logging any errors that occur
            res.status(500).json({ message: "Internal Server Error" });
        }
    },

    async getStudentsWithoutClasse(req, res) {
        // get the users have status enAttente

        const facilityId = req.params.facilityId;
        const role = "student"; // Assuming the role value is passed in the query parameter

        try {
            // Use the Enterprise model to find an enterprise by ID and populate its user data
            const facility = await Facility.findById(facilityId).populate(
                "users"
            );
            // console.log(enterprise);
            if (!facility || !facility.users) {
                // if enterprise or users not found
                return res.status(404).json({ message: "Facility or users not found" });
            }
            // Filter the enterprise's users array to include only those with a matching role
            const data = facility.users.filter((user) => {
                if (user.role === role && !user.classe) {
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
    },

    async getUsersByClasseId(req, res) {
        const facilityId = req.params.facilityId;
        const classeId = req.params.classeId;
        const role = "student";

        try {
            const facility = await Facility.findById(facilityId)
                .populate({
                    path: "users",
                    match: { role: role },
                    populate: {
                        path: "classe",
                        select: "name"
                    }
                });

            const classe = await Classe.findById(classeId);
            if (!classe) {
                return res.status(404).json({ message: "Classe not found" });
            }

            if (!facility || !facility.users) {
                return res.status(404).json({ message: "Facility or users not found" });
            }

            if (facility.users.length === 0) {
                return res.send([]);
            }

            // Filter users by class and send them back in the response
            const filteredUsers = facility.users.filter(user =>
                user.classe && user.classe._id.toString() === classe._id.toString()
            );

            res.send(filteredUsers);

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Internal server error", error: error.message });
        }
    },


    async getStudentsByClasseId(req, res) {
        // get the users have status enAttente

        const facilityId = req.params.facilityId;
        const classeId = req.params.classeId;
        const role = "student";

        try {
            // Use the Enterprise model to find an enterprise by ID and populate its user data
            const facility = await Facility.findById(facilityId).populate({
                path: "users",
            });
            const classe = await Classe.findById(classeId);
            if (!classe) {
                return res.status(404).json({ message: "Classe not found" })
            }
            if (!facility || !facility.users) {
                return res.status(404).json({ message: "Facility or users not found" });
            }
            if (facility.users.length == 0) {
                return res.send();
            }

            const studentsInClasse = facility.users.filter(user => {
                return user.role === role && user.classe && user.classe.toString() === classe._id.toString();
            });

            const studentsNotInClasse = facility.users.filter(user => {
                return user.role === role && (!user.classe || !user.classe.toString() === classe._id.toString());
            });

            res.status(200).json({ studentInSpecificClasse: studentsInClasse, studentsWithoutClasse: studentsNotInClasse });

        } catch (error) {
            console.log(error);
            res
                .status(500)
                .json({ message: "Internal server error", error: error.message });
        }
    },

    async getClassesByRole(req, res) {

        const userId = req.user._id;
        const { scholarityConfigId } = req.params;
        try {
            // Find the user by ID to determine their role
            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }

            let classes = [];
            if (user.role === 'student') {
                // If the user is a student, find the class associated with the student
                classes = await Classe.findOne({ students: userId, scholarityConfigId }).populate({
                    path: "parcour",
                    populate: [{ path: "niveau" }, { path: "speciality", populate: [{ path: "departement" }] }]
                }).populate('periode students instructors');

            } else if (user.role === 'instructor') {
                // If the user is an instructor, find the classes associated with the instructor
                classes = await Classe.find({ instructors: userId, scholarityConfigId }).populate({
                    path: "parcour",
                    populate: [{ path: "niveau" }, { path: "speciality", populate: [{ path: "departement" }] }]
                }).populate('periode students instructors');
            } else {
                // If the user has an invalid role, return all classes
                classes = await Classe.find({ scholarityConfigId }).populate({
                    path: "parcour",
                    populate: [{ path: "niveau" }, { path: "speciality", populate: [{ path: "departement" }] }]
                }).populate('periode students instructors');
            }
            res.status(200).json(classes); // Sending the retrieved classes as a JSON response
        } catch (error) {
            console.log(error); // Logging any errors that occur
            res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
        }
    },
    async getClassesByRolePagination(req, res) {
        const userId = req.user._id;
        const { scholarityConfigId } = req.params;
        const { page, limit } = req.pagination;
        let { name, parcourId, moduleId, subjectId, instructorId } = req.query;

        try {

            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }

            let searchCriteria = { scholarityConfigId };

            if (name) {
                searchCriteria = {
                    ...searchCriteria,
                    name: { $regex: `^.*${name}.*`, $options: "i" },
                };
            }
            if (parcourId) {
                searchCriteria = {
                    ...searchCriteria,
                    parcour: parcourId,
                };

            }
            if (subjectId) {
                const teachingRecords = await Teaching.find().populate('subjectType');
                const teachingIds = []
                teachingRecords.forEach(record => {
                    if (record.subjectType.subject == subjectId) {
                        teachingIds.push(record._id);
                    }
                });
                searchCriteria = { ...searchCriteria, teachings: { $in: teachingIds } };
            }
            if (instructorId) {
                const teachingRecords = await Teaching.find();
                const teachingIds = []
                teachingRecords.forEach(record => {
                    if (record.instructor == instructorId) {
                        teachingIds.push(record._id);
                    }
                });
                searchCriteria = { ...searchCriteria, teachings: { $in: teachingIds } };
            }

            // Pagination calculation
            const skip = (page - 1) * limit;

            let classes = [];
            let totalClasses;

            if (user.role === 'student') {
                classes = await Classe.find({ students: userId, ...searchCriteria })
                    .populate({
                        path: "parcour",
                        populate: [
                            { path: "niveau" },
                            { path: "speciality", populate: [{ path: "departement" }] }
                        ]
                    })
                    .populate('periode students instructors')
                    .skip(skip)
                    .limit(limit);

                totalClasses = await Classe.countDocuments({ students: userId, ...searchCriteria });

            } else if (user.role === 'instructor') {
                const teachingRecords = await Teaching.find({ instructor: userId }).select('_id');
                const teachingIds = teachingRecords.map(record => record._id);


                classes = await Classe.find({
                    $or: [
                        { instructors: userId },  // Classes where user is an instructor
                        { teachings: { $in: teachingIds } }  // Classes where user is linked in the teachings array
                    ],
                    ...searchCriteria
                })
                    .populate({
                        path: "parcour",
                        populate: [
                            { path: "niveau" },
                            { path: "speciality", populate: [{ path: "departement" }] }
                        ]
                    })
                    .populate('periode students instructors')
                    .skip(skip)
                    .limit(limit);

                totalClasses = await Classe.countDocuments({ instructors: userId, ...searchCriteria });

            } else if (user.role === 'responsable') {
                // If the user is responsible for certain students, find all classes of those students
                const responsibleFor = user.responsableFor || [];
                classes = await Classe.find({ students: { $in: responsibleFor }, ...searchCriteria })
                    .populate({
                        path: "parcour",
                        populate: [
                            { path: "niveau" },
                            { path: "speciality", populate: [{ path: "departement" }] }
                        ]
                    })
                    .populate('periode students instructors')
                    .skip(skip)
                    .limit(limit);

                totalClasses = await Classe.countDocuments({ students: { $in: responsibleFor }, ...searchCriteria });

            } else if (user.role === 'company-admin' || user.role === 'utilisateur') {


                if (moduleId) {
                    let parcours = [];
                    if (!mongoose.Types.ObjectId.isValid(moduleId)) {
                        return res.status(400).json({ message: "Invalid moduleId" });
                    }
                    // Find all parcours that contain the specified moduleId
                    parcours = await Parcours.findOne({ modules: moduleId });
                    if (parcours) {
                        classes = await Classe.find({ parcour: parcours._id })
                            .populate({
                                path: "parcour",
                                populate: [
                                    { path: "niveau" },
                                    { path: "speciality", populate: [{ path: "departement" }] }
                                ]
                            })
                            .populate('periode students instructors')
                            .skip(skip)
                            .limit(limit);
                    }

                    totalClasses = classes.length;
                }
                else {
                    classes = await Classe.find(searchCriteria)
                        .populate({
                            path: "parcour",
                            populate: [
                                { path: "niveau" },
                                { path: "speciality", populate: [{ path: "departement" }] }
                            ]
                        })
                        .populate('periode students instructors')
                        .skip(skip)
                        .limit(limit);


                    totalClasses = await Classe.countDocuments(searchCriteria);
                }

            } else {
                return res.status(403).json({ message: "Access Denied" });
            }
            res.status(200).json({
                data: classes,
                totalPages: Math.ceil(totalClasses / limit),
                currentPage: page,
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Internal Server Error" });
        }
    },
    async getClassByStudents(req, res) {
        const { userId } = req.query; // The student's ID from the request
        const { scholarityConfigId } = req.params; // Scholarity Config ID for filtering 
        try {
            // Define the base search criteria
            const searchCriteria = {
                students: userId,
                scholarityConfigId
            };

            // Fetch all classes without pagination
            const classes = await Classe.find(searchCriteria)
                .populate({
                    path: "parcour",
                    populate: [
                        { path: "niveau" },
                        { path: "speciality", populate: [{ path: "departement" }] }
                    ]
                })
                .populate('periode students instructors');

            // Respond with the data
            res.status(200).json(classes);

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Internal Server Error" });
        }
    },


    async assignStudentToClasses(req, res) {
        const { studentId } = req.params;
        const { classIds } = req.body;
        try {

            if (!mongoose.Types.ObjectId.isValid(studentId)) {
                return res.status(400).json({ message: "Invalid student ID" });
            }

            // Validate that the student exists
            const student = await User.findById(studentId);
            if (!student) {
                return res.status(404).json({ message: "Student not found" });
            }

            const updatedClasses = [];
            for (const classId of classIds) {
                if (!mongoose.Types.ObjectId.isValid(classId)) {
                    return res.status(400).json({ message: `Invalid class ID: ${classId}` });
                }

                const classe = await Classe.findById(classId);
                if (!classe) {
                    return res.status(404).json({ message: `Class not found: ${classId}` });
                }

                // Check if the student is already in the class
                if (!classe.students.includes(studentId)) {
                    classe.students.push(studentId);
                    await classe.save();
                }

                // Collect the updated class ID
                updatedClasses.push(classe._id);
            }

            student.classes = [...new Set([...student.classes, ...updatedClasses])];
            await student.save();

            return res.status(200).json({
                message: "Student successfully assigned to classes",
                student,
            });
        } catch (error) {
            console.error("Error assigning student to classes:", error);
            return res.status(500).json({
                message: "An error occurred while assigning the student to classes",
                error: error.message,
            });
        }
    },
    //   async  addResultatToClass(req, res) {
    //     const { classeId } = req.params;
    //     const file = req.file;
    //     const user = req.user; // Assuming the user object contains `entreprise`

    //     try {
    //         console.log(user  )
    //         // Find the class by ID
    //         const classe = await Classe.findById(classeId);
    //         if (!classe) {
    //             return res.status(404).json({ message: "Class not found." });
    //         }

    //         // Check if the user has an associated enterprise
    //         if (!user || !user.enterprise) {
    //             return res.status(400).json({ message: "User does not have an associated enterprise." });
    //         }

    //         // Construct the path for the ResultatClasse directory
    //         const storagePath = path.join(
    //             process.env.UPLOADS_FOLDER,
    //             `entreprise-${user.enterprise}`,
    //             "storage"
    //         );

    //         const resultatClassePath = path.join(storagePath, `ResultatClasse-${classeId}`);

    //         // Create the `ResultatClasse-${classeId}` directory if it does not exist
    //         if (!fs.existsSync(resultatClassePath)) {
    //             fs.mkdirSync(resultatClassePath, { recursive: true });
    //         }

    //         // Get the filename and move the file to the new folder
    //         const filename = path.basename(file.path);
    //         const targetPath = path.join(resultatClassePath, filename);

    //         // Move the file
    //         fs.renameSync(file.path, targetPath);

    //         // Save only the filename in the database
    //         classe.resultat = path.join(`entreprise-${user.enterprise}`, "storage", `ResultatClasse-${classeId}`, filename);

    //         // Save changes to the class
    //         await classe.save();

    //         // Respond with success
    //         res.status(200).json({
    //             message: "File added to Resultat for the provided Classe successfully.",
    //             data: classe.resultat, // Path relative to uploads folder
    //         });
    //     } catch (error) {
    //         console.error("Error updating Resultat:", error);
    //         res.status(500).json({
    //             message: "An error occurred while updating Resultat.",
    //             error,
    //         });
    //     }
    // },


    async addResultatToClass(req, res) {
        const { classeId } = req.params;
        const file = req.file;

        try {
            console.log("classeId", classeId)
            if (!file) {
                return res.status(400).json({ message: "No file uploaded." });
            }

            const user = req.user; // Assuming req.user contains the authenticated user info

            if (!user || !user.enterprise) {
                return res.status(400).json({ message: "User enterprise information is missing." });
            }

            // Validate the classeId
            if (!mongoose.Types.ObjectId.isValid(classeId)) {
                return res.status(400).json({ error: "Invalid Classe ID format." });
            }

            // Find the Classe record
            const classe = await Classe.findById(classeId);
            if (!classe) {
                return res.status(404).json({ error: "Classe not found." });
            }

            const resultatFolder = path.join(`Resultat-${classeId}`);

            // If there is an existing file in Resultat, schedule it for removal
            if (classe.resultat) {
                console.log("Existing Resultat File:", classe.resultat);
                await removeFile(resultatFolder, classe.resultat, user);
            }

            // Update the Resultat field with the new file name
            classe.resultat = file.filename;
            await classe.save();

            // Construct the source path for the uploaded file
            const sourcePath = path.join(process.env.UPLOADS_FOLDER, file.filename);

            // Move the new file to the Resultat directory
            await moveFile(sourcePath, resultatFolder, user, file.filename);

            res.status(200).json({
                message: "File added to Resultat for the provided Classe successfully.",
                data: classe,
            });
        } catch (error) {
            console.error("Error updating Resultat:", error);
            res.status(500).json({
                message: "An error occurred while updating Resultat.",
                error,
            });
        }
    },

    async DowloadResultatClasse(req, res) {
        const { classeId } = req.params;

        try {
            // Find the Classe record by classeId
            const classe = await Classe.findById(classeId);
            if (!classe || !classe.resultat) {
                return res.status(404).json({ message: "No file found in Resultat." });
            }

            // Construct the full file path for the Resultat file
            const filePath = path.resolve(process.env.UPLOADS_FOLDER, `Resultat-${classeId}`, classe.resultat);

            // Check if the file exists
            if (!fs.existsSync(filePath)) {
                return res.status(404).json({ message: "File not found." });
            }

            // Send the file as a download
            return res.download(filePath, path.basename(filePath), (err) => {
                if (err) {
                    console.error("Error sending file:", err);
                    return res.status(500).json({ message: "An error occurred while sending the file." });
                }
            });
        } catch (error) {
            console.error("Error downloading Resultat file:", error);
            return res.status(500).json({
                message: "An error occurred while downloading the file.",
                error: error.message || error,
            });
        }
    },
    async DowloadResultatClasseForStudent(req, res) {
        try {


            const { StudentId } = req.params;

            const user = req.user;

            if (!mongoose.Types.ObjectId.isValid(StudentId)) {
                return res.status(400).json({ message: "Invalid StudentId ID format." });
            }

            const student = await User.findById(StudentId);
            const classeId = student.classe._id
            console.log(classeId)

            if (!mongoose.Types.ObjectId.isValid(classeId)) {
                return res.status(400).json({ message: "Invalid Parcour ID format." });
            }

            // Find the Parcour record
            const classe = await Classe.findById(classeId);
            if (!classe || !classe.resultat) {
                return res.status(404).json({ message: "resultat file not found for the given Classe." });
            }

            console.log("resultat file name:", classe.resultat);

            // Construct the file path dynamically
            const parcourFolder = `Resultat-${classeId}`;
            const basePath = path.join(
                process.env.UPLOADS_FOLDER,
                `enterprise-${user.enterprise}`,
                "storage",
                parcourFolder
            );
            const filePath = path.join(basePath, classe.resultat); // Append the file name

            console.log("Constructed file path:", filePath);

            // Check if the file exists
            if (!fs.existsSync(filePath)) {
                console.error("File does not exist:", filePath);
                return res.status(404).json({
                    message: "File not found on the server. It may have been moved or deleted.",
                });
            }

            // Send the file for download
            res.download(filePath, (err) => {
                if (err) {
                    console.error("Error sending file:", err);
                    res.status(500).json({ message: "An error occurred while sending the file." });
                }
            });
        } catch (error) {
            console.error("Error downloading resultat file:", error);
            res.status(500).json({
                message: "An error occurred while downloading the file.",
                error,
            });
        }
    }


};

