const cron = require("node-cron")
const FileManager = require("../utils/fileManager")

function executeFunction() {
  try {
    const date = new Date()
    date.setDate(date.getDate() - 2) // 2 days ago

    console.log("----------- CRON ----------------")
    FileManager.cleanOrphanFiles(date).then((archivedFiles) => {
      console.log("Archived files: ", archivedFiles)
    })
    console.log("----------- END CRON ------------")
  } catch (error) {
    console.log(error)
  }
}

exports.scheduleCron = () => {
  // Schedule the function to run at 11:00:00 every day
  cron.schedule("0 0 11 * * *", executeFunction)
}