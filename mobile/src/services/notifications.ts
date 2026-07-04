import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  } as any),
});

export const notifications = {
  requestPermissions: async (): Promise<boolean> => {
    if (Platform.OS === 'web') return false;
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      console.warn('Failed to get push token for local notifications!');
      return false;
    }
    
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('solo-leveling-alerts', {
        name: 'System Alerts',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#00ffff',
      });
    }
    
    return true;
  },

  scheduleDailyQuestReminder: async () => {
    // Schedule a reminder every day at 9:00 AM
    await Notifications.cancelAllScheduledNotificationsAsync();
    
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "SYSTEM ALERT: Daily Quest Reset",
        body: "A new set of daily quests has been generated. Complete them to maintain your streak!",
        sound: true,
      } as any,
      trigger: {
        hour: 9,
        minute: 0,
        repeats: true,
        channelId: 'solo-leveling-alerts',
      } as any,
    });
  },

  scheduleWorkoutReminder: async () => {
    // Schedule a reminder at 6:00 PM for workouts
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "TRAINING NOTICE: Time to Level Up",
        body: "Begin your daily physical routine now or face penalties. Level-wise workout awaits.",
        sound: true,
      } as any,
      trigger: {
        hour: 18,
        minute: 0,
        repeats: true,
        channelId: 'solo-leveling-alerts',
      } as any,
    });
  },

  sendInstantNotification: async (title: string, body: string) => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
      } as any,
      trigger: {
        seconds: 1,
        channelId: 'solo-leveling-alerts',
      } as any,
    });
  },
};
