
import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";

import MessageBubble from "./MessageBubble";

const ChatWindow = ({
  socket,
  conversation,
  currentUserId,
  initialMessages = [],
}) => {
  const [messages, setMessages] = useState(initialMessages);
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [connected, setConnected] = useState(Boolean(socket?.connected));

  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);
  const isTypingRef = useRef(false);

  const conversationId = conversation?._id;

  useEffect(() => {
    setMessages(initialMessages);
  }, [conversationId, initialMessages]);

  useEffect(() => {
    if (!socket || !conversationId) return;

    const handleConnect = () => setConnected(true);
    const handleDisconnect = () => setConnected(false);

    const handleNewMessage = (newMessage) => {
      if (newMessage.conversation?.toString() !== conversationId.toString()) {
        return;
      }

      setMessages((previous) => {
        if (previous.some((item) => item._id === newMessage._id)) {
          return previous;
        }

        return [...previous, newMessage];
      });

      const senderId =
        typeof newMessage.sender === "object"
          ? newMessage.sender?._id
          : newMessage.sender;

      if (senderId?.toString() !== currentUserId?.toString()) {
        socket.emit("message:read", {
          conversationId,
          messageId: newMessage._id,
        });
      }
    };

    const handleTyping = (data) => {
      if (data.conversationId?.toString() === conversationId.toString()) {
        setIsTyping(
          data.userId?.toString() !== currentUserId?.toString() &&
          data.isTyping
        );
      }
    };

    const handleReadUpdate = (data) => {
      if (data.conversationId?.toString() !== conversationId.toString()) return;

      setMessages((previous) =>
        previous.map((item) =>
          item._id === data.messageId
            ? {
                ...item,
                readBy: [...new Set([...(item.readBy || []), data.readBy])],
              }
            : item
        )
      );
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("message:new", handleNewMessage);
    socket.on("typing:update", handleTyping);
    socket.on("message:read-update", handleReadUpdate);

    if (socket.connected) {
      socket.emit("conversation:join", conversationId, (response) => {
        if (!response?.success) {
          console.error("Conversation access denied.");
        }
      });
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("message:new", handleNewMessage);
      socket.off("typing:update", handleTyping);
      socket.off("message:read-update", handleReadUpdate);

      if (socket.connected) {
        socket.emit("conversation:leave", conversationId);
      }

      clearTimeout(typingTimeout.current);
    };
  }, [socket, conversationId, currentUserId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = () => {
    const content = message.trim();

    if (!content || !socket?.connected || !conversationId) return;

    socket.emit(
      "message:send",
      { conversationId, content },
      (response) => {
        if (response?.success) {
          setMessage("");
          stopTyping();
        } else {
          console.error(response?.message || "Message could not be sent.");
        }
      }
    );
  };

  const stopTyping = () => {
    clearTimeout(typingTimeout.current);

    if (isTypingRef.current && socket?.connected) {
      socket.emit("typing:stop", conversationId);
      isTypingRef.current = false;
    }
  };

  const handleMessageChange = (value) => {
    setMessage(value);

    if (!socket?.connected) return;

    if (value.trim() && !isTypingRef.current) {
      socket.emit("typing:start", conversationId);
      isTypingRef.current = true;
    }

    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(stopTyping, 1000);
  };

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400">
        Select a conversation to start chatting.
      </div>
    );
  }

  const otherUser = conversation.participants?.find((participant) => {
    const id =
      typeof participant === "object" ? participant._id : participant;

    return id?.toString() !== currentUserId?.toString();
  });

  return (
    <div className="flex-1 flex flex-col bg-white min-w-0">

      <div className="p-4 border-b flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center font-semibold text-indigo-700">
          {otherUser?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <div>
          <h3 className="font-semibold text-gray-900">
            {otherUser?.name || "RoomVibe User"}
          </h3>

          <p className="text-xs text-gray-500">
            {connected ? "Connected" : "Reconnecting..."}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {messages.map((item) => (
          <MessageBubble
            key={item._id}
            message={item}
            currentUserId={currentUserId}
          />
        ))}

        {isTyping && (
          <p className="text-xs text-gray-400 mb-3">
            Typing...
          </p>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="p-4 border-t flex items-center gap-3">
        <input
          type="text"
          value={message}
          maxLength={5000}
          onChange={(e) => handleMessageChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Type a message..."
          className="flex-1 bg-gray-100 rounded-full px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
        />

        <button
          onClick={handleSend}
          disabled={!message.trim() || !connected}
          className="bg-indigo-600 text-white p-3 rounded-full hover:bg-indigo-700 disabled:opacity-40"
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;
