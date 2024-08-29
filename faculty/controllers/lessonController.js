const mongoose = require("mongoose")

const Lesson = require("../models/Lesson.js")
const SubjectType = require("../models/SubjectType.js")
const User = require("../../global/models/User")
const Classe = require("../models/Classe.js")

const { deleteFile } = require("../../utils/fileUtils")

exports.getAllLessons = async (req, res) => {
  return res.status(200).json(await Lesson.find())
}

exports.getAllLessonsPagination = async (req, res) => {
  const { page, limit } = req.pagination

  const lessons = await Lesson.find()
    .skip((page - 1) * limit)
    .limit(limit)

  // Get total count for pagination info
  const totalLessons = await Lesson.countDocuments()

  return res.status(200).json({
    data: lessons,
    totalPages: Math.ceil(totalLessons / limit),
    currentPage: page,
  })
}

exports.getLessonsBySubjectType = async (req, res) => {
  return res.status(200).json(await Lesson.find({ subjectType: req.params.subjectType }))
}


exports.createLesson = async (req, res) => {
  const lesson = req.body
  const { SubjectTypeId, instructorId, classeId } = req.body
  const user = req.user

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
  if (!subjectType) {
    return res.status(400).json({ error: "SubjectType not found" })
  }

  // Retrieving the training company scholarity configuration
  const classe = await Classe.findById(lesson.classeId)
  if (!classe) {
    return res.status(400).json({ error: "Class not found" })
  }

  // Retrieving the instructor
  const instructor = await User.findById(lesson.instructorId)
  if (!instructor) {
    return res.status(400).json({ error: "Instructor not found" })
  }

  // Inserting the lesson into the database
  const savedLesson = await newLesson.save()


  // Sending success response with saved classes data
  res.status(201).json({ message: "lesson ajoutées avec succès", savedLesson })
}

exports.updateLesson = async (req, res) => {
  const { id } = req.params
  const user = req.user
  const lesson = req.body
  const query = {}

  query.SubjectTypeId = lesson.SubjectTypeId
  query.instructorId = lesson.instructorId
  query.classeId = lesson.classeId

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
  const updatedLesson = await Lesson.findByIdAndUpdate(id, lesson, { new: true })

  // Sending the updated lesson as a JSON response
  return res.status(200).json({ message: "Lesson updated successfully", updatedLesson })
}

exports.deleteLessonByID = async (req, res) => {
  const { id } = req.params

  if (!mongoose.isValidObjectId(id) || !(await Lesson)) {
    return res.status(400).json({ message: "invalid lesson id" })
  }

  const lesson = await Lesson.findByIdAndDelete(id)

  if (!lesson) return res.status(404).json({ message: "lesson not found" })

  for (const file of lesson.studyMaterials) {
    deleteFile(`${process.env.UPLOADS_FOLDER}/lesson/${file.fileName}`)
  }

  return res.status(200).json({ message: "lesson deleted successfully" })
}