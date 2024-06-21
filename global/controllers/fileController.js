// Importing required modules
const Enterprise = require("../models/Enterprise"); // Importing Enterprise model
const path = require('path'); // Path module for working with file paths
const fs = require("fs"); // File system module for file operations
const { promisify } = require('util'); // Promisify utility for converting callback-based functions to promise-based
const stat = promisify(fs.stat); // Promisifying stat function for getting file stats

/**
 * Controller function to get the size of an enterprise's directory.
 * It calculates the size recursively by iterating through files and subdirectories.
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @returns {Object} JSON response with enterprise directory size in bytes, kilobytes, megabytes, and gigabytes
 */
exports.getEnterpriseSizes = async (req, res) => {
  const { id } = req.params; // Extracting enterprise ID from request parameters
  try {
    const enterprise = await Enterprise.findById(id); // Finding enterprise by ID in the database
    if (!enterprise) return res.status(404).json({ message: "Enterprise not found" }); // Returning error if enterprise not found
    // Calculating directory size for the enterprise
    const sizeInfo = await calculateDirectorySize(
        process.env.UPLOADS_FOLDER + `/enterprise-${id}/storage`
    );
    // Sending response with size information
    res.status(200).json({ bytes: sizeInfo.bytes, Kilobytes: sizeInfo.kilobytes, Megabytes: sizeInfo.megabytes, Gigabytes: sizeInfo.gigabytes });
  } catch (error) {
    // Handling internal server error
    console.log(error)
    res.status(500).json({ message: "Internal Server Error" });
  }
}


/**
 * Function to calculate the size of a directory recursively.
 * It iterates through files and subdirectories to compute the total size.
 * @author Med Aziz Guennichi
 * @param {string} directoryPath - The path of the directory to calculate size for
 * @returns {Object} Object containing directory size in bytes, kilobytes, megabytes, and gigabytes
 */
async function calculateDirectorySize(directoryPath) {
  let totalBytes = 0; // Variable to store total size in bytes

  // Asynchronous function to calculate size recursively
  async function calculateSize(dirPath) {
    const items = await fs.promises.readdir(dirPath); // Reading directory contents

    // Iterating through items in the directory
    for (const item of items) {
      const itemPath = path.join(dirPath, item); // Constructing full path of the item
      const stats = await stat(itemPath); // Getting stats of the item

      // Checking if the item is a directory
      if (stats.isDirectory()) {
        await calculateSize(itemPath); // Recursively calculating size if it's a directory
      } else {
        totalBytes += stats.size; // Adding file size to the total
      }
    }
  }

  await calculateSize(directoryPath); // Invoking calculateSize function with the initial directory path

  // Calculating size in kilobytes, megabytes, and gigabytes
  const fileSizeInKB = totalBytes / 1024;
  const fileSizeInMB = fileSizeInKB / 1024;
  const fileSizeInGB = fileSizeInMB / 1024;

  // Returning size information
  return { bytes: totalBytes, kilobytes: fileSizeInKB, megabytes: fileSizeInMB, gigabytes: fileSizeInGB };
}

/**
 * Get the size of a file in megabytes.
 * This function reads the file's size from the file system and returns it in megabytes.
 * If the function fails, it returns a 500 Internal Server Error status code.
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @returns {Object} JSON response with the file size in megabytes
 */
exports.getFileSize = async (req, res) => {
  const { fileName } = req.params; // File name from request parameters

  try {
    // Get the file path and file size
    const filePath = path.join(process.env.UPLOADS_FOLDER, `${fileName}`);
    const fileSize = fs.statSync(filePath).size;
    // Calculate file size in megabytes
    const fileSizeInMB = fileSize / (1024 * 1024);
    // Send the file size as a JSON response
    res.status(200).json({ fileSizeInMB });
  } catch (error) {
    // If there is an error, return a 500 Internal Server Error status code
    res.status(500).json({ message: "Internal Server Error" });
  }
}
