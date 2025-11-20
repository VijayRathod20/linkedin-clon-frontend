import React, { useState } from 'react';
import { api } from '../services/api';

const CreatePostForm = ({ onCreated }) => {
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [video, setVideo] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text && !image && !video) {
      alert('Post must have text, image or video');
      return;
    }
    const formData = new FormData();
    if (text) formData.append('text', text);
    if (image) formData.append('image', image);
    if (video) formData.append('video', video);

    try {
      setLoading(true);
      const res = await api.createPost(formData);
      onCreated(res.data);
      setText('');
      setImage(null);
      setVideo(null);
      setImagePreview(null);
      setVideoPreview(null);
      e.target.reset();
    } catch (err) {
      console.error(err);
      alert('Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImage(null);
      setImagePreview(null);
    }
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVideo(file);
      setVideoPreview(URL.createObjectURL(file));
    } else {
      setVideo(null);
      setVideoPreview(null);
    }
  };

  const clearImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const clearVideo = () => {
    setVideo(null);
    setVideoPreview(null);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-4 mb-4">
      <textarea
        className="w-full border rounded p-2 text-sm mb-2"
        placeholder="Start a post..."
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="flex flex-wrap gap-2 items-center mb-2 text-xs">
        <label className="cursor-pointer flex items-center gap-1 text-blue-600">
          📷
          <span>Image</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageChange}
          />
        </label>
        <label className="cursor-pointer flex items-center gap-1 text-purple-600">
          🎥
          <span>Video</span>
          <input
            type="file"
            accept="video/*"
            className="hidden"
            onChange={handleVideoChange}
          />
        </label>
      </div>
      {(imagePreview || videoPreview) && (
        <div className="mb-2 space-y-2">
          {imagePreview && (
            <div className="relative inline-block w-full">
              <img
                src={imagePreview}
                alt="preview"
                className="max-h-60 w-full object-contain rounded border"
              />
              <button
                type="button"
                onClick={clearImage}
                className="absolute top-2 right-2 px-2 py-0.5 text-[10px] rounded-full bg-white/80 border text-gray-700 hover:bg-white"
              >
                Remove
              </button>
            </div>
          )}
          {videoPreview && (
            <div className="relative inline-block w-full">
              <video
                src={videoPreview}
                className="max-h-60 w-full rounded border"
                controls
                muted
              />
              <button
                type="button"
                onClick={clearVideo}
                className="absolute top-2 right-2 px-2 py-0.5 text-[10px] rounded-full bg-white/80 border text-gray-700 hover:bg-white"
              >
                Remove
              </button>
            </div>
          )}
        </div>
      )}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-1 text-sm rounded-full bg-blue-600 text-white disabled:opacity-60"
        >
          {loading ? 'Posting...' : 'Post'}
        </button>
      </div>
    </form>
  );
};

export default CreatePostForm;
