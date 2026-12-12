export const requestNotificationPermission = () => {
  if (window.Notification?.permission === "default") {
    window.Notification.requestPermission();
  }
};

export const showDesktopNotification = ({ title, body, tag, onClick }) => {
  if (window.Notification?.permission !== "granted") return;

  try {
    const popup = new window.Notification(title, { body, tag, icon: "/logo.svg" });
    popup.onclick = () => {
      window.focus();
      popup.close();
      onClick();
    };
  } catch (error) {
    console.error("Desktop notification error:", error);
  }
};
