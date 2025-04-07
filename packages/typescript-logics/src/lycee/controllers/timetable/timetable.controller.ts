import { Request, Response } from "express";
import { ClasseLycee } from "../../models/classe.model";
import { MainPlanningModel } from "../../models/mainplanning.model";
import TimetableConfigLycee from "../../models/timetable.config.model";
import { TimetableModel } from "../../models/timetable.model";
import { getAvailableRooms, processGeneratedSessions, TimetableGenerator } from "../Helper/timetableGenerator";

export const affectSessionsAutomatically = async (req: Request, res: Response) => {
  try {
    const { Mainsousperiode, timetableConfigId, dateDebut, dateFin, ScholarityConfigId, type } = req.body;

    const timetableConfig = await TimetableConfigLycee.findById(timetableConfigId);
    if (!timetableConfig)
      return res.status(400).json({ message: "Timetable config not found" });

    if (!Array.isArray(Mainsousperiode))
      return res.status(400).json({ message: "sousperiode must be an array" });

    const classList = await ClasseLycee.find({
      scholarityConfigId: ScholarityConfigId,
      "periode.sousPeriodeId": { $in: Mainsousperiode },
      Time: timetableConfig.isNightClasses ? "Soir" : "Jour",
    });

    const mainPlanning = new MainPlanningModel({ ScholarityConfigId, type });
    const savedMainPlanning = await mainPlanning.save();

    const timetableMap = new Map();
    classList.forEach((classModel) => {
      const filteredSousPeriodes = classModel.periode.filter(sp =>
        Mainsousperiode.includes(String(sp.sousPeriodeId))
      );
      if (filteredSousPeriodes.length > 0) {
        timetableMap.set(classModel._id.toString(), {
          class: classModel,
          periode: filteredSousPeriodes,
        });
      }
    });

    const timetableArray = [];
    for (const [_, { class: classModel, periode }] of timetableMap) {
      timetableArray.push(new TimetableModel({
        config: timetableConfig._id,
        sousPeriodeId: periode[0].sousPeriodeId,
        class: classModel._id,
        sessions: [],
        ScholarityConfigId,
        DateDebut: dateDebut,
        DateFin: dateFin,
        mainPlaning: savedMainPlanning._id,
      }));
    }

    const insertedTimeTables = await TimetableModel.insertMany(timetableArray);
    savedMainPlanning.TimeTables.push(...insertedTimeTables.map(t => t._id));
    await savedMainPlanning.save();

    timetableConfig.mainPlaning.push(savedMainPlanning._id);
    await timetableConfig.save();

    const timetableList = await TimetableModel.find({
      ScholarityConfigId,
      sousPeriodeId: { $in: Mainsousperiode },
      mainPlaning: savedMainPlanning._id,
    }).populate({
      path: "class",
      populate: {
        path: "periode",
        match: { sousPeriodeId: { $in: Mainsousperiode } },
        populate: {
          path: "teachings",
          populate: [
            { path: "subjectType", populate: { path: "subject" } },
            { path: "instructor", populate: { path: "planning" } },
          ],
        },
      },
    });

    const filteredTimetableList = timetableList.map(timetable => {
      const timetableObj = timetable.toObject();
      const filteredClass = { ...timetableObj.class };

      filteredClass.periode = filteredClass.periode?.map(sp => ({
        ...sp,
        teachings: sp.teachings || [],
      }))?.filter(sp => Mainsousperiode.includes(sp.sousPeriodeId.toString()));

      if (filteredClass.periode?.length > 0) {
        filteredClass.periode = [filteredClass.periode[0]];
      }

      return { ...timetableObj, class: filteredClass };
    });

    const salleList = await getAvailableRooms(filteredTimetableList);

    if (type !== "auto") {
      return res.status(201).json({ insertedTimeTables });
    }

    const timetableGenerator = new TimetableGenerator(filteredTimetableList, salleList, timetableConfig, savedMainPlanning);
    const result = timetableGenerator.generateSessions();

    result.message = result.success ? "Timetables created successfully" : "Timetables created with errors";
    await processGeneratedSessions(result.data, savedMainPlanning);

    delete result.data;
    return res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};