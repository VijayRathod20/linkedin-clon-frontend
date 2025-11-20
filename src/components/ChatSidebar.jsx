import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ChatSidebar = ({ activeFriendId, onSelectFriend }) => {
  const { user, onlineFriends, unreadCounts, clearUnreadForFriend } = useAuth();
  const [friends, setFriends] = useState([]);

  useEffect(() => {
    const loadFriendsFromUser = () => {
      if (user?.friends && Array.isArray(user.friends)) {
        // user.friends is populated by backend with friend objects (id, name, email, avatar)
        const normalized = user.friends.map((f) =>
          typeof f === 'string'
            ? { _id: f, name: 'Friend', avatar: '', email: '' }
            : { _id: f._id || f.id, name: f.name, avatar: f.avatar, email: f.email }
        );
        setFriends(normalized);
      } else {
        setFriends([]);
      }
    };
    loadFriendsFromUser();
  }, [user]);

  return (
    <div className="w-full sm:w-64 border-r bg-white sm:h-full">
      <div className="p-3 border-b font-semibold text-sm">Chats</div>
      <div className="overflow-y-auto max-h-64 sm:max-h-full">
        {friends.length === 0 && (
          <p className="text-xs text-gray-500 p-3">No friends yet. Send a request from posts.</p>
        )}
        {friends.map((f) => {
          const online = onlineFriends.includes(f._id);
          const unread = unreadCounts?.[f._id] > 0;
          return (
            <button
              key={f._id}
              onClick={() => {
                clearUnreadForFriend(f._id);
                onSelectFriend(f._id);
              }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50 ${
                activeFriendId === f._id ? 'bg-blue-50' : ''
              }`}
            >
              <div className="relative">
                {f.avatar ? (
                  <img
                    src={f.avatar}
                    alt={f.name}
                    className="w-8 h-8 rounded-full object-cover border"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-300" />
                )}
                <span
                  className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-white ${
                    online ? 'bg-green-500' : 'bg-gray-400'
                  }`}
                />
                {unread && (
                  <span className="absolute -top-0.5 -left-0.5 w-2 h-2 rounded-full bg-red-500" />
                )}
              </div>
              <div>
                <div className="text-xs font-medium">{f.name || 'Friend'}</div>
                <div className="text-[10px] text-gray-500">{online ? 'Online' : 'Offline'}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ChatSidebar;
