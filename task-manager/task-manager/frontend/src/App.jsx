import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(localStorage.getItem('username') || '');
  const [isLogin, setIsLogin] = useState(true);
  
  // Auth Form State
  const [authForm, setAuthForm] = useState({ username: '', email: '', password: '' });
  
  // Tasks State
  const [tasks, setTasks] = useState([]);
  const [taskForm, setTaskForm] = useState({ title: '', description: '' });

  useEffect(() => {
    if (token) fetchTasks();
  }, [token]);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API_URL}/tasks`, { headers: { Authorization: `Bearer ${token}` } });
      setTasks(res.data);
    } catch (err) {
      console.error("Error fetching tasks:", err);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = isLogin ? 'login' : 'register';
    try {
      const res = await axios.post(`${API_URL}/auth/${endpoint}`, authForm);
      if (isLogin) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('username', res.data.username);
        setToken(res.data.token);
        setUser(res.data.username);
      } else {
        alert("Registered! Please Log In.");
        setIsLogin(true);
      }
    } catch (err) { 
      alert(err.response?.data?.message || "An error occurred"); 
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/tasks`, taskForm, { headers: { Authorization: `Bearer ${token}` } });
      setTasks([res.data, ...tasks]);
      setTaskForm({ title: '', description: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await axios.put(`${API_URL}/tasks/${id}`, { status }, { headers: { Authorization: `Bearer ${token}` } });
      setTasks(tasks.map(t => t._id === id ? res.data : t));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await axios.delete(`${API_URL}/tasks/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setTasks(tasks.filter(t => t._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setToken('');
    setUser('');
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
          <h2 className="text-2xl font-bold text-center mb-6 text-indigo-600">{isLogin ? 'Login to TaskManager' : 'Create Account'}</h2>
          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <input type="text" placeholder="Username" className="w-full p-2 border rounded" required
                onChange={e => setAuthForm({...authForm, username: e.target.value})} />
            )}
            <input type="email" placeholder="Email Address" className="w-full p-2 border rounded" required
              onChange={e => setAuthForm({...authForm, email: e.target.value})} />
            <input type="password" placeholder="Password" className="w-full p-2 border rounded" required
              onChange={e => setAuthForm({...authForm, password: e.target.value})} />
            <button className="w-full bg-indigo-600 text-white p-2 rounded hover:bg-indigo-700">{isLogin ? 'Login' : 'Sign Up'}</button>
          </form>
          <p className="text-center mt-4 text-sm text-gray-600 cursor-pointer hover:underline" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <header className="bg-white shadow p-4 flex justify-between items-center max-w-6xl mx-auto rounded-b-md">
        <h1 className="text-xl font-bold text-indigo-600">📝 TaskManager Dashboard</h1>
        <div className="flex items-center gap-4">
          <span className="font-semibold text-gray-600">Welcome, {user}!</span>
          <button onClick={handleLogout} className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600">Logout</button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto mt-8 p-4">
        {/* Create Task Form */}
        <form onSubmit={handleCreateTask} className="bg-white p-6 rounded-lg shadow-sm mb-6 flex flex-col md:flex-row gap-4">
          <input type="text" placeholder="Task Title" required className="flex-1 p-2 border rounded" value={taskForm.title}
            onChange={e => setTaskForm({...taskForm, title: e.target.value})} />
          <input type="text" placeholder="Task Description" className="flex-1 p-2 border rounded" value={taskForm.description}
            onChange={e => setTaskForm({...taskForm, description: e.target.value})} />
          <button className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700">Add Task</button>
        </form>

        {/* Task List Visualization */}
        <div className="grid gap-4">
          {tasks.length === 0 ? <p className="text-center text-gray-500">No tasks tracked yet. Add your first task!</p> : 
            tasks.map(task => (
              <div key={task._id} className="bg-white p-4 rounded-lg shadow-sm flex flex-col sm:flex-row sm:items-center justify-between border-l-4 border-indigo-500 gap-4">
                <div>
                  <h3 className={`text-lg font-bold ${task.status === 'Completed' ? 'line-through text-gray-400' : ''}`}>{task.title}</h3>
                  <p className="text-gray-600 text-sm">{task.description}</p>
                </div>
                <div className="flex items-center gap-3">
                  <select value={task.status} onChange={(e) => handleUpdateStatus(task._id, e.target.value)} className="p-1 border rounded text-sm bg-gray-50">
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                  <button onClick={() => handleDeleteTask(task._id)} className="text-red-500 hover:text-red-700 text-sm font-semibold">Delete</button>
                </div>
              </div>
            ))
          }
        </div>
      </main>
    </div>
  );
}

export default App;