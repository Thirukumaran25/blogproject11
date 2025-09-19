import React, { useState, useEffect } from 'react';
import { getBlogPosts, deleteBlogPost } from '../api/api';
import CommentSection from './CommentSection';
import { useNavigate } from 'react-router-dom';

const BlogPostList = () => {
  const [blogPosts, setBlogPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBlogPosts = async () => {
      try {
        const response = await getBlogPosts();
        const items = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.results)
            ? response.data.results
            : [];
        console.log('Fetched blog posts (parsed):', items);
        setBlogPosts(items);
      } catch (err) {
        console.error('Error fetching blog posts:', err);
        setError('Failed to fetch blog posts. Please check the API URL or your network.');
      } finally {
        setLoading(false);
      }
    };
    fetchBlogPosts();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Delete this post?');
    if (!confirmed) return;
    try {
      await deleteBlogPost(id);
      setBlogPosts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error('Failed to delete post:', err);
      alert('Failed to delete post. You might not have permission.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-xl text-gray-600">Loading posts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-xl text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4">
      {blogPosts.length > 0 ? (
        blogPosts.map((post) => (
          <div
            key={post.id}
            className="bg-white rounded-lg shadow-md p-6 mb-6 transition-transform transform hover:scale-105"
          >
            <div className="flex justify-between items-start">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">{post.title}</h2>
              {post.can_edit && (
                <div className="flex gap-2">
                  <button
                    onClick={() => navigate(`/edit/${post.id}`)}
                    className="px-3 py-1 rounded bg-yellow-500 text-white hover:bg-yellow-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(post.id)}
                    className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
            <p className="text-gray-700 mb-4">{post.content || 'No content available.'}</p>
            <div className="flex justify-between items-center text-sm text-gray-500">
              <span>
                By <span className="font-medium">{post.author || 'Unknown'}</span>
              </span>
              <span>Published on {new Date(post.created_at).toLocaleDateString()}</span>
            </div>
            <CommentSection postId={post.id} />
          </div>
        ))
      ) : (
        <div className="text-center text-gray-500 text-lg mt-12">No blog posts available.</div>
      )}
    </div>
  );
};

export default BlogPostList;
