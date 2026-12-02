
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, X, Clock, UserRound, RefreshCw } from "lucide-react";

import useAuth from "../../hooks/useAuth";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const Connections = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("received");
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");

  const fetchConnections = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [receivedResponse, sentResponse] = await Promise.all([
        fetch(`${API_URL}/connections/received`, { headers }),
        fetch(`${API_URL}/connections/sent`, { headers }),
      ]);

      const receivedResult = await receivedResponse.json();
      const sentResult = await sentResponse.json();

      if (!receivedResponse.ok || !sentResponse.ok) {
        throw new Error(
          receivedResult.message ||
          sentResult.message ||
          "Unable to load connection requests."
        );
      }

      const receivedData =
        receivedResult.requests ||
        receivedResult.data?.connections ||
        receivedResult.data?.requests ||
        receivedResult.data ||
        [];

      const sentData =
        sentResult.requests ||
        sentResult.data?.connections ||
        sentResult.data?.requests ||
        sentResult.data ||
        [];

      setReceivedRequests(
        Array.isArray(receivedData) ? receivedData : []
      );

      setSentRequests(
        Array.isArray(sentData) ? sentData : []
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  const handleAction = async (connectionId, action) => {
    try {
      setActionLoading(`${connectionId}-${action}`);
      setError("");

      const response = await fetch(
        `${API_URL}/connections/${connectionId}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Action failed.");
      }

      if (action === "accept") {
        const conversation =
          result.conversation || result.data?.conversation;

        if (!conversation?._id) {
          throw new Error(
            "The request was accepted, but its chat conversation could not be opened."
          );
        }

        navigate(`/chat?conversationId=${conversation._id}`);
        return;
      }

      await fetchConnections();
    } catch (err) {
      setError(err.message || "Unable to process request.");
    } finally {
      setActionLoading("");
    }
  };

  const getOtherUser = (connection) => {
    if (activeTab === "received") {
      return connection.sender;
    }

    return connection.receiver;
  };

  const getUserName = (connection) => {
    const user = getOtherUser(connection);

    return typeof user === "object"
      ? user?.name || "RoomVibe User"
      : "RoomVibe User";
  };

  const requests =
    activeTab === "received"
      ? receivedRequests
      : sentRequests;

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Connections
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage your roommate connection requests.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchConnections}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b">
        <button
          type="button"
          onClick={() => setActiveTab("received")}
          className={`px-5 py-3 text-sm font-medium border-b-2 ${
            activeTab === "received"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-gray-500"
          }`}
        >
          Received ({receivedRequests.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("sent")}
          className={`px-5 py-3 text-sm font-medium border-b-2 ${
            activeTab === "sent"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-gray-500"
          }`}
        >
          Sent ({sentRequests.length})
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="text-center py-16 text-gray-500">
          <RefreshCw className="animate-spin mx-auto mb-3" />
          Loading connections...
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-white border rounded-2xl p-12 text-center">
          <UserRound
            size={42}
            className="mx-auto text-gray-300 mb-4"
          />

          <h3 className="font-semibold text-gray-800">
            No {activeTab} requests
          </h3>

          <p className="text-sm text-gray-500 mt-2">
            {activeTab === "received"
              ? "You haven't received any connection requests yet."
              : "You haven't sent any connection requests yet."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {requests.map((connection) => {
            const user = getOtherUser(connection);
            const name = getUserName(connection);

            const image =
              typeof user === "object"
                ? user?.profileImage
                : null;

            const isPending = connection.status === "PENDING";

            return (
              <div
                key={connection._id}
                className="bg-white border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                {/* User information */}
                {image ? (
                  <img
                    src={image}
                    alt={name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <UserRound size={28} />
                  </div>
                )}

                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {name}
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    {typeof user === "object"
                      ? user?.occupation || "Occupation not specified"
                      : "RoomVibe member"}
                  </p>

                  {connection.listing?.title && (
                    <p className="mt-2 text-sm text-indigo-700">
                      Interested in: {connection.listing.title}
                    </p>
                  )}

                  <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                    <Clock size={13} />

                    {connection.createdAt
                      ? new Date(connection.createdAt).toLocaleDateString()
                      : "Date unavailable"}
                  </div>

                  <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${
                    connection.status === "ACCEPTED"
                      ? "bg-green-50 text-green-700"
                      : connection.status === "REJECTED"
                      ? "bg-red-50 text-red-700"
                      : "bg-yellow-50 text-yellow-700"
                  }`}>
                    {connection.status}
                  </span>
                </div>

                {/* Actions */}
                {isPending && (
                  <div className="flex gap-2">
                    {activeTab === "received" ? (
                      <>
                        <button
                          type="button"
                          disabled={Boolean(actionLoading)}
                          onClick={() =>
                            handleAction(connection._id, "accept")
                          }
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                        >
                          <Check size={16} />
                          Accept
                        </button>

                        <button
                          type="button"
                          disabled={Boolean(actionLoading)}
                          onClick={() =>
                            handleAction(connection._id, "reject")
                          }
                          className="flex items-center gap-2 px-4 py-2 border border-red-500 text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50"
                        >
                          <X size={16} />
                          Reject
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={Boolean(actionLoading)}
                        onClick={() =>
                          handleAction(connection._id, "cancel")
                        }
                        className="px-4 py-2 border border-red-500 text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50"
                      >
                        Cancel Request
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Connections;
