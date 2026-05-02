import connectDB from '@/lib/mongodb';
import mongoose from 'mongoose';

const TodoSchema = new mongoose.Schema({
  text: { type: String, required: true },
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const Todo = mongoose.models.Todo || mongoose.model('Todo', TodoSchema);

export async function GET() {
  await connectDB();
  const todos = await Todo.find({}).sort({ createdAt: -1 });
  return Response.json(todos);
}

export async function POST(request) {
  await connectDB();
  const { text } = await request.json();
  const todo = new Todo({ text });
  await todo.save();
  return Response.json(todo);
}