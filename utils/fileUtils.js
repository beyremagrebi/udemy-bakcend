const ffmpeg = require("fluent-ffmpeg");
const fs = require("fs");

// Helper function to get the duration of a video file
const getVideoDuration = (filePath) => {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) {
        reject(err);
      } else {
        const duration = metadata.format.duration;
        resolve(duration);
      }
    });
  });
};

// Helper function to delete a file
const deleteFile = (filePath) => {
  fs.unlink(filePath, (err) => {
    if (err) {
      console.log("Failed to delete file:", err);
    }
  });
};

module.exports = {
  getVideoDuration,
  deleteFile,
};
