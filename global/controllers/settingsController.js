const AppSettings = require("../models/AppSettings")
const fs = require("node:fs")

exports.getAppSettings = async (req, res) => {
  const [latestVersion] = await AppSettings.find().sort({ date: -1 }).limit(1)

  if (latestVersion) {
    res.status(200).json(latestVersion)
  } else {
    res.status(200).json({ message: "No version found" })
  }
}

exports.updateAppSettings = async (req, res) => {
  // Get the first document
  const [appSettings] = await AppSettings.find().sort({ date: -1 }).limit(1)

  if (appSettings) {
    res.status(201).json(await AppSettings.findByIdAndUpdate(
      appSettings._id,
      req.body,
      { new: true },
    ))
  } else {
    res.status(201).json(await new AppSettings(req.body).save())
  }
}

exports.getLogs = async (req, res) => {
  fs.readFile("requests.log", "utf8", (err, data) => {
    if (err) {
      return res.status(500).json({ message: "Error reading log file" })
    }

    const logs = data.split("\n").filter(Boolean)
    const logSummary = logs.reduce((acc, log) => {
      const [method, url] = log.split(" ")
      const key = `${method} ${url}`
      if (acc[key]) {
        acc[key]++
      } else {
        acc[key] = 1
      }
      return acc
    }, {})

    res.status(200).json(logSummary)
  })
}