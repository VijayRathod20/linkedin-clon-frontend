import React, { useState } from 'react';
import { useInView } from '../hooks/useInView';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

// Backend base URL for serving uploaded media
const API_BASE_URL = 'http://localhost:5000';

const getMediaUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_BASE_URL}${path}`;
};

const PostCard = ({ post, onUpdated, onDeleted }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isOwner = user && post.owner._id === user.id;
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(post.text || '');
  const videoRef = useInView();

  const handleChatClick = async () => {
    try {
      const res = await api.getFriendStatus(user.id, post.owner._id);
      if (res.data.status === 'friends') {
        navigate(`/chat?user=${post.owner._id}`);
      } else {
        await api.sendFriendRequest(post.owner._id);
        alert('Friend request sent');
      }
    } catch (e) {
      console.error(e);
      alert('Error handling chat/friend request');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!text && !post.image && !post.video) {
      alert('Post must have text, image or video');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('text', text);
      const res = await api.updatePost(post._id, formData);
      onUpdated(res.data);
      setEditing(false);
    } catch (e) {
      console.error(e);
      alert('Failed to update post');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.deletePost(post._id);
      onDeleted(post._id);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <img
            src={post.owner.avatar}
            alt={post.owner.name}
            className="w-10 h-10 rounded-full object-cover border"
          />
          <div>
            <div className="text-sm font-semibold">{post.owner.name}</div>
            <div className="text-xs text-gray-500">{post.owner.email}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-gray-500">
          <button
            className="text-xl"
            title="Chat"
            onClick={handleChatClick}
          >
            💬
          </button>
          {isOwner && (
            <>
              <button
                className="text-sm hover:text-blue-600"
                onClick={() => setEditing(true)}
              >
                Edit
              </button>
              <button
                className="text-sm hover:text-red-600"
                onClick={handleDelete}
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>
      {!editing && post.text && <p className="text-sm mb-2 whitespace-pre-line">{post.text}</p>}
      {editing && (
        <form onSubmit={handleUpdate} className="mb-2">
          <textarea
            className="w-full border rounded p-2 text-sm mb-2"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              className="px-3 py-1 text-xs rounded bg-gray-200"
              onClick={() => setEditing(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1 text-xs rounded bg-blue-600 text-white"
            >
              Save
            </button>
          </div>
        </form>
      )}
      {post.image && (
        <img
          src={getMediaUrl(post.image)}
          alt="post"
          className="w-full max-h-80 object-cover rounded mb-2"
        />
      )}
      {post.video && (
        <video
          ref={videoRef}
          src={getMediaUrl(post.video)}
          className="w-full rounded mb-2"
          controls
          muted
        />
      )}
      <div className="flex gap-4 mt-2 text-xs text-gray-600 border-t pt-2">
        <button className="hover:text-blue-600">Like</button>
        <button className="hover:text-blue-600">Comment</button>
      </div>
    </div>
  );
};

export default PostCard;
