// utils/sendPush.js

const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const sendPushNotification = async (expoPushToken, title, body) => {
  if (!expoPushToken) return;

  await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      to: expoPushToken,  
      sound: "default",
      title,
      body,
    }),
  });
};

module.exports = { sendPushNotification };
