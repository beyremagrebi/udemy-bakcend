const mongoose = require("mongoose");

const Subject = require("../../../../models/scholarity/faculty/Subject.js");
const Lesson = require("../../../../models/scholarity/faculty/Lesson.js");
const fs = require('fs');
const path = require('path');
const { query } = require("express");




exports.deleteLessonByID = async (req, res) => {
    
        try {
            const lessonId = req.params["lessonId"];
            console.log(lessonId);
            if (!mongoose.isValidObjectId(lessonId) || !(await Lesson)) {
                return res.status(400).json({ message: "invalid lesson id" });
            }
            
            const lesson = await Lesson
            .findByIdAndDelete(lessonId);
            if (!lesson) {
                return res.status(404).json({ message: "lesson not found" });
            }
        
            
            return res.status(200).json({ message: "lesson deleted successfully" });

}
catch (error) {
    console.log(error);
    return res.status(500).json({ message: "server error", error: error.message });
}
}
exports.deletefileByfilename = async (req, res) => {
    const { lessonID, filename } = req.query;
    if(filename == null) return res.status(404).send('File not found');
    const filePath = path.join(__dirname, '../../../../uploads/', filename);
  
    try {
      // Check if the file exists
      fs.access(filePath, fs.constants.F_OK, async (err) => {
        if (err) {

          return res.status(404).send('File not found');
        }
  
        // Delete the file from the file system
        fs.unlink(filePath, async (err) => {
          if (err) {
            return res.status(500).send('Error deleting file');
          }
  
          // Remove the filename from the lesson's studyMaterials array
          const lesson = await Lesson.findById(lessonID);
          if (!lesson) {
            
            return res.status(404).send('Lesson not found');
          }
  // remove the filename from the lesson's studyMaterials array
          lesson.studyMaterials.pull(filename);
  
          await lesson.save();

  
          return res.status(200).send('File deleted and lesson updated');
        });
      });
    } catch (error) {
      console.error(error);
      return res.status(500).send('Server error');
    }
  };