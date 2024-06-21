const Lesson = require("../models/Lesson.js");
const Subject = require("../models/Subject.js");
const Classe = require("../models/Classe.js");
const { CenterFormationConfig } = require('../../global/models/ScholarityConfig.js');
const { deleteFile } = require("../../utils/fileUtils.js");

class CustomError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
    }
}

module.exports = {
    /**
     * This method adds lessons to the system.
     * @author kamel fardi
     * @param {object} req
     * @param {object} res
     * @returns
     */

    async createLesson(req, res) {
        const lesson = req.body;
        const { subjectId, instructorId, classeId } = req.body;
        const user = req.user;
        // console.log(`scolarityConfigId ${req.query.scholarityConfigId}`);
        try {
            let scholarityConfigId;

            // Company admin can add classes !!
            if (user.role !== 'admin' && user.role !== 'company-admin' && user.role !== 'editor' && user.role !== 'instructor') throw new CustomError("You are not allowed to make this action", 444);  // Ensuring the user is an admin

            // Checking if scholarityConfigId is provided in the query parameters
            if (!req.query.scholarityConfigId) throw new CustomError("scholarityConfigId is required", 400);

            scholarityConfigId = req.query.scholarityConfigId; // Assigning the provided scholarityConfigId

            if (!lesson.title) throw new CustomError("Title is required", 400);// Ensuring class name is provided

            // Retrieving existing lesson titles for the given subject,intructor and class
            const existingLessonName = new Set((await Lesson.find({
                subjectId,
                instructorId,
                classeId
            })).map((lsn) => lsn.title.toLowerCase()));

            // Checking if the class name already exists for the given subject,intructor and class
            if (existingLessonName.has(lesson.title.toLowerCase())) throw new CustomError(`The lesson title '${lesson.title}' has already been used. Please choose another one!`, 400);

            console.log(lesson.studyMaterials);

            // Creating a new instance of Classe
            const newLesson = new Lesson({
                title: lesson.title,
                description: lesson.description,
                studyMaterials: lesson.studyMaterials,
                subjectId: lesson.subjectId,
                instructorId: lesson.instructorId,
                classeId: lesson.classeId,
                meetCode: lesson.meetCode
            });

            // Retrieving the training company scholarity configuration
            const TRconfig = await CenterFormationConfig.findById(scholarityConfigId);
            if (!TRconfig) throw new CustomError("Scholarity config is not found", 404);

            // Retrieving the training company scholarity configuration
            const subject = await Subject.findById(lesson.subjectId);
            if (!subject) throw new CustomError("Subject not found", 404);

            // Retrieving the training company scholarity configuration
            const classe = await Classe.findById(lesson.classeId);
            if (!classe) throw new CustomError("Classe not found", 404);
            // Inserting the lesson into the database
            const savedLesson = await newLesson.save();


            // Sending success response with saved classes data
            res.status(201).json({ message: "lesson ajoutées avec succès", savedLesson });
        } catch (error) {
            for (const studyMaterial of lesson.studyMaterials) {
                deleteFile(studyMaterial);
            }
            if (error instanceof CustomError) {
                res.status(error.statusCode).json({ message: error.message });
            } else {
                console.error(error); // Log unexpected errors for debugging
                res.status(500).json({ message: "Internal Server Error" });
            }

        }
    },
    /**
     * This method retrieves all lessons in the system.
     * @author kamel fardi
     * @param {object} req
     * @param {object} res
     * @returns
     */
    async getOneLesson(req, res) {
        const user = req.user; // Extracting the user from the request object
        const { id } = req.params; // Extracting query parametersÍ
        try {
            // Ensuring the user is an admin
            // if (user.role !== 'admin') return res.status(400).json({ message: "You are not allowed to make this action" });

            //find lesson by id
            const lesson = await Lesson.findById(id)
                .populate({
                    path: 'subjectId',
                    model: 'SubjectCenter'
                })
                .populate({
                    path: 'instructorId',
                    model: 'User'
                })
                .populate({
                    path: 'classeId',
                    model: 'ClasseCenter'
                });

            // Sending the retrieved lessons as a JSON response
            res.status(200).json(lesson);
        } catch (error) {
            console.log(error); // Logging any errors that occur
            res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
        }


    },
    /**
     * This method retrieves all lessons in the system.
     * @author kamel fardi
     * @param {object} req
     * @param {object} res
     * @returns
     */
    async getAllLessons(req, res) {
        const user = req.user; // Extracting the user from the request object
        const { subjectId, classeId } = req.query; // Extracting query parametersÍ
        const query = {};
        try {
            // Ensuring the user is an admin
            // if (user.role !== 'admin') return res.status(400).json({ message: "You are not allowed to make this action" });

            if (subjectId) {
                query.subjectId = subjectId;
            }

            if (classeId) {
                query.classeId = classeId;
            }
            // Finding all lessons associated with the provided scholarityConfigId and populating related fields
            const lessons = await Lesson.find(query)
                .populate({
                    path: 'subjectId',
                    model: 'SubjectCenter'
                })
                .populate({
                    path: 'instructorId',
                    model: 'User'
                })
                .populate({
                    path: 'classeId',
                    model: 'ClasseCenter'
                });

            // Sending the retrieved lessons as a JSON response
            res.status(200).json(lessons);
        } catch (error) {
            console.log(error); // Logging any errors that occur
            res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
        }
    },

    async updateLesson(req, res) {

        const { id } = req.params;
        const user = req.user;
        const lesson = req.body;
        const { subjectId, instructorId, classeId } = req.body;


        try {
            // Ensuring the user is an admin
            // if (user.role !== 'admin') throw new CustomError("You are not allowed to make this action", 400);
            if (user.role !== 'admin' && user.role !== 'company-admin' && user.role !== 'editor') throw new CustomError("You are not allowed to make this action", 444);  // Ensuring the user is an admin

            //find lesson by id
            const lessonToUpdate = await Lesson.findById(id);
            if (!lessonToUpdate) throw new CustomError("Lesson not found", 404);

            if (!lesson.title) throw new CustomError("Title is required", 400);// Ensuring class name is provided
            const oldLesson = await Lesson.findById(id);
            if (!oldLesson) throw new CustomError("Lesson not found", 404);
            else if (oldLesson.title !== lesson.title) {

                // Retrieving existing lesson titles for the given subject,intructor and class
                const existingLessonName = new Set((await Lesson.find({
                    subjectId,
                    instructorId,
                    classeId
                })).map((lsn) => lsn.title.toLowerCase()));
                if (existingLessonName.has(lesson.title.toLowerCase())) throw new CustomError(`The lesson title '${lesson.title}' has already been used. Please choose another one!`, 400);
            // Updating the lesson with the provided data
            const updatedLesson = await Lesson.findByIdAndUpdate(id, {
                title: req.body.title,
                description: req.body.description,
                studyMaterials: lessonToUpdate.studyMaterials,
                meetCode: req.body.meetCode
            }, { new: true });

            // Sending the updated lesson as a JSON response
            res.status(200).json({ message: "Lesson updated successfully", updatedLesson });
            }
                else {
                    // Updating the lesson with the provided data
                    const updatedLesson = await Lesson.findByIdAndUpdate(id, {
                        title: req.body.title,
                        description: req.body.description,
                        studyMaterials: lessonToUpdate.studyMaterials,
                        meetCode: req.body.meetCode
                    }, { new: true });

                    // Sending the updated lesson as a JSON response
                    res.status(200).json({ message: "Lesson updated successfully", updatedLesson });
                }
            
        } catch (error) {
            if (error instanceof CustomError) {
                res.status(error.statusCode).json({ message: error.message });
            } else {
                console.error(error); // Log unexpected errors for debugging
                res.status(500).json({ message: "Internal Server Error" });
            }
        }
    },
    async deleteLesson(req, res) {
        const { id } = req.params;
        const user = req.user;
        try {
            // Ensuring the user is an admin
            if (user.role !== 'admin' && user.role !== 'company-admin' && user.role !== 'editor') return res.status(444).json({ message: "You are not allowed to make this action" }); // Ensuring the user is an admin

            //find lesson by id
            const lessonToDelete = await Lesson.findById(id);
            if (!lessonToDelete) {
                return res.status(404).json({ message: "Lesson not found" });
            }
            // Deleting the lesson support files
            for (const file of lessonToDelete.studyMaterials) {
                deleteFile(`${process.env.UPLOADS_FOLDER}/lesson/${file}`);

            }

            // Deleting the lesson from the database
            await Lesson.findByIdAndDelete(id);

            // Sending success response
            res.status(200).json({ message: "Lesson deleted successfully" });
        } catch (error) {
            console.log(error); // Logging any errors that occur
            res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
        }
    },
    async deleteFilesOfLesson(req, res) {
        const { id } = req.params;
        const user = req.user;
        const { filesToDelete } = req.query;
        console.log(filesToDelete);
        if (!Array.isArray(filesToDelete)) {
            return res.status(400).json({ message: "filesToDelete should be an array" });
        }
        try {

            // Ensuring the user is an admin
            if (user.role !== 'admin' && user.role !== 'company-admin' && user.role !== 'editor') return res.status(444).json({ message: "You are not allowed to make this action" }); // Ensuring the user is an admin

            //find lesson by id
            const lessonToUpdate = await Lesson.findById(id);
            if (!lessonToUpdate) {
                return res.status(404).json({ message: "Lesson not found" });
            }
            // Deleting the files 
            for (const file of filesToDelete) {
                lessonToUpdate.studyMaterials.pull(file);
                deleteFile(`${process.env.UPLOADS_FOLDER}/lesson/${file}`);
            }
            // save the lesson 
            const savedLesson = await lessonToUpdate.save();

            // Sending success response
            res.status(200).json({ message: "file deleted successfully", savedLesson });
        } catch (error) {
            console.log(error); // Logging any errors that occur
            res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
        }

    },
    async lockUnlockLesson(req, res) {
        const { id } = req.params;
        try {
            // Attempt to find the lesson by its ID
            const lesson = await Lesson.findById(id);
            // If the lesson doesn't exist, return a 404 error
            if (!lesson) {
                return res.status(404).json({ message: 'Lesson not found' });
            }
            // Toggle the lock status of the lesson
            lesson.isLocked = !lesson.isLocked;
            // Save the updated lesson
            const updatedLesson = await lesson.save();
            // Respond with a success message and the updated lesson
            res.status(200).json({ message: 'Lesson updated successfully', updatedLesson });
        } catch (error) {
            // Respond with a 500 status code and an appropriate error message
            res.status(500).json({ message: 'Internal Server Error' });
        }
    }

}