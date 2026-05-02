'use client';
import { useState, useEffect } from 'react';

export default function Home() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    const res = await fetch('/api/todos');
    const data = await res.json();
    setTodos(data);
    setLoading(false);
  };

  const addTodo = async () => {
    if (!text.trim()) return;
    const res = await fetch('/api/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, dueDate: dueDate || null }),
    });
    const newTodo = await res.json();
    setTodos([newTodo, ...todos]);
    setText('');
    setDueDate('');
  };

  const toggleTodo = async (id) => {
    await fetch(`/api/todos/${id}`, { method: 'PATCH' });
    setTodos(todos.map(t => 
      t._id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const deleteTodo = async (id) => {
    await fetch(`/api/todos/${id}`, { method: 'DELETE' });
    setTodos(todos.filter(t => t._id !== id));
  };

  const getStatus = (dueDate) => {
    if (!dueDate) return null;
    const now = new Date();
    const due = new Date(dueDate);
    const diff = due - now;
    const hours = diff / (1000 * 60 * 60);
    if (diff < 0) return { label: '❌ Overdue!', color: 'text-red-600 font-bold' };
    if (hours <= 24) return { label: '⚠️ Due Soon!', color: 'text-red-500 font-bold' };
    if (hours <= 48) return { label: '🕐 Due Tomorrow', color: 'text-orange-500 font-bold' };
    return { label: '🟢 On Track', color: 'text-green-500' };
  };

  const sortByDueDate = (todoList) => {
    return [...todoList].sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    });
  };

  const pendingTodos = sortByDueDate(todos.filter(t => !t.completed));
  const completedTodos = todos.filter(t => t.completed);

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleString();
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Loading...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-1">📝 Todo App</h1>
          <p className="text-gray-500 mb-4">Track your tasks with due dates</p>
          
          {/* Add Todo */}
          <div className="flex gap-2 flex-wrap">
            <input
              type="text"
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addTodo()}
              placeholder="Add a new todo..."
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="datetime-local"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={addTodo}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Add Todo
            </button>
          </div>
        </div>

        {/* Two Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Pending Tasks */}
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">⏳ Pending Tasks</h2>
              <span className="bg-blue-100 text-blue-700 text-sm font-semibold px-3 py-1 rounded-full">
                {pendingTodos.length}
              </span>
            </div>

            {pendingTodos.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No pending tasks! 🎉</p>
            ) : (
              <ul className="space-y-3">
                {pendingTodos.map(todo => {
                  const status = getStatus(todo.dueDate);
                  return (
                    <li key={todo._id} className="border border-gray-200 rounded-xl p-4">
                      <p className="font-medium text-gray-800">{todo.text}</p>
                      {todo.dueDate && (
                        <p className="text-sm text-gray-500 mt-1">
                          📅 {formatDate(todo.dueDate)}
                        </p>
                      )}
                      {status && (
                        <p className={`text-sm mt-1 ${status.color}`}>{status.label}</p>
                      )}
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => toggleTodo(todo._id)}
                          className="bg-green-500 text-white text-sm px-3 py-1 rounded-lg hover:bg-green-600 transition"
                        >
                          ✓ Complete
                        </button>
                        <button
                          onClick={() => deleteTodo(todo._id)}
                          className="bg-red-500 text-white text-sm px-3 py-1 rounded-lg hover:bg-red-600 transition"
                        >
                          🗑 Delete
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Completed Tasks */}
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">✅ Completed Tasks</h2>
              <span className="bg-green-100 text-green-700 text-sm font-semibold px-3 py-1 rounded-full">
                {completedTodos.length}
              </span>
            </div>

            {completedTodos.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No completed tasks yet.</p>
            ) : (
              <ul className="space-y-3">
                {completedTodos.map(todo => (
                  <li key={todo._id} className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                    <p className="font-medium text-gray-400 line-through">{todo.text}</p>
                    {todo.dueDate && (
                      <p className="text-sm text-gray-400 mt-1">
                        📅 {formatDate(todo.dueDate)}
                      </p>
                    )}
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => toggleTodo(todo._id)}
                        className="bg-blue-500 text-white text-sm px-3 py-1 rounded-lg hover:bg-blue-600 transition"
                      >
                        ↩ Undo
                      </button>
                      <button
                        onClick={() => deleteTodo(todo._id)}
                        className="bg-red-500 text-white text-sm px-3 py-1 rounded-lg hover:bg-red-600 transition"
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}