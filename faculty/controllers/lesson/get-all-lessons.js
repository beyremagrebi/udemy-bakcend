const mongoose = require("mongoose");
const Lesson = require("../../models/Lesson.js");

exports.getAllLessons = async (req, res) => {
    try {
        const lessons = await Lesson.find();
        return res.status(200).json(lessons );
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "server error", error: error.message });
    }
}
exports.getAllLessonsPagination = async (req, res) => {
    const { page, limit } = req.pagination; 
  
    try {
      const lessons = await Lesson.find()
        .skip((page - 1) * limit)
        .limit(limit);
  
      // Get total count for pagination info
      const totalLessons = await Lesson.countDocuments();
  
      return res.status(200).json({
        data: lessons,
        totalPages: Math.ceil(totalLessons / limit),
        currentPage: page,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: "server error", error: error.message });
    }
  };
exports.getLessonsBySubjectType = async (req, res) => {
    try {
        const subjectType = req.params["subjectType"];
        const lessons = await Lesson.find({ subjectType });
        return res.status(200).json(lessons);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "server error", error: error.message });
    }
}