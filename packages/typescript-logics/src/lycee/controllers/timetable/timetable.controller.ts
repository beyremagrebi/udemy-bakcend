import { Request, Response } from "express";
import { Types } from "mongoose";
import { ClasseLycee } from "../../models/classe.model";
import { MainPlanningModel } from "../../models/mainplanning.model";
import TimetableConfigLycee from "../../models/timetable.config.model";
import { TimetableModel } from "../../models/timetable.model";
import { TimetableConfigGlolbal } from "../../../types/timetableConfig";
import { getAvailableRooms, processGeneratedSessions } from "../Helper/timetableHelper";
import timetableGenerator from "../Helper/timetableGenerator";
import { ISalleLycee } from "square/lycee/models/PlanDetude/parametre/Salle";
import { Iperiode } from "../../types/timetable.interface";

interface AffectSessionsRequest extends Request {
  body: {
    periode: string[]; 
    timetableConfigId: string;
    dateDebut: string;
    dateFin: string;
    ScholarityConfigId: string;
    type: "auto" | "manual";
  };
}


export const affectSessionsAutomaticallyLycee = async (req: AffectSessionsRequest, res: Response) => {
  try {
    const { periode, timetableConfigId, dateDebut, dateFin, ScholarityConfigId, type } = req.body;

    // 1. Get Config
    const timetableConfig = await TimetableConfigLycee.findById(timetableConfigId);
    if (!timetableConfig) {
      return res.status(400).json({ message: "Timetable config not found" });
    }

    if (!Array.isArray(periode)) {
      return res.status(400).json({ message: "periode must be an array" });
    }

    // Convert periode strings to ObjectIds for querying
    const periodeObjectIds = periode.map(id => new Types.ObjectId(id));

    // 2. Get Class List with populated periode
    const classList = await ClasseLycee.find({
      scholarityConfigId: ScholarityConfigId,
    })


    console.log(`Found ${classList.length} classes matching criteria`);

   

    // 3. Save Main Planning
    const mainPlanning = new MainPlanningModel({ ScholarityConfigId, type });
    const savedMainPlanning = await mainPlanning.save();

    // 4. Map Classes to Periods - FIXED VERSION
    const timetableMap = new Map<string, { class: typeof classList[number]; periode: Types.ObjectId[] }>();

    classList.forEach((classModel) => {
      let classPeriodeId;
    
      // Check if periode is populated (object with _id) or just an ID
      if (classModel.periode && typeof classModel.periode === 'object' && '_id' in classModel.periode) {
        classPeriodeId = classModel.periode._id;
      } else {
        classPeriodeId = classModel.periode;
      }
    
      // If it's still undefined, skip this class
      if (!classPeriodeId) return;
    
      // Now safely convert to string and compare
      if (periode.includes(classPeriodeId.toString())) {
        timetableMap.set(classModel.id.toString(), {
          class: classModel,
          periode: [new Types.ObjectId(classPeriodeId)]
        });
      }
    });

    console.log("Mapped timetables:", timetableMap.size);

    // 5. Create Empty Timetables
    const timetableArray = Array.from(timetableMap.values()).map(({ class: classModel }) => {
      return {
        config: timetableConfig._id,
        class: classModel._id,
        periode: periode, // Array of ObjectIds
        sessions: [],
        ScholarityConfigId,
        DateDebut: dateDebut,
        DateFin: dateFin,
        mainPlaning: savedMainPlanning._id,
        createdAt: new Date(),
        updatedAt: new Date()
      };
    });

    console.log("Timetables to create:", timetableArray);

    // Insert timetables
    const insertedTimeTables = await TimetableModel.insertMany(timetableArray);
    console.log(`Inserted ${insertedTimeTables.length} timetables`);
    // 6. Update Planning & Config
    savedMainPlanning.TimeTables.push(...insertedTimeTables.map(t => t._id));
    await savedMainPlanning.save();

    if (!timetableConfig.MainPlanning) {
      timetableConfig.MainPlanning = [];
    }
    
    timetableConfig.MainPlanning.push(savedMainPlanning._id);
    await timetableConfig.save();

    // 7. Populate all required Timetables
    const timetableList = await TimetableModel.find({
      ScholarityConfigId,
      mainPlaning: savedMainPlanning._id,
    })
    .populate({
      path: "class",
      populate: [
        {
          path: "periode",
        },
        {
          path: "teachings",
          populate: [
            { path: "subjectType", populate: { path: "subject" } },
            { path: "instructor", populate: { path: "planning" } },
          ],
        },
      ],
    })

    // 8. Filter the timetable data
    const filteredTimetableList = timetableList.map(timetable => {
      const timetableObj = timetable.toObject();
      const filteredClass = { ...timetableObj.class };

    
      

      return { ...timetableObj, class: filteredClass };
    });

    // 9. Get available rooms
    let salleList: any = await getAvailableRooms(filteredTimetableList);

    console.log("salleList",salleList)

    if (type !== "auto") {
      return res.status(201).json({ insertedTimeTables });
    }

    // 11. Run generator
    const timetableGeneratorr = new timetableGenerator(
      filteredTimetableList,
      salleList,
      timetableConfig as any,
      savedMainPlanning
    );
    

    const result = timetableGeneratorr.generateSessions();
            processGeneratedSessions(result.data, savedMainPlanning); 
    result.message = result.success
      ? "Timetables created successfully"
      : "Timetables created with errors";

   
      await processGeneratedSessions(result.data, savedMainPlanning);
   

    return res.status(result.success ? 200 : 400).json(result);

  } catch (error: any) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};
export const getByClass = async (req: Request, res: Response) => {
  TimetableModel.find({ class: req.query.class, validUntil: { $gte: new Date() } })
    .populate("class config")
    .populate("class")
    .then(function (timetable) {
      res.json(timetable)
    })
    .catch(function (err) {
      res.send(err)
    })
}

export const getMainPlanningByConfigId = async (req: Request, res: Response) => {
  const { configId } = req.params;


  try {
    const mainPlanning = await MainPlanningModel.find({
      ScholarityConfigId: configId,
    })
      .populate({
        path: "TimeTables",
        populate: [
          { path: "config" },
          { path: "class", select: "name" },
        ],
      })
      .populate({
        path: "revious",
        populate: {
          path: "userId",
          select: "_id",
        },
        select: "rate userId",
      });

    return res.status(200).json(mainPlanning);
  } catch (error: any) {
    console.error("Error in getMainPlanningByConfigId:", error);
    return res.status(500).json({ message: error.message });
  }
};