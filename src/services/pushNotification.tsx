import { PushNotifications } from "@capacitor/push-notifications";
import { Capacitor } from "@capacitor/core";

export const initPushNotifications = async () => {

  if (!Capacitor.isNativePlatform()) return;

  let permission = await PushNotifications.checkPermissions();

  if (permission.receive === "prompt") {
    permission = await PushNotifications.requestPermissions();
  }

  if (permission.receive !== "granted") {
    console.log("❌ Push permission denied");
    return;
  }

  await PushNotifications.register();

  // ✅ TOKEN
  PushNotifications.addListener("registration", token => {
    console.log("🔥 FCM TOKEN:", token.value);
  });

  // ✅ APP OPEN
  PushNotifications.addListener("pushNotificationReceived", notification => {
    console.log("📩 RECEIVED:", notification);
  });

  // ✅ CLICK
  PushNotifications.addListener(
    "pushNotificationActionPerformed",
    action => {
      console.log("👉 CLICKED:", action.notification);
    }
  );
};
