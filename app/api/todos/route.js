import connectDB from '@/lib/mongodb';
import mongoose from 'mongoose';

const todoSchema = new mongoose.Schema({
  text: String,
  completed: { type: Boolean, default: false },
  dueDate: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
});

const Todo = mongoose.models.Todo || mongoose.model('Todo', todoSchema);

export async function GET() {
  await connectDB();
  const todos = await Todo.find({}).sort({ createdAt: -1 });
  return Response.json(todos);
}

export async function POST(request) {
  await connectDB();
  const { text, dueDate } = await request.json();
  const todo = new Todo({ 
    text,
    dueDate: dueDate || null,
  });
  await todo.save();
  return Response.json(todo);
}