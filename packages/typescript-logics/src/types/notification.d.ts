declare module 'square/global/models/Notification' {
    import { Document, Schema, Model, Types } from 'mongoose';

    type NotificationType = 
        | 'invitation' 
        | 'comment' 
        | 'react' 
        | 'chat' 
        | 'meet'
        | 'Lesson'
        | 'Assignment'
        | 'Quiz'
        | 'Exam'
        | 'Event'
        | 'Notification';

    type NotificationStatus = 'read' | 'unread';

    interface INotification extends Document {
        userId: Types.ObjectId;
        fromUser: Types.ObjectId;
        title: string;
        body: string;
        screen: string;
        image?: string;
        status: NotificationStatus;
        type: NotificationType;
        createdAt: Date;
        updatedAt: Date;
    }

    const NotificationSchema: Schema<INotification>;
    const NotificationModel: Model<INotification>;

    export { 
        INotification, 
        NotificationSchema, 
        NotificationModel,
        NotificationType,
        NotificationStatus
    };
}