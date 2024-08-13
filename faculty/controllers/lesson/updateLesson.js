const Lesson = require("../../models/Lesson.js");

exports.updateLesson = async (req, res) => {
    const { id } = req.params
    const user = req.user
    const lesson = req.body
    const query = {}
    query.SubjectTypeId = lesson.SubjectTypeId
    query.instructorId = lesson.instructorId
    query.classeId = lesson.classeId
    try {
        // Ensuring the user is an admin
        // if (user.role !== 'admin') throw new CustomError("You are not allowed to make this action", 400);
        if (user.role !== "admin" && user.role !== "company-admin" && user.role !== "editor") return res.status(444).json({ message: "You are not allowed to make this action" })  // Ensuring the user is an admin


        //find lesson by id
        const lessonToUpdate = await Lesson.findById(id)
        if (!lessonToUpdate) return res.status(404).json({ message: "Lesson not found" })


        if (!lesson.title) return res.status(400).json({ message: "Title is required" }) // Ensuring class name is provided

        if (lessonToUpdate.title !== lesson.title) {

            // Retrieving existing lesson titles for the given subject,intructor and class
            const existingLessonName = new Set((await Lesson.find())
                .map((lsn) => lsn.title.toLowerCase()))

            if (existingLessonName.has(lesson.title.toLowerCase())) {
                return res.status(400).json({
                    message: `The lesson title '${lesson.title}' has already been used.Please choose another one!`,
                })
            }
        }

        // Updating the lesson with the provided data
        const updatedLesson = await Lesson.findByIdAndUpdate(id,
            lesson
            , { new: true })
        // Sending the updated lesson as a JSON response
        return res.status(200).json({ message: "Lesson updated successfully", updatedLesson })
    } catch (error) {
        if (error instanceof CustomError) {
            res.status(error.statusCode).json({ message: error.message })
        } else {
            console.error(error) // Log unexpected errors for debugging
            res.status(500).json({ message: "Internal Server Error" })
        }
    }
}