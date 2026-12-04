import React, { createContext, useContext, useEffect, useState } from "react";
import { startSignalR, stopSignalR } from "../services/signalRService";

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    startSignalR((data) => {
      setNotifications((prev) => [data, ...prev]);
    });

    return () => {
      stopSignalR();
    };
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
