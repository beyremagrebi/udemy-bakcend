const NodeCache = require("node-cache");
const Enterprise = require("../models/Enterprise");
const User = require("../models/User");
const Subject = require("../../faculty/models/Subject");
const Facility = require("../models/Facility");

const cache = new NodeCache();
const reCacheAfter = (Number(process.env.RECACHING_PERIOD) || (60 * 4)) * 1000 * 60; // default 4 hour (60m * 4)

/**
 * Whay this cache system ?
 * there is a lot of a repetitively asked filed from our database documents ( example: emails, serial numbers .... )
 * it's better to fetch this values for a single time from the database and cache them in a HashMap data structure
 * to then benefint from it's constant lookup time complexity - O(1).
 * it's better then checking theme from the database every time we need...
 * WE MUST UPDATE THE CACHE WHEN WE UPDATE THE DATABASE... => WE SHOULD BE IN SYNC WITH THE DATABASE UPDATES
 */

/**
 * LIST OF THE CACHED VALUES FROM EACH DATABASE DOCUMENT (key => value):
 * enterprises : - email => true
 *             : - serialNumber => true
 * ----------------------------------
 * users       : - email => true
 */




const init = async () => {
  try {
    const enterprises = await Enterprise.find({}, { email: true, serialNumber: true, name: true });
    const users = await User.find({}, { email: true });

    // enterprises fields insertion...
    let cacheFormat = [];
    enterprises.forEach(({ email, serialNumber, name }) => {
      if (email !== undefined) cacheFormat.push({ key: email.toLowerCase(), val: true });
      if (serialNumber !== undefined) cacheFormat.push({ key: serialNumber, val: true });
      if (name !== undefined) cacheFormat.push({ key: name.toLowerCase(), val: true });
    });
    cache.mset(cacheFormat);

    // users fields insertion...
    cacheFormat = [];
    users.forEach(({ email }) => {
      if (email !== undefined) {
        cacheFormat.push({ key: email.toLowerCase(), val: true });
      }
    });
    cache.mset(cacheFormat);

    // logs...
    const startLine = "-".repeat(20) + "cache-initialization" + "-".repeat(20);
    console.log(startLine);
    console.log("cached data => ", cache.data);
    console.log("cache stats => ", cache.getStats());
    console.log("next recache after ", ((reCacheAfter / 1000) / 60), "minuts");
    console.log("-".repeat(startLine.length));

    return true;

  } catch (error) {
    console.log("-".repeat(20) + "cache-error" + "-".repeat(20));
    console.log(error);
    return false;
  }
};

// keep trying until we retrive all the cache values
while (!init());

/**
 *
 * @param {*} req
 * @param {*} res
 * this controller has a list of predefined types of validation
 * the validation process depend of the way we want our data be organized...
 */
const inputValidation = async (req, res) => {
  const { type, payload } = req.body;

  // guard
  if (type === undefined || payload === undefined) {
    return res.status(400).json({ message: "type or payload undefined" });
  }

  switch (type) {
    case "ENTERPRISE_VALIDATION": {
      const { email, serialNumber, name } = payload;
      if (cache.has(email.toLowerCase()) || cache.has(serialNumber) || cache.has(name.toLowerCase())) {
        return res
          .status(400)
          .json({
            message: "some field are invalid",
            email: cache.has(email.toLowerCase()) ? `Ce email est déja utilise` : true,
            serialNumber: cache.has(serialNumber) ? `Ce numéro de série est déja utilise` : true,
            name: cache.has(name.toLowerCase()) ? `Ce nom est deja utilise` : true,
          });
      }
      return res.status(200).json({ message: "validation success" });
    }

    case "USER_VALIDATION": {
      const { email } = payload;
      if (cache.has(email.toLowerCase())) {
        return res.status(400).json({
          message: "some field are invalid",
          email: cache.has(email) ? `This email is already in use` : true,
        });
      }
      return res.status(200).json({ message: "validation success" });
    }
    case "USER_VALIDATION_WITH_FACILITY": {
      const { email, facilityId, role, cin } = payload;
      try {
        const otherUsers = await User.find({ email: { $regex: new RegExp('^' + email.toLowerCase() + '$', 'i') } });
        if (otherUsers.length > 0) {
          for (const us of otherUsers) {
            if (["super-admin", "commercial", "company-admin"].includes(us.role)) {
              return res.status(400).json({ message: "You don't allowed to use this email" });
            }
          }
        }
        const facility = await Facility.findById(facilityId).populate("users");
        if (!facility) return res.status(404).json({ message: "Facility not found" });
        for (const use of facility.users) {
          if (use.email.toLowerCase() === email.toLowerCase()) {
            return res.status(400).json({ message: "This email is already in use" });
          }
          console.log("hello", use.cin, cin);
          if(["utilisateur", "student","instructor"].includes(role) && Number(use.cin) === Number(cin)) {
            return res.status(400).json({ message: "This CIN is already in use" });
          }
        }
        return res.status(200).json({ message: "validation success" });
      } catch (error) {
        console.log(error);
        return res.status(500).json({
          message: "An error occurred while validating the user",
        });
      }
    }

    case "FACILITY_VALIDATION": {
      try {
        const { email, serialNumber } = payload;

        // Ensure both email and serialNumber are provided
        if (!email || !serialNumber) {
          return res.status(400).json({
            message: "Email and Serial Number are required for validation",
          });
        }

        // Combine both queries into one to reduce database calls
        const existingFacility = await Facility.findOne({
          $or: [{ email }, { serialNumber }],
        });

        // Check if facility with email or serialNumber already exists
        if (existingFacility) {
          if (existingFacility.email === email) {
            return res.status(400).json({
              message: "This email is already in use",
            });
          }
          if (existingFacility.serialNumber === serialNumber) {
            return res.status(400).json({
              message: "This serial number is already in use",
            });
          }
        }

        // If no existing facility, return success
        return res.status(200).json({ message: "Validation successful" });
      } catch (error) {
        console.error("Error validating facility:", error);
        return res.status(500).json({
          message: "An error occurred while validating the facility",
        });
      }
    }


    case "SUBJECT_CODE_VALIDATION": {
      const { code, scholarityConfigId } = payload;
      const existingSubject = await Subject.findOne({ code, scholarityConfigId });
      if (existingSubject) {
        return res.status(400).json({
          message: `Le code de la matière "${code}" existe déjà, merci de saisir un autre code !`,
        });
      }
      return res.status(200).json({ message: "validation success" });
    }

    default: {
      return res
        .status(400)
        .json({ message: `undefined validation type: ${type}` });
    }
  }
};


// we should be in sync with the database updates, this function helps in that...
const cacheUpdate = async (type, payloads) => {

  // guard: payloads must be an array
  if (!Array.isArray(payloads))
    throw new Error("payload must be an array with this format [ { key, value, oldKey, newKey }, {...}, {...} ] ");

  const line1 = "-".repeat(20) + `cache-old-state` + "-".repeat(20);
  console.log(line1);
  console.log(cache.data);
  console.log(cache.getStats());
  console.log("-".repeat(line1.length));
  switch (type) {
    case "ADD": {
      payloads.forEach((payload) => {
        const { key, value } = payload;
        if (key === undefined) throw new Error("cache adding error ----- key is undefined"); // guard
        cache.set(key, (value || true));
      });

      break;
    }

    case "DELETE": {
      payloads.forEach((payload) => {
        const { key } = payload;
        if (key === undefined) throw new Error("cache deletion error ----- key is undefined"); // guard
        cache.del(key);
      })
      break;
    }

    case "REPLACE": {
      payloads.forEach((payload) => {
        const { oldKey, newKey, value } = payload;
        if (oldKey === undefined || newKey === undefined) throw new Error("cache replace error --- oldKey or newKey is undefined"); // guard
        cache.del(oldKey);
        cache.set(newKey, (value || true));
      });
      break;
    }

    default: {
      throw new Error(`undefined operation type: ${type}`);
    }
  }
  const endLine = "-".repeat(20) + "cache-new-state" + "-".repeat(20);
  console.log(endLine);
  console.log(cache.data);
  console.log(cache.getStats());
  console.log("-".repeat(endLine.length));
};

const reCaching = () => {
  while (!init());
};


// extra validation layer...
setInterval(() => {
  console.log("-".repeat(20) + "PERIODIC RECACHING" + "-".repeat(20));
  reCaching();
}, reCacheAfter);

const cacheHas = (value) => cache.has(value);

module.exports = { inputValidation, cacheUpdate, reCaching, cacheHas };
