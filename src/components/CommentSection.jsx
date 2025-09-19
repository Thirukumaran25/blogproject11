import React, { useState, useEffect } from 'react';
import { getComments, createComment } from '../api/api';
import { useNavigate } from 'react-router-dom';

const CommentSection = ({ postId }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem('access'));

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const response = await getComments(postId);
        const items = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.results)
            ? response.data.results
            : [];
        setComments(items);
      } catch (err) {
        console.error('Failed to load comments:', err);
        setError('Failed to load comments.');
      } finally {
        setLoading(false);
      }
    };
    fetchComments();
  }, [postId]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!isLoggedIn) {
      setError('Please login to comment.');
      navigate('/login');
      return;
    }

    setSubmitting(true);
    try {
      const commentData = { content: newComment };
      const response = await createComment(postId, commentData);
      setComments((prev) => [...prev, response.data]);
      setNewComment('');
    } catch (err) {
      console.error('Failed to post comment:', err);
      if (err?.response?.status === 401) {
        setError('Session expired. Please login again.');
        navigate('/login');
      } else {
        setError('Failed to post comment.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-gray-500">Loading comments...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="mt-6 border-t pt-4">
      <h3 className="text-lg font-semibold mb-2">Comments</h3>
      {Array.isArray(comments) && comments.length === 0 ? (
        <p className="text-gray-500 mb-4">No comments yet.</p>
      ) : Array.isArray(comments) ? (
        <ul className="mb-4 max-h-48 overflow-y-auto space-y-2">
          {comments.map((comment) => (
            <li key={comment.id} className="border rounded p-2 bg-gray-50">
              <p>{comment.content}</p>
              <small className="text-gray-400">By {comment.author || 'Anonymous'}</small>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-red-500">Unexpected comments response format.</p>
      )}

      <form onSubmit={handleCommentSubmit} className="flex flex-col space-y-2">
        <textarea
          className="border rounded p-2 resize-none"
          rows="3"
          placeholder="Write a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          disabled={submitting || !isLoggedIn}
        />
        <button
          type="submit"
          disabled={submitting || !isLoggedIn}
          className="self-end bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoggedIn ? (submitting ? 'Posting...' : 'Post Comment') : 'Login to comment'}
        </button>
      </form>
    </div>
  );
};

export default CommentSection;
