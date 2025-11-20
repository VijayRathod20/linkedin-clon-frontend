import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import CreatePostForm from '../components/CreatePostForm';
import PostCard from '../components/PostCard';
import { api } from '../services/api';

const SkeletonPost = () => (
  <div className="bg-white rounded-lg shadow-sm p-4 mb-4 animate-pulse">
    <div className="flex items-center gap-2 mb-2">
      <div className="w-10 h-10 rounded-full bg-gray-200" />
      <div className="flex-1">
        <div className="w-24 h-3 bg-gray-200 rounded mb-1" />
        <div className="w-32 h-2 bg-gray-100 rounded" />
      </div>
    </div>
    <div className="w-full h-3 bg-gray-200 rounded mb-1" />
    <div className="w-3/4 h-3 bg-gray-200 rounded" />
  </div>
);

const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const res = await api.getPosts();
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleCreated = (post) => {
    setPosts((prev) => [post, ...prev]);
  };

  const handleUpdated = (updated) => {
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
  };

  const handleDeleted = (id) => {
    setPosts((prev) => prev.filter((p) => p._id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex justify-center px-2 sm:px-4 mt-4">
        <div className="w-full max-w-2xl">
          <CreatePostForm onCreated={handleCreated} />
          {loading && (
            <>
              <SkeletonPost />
              <SkeletonPost />
              <SkeletonPost />
            </>
          )}
          {!loading && posts.length === 0 && (
            <p className="text-sm text-gray-500 text-center mt-4">No posts yet. Create the first one!</p>
          )}
          {!loading &&
            posts.map((p) => (
              <PostCard
                key={p._id}
                post={p}
                onUpdated={handleUpdated}
                onDeleted={handleDeleted}
              />
            ))}
        </div>
      </main>
    </div>
  );
};

export default HomePage;
