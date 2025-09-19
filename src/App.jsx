import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import BlogPostList from './components/BlogPostList';
import CreateBlogPost from './components/CreateBlogPost';
import Login from './components/Login';
import Register from './components/Register';
import EditPost from './components/EditPost';
import CommentSection from './components/CommentSection'; // Ensure this is imported for the BlogPostList page
import './App.css'


function App() {
    const navigate = useNavigate();
    const isLoggedIn = localStorage.getItem('access');

    const handleLogout = () => {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <header className="flex justify-between items-center mb-8 bg-white p-4 rounded-lg shadow-md">
                <h1 className="text-3xl font-bold text-blue-600">My Blog</h1>
                <nav className="flex space-x-4">
                    <Link to="/" className="text-blue-600 hover:underline">Home</Link>
                    {isLoggedIn ? (
                        <>
                            <Link to="/create" className="text-blue-600 hover:underline">Create Post</Link>
                            <button onClick={handleLogout} className="text-red-600 hover:underline">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-blue-600 hover:underline">Login</Link>
                            <Link to="/register" className="text-blue-600 hover:underline">Register</Link>
                        </>
                    )}
                </nav>
            </header>
            <Routes>
                <Route path="/" element={<BlogPostList />} />
                <Route path="/create" element={<CreateBlogPost />} />
                <Route path="/edit/:id" element={<EditPost />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
            </Routes>
        </div>
    );
}

// Wrap the App component with Router for routing to work
export default function AppWrapper() {
    return (
        <Router>
            <App />
        </Router>
    );
}