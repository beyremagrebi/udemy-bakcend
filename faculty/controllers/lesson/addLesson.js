const Lesson = require("../../models/Lesson.js");
const SubjectType = require("../../models/SubjectType.js");
const User = require("../../../global/models/User");

const Classe = require("../../models/Classe.js");


/**
 * This method adds lessons to the system.
 * @author kamel fardi
 */
exports.createLesson = async (req, res) => {
    const lesson = req.body
    const { SubjectTypeId, instructorId, classeId } = req.body
    const user = req.user

    try {
        // Company admin can add classes !!
        if (user.role !== "admin" && user.role !== "company-admin" && user.role !== "editor" && user.role !== "instructor") {


            res.status(404).json({ error: "You are not allowed to make this action" })
        }

        if (!lesson.title) {
            // Ensuring class name is provided
            return res.status(400).json({ error: "Title is required" })
        }

        // Retrieving existing lesson titles for the given subject,intructor and class
        const existingLessonName = new Set((await Lesson.find({
            SubjectTypeId,
            instructorId,
            classeId,
        })).map((lsn) => lsn.title.toLowerCase()))

        // Checking if the class name already exists for the given subjecttype,intructor and class
        if (existingLessonName.has(lesson.title.toLowerCase()))
            return res.status(400).json({ error: `The lesson title '${lesson.title}' has already been used. Please choose another one!` })

        // Creating a new instance of Classe
        const newLesson = new Lesson({
            title: lesson.title,
            description: lesson.description,
            studyMaterials: lesson.studyMaterials,
            SubjectTypeId: lesson.SubjectTypeId,
            instructorId: lesson.instructorId,
            classeId: lesson.classeId,
            meetCode: lesson.meetCode,
        })

        // Retrieving the training company scholarity configuration
        const subjectType = await SubjectType.findById(lesson.SubjectTypeId)
        if (!subjectType)
            return res.status(404).json({ error: "SubjectType not found" })

        // Retrieving the training company scholarity configuration
        const classe = await Classe.findById(lesson.classeId)
        if (!classe) throw new CustomError("Classe not found", 404)
        // Retrieving the instructor 
        const instructor = await User.findById(lesson.instructorId)
        if (!instructor)
            return res.status(404).json({ error: "Instructor not found" })

        // Inserting the lesson into the database
        const savedLesson = await newLesson.save()


        // Sending success response with saved classes data
        res.status(201).json({ message: "lesson ajoutées avec succès", savedLesson })
    } catch (error) {
        console.error(error)
        if (error instanceof CustomError) {
            res.status(error.statusCode).json({ message: error.message })
        } else {
            res.status(500).json({ message: "Internal Server Error" })
        }
    }
};

