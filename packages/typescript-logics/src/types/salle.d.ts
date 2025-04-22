declare module 'square/lycee/models/PlanDetude/parametre/Salle' {
    import { Document, Schema, Model, Types } from 'mongoose';
  
     interface ISalleLycee extends Document {
      name: string;
      code: string;
      capacity?: number;
      typeSalle?: Types.ObjectId;
      bloc?: Types.ObjectId;
      scholarityConfigId?: Types.ObjectId;
    }
  
    export { ISalleLycee };
  }


  declare module 'square/College/models/PlanDetude/parametre/Salle' {
    import { Document, Schema, Model, Types } from 'mongoose';
  
     interface ISalleCollege extends Document {
      type: any;
      name: string;
      code: string;
      capacity?: number;
      typeSalle?: Types.ObjectId;
      bloc?: Types.ObjectId;
      scholarityConfigId?: Types.ObjectId;
    }
  
    export { ISalleCollege };
  }





