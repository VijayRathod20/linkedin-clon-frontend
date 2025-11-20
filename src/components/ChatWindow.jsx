import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const ChatWindow = ({ friendId }) => {
  const { user, socket } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!friendId) return;
    const loadMessages = async () => {
      try {
        const res = await api.getMessages(friendId);
        setMessages(res.data);
      } catch (e) {
        console.error(e);
      }
    };
    loadMessages();
  }, [friendId]);

  useEffect(() => {
    if (!socket) return;
    const handler = (msg) => {
      if (
        msg.sender === friendId ||
        msg.receiver === friendId
      ) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    socket.on('receiveMessage', handler);
    return () => {
      socket.off('receiveMessage', handler);
    };
  }, [socket, friendId]);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    if (socket) {
      socket.emit('sendMessage', { toUserId: friendId, text }, (res) => {
        if (!res?.success) {
          console.error(res?.error);
        }
      });
    } else {
      try {
        await api.sendMessage(friendId, text);
      } catch (e) {
        console.error(e);
      }
    }

    setText('');
  };

  if (!friendId) {
    return <div className="flex-1 flex items-center justify-center text-sm text-gray-500">Select a friend to chat</div>;
  }

  return (
    <div className="flex-1 flex flex-col bg-white">
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.map((m) => {
          const isMine = m.sender._id ? m.sender._id === user.id : m.sender === user.id;
          return (
            <div
              key={m._id}
              className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`px-3 py-2 rounded-2xl text-xs max-w-xs break-words ${
                  isMine ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                }`}
              >
                {m.text}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={handleSend} className="border-t p-2 flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 border rounded-full px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="px-4 py-1 text-sm rounded-full bg-blue-600 text-white disabled:opacity-60"
          disabled={!text.trim()}
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
