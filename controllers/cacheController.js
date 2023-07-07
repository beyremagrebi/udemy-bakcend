const NodeCache = require("node-cache");
const Enterprise = require("../models/Enterprise");
const User = require("../models/User");

/**
 * Whay this cache system ?
 * there is a lot of a MUST UNIQUE filed in our database documents ( example: emails, serial numbers .... )
 * it's better to fetch this values for a single time from the database and cache them in a HashMap data structure
 * to then benefint from it's constant lookup time complexity - O(1).
 * it's better then checking theme from the database every time we need...
 * WE MUST UPDATE THE CACHE WHEN WE UPDATE THE DATABASE... => WE SHOULD BE IN SYNC WITH THE DATABASE UPDATES
 */

const cache = new NodeCache();


const init = async () => {
  const enterprises = await Enterprise.find({}, { email: true, serialNumber: true });
  const users = await User.find({}, { email: true });

  let cacheFormat = [];
  enterprises.forEach(({ email, serialNumber }) => {
    if ( email !== undefined ) cacheFormat.push( { key: email, val: true } );
    if ( serialNumber !== undefined ) cacheFormat.push( { key: serialNumber, val: true } );
  });
  cache.mset(cacheFormat);
  
  cacheFormat = [];
  users.forEach(({ email }) => {
    if (email !== undefined) {
      cacheFormat.push({ key: email, val: true });
    }
  });
  cache.mset(cacheFormat);

  const startLine = "-".repeat(20) + "cache-initialization" + "-".repeat(20);
  console.log(startLine);
  console.log(cache.keys());
  console.log("-".repeat(startLine.length));
}

init();

// Enterprise.find({}, { email: true, serialNumber: true })
//   .then((enterprises) => {
//     const cacheFormat = [];
    
//   })
//   .catch((error) => {
//     console.log("enterprise caching failed : ", error.message);
//   });

// User.find({}, { email: true })
//   .then((users) => {
//     const cacheFormat = [];
//     users.forEach(({ email }) => {
//       if (email !== undefined) {
//         cacheFormat.push({ key: email, val: true });
//       }
//     });
//     cache.mset(cacheFormat);
//   })
//   .catch((error) => {
//     console.log("Users caching failed : ", error.message);
//   });

/**
 *
 * @param {*} req
 * @param {*} res
 * @param {*} next
 * this controller has a list of predefined types of validation
 * the validation process depend of the way we want our data be organized...
 */
const inputValidation = async (req, res, next) => {
  const { type, payload } = req.body;

  // guard
  if (type === undefined || payload === undefined) {
    return res.status(400).json({ message: "type or payload undefined" });
  }

  switch (type) {
    case "ENTERPRISE_VALIDATION": {
      console.log("ENTERPRISE_VALIDATION");
      console.log(payload);
      const { email, serialNumber } = payload;
      if (cache.has(email) || cache.has(serialNumber)) {
        return res
          .status(400)
          .json({
            message: "field with false flag are invalid",
            email: !cache.has(email),
            serialNumber: !cache.has(serialNumber),
          });
      }
      return res.status(200).json({ message: "validation success" });
      break;
    }

    case "USER_VALIDATION": {
      const { email } = payload;
      if(cache.has(email)){
        return res.status(400).json({
          message:"field with false flag are invalid",
          email: !cache.has(email),
        })
      }
      return res.status(200).json({ message: "validation success" });
      break; 
    }

    default: {
      console.log("INVALID_TYPE_VALIDATION");
      return res
        .status(400)
        .json({ message: `undefined validation type: ${type}` });
      break;
    }
  }
};


// we should be in sync with the database updates, this function helps in that...
const cacheUpdate = async (type, payload) => {
  const { key, value, oldKey, newKey } = payload;
  
  const line1 = "-".repeat(20) + "cache-update-old-state" + "-".repeat(20);
  console.log(line1);
  console.log(cache.keys());
  console.log("-".repeat(line1.length));
  switch (type) {
    case "ADD": {
      if (key === undefined) throw new Error("cache adding error ----- key is undefined"); // guard
      cache.set(key, value);
      break;
    }

    case "DELETE": {
      if (key === undefined) throw new Error("cache deletion error ----- key is undefined"); // guard
      cache.del(key);
      break;
    }

    case "REPLACE": {
      if (oldKey === undefined || newKey === undefined) throw new Error("cache replace error --- oldKey or new Key is undefined"); // guard
      cache.del(oldKey);
      cache.set(newKey, value);
      break;
    }

    default: {
      throw new Error(`undefined operation type: ${type}`);
      break;
    }
  }
  console.log("-".repeat(20), "cache-update-new-state", "-".repeat(20));
  console.log(cache.keys());
  console.log("-".repeat(line1.length));
};

const reCaching = () => {
  init();
};


module.exports = { inputValidation, cacheUpdate, reCaching };
