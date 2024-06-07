const ffmpeg = require("fluent-ffmpeg"); // sudo apt-get install ffmpeg
const fs = require("fs");
const path = require("path");

// This helper function returns the duration of a video file given its file path.
// It uses the `ffprobe` command from the `ffmpeg` package to extract metadata from the video file.
// The function returns a Promise that resolves with the duration (in seconds) of the video.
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

// deleteFile: Helper function to delete a file
//
// filePath: string, the path of the file to be deleted
//
// Deletes a file at the given file path. If an error occurs, it is logged to the console.
const deleteFile = (filePath) => {
  fs.unlink(filePath, (err) => {
    if (err) {
      console.log("Failed to delete file:", err);
    }
  });
};



/**
 * this is a very important list of files path set THAT MUST NOT BE DELETED UNDER ANY CONDITION
 * so if there is some mandatory files that the server needs theme put there paths in this hash set datastructure
 * for example : default-avatar-icon.jpg, default-enterprise-icon.jpg...
 */
const mandatoryFileSet = new Set([path.resolve("./uploads/user-documents", "default-avatar-icon.jpg"), path.resolve("./uploads/user-documents", "default-enterprise-icon.jpg")]);

/**
 * @param files = an array of file paths or an object of keys maped to an array full of file paths
 * files = { fList1: ["filepath1", ... "filepathN"], fList2: ["filepath1, ..., "filepathN"] };
 * files = ["filepath1", "filepath2", "filepath3",... "filepathN"]
 */
function deleteFiles(files = {}) {
  for (const key in files) {
    if (Array.isArray(files[key])) {
      files[key].forEach((filePath) => {
        if (!mandatoryFileSet.has(filePath)) {
          fs.unlink(filePath, (err) => {
            if (!err) console.log(`${filePath} was deleted`);
          });
        }
      });
    } else if (typeof files[key] === "string" && !mandatoryFileSet.has(files[key])) {
      fs.unlink(files[key], (err) => {
        if(!err) console.log(`${files[key]} was deleted`);
      })
    }
  }
}

module.exports = {
  getVideoDuration,
  deleteFile,
  deleteFiles,
  mandatoryFileSet // outside modification is allowed
};
