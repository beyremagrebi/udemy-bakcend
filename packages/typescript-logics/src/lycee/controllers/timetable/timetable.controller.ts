import { Request, Response } from "express";
import { Types } from "mongoose";
import { ClasseLycee } from "../../models/classe.model";
import { MainPlanningModel } from "../../models/mainplanning.model";
import TimetableConfigLycee from "../../models/timetable.config.model";
import { TimetableModel } from "../../models/timetable.model";
import { TimetableConfigGlolbal } from "../../../types/timetableConfig";
import { getAvailableRooms, processGeneratedSessions } from "../Helper/timetableHelper";
import timetableGenerator from "../Helper/timetableGenerator";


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


export const affectSessionsAutomatically = async (req: AffectSessionsRequest, res: Response) => {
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

    // 2. Get Class List
    const classList = await ClasseLycee.find({
      scholarityConfigId: ScholarityConfigId,
      periode: { $in: periode.map(id => new Types.ObjectId(id)) },
      Time: timetableConfig.isNightClasses ? "Soir" : "Jour",
    });

    // 3. Save Main Planning
    const mainPlanning = new MainPlanningModel({ ScholarityConfigId, type });
    const savedMainPlanning = await mainPlanning.save();

    // 4. Map Classes to Periods
    const timetableMap = new Map<string, { class: typeof classList[number]; periode: any[] }>();

    classList.forEach((classModel) => {
      const filteredPeriode = classModel.periode.filter(sp =>
        periode.includes(String(sp?.periode?._id ?? sp?.sousPeriodeId))
      );
      if (filteredPeriode.length > 0) {
        timetableMap.set(classModel._id.toString(), {
          class: classModel,
          periode: filteredPeriode,
        });
      }
    });

    // 5. Create Empty Timetables
    const timetableArray = Array.from(timetableMap.values()).map(({ class: classModel, periode }) => {
      return new TimetableModel({
        config: timetableConfig._id,
        sousPeriodeId: periode[0].sousPeriodeId,
        class: classModel._id,
        sessions: [],
        ScholarityConfigId,
        DateDebut: dateDebut,
        DateFin: dateFin,
        mainPlaning: savedMainPlanning._id,
      });
    });

    const insertedTimeTables = await TimetableModel.insertMany(timetableArray);

    // 6. Update Planning & Config
    savedMainPlanning.TimeTables.push(...insertedTimeTables.map(t => t._id));
    await savedMainPlanning.save();

    if (!timetableConfig.MainPlanning) {
      timetableConfig.MainPlanning = [];
    }
    
    // Push the new MainPlanning ID into the array
    timetableConfig.MainPlanning.push(savedMainPlanning._id);
    
    // Save the updated timetableConfig document
    await timetableConfig.save();

    // 7. Populate all required Timetables
    const timetableList = await TimetableModel.find({
      ScholarityConfigId,
      sousPeriodeId: { $in: periode },
      mainPlaning: savedMainPlanning._id,
    }).populate({
      path: "class",
      populate: {
        path: "periode",
        match: { sousPeriodeId: { $in: periode } },
        populate: {
          path: "teachings",
          populate: [
            { path: "subjectType", populate: { path: "subject" } },
            { path: "instructor", populate: { path: "planning" } },
          ],
        },
      },
    });

    // 8. Filter the timetable data
    const filteredTimetableList = timetableList.map(timetable => {
      const timetableObj = timetable.toObject();
      const filteredClass = { ...timetableObj.class };

      filteredClass.periode = filteredClass.periode
        ?.map(sp => ({
          ...sp,
          teachings: sp.teachings || [],
        }))
        ?.filter(sp => periode.includes(sp.sousPeriodeId.toString()));

      if (filteredClass.periode?.length > 0) {
        filteredClass.periode = [filteredClass.periode[0]];
      }

      return { ...timetableObj, class: filteredClass };
    });

    // 9. Get available rooms
    const salleList = await getAvailableRooms(filteredTimetableList);

    // 10. Stop here if not auto mode
    if (type !== "auto") {
      return res.status(201).json({ insertedTimeTables });
    }

    // 11. Run generator
    const timetableGeneratorr = new timetableGenerator(
      filteredTimetableList,
      salleList,
      timetableConfig,
      savedMainPlanning
    );

    const result = timetableGenerator.generateSessions();
    result.message = result.success
      ? "Timetables created successfully"
      : "Timetables created with errors";

    await processGeneratedSessions(result.data, savedMainPlanning);

    delete result.data;
    return res.status(result.success ? 200 : 400).json(result);

  } catch (error: any) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};
