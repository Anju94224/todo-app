'use client';

import { useState, useEffect } from 'react';

export default function Home() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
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
      body: JSON.stringify({ text: text.trim() }),
    });
    const newTodo = await res.json();
    setTodos([newTodo, ...todos]);
    setText('');
  };

  const toggleTodo = async (id) => {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo._id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );

    try {
      const res = await fetch(`/api/todos/${id}`, { method: 'PATCH' });
      const updatedTodo = await res.json();
      setTodos((currentTodos) =>
        currentTodos.map((todo) =>
          todo._id === id ? updatedTodo : todo
        )
      );
    } catch (error) {
      setTodos((currentTodos) =>
        currentTodos.map((todo) =>
          todo._id === id ? { ...todo, completed: !todo.completed } : todo
        )
      );
    }
  };

  const deleteTodo = async (id) => {
    await fetch(`/api/todos/${id}`, { method: 'DELETE' });
    setTodos(todos.filter((todo) => todo._id !== id));
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="rounded-3xl bg-white px-8 py-6 shadow-xl">Loading todos…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="rounded-[2rem] bg-white p-8 shadow-xl">
          <h1 className="text-3xl font-semibold text-slate-900">Todo App</h1>
          <p className="mt-2 text-slate-500">Track tasks with separate pending and completed sections.</p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a new todo"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
            <button
              onClick={addTodo}
              className="rounded-2xl bg-blue-600 px-6 py-4 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Add Todo
            </button>
          </div>
        </header>

        <div className="grid gap-6 xl:grid-cols-2">
          <section className="rounded-[2rem] bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">Pending Tasks</h2>
                <p className="text-sm text-slate-500">Open items waiting to be completed.</p>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">
                {todos.filter((todo) => !todo.completed).length}
              </span>
            </div>

            <div className="space-y-4">
              {todos.filter((todo) => !todo.completed).map((todo) => (
                <div key={todo._id} className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-base text-slate-900">{todo.text}</p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => toggleTodo(todo._id)}
                      className="rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                    >
                      ✓ Complete
                    </button>
                    <button
                      onClick={() => deleteTodo(todo._id)}
                      className="rounded-2xl bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-200"
                    >
                      🗑 Delete
                    </button>
                  </div>
                </div>
              ))}

              {todos.filter((todo) => !todo.completed).length === 0 && (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                  No pending tasks yet.
                </div>
              )}
            </div>
          </section>

          <section className="rounded-[2rem] bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">Completed Tasks</h2>
                <p className="text-sm text-slate-500">Items you have finished.</p>
              </div>
              <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                {todos.filter((todo) => todo.completed).length}
              </span>
            </div>

            <div className="space-y-4">
              {todos.filter((todo) => todo.completed).map((todo) => (
                <div key={todo._id} className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-base text-slate-500 line-through">{todo.text}</p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => toggleTodo(todo._id)}
                      className="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      ↩ Undo
                    </button>
                    <button
                      onClick={() => deleteTodo(todo._id)}
                      className="rounded-2xl bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-200"
                    >
                      🗑 Delete
                    </button>
                  </div>
                </div>
              ))}

              {todos.filter((todo) => todo.completed).length === 0 && (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                  No completed tasks yet.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
