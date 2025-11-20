import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const Navbar = () => {
  const { user, logout, unreadCounts, notifications, setNotifications, updateUser } = useAuth();
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.getNotifications();
      setNotifications(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadNotifications();
    }
  }, [user]);

  const handleAccept = async (n) => {
    try {
      const res = await api.acceptFriendRequest(n.sender._id);
      // Update authenticated user (including friends list) so ChatSidebar refreshes immediately
      if (res.data?.user) {
        updateUser(res.data.user);
      }
      setNotifications((prev) => prev.filter((x) => x._id !== n._id));
      await api.markNotificationsRead([n._id]);
      navigate(`/chat?user=${n.sender._id}`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleReject = async (n) => {
    try {
      await api.rejectFriendRequest(n.sender._id);
      setNotifications((prev) => prev.filter((x) => x._id !== n._id));
      await api.markNotificationsRead([n._id]);
    } catch (e) {
      console.error(e);
    }
  };

  if (!user) return null;

  return (
    <nav className="bg-white shadow-sm px-4 py-2 flex items-center justify-between sticky top-0 z-20">
      <Link to="/" className="text-xl font-semibold text-blue-700">
        LinkedIn Clone
      </Link>
      <div className="flex items-center gap-4">
        <Link to="/" className="text-sm text-gray-700 hover:text-blue-600">
          Home
        </Link>
        <Link to="/chat" className="relative text-sm text-gray-700 hover:text-blue-600">
          Chat
          {unreadCounts && Object.keys(unreadCounts).length > 0 && (
            <span className="absolute -top-1 -right-2 w-2 h-2 rounded-full bg-red-500" />
          )}
        </Link>
        <div className="relative">
          <button
            className="relative p-2 rounded-full hover:bg-gray-100"
            onClick={() => setShowNotifications((s) => !s)}
          >
            🔔
            {notifications.some((n) => n.type === 'friend_request' && n.status === 'unread') && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500" />
            )}
          </button>
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white shadow-lg rounded-lg p-2 max-h-96 overflow-y-auto">
              <h3 className="text-sm font-semibold mb-2">Notifications</h3>
              {loading && <p className="text-xs text-gray-500">Loading...</p>}
              {!loading && notifications.length === 0 && (
                <p className="text-xs text-gray-500">No notifications</p>
              )}
              {notifications.map((n) => (
                <div key={n._id} className="border-b py-2 last:border-b-0">
                  <div className="text-sm font-medium">{n.sender?.name}</div>
                  <div className="text-xs text-gray-600 mb-1">{n.message}</div>
                  {n.type === 'friend_request' && (
                    <div className="flex gap-2 text-xs">
                      <button
                        onClick={() => handleAccept(n)}
                        className="px-2 py-1 bg-blue-600 text-white rounded"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleReject(n)}
                        className="px-2 py-1 bg-gray-200 text-gray-800 rounded"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="relative">
          <button
            className="flex items-center gap-2"
            onClick={() => setShowProfile((s) => !s)}
          >
            <img
              src={user.avatar}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover border"
            />
            <span className="hidden sm:block text-sm font-medium">{user.name}</span>
          </button>
          {showProfile && (
            <div className="absolute right-0 mt-2 bg-white shadow-lg rounded-lg py-2 w-40">
              <div className="px-4 py-2 text-sm text-gray-700 border-b">{user.email}</div>
              <button
                onClick={logout}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
