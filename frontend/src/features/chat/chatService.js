
import api from "../../services/api";

// Create a new AI conversation
export const createConversation = async (title) => {
  const response = await api.post("/ai/conversations", { title });
  return response.data;
};

// Get the current user's conversations
export const getConversations = async () => {
  const response = await api.get("/ai/conversations", {
    params: {
      status: "active",
      limit: 100,
    },
  });
  return response.data;
};

// Get one conversation with its message history
export const getConversation = async (conversationId) => {
  const response = await api.get(
    `/ai/conversations/${conversationId}`
  );
  return response.data;
};

// Send a message to the AI Assistant
export const sendMessage = async (conversationId, message) => {
  const response = await api.post("/ai/chat", {
    conversation_id: conversationId,
    message,
  });
  return response.data;
};

// Connect to the AI Assistant WebSocket
export const connectToAssistantWebSocket = (
  accessToken,
  conversationId,
  onMessage
) => {
  return new Promise((resolve, reject) => {
    const apiUrl =
      import.meta.env.VITE_API_BASE_URL ||
      "http://localhost:8000/api/v1";

    const wsUrl = apiUrl
      .replace(/^https:/, "wss:")
      .replace(/^http:/, "ws:")
      .replace(/\/+$/, "")
      .replace(/\/api\/v1$/, "/api/v1/ai/ws");

    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      console.log("WebSocket opened. Sending authentication message.");

      socket.send(
        JSON.stringify({
          access_token: accessToken,
          conversation_id: conversationId,
        })
      );
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === "connected") {
        resolve(socket);
        return;
      }

      if (data.type === "response") {
        onMessage(data.data);
        return;
      }

      if (data.type === "error") {
        onMessage({ error: data.message });
      }
    };

    socket.onerror = () => {
      reject(new Error("WebSocket connection failed."));
    };

    socket.onclose = (event) => {
      console.log(
        "AI Assistant WebSocket disconnected.",
        event.code,
        event.reason
      );
    };
  });
};

// Send a WebSocket message
export const sendWebSocketMessage = (socket, message) => {
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    throw new Error("WebSocket connection is not open.");
  }

  socket.send(JSON.stringify({ message }));
};

// Reject a pending AI tool execution
export const rejectToolExecution = async (
  conversationId,
  executionId
) => {
  const response = await api.post(
    `/ai/conversations/${conversationId}/tool-executions/${executionId}/reject`
  );
  return response.data;
};

// Confirm a pending AI tool execution
export const confirmToolExecution = async (
  conversationId,
  executionId
) => {
  const response = await api.post(
    `/ai/conversations/${conversationId}/tool-executions/${executionId}/confirm`
  );
  return response.data;
};
