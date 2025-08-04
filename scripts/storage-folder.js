const fs   = require("fs/promises");
const path = require("path");

async function getFolderSize(folderPath) {
  let totalSize = 0;

  try {
    const stats = await fs.stat(folderPath);

    if (!stats.isDirectory()) {
      console.warn(`Warning: '${folderPath}' is not a directory. Returning its file size.`);
      return stats.size;
    }

    const entries = await fs.readdir(folderPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(folderPath, entry.name);

      if (entry.isDirectory()) {
        totalSize += await getFolderSize(fullPath);
      } else if (entry.isFile()) {
        const fileStats = await fs.stat(fullPath);
        totalSize += fileStats.size;
      }
    }
  } catch (error) {
    if (error.code === "ENOENT") {
      console.error(`Error: Folder not found at '${folderPath}'`);
    } else {
      console.error(`Error calculating size for '${folderPath}':`, error.message);
    }
    return 0;
  }

  return totalSize;
}
// test
function formatBytes(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k     = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i     = Math.floor(Math.log(bytes) / Math.log(k));
  return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}


async function getFolderSizeInMB(folderPath) {
  const sizeInBytes = await getFolderSize(folderPath);
  return Number.parseFloat((sizeInBytes / (1024 * 1024)).toFixed(2));
}

module.exports = {
  getFolderSizeInMB,
  formatBytes,
};
