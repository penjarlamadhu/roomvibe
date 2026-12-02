
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MessageCircle, RefreshCw } from "lucide-react";

import useAuth from "../../hooks/useAuth";
import useSocket from "../../hooks/useSocket";

import ChatSidebar from "../../components/chat/ChatSidebar";
import ChatWindow from "../../components/chat/ChatWindow";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const Messages = () => {
  const { user, token } = useAuth();
  const { socket } = useSocket();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedConversationId = searchParams.get("conversationId");

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);

  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState("");

  // Load all conversations
  const fetchConversations = useCallback(async () => {
    if (!token) {
      setLoadingConversations(false);
      return;
    }

    try {
      setLoadingConversations(true);
      setError("");

      const response = await fetch(`${API_URL}/chat/conversations`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to load conversations."
        );
      }

      const data =
        result.conversations ||
        result.data?.conversations ||
        result.data ||
        [];

      setConversations(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load conversations.");
    } finally {
      setLoadingConversations(false);
    }
  }, [token]);

  // Load messages for selected conversation
  const fetchMessages = useCallback(async (conversationId) => {
    if (!conversationId || !token) return;

    try {
      setLoadingMessages(true);
      setError("");

      const response = await fetch(
        `${API_URL}/chat/${conversationId}/messages`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to load messages."
        );
      }

      const data =
        result.messages ||
        result.data?.messages ||
        result.data ||
        [];

      setMessages(Array.isArray(data) ? data : []);
    } catch (err) {
      setMessages([]);
      setError(err.message || "Failed to load messages.");
    } finally {
      setLoadingMessages(false);
    }
  }, [token]);

  // Initial conversations
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (!requestedConversationId) return;

    const conversation = conversations.find(
      (item) => item._id === requestedConversationId
    );

    if (conversation) {
      setSelectedConversation(conversation);
      setSearchParams({}, { replace: true });
    }
  }, [conversations, requestedConversationId, setSearchParams]);

  // Load messages when conversation changes
  useEffect(() => {
    if (selectedConversation?._id) {
      fetchMessages(selectedConversation._id);
    } else {
      setMessages([]);
    }
  }, [selectedConversation?._id, fetchMessages]);

  // Select conversation
  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);
  };

  // Update latest conversation after sending a message
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMessage) => {
      const conversationId =
        typeof newMessage.conversation === "object"
          ? newMessage.conversation?._id
          : newMessage.conversation;

      setConversations((previous) =>
        previous.map((conversation) =>
          conversation._id === conversationId
            ? {
                ...conversation,
                lastMessage: newMessage,
                lastMessageAt: newMessage.createdAt,
              }
            : conversation
        )
      );
    };

    socket.on("message:new", handleNewMessage);

    return () => {
      socket.off("message:new", handleNewMessage);
    };
  }, [socket]);

  const currentUserId = user?._id || user?.id;

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-120px)] min-h-[500px]">

      <div className="bg-white border rounded-2xl overflow-hidden h-full flex flex-col">

        {/* Page Header */}
        <div className="p-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
              <MessageCircle size={22} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Messages
              </h1>

              <p className="text-xs text-gray-500">
                Chat with your RoomVibe connections
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchConversations}
            disabled={loadingConversations}
            className="p-2 rounded-lg border hover:bg-gray-50 disabled:opacity-50"
            aria-label="Refresh conversations"
          >
            <RefreshCw
              size={18}
              className={loadingConversations ? "animate-spin" : ""}
            />
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mx-4 mt-3 bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Chat Layout */}
        <div className="flex flex-1 min-h-0">

          {/* Conversation Sidebar */}
          <div
            className={`w-full md:w-80 shrink-0 ${
              selectedConversation ? "hidden md:block" : "block"
            }`}
          >
            {loadingConversations ? (
              <div className="p-6 text-center text-gray-500 text-sm">
                Loading conversations...
              </div>
            ) : (
              <ChatSidebar
                conversations={conversations}
                selectedConversationId={selectedConversation?._id}
                onSelectConversation={handleSelectConversation}
                currentUserId={currentUserId}
              />
            )}
          </div>

          {/* Chat Window */}
          <div
            className={`flex-1 min-w-0 ${
              selectedConversation ? "block" : "hidden md:flex"
            }`}
          >
            {selectedConversation ? (
              <div className="w-full h-full flex flex-col">
                <button
                  type="button"
                  onClick={() => setSelectedConversation(null)}
                  className="md:hidden px-4 py-2 text-left text-sm text-indigo-600 border-b"
                >
                  ← Back to conversations
                </button>

                {loadingMessages ? (
                  <div className="flex-1 flex items-center justify-center text-gray-500">
                    Loading messages...
                  </div>
                ) : (
                  <ChatWindow
                    key={selectedConversation._id}
                    socket={socket}
                    conversation={selectedConversation}
                    currentUserId={currentUserId}
                    initialMessages={messages}
                  />
                )}
              </div>
            ) : (
              <div className="hidden md:flex flex-1 flex-col items-center justify-center text-center p-8">
                <div className="w-20 h-20 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <MessageCircle size={36} />
                </div>

                <h2 className="text-lg font-semibold text-gray-800 mt-5">
                  Welcome to RoomVibe Chat
                </h2>

                <p className="text-sm text-gray-500 mt-2 max-w-sm">
                  Select an accepted connection from the sidebar to start
                  chatting.
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Messages;
