
const ChatSidebar = ({
  conversations = [],
  selectedConversationId,
  onSelectConversation,
  currentUserId,
}) => {
  return (
    <div className="w-full md:w-80 border-r bg-white h-full flex flex-col">

      <div className="p-5 border-b">
        <h2 className="text-xl font-bold text-gray-900">
          Messages
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Your RoomVibe conversations
        </p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <p className="text-center text-gray-400 text-sm p-6">
            No conversations yet.
          </p>
        ) : (
          conversations.map((conversation) => {
            const otherUser = conversation.participants?.find(
              (participant) => {
                const id =
                  typeof participant === "object"
                    ? participant._id
                    : participant;

                return id?.toString() !== currentUserId?.toString();
              }
            );

            const name =
              typeof otherUser === "object"
                ? otherUser?.name
                : "RoomVibe User";

            const isSelected =
              conversation._id === selectedConversationId;

            return (
              <button
                key={conversation._id}
                onClick={() => onSelectConversation(conversation)}
                className={`w-full flex items-center gap-3 p-4 text-left border-b hover:bg-gray-50 ${
                  isSelected ? "bg-indigo-50" : ""
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold shrink-0">
                  {name?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-gray-900 truncate">
                    {name}
                  </h3>

                  <p className="text-xs text-gray-500 truncate mt-1">
                    {conversation.lastMessage?.content || "Start a conversation"}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ChatSidebar;
