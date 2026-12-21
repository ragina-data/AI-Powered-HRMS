
import { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";

import {
  createConversation,
  getConversations,
  getConversation,
  connectToAssistantWebSocket,
  sendWebSocketMessage,
  rejectToolExecution,
  confirmToolExecution,
} from "./chatService";

import "../../styles/Chat.css";

import {
  formatDate,
  formatMessageDates,
} from "../../utils/dateFormatter";

function Chat() {
  const [conversationId, setConversationId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pendingConfirmations, setPendingConfirmations] = useState([]);
  const [rejectingExecutionId, setRejectingExecutionId] = useState(null);

  const socketRef = useRef(null);

  const accessToken = useSelector(
    (state) => state.auth.accessToken
  );

  // --------------------------------------------------
  // LOAD CONVERSATIONS
  // --------------------------------------------------

  const loadConversations = async () => {
    try {
      setLoadingConversations(true);

      const data = await getConversations();

      setConversations(data);
    } catch (err) {
      console.error("Unable to load conversations:", err);
      setError("Unable to load conversation history.");
    } finally {
      setLoadingConversations(false);
    }
  };

  useEffect(() => {
    loadConversations();

    return () => {
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, []);

  // --------------------------------------------------
  // SELECT CONVERSATION
  // --------------------------------------------------

  const handleSelectConversation = async (id) => {
    try {
      setLoading(true);
      setError("");
      setPendingConfirmations([]);

      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }

      const data = await getConversation(id);

      setConversationId(data.conversation_id);

      setMessages(
        data.messages.map((message) => ({
          sender: message.sender_type,
          content: message.content,
          created_at: message.created_at,
        }))
      );
    } catch (err) {
      console.error("Unable to load conversation:", err);
      setError("Unable to open this conversation.");
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // NEW CHAT
  // --------------------------------------------------

  const handleNewChat = () => {
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }

    setConversationId(null);
    setMessages([]);
    setPendingConfirmations([]);
    setInput("");
    setError("");
    setLoading(false);
  };

  // --------------------------------------------------
  // HANDLE ASSISTANT RESPONSE
  // --------------------------------------------------

  const handleAssistantResponse = (data) => {
    console.log("AI Assistant response:", data);

    if (data.error) {
      setError(data.error);
      setLoading(false);
      return;
    }

    if (data.assistant_message?.content) {
      setMessages((previousMessages) => [
        ...previousMessages,
        {
          sender: "assistant",
          content: data.assistant_message.content,
        },
      ]);
    }

    // Prevent duplicate confirmation cards.
    setPendingConfirmations((previous) => {
      const combined = [
        ...previous,
        ...(data.pending_confirmations || []),
      ];

      return [
        ...new Map(
          combined.map((item) => [
            item.execution_id,
            item,
          ])
        ).values(),
      ];
    });

    setLoading(false);
  };

  // --------------------------------------------------
  // REJECT TOOL EXECUTION
  // --------------------------------------------------

  const handleReject = async (executionId) => {
    try {
      setRejectingExecutionId(executionId);
      setError("");

      const result = await rejectToolExecution(
        conversationId,
        executionId
      );

      if (!result.success) {
        throw new Error(
          result.error || "Unable to reject request."
        );
      }

      setPendingConfirmations((previous) =>
        previous.filter(
          (item) => item.execution_id !== executionId
        )
      );

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          sender: "assistant",
          content:
            result.message || "The operation was rejected.",
        },
      ]);
    } catch (err) {
      setError(
        err.message || "Unable to reject request."
      );
    } finally {
      setRejectingExecutionId(null);
    }
  };

  // --------------------------------------------------
  // CONFIRM TOOL EXECUTION
  // --------------------------------------------------

  const handleConfirm = async (executionId) => {
    try {
      setRejectingExecutionId(executionId);
      setError("");

      const result = await confirmToolExecution(
        conversationId,
        executionId
      );

      if (!result.success) {
        throw new Error(
          result.error || "Unable to confirm request."
        );
      }

      setPendingConfirmations((previous) =>
        previous.filter(
          (item) => item.execution_id !== executionId
        )
      );

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          sender: "assistant",
          content:
            "Your request has been processed successfully.",
        },
      ]);
    } catch (err) {
    const errorMessage =
      err.message || "Unable to confirm request.";

    setPendingConfirmations((previous) =>
      previous.filter(
        (item) => item.execution_id !== executionId
      )
    );

    setMessages((previousMessages) => [
      ...previousMessages,
      {
        sender: "assistant",
        content: errorMessage,
      },
    ]);
  } finally {
      setRejectingExecutionId(null);
    }
  };

  // --------------------------------------------------
  // SEND MESSAGE
  // --------------------------------------------------

  const handleSend = async (e) => {
    e.preventDefault();

    const message = input.trim();

    if (!message || loading) return;

    setLoading(true);
    setError("");

    try {
      let currentConversationId = conversationId;

      if (!currentConversationId) {
        const conversation = await createConversation(
          message.slice(0, 50)
        );

        currentConversationId = conversation.conversation_id;

        setConversationId(currentConversationId);
      }

      if (
        !socketRef.current ||
        socketRef.current.readyState !== WebSocket.OPEN
      ) {
        socketRef.current = await connectToAssistantWebSocket(
          accessToken,
          currentConversationId,
          handleAssistantResponse
        );
      }

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          sender: "user",
          content: message,
        },
      ]);

      sendWebSocketMessage(
        socketRef.current,
        message
      );

      setInput("");
    } catch (err) {
      setError(
        err.message ||
          "Unable to communicate with AI Assistant."
      );

      setLoading(false);
    }
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="chat-layout">

      {/* LEFT SIDEBAR */}

      <aside className="chat-sidebar">

        <div className="chat-sidebar-header">
          <strong>AI HR Assistant</strong>
        </div>

        <button
          className="new-chat-button"
          onClick={handleNewChat}
        >
          + New Chat
        </button>

        <h4>Recent Conversations</h4>

        <div className="conversation-list">

          {loadingConversations && (
            <p>Loading conversations...</p>
          )}

          {!loadingConversations &&
            conversations.length === 0 && (
              <p>No conversations yet.</p>
            )}

          {conversations.map((conversation) => (
            <div
              key={conversation.conversation_id}
              className={`conversation-item ${
                conversationId === conversation.conversation_id
                  ? "active"
                  : ""
              }`}
              onClick={() =>
                handleSelectConversation(
                  conversation.conversation_id
                )
              }
            >
              <div className="conversation-title">
                {conversation.title || "New conversation"}
              </div>

              <div className="conversation-date">
                {formatDate(conversation.last_message_at)}
              </div>
            </div>
          ))}

        </div>
      </aside>

      {/* RIGHT CHAT AREA */}

      <main className="chat-main">

        <div className="chat-header">

          <h2>
            {conversationId
              ? conversations.find(
                  (item) =>
                    item.conversation_id === conversationId
                )?.title || "AI HR Assistant"
              : "AI HR Assistant"}
          </h2>

          <p>
            Ask questions about HR policies, leave, and employee services.
          </p>

        </div>

        <div className="chat-messages">

          {/* CHAT MESSAGES */}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`chat-message ${
                message.sender === "user"
                  ? "user"
                  : "assistant"
              }`}
            >
              <div>
                <strong>
                  {message.sender === "user"
                    ? "You"
                    : "AI Assistant"}
                </strong>
              </div>

              <div className="chat-message-content">
                {formatMessageDates(message.content)}
              </div>
            </div>
          ))}

          {/* PENDING CONFIRMATIONS */}

          {pendingConfirmations.map((item) => (
            <div
              key={item.execution_id}
              className="pending-confirmation"
            >
              <p>
                Pending confirmation: {item.tool_name}
              </p>

              <button
                onClick={() =>
                  handleConfirm(item.execution_id)
                }
                disabled={
                  rejectingExecutionId === item.execution_id
                }
              >
                Confirm
              </button>

              <button
                onClick={() =>
                  handleReject(item.execution_id)
                }
                disabled={
                  rejectingExecutionId === item.execution_id
                }
              >
                Reject
              </button>
            </div>
          ))}

          {loading && (
            <p>AI Assistant is thinking...</p>
          )}

          {error && (
            <p className="chat-error">
              {error}
            </p>
          )}

        </div>

        {/* MESSAGE INPUT */}

        <div className="chat-input-area">

          <form
            onSubmit={handleSend}
            className="chat-form"
          >

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message AI HR Assistant..."
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
            >
              {loading ? "Sending..." : "Send"}
            </button>

          </form>

        </div>

      </main>
    </div>
  );
}

export default Chat;
