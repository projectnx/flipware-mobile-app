import * as signalR from "@microsoft/signalr";
import { BASE_URL } from "./api";

export type SignalRStatus = "connected" | "connecting" | "reconnecting" | "disconnected";

let connection: signalR.HubConnection | null = null;
let currentStatus: SignalRStatus = "disconnected";

// Listener registries
const notificationListeners = new Set<(data: any) => void>();
const jobProgressListeners = new Set<(event: any) => void>();
const agentLocationListeners = new Set<(event: any) => void>();
const reconnectedListeners = new Set<() => void>();
const statusListeners = new Set<(status: SignalRStatus) => void>();

const setStatus = (newStatus: SignalRStatus) => {
  currentStatus = newStatus;
  statusListeners.forEach((fn) => {
    try {
      fn(newStatus);
    } catch (e) {
      console.error("Error in statusListener:", e);
    }
  });
};

export const getSignalRStatus = (): SignalRStatus => currentStatus;
export const getSignalRConnection = (): signalR.HubConnection | null => connection;

/**
 * Subscribe to Day Planner: JobProgressChanged events
 * DTO includes EventId, JobId, status/progress timestamps
 */
export const onJobProgressChanged = (listener: (event: any) => void) => {
  jobProgressListeners.add(listener);
  return () => {
    jobProgressListeners.delete(listener);
  };
};

/**
 * Subscribe to Day Planner: AgentLocationChanged events
 * DTO includes agentId / assignedUserId, coordinates (latitude, longitude),
 * recordedAtUtc, nextStopJobId, estimatedArrivalUtc, and etaMethod
 */
export const onAgentLocationChanged = (listener: (event: any) => void) => {
  agentLocationListeners.add(listener);
  return () => {
    agentLocationListeners.delete(listener);
  };
};

/**
 * Subscribe to SignalR reconnect events
 * According to API integration guide: reload REST planner and live agent snapshots on reconnect
 */
export const onSignalRReconnected = (listener: () => void) => {
  reconnectedListeners.add(listener);
  return () => {
    reconnectedListeners.delete(listener);
  };
};

/**
 * Subscribe to live connection status changes (connected, connecting, reconnecting, disconnected)
 */
export const onSignalRStatusChanged = (listener: (status: SignalRStatus) => void) => {
  statusListeners.add(listener);
  listener(currentStatus);
  return () => {
    statusListeners.delete(listener);
  };
};

export const startSignalRConnection = async (
  token: string | Promise<string>,
  onNotification?: (data: any) => void
) => {
  if (onNotification) {
    notificationListeners.add(onNotification);
  }

  // If already connected, no need to reconnect
  if (connection && connection.state === signalR.HubConnectionState.Connected) {
    setStatus("connected");
    return connection;
  }

  // If currently in the process of connecting, return existing promise
  if (connection && connection.state === signalR.HubConnectionState.Connecting) {
    return connection;
  }

  const hubUrl = `${BASE_URL}/hubs/notifications`;
  console.log("🚀 Step 1: Starting SignalR connection to", hubUrl);

  try {
    setStatus("connecting");

    connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl, {
        accessTokenFactory: async () => {
          const t = typeof token === "function" ? await (token as any)() : await Promise.resolve(token);
          return t || localStorage.getItem("authToken") || localStorage.getItem("token") || "";
        },
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(signalR.LogLevel.Information)
      .build();

    console.log("✅ Step 2: HubConnection built");

    // 1. General notifications (ReceiveNotification)
    connection.on("ReceiveNotification", (payload) => {
      console.log("📨 SignalR ReceiveNotification:", payload);
      notificationListeners.forEach((fn) => {
        try {
          fn(payload);
        } catch (e) {
          console.error("Error in notificationListener:", e);
        }
      });
    });

    // 2. Day Planner: JobProgressChanged
    connection.on("JobProgressChanged", (event) => {
      console.log("⚡ SignalR JobProgressChanged:", event);
      jobProgressListeners.forEach((fn) => {
        try {
          fn(event);
        } catch (e) {
          console.error("Error in jobProgressListener:", e);
        }
      });
    });

    // 3. Day Planner: AgentLocationChanged
    connection.on("AgentLocationChanged", (event) => {
      console.log("📍 SignalR AgentLocationChanged:", event);
      agentLocationListeners.forEach((fn) => {
        try {
          fn(event);
        } catch (e) {
          console.error("Error in agentLocationListener:", e);
        }
      });
    });

    // 4. Automatic reconnection lifecycle
    connection.onreconnecting((error) => {
      console.warn("⚠️ SignalR Reconnecting...", error);
      setStatus("reconnecting");
    });

    connection.onreconnected((connectionId) => {
      console.log("✅ SignalR Reconnected. Connection ID:", connectionId);
      setStatus("connected");
      reconnectedListeners.forEach((fn) => {
        try {
          fn();
        } catch (e) {
          console.error("Error in reconnectedListener:", e);
        }
      });
    });

    connection.onclose((error) => {
      console.warn("🛑 SignalR Disconnected:", error);
      setStatus("disconnected");
    });

    console.log("🔌 Step 3: Starting SignalR connection...");
    await connection.start();
    console.log("✅ Step 4: SignalR connected successfully. ID:", connection.connectionId);
    setStatus("connected");
    return connection;
  } catch (err) {
    console.error("❌ SignalR connection failed:", err);
    setStatus("disconnected");
  }
};

export const stopSignalRConnection = async () => {
  if (!connection) return;
  try {
    await connection.stop();
    setStatus("disconnected");
    console.log("✅ SignalR stopped");
  } catch (err) {
    console.error("❌ Error while stopping SignalR:", err);
  }
};
