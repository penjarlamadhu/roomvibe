
const MessageBubble = ({ message, currentUserId }) => {
  const senderId =
    typeof message.sender === "object"
      ? message.sender?._id
      : message.sender;

  const isOwnMessage = senderId === currentUserId;

  const time = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div className={`flex mb-4 ${isOwnMessage ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] px-4 py-3 rounded-2xl ${
          isOwnMessage
            ? "bg-indigo-600 text-white rounded-br-sm"
            : "bg-gray-100 text-gray-900 rounded-bl-sm"
        }`}
      >
        <p className="text-sm whitespace-pre-wrap break-words">
          {message.content}
        </p>

        <div className={`text-[10px] text-right mt-1 ${
          isOwnMessage ? "text-indigo-100" : "text-gray-500"
        }`}>
          {time}
          {isOwnMessage && (
            <span className="ml-1">
              {message.readBy?.length > 1 ? "✓✓" : "✓"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
