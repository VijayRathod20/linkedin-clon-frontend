import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from '../services/api';

const AuthContext = createContext(null);

// Backend URL for Socket.io connection; keep in sync with services/api.js
const BACKEND_URL = 'http://localhost:5000';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [socket, setSocket] = useState(null);
  const [onlineFriends, setOnlineFriends] = useState([]);
  const [initializing, setInitializing] = useState(true);
  const [unreadCounts, setUnreadCounts] = useState({});
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('auth');
    if (saved) {
      try {
        const { user: u, token: t } = JSON.parse(saved);
        setUser(u);
        setToken(t);
      } catch (e) {
        localStorage.removeItem('auth');
      }
    }
    setInitializing(false);
  }, []);

  useEffect(() => {
    if (token && user) {
      const s = io(BACKEND_URL, {
        auth: { token },
      });
      s.on('onlineUsers', (friendIds) => {
        setOnlineFriends(friendIds);
      });
      s.on('friendOnline', ({ userId }) => {
        setOnlineFriends((prev) => (prev.includes(userId) ? prev : [...prev, userId]));
      });
      s.on('friendOffline', ({ userId }) => {
        setOnlineFriends((prev) => prev.filter((id) => id !== userId));
      });

      // Real-time friend request notifications
      s.on('friendRequestReceived', (notification) => {
        setNotifications((prev) => [notification, ...prev]);
      });

      // Real-time friendship updates (both sides of the new friendship)
      s.on('friendshipUpdated', ({ userId, friends }) => {
        if (!user || user.id !== userId) return;
        updateUser({
          ...user,
          friends,
        });
      });

      // Track unread messages for chats not currently open (receiver side)
      s.on('receiveMessage', (msg) => {
        const senderId = msg.sender?._id || msg.sender;
        const receiverId = msg.receiver?._id || msg.receiver;
        const selfId = user.id;
        if (receiverId === selfId) {
          setUnreadCounts((prev) => ({
            ...prev,
            [senderId]: (prev[senderId] || 0) + 1,
          }));
        }
      });
      setSocket(s);
      return () => {
        s.disconnect();
      };
    }
  }, [token, user]);

  const login = (data) => {
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem('auth', JSON.stringify(data));
    api.setToken(data.token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('auth');
    api.setToken(null);
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }
    setUnreadCounts({});
  };

  // Update user (e.g. after accepting a friend request) and keep localStorage in sync
  const updateUser = (nextUser) => {
    setUser(nextUser);
    setToken((prevToken) => {
      if (!prevToken) return prevToken;
      localStorage.setItem('auth', JSON.stringify({ user: nextUser, token: prevToken }));
      return prevToken;
    });
  };

  useEffect(() => {
    if (token) api.setToken(token);
  }, [token]);

  const clearUnreadForFriend = (friendId) => {
    setUnreadCounts((prev) => {
      if (!prev[friendId]) return prev;
      const next = { ...prev };
      delete next[friendId];
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        socket,
        onlineFriends,
        login,
        logout,
        initializing,
        unreadCounts,
        clearUnreadForFriend,
        notifications,
        setNotifications,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
