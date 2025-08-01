import { getAdmin } from "./notification";


interface NotificationData {
  chatId: string | number;
  [key: string]: any;
}

export async function sendNotif(
  title: string,
  body: string,
  channelId: string,
  fcmToken: string | undefined | null,
  imageUrl: string | undefined | null,
  data: NotificationData | string | number
): Promise<void> {
  try {
    const admin = getAdmin();

    if (!fcmToken || typeof fcmToken !== 'string' || fcmToken.trim().length === 0) {
      return;
    }

    const serverUrl = process.env.SERVER_URL ?? '';
    const formattedServerUrl = serverUrl.endsWith('/') ? serverUrl : serverUrl + '/';
    const image = imageUrl ? formattedServerUrl + imageUrl : undefined;

    const message:any = {
      android: {
        notification: {
          channelId: channelId,
          ...(image ? { imageUrl: image } : {}),
        },
        data: {
          chatId: String(data),
        },
      },
      notification: {
        title,
        body,
      },
      token: fcmToken,
    };

    try {
      await admin.messaging().send(message);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  } catch (e) {
    console.error('Error in sendNotif:', e);
  }
}
