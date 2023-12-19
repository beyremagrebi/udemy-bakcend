const mongoose = require('mongoose');
const Licence = require('../../models/Licence');

const updateLicence = async (req, res, next) => {
  try {
    const id = req.params.id;
    
    // guard 00 - invalid mongodb id
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "id de la licence n'est pas valid" });
    }

    const licence = await Licence.findById(id);

    // guard 01 - unfounded licence
    if (!licence) {
      return res.status(400).json({ message: `Il n'y a pas une licence avec l'identifiant d'entreprise donné: ${id}`});
    }

    const { action, payload } = req.body;

    if (typeof action !== 'string') {
      return res.status(400).json({ message: `undefined action` });
    }

    if (typeof payload !== 'object') {
      return res.status(400).json({ message: `payload undefined or not an object` });
    }
    
    // guard02 logical equation
    const guard02 = (
      (!payload.hasOwnProperty('inMB') && !payload.hasOwnProperty('inGB'))
      || Object.keys(payload).length > 1
      || (payload.inMB && typeof payload.inMB !== 'number')
      || (payload.inGB && typeof payload.inGB !== 'number')
    );

    const guard04 = (!payload.hasOwnProperty('usersCount') || !Number.isInteger(payload.usersCount) || payload.usersCount <= 0);
    

    // pushing a new period stat, end interval guard
    const currUnixTime = Math.floor(Date.now() / 1000);
    const guard06 = (
      !payload.hasOwnProperty('startAt') || !payload.hasOwnProperty('endAt')
      || !Number.isInteger(payload.startAt) || !Number.isInteger(payload.endAt)
      || (payload.endAt < currUnixTime) || (payload.startAt < currUnixTime) || (payload.startAt >= payload.endAt)
    );

    

    const guard07 = (
      !payload.hasOwnProperty('index') ||
      (!payload.hasOwnProperty('startAt') && !payload.hasOwnProperty('endAt')) ||
      (payload.hasOwnProperty('startAt') && (payload.startAt < currUnixTime)) ||
      (payload.hasOwnProperty('endAt') && (payload.endAt < currUnixTime)) ||
      (payload.hasOwnProperty('startAt') && payload.hasOwnProperty('endAt') && (payload.startAt > payload.endAt))
    );

    
    // --------------------------------------------------------------------------ACTIONS-SWITCHER
    if (action === 'INC_STORAGE') {
      if (guard02) {
        return res.status(400).json({ message: `INC_STORAGE action require one and only one of those fields 'inMB': positive integer, 'inGB': positive integer ` });
      }

      const [key, value] = Object.entries(payload)[0];

      // guard02.01
      if (value <= 0) return  res.status(400).json({ message: `value should be strictly positive ${value}`});

      licence.remainingDataSizeMb += megaByteConverter[key](value);


    } else if (action === 'DEC_STORAGE') {
      if (guard02) {
        return res.status(400).json({ message: `DEC_STORAGE action require one and only one of those fields 'inMB': positive integer, 'inGB': positive integer ` });
      }

      let [key, value] = Object.entries(payload)[0];
      // guard02.01
      if (value <= 0) return  res.status(400).json({ message: `value should be strictly positive ${value}`});

      value = megaByteConverter[key](value);

      // guard03
      if (value > licence.remainingDataSizeMb) return res.status(400).json({ message: `storage decrementation process failed, the only remaining data size in mega bytes is ${licence.remainingDataSizeMb} and you want to decrement ${value} MB`});

      licence.remainingDataSizeMb -= value;

    } else if (action === 'INC_USERS') {
      if (guard04) return res.status(400).json({ message: `INC_USERS action require a payload that contain a field named 'usersCount' that contain a positive integer` });
      licence.remainingUser += payload.usersCount;

    } else if (action === 'DEC_USERS') {
      if (guard04) return res.status(400).json({ message: `DEC_USERS action require a payload that contain a field named 'usersCount' that contain a positive integer` });

      // guard05
      if (payload.usersCount > licence.remainingUser) return res.status(400).json({ message: `users decrementation process failed, the only remaining users ${licence.remainingUser} and you want to decrement ${payload.usersCount}`});
      licence.remainingUser -= payload.usersCount;

    } else if (action === 'SET_NEW_PERIOD') {
      
      if (guard06) {
        return res.status(400).json({
          message: `SET_NEW_PERIOD action require a payload that contain two field 'startAt' future unix timestamp in second 'endAt' future unix timestamp in second current current unix timestamp in second ${currUnixTime}, startAt should be less then endAt.`
        });
      }

      let activePeriods = [...licence._doc.activePeriods];

      const newInterval = { startAt: payload.startAt, endAt: payload.endAt };
      let isIntInserted = false;

      if (activePeriods.length === 0 || activePeriods[activePeriods.length - 1].endAt <= newInterval.startAt) {
        activePeriods.push(newInterval);
        isIntInserted = true;
      } else if (newInterval.endAt <= activePeriods[0].startAt) {
        activePeriods.unshift(newInterval);
        isIntInserted = true;
      } else {
        for (let i = 1; i < activePeriods.length; i += 1) {
          if (activePeriods[i-1].endAt <= newInterval.startAt && newInterval.endAt <= activePeriods[i].startAt) {
            activePeriods = [...activePeriods.slice(0, i), newInterval, ...activePeriods.slice(i)];
            isIntInserted = true;
            break;
          }
        }
      }

      if (!isIntInserted) {
        const availablePeriods = [];
    
        for (let i = 1; i < activePeriods.length; i += 1) {
          const spot = [activePeriods[i-1].endAt, activePeriods[i].startAt];
          if (spot[1] <= Math.floor(Date.now()/1000) || spot[0] === spot[1]) continue;
          
          availablePeriods.push(`(P${availablePeriods.length+1}) De : [${Math.max(Math.floor(Date.now()/1000), activePeriods[i-1].endAt)} unix_sec ${new Date(Math.max(Math.floor(Date.now()/1000), activePeriods[i-1].endAt) * 1000)}] jusqu'a [${activePeriods[i].startAt} unix_sec ${new Date(activePeriods[i].startAt * 1000)}] `);
        }

        if (activePeriods.length > 0) {
          availablePeriods.push(`(P${availablePeriods.length+1}) De : [${Math.max(Math.floor(Date.now()/1000), activePeriods[activePeriods.length - 1].endAt)} unix_sec ${new Date(Math.max(Math.floor(Date.now()/1000), activePeriods[activePeriods.length - 1].endAt) * 1000)}] jusqu'a [l'infini]`);
        }

        return res.status(400).json({ message: `SET_NEW_PERIOD the sent period interval is invalid, available spots you can chose from the list of the available periods`, availablePeriods });
      }
      
      licence.activePeriods = activePeriods;

    } else if (action === 'ALTER_PERIOD') {
      if (guard07) {
        return res.status(400).json({
          message: `ALTER_PERIOD action require a payload that contain field 'index' represent the index of the period (it must be in bounds), 'startAt' or 'endAt' new unix timestamps in the future expressed in second, current unix timestamp in second ${currUnixTime}, startAt should be less then endAt.`
        });
      }
      const { index, startAt, endAt } = req.body.payload;

      // guard07.01 out of bound error
      if (index < 0 || licence.activePeriods.length <= index) return res.status(400).json({ message: `index(${index}) out of bounds` });

      // guard07.02 new startAt overlapped with the endAt of the previous period
      if (startAt && (0 < index) && (startAt < licence.activePeriods[index-1].endAt)) {
        return res.status(400).json({ message: `new startAt of periods with index(${index}) overlapped with the previous period with index (${index-1}) [startAt: ${licence.activePeriods[index-1].startAt}, endAt: ${licence.activePeriods[index-1].endAt}]` })
      }
      // guard07.03 new endAt cros the startAt of the next period
      if (endAt && (index < licence.activePeriods.length - 2) && (licence.activePeriods[index+1].startAt < endAt)) {
        return res.status(400).json({ message: `new endAt of periods with index(${index}) overlapped with the next period with index (${index+1}) [startAt: ${licence.activePeriods[index+1].startAt}, endAt: ${licence.activePeriods[index+1].endAt}]` })
      }

      if (startAt === endAt) {
        licence.activePeriods = [...licence._doc.activePeriods.slice(0, index), ...licence._doc.activePeriods.slice(index+1)];
      } else {
        if (startAt) licence.activePeriods[index].startAt = startAt;
        if (endAt) licence.activePeriods[index].endAt = endAt;
      }

    } else if (action === 'SUPPORT') {
      // guard08
      if (!payload.hasOwnProperty('setSupport') || typeof payload.setSupport !== 'boolean') {
        return res.status(400).json({ message: `SUPPORT action require a payload that contain a field named setSupport that hold a boolean value(true or false)` });
      }

      licence.support = payload.setSupport;
    } else {
      return res.status(400).json({ message: `undefined action type ${action}` });
    }


    const updated = await licence.save();
    return res.status(200).json({ message: 'Mise à jour de la licence réussie.', updated });
    
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};



const megaByteConverter = {
  'inMB': size => size,
  'inGB': size => size * 1024,
}

module.exports = { updateLicence };