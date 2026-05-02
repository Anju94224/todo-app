import connectDB from '@/lib/mongodb';
import mongoose from 'mongoose';

const TodoSchema = new mongoose.Schema({
  text: { type: String, required: true },
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const Todo = mongoose.models.Todo || mongoose.model('Todo', TodoSchema);

export async function PATCH(request, { params }) {
  await connectDB();
  const { id } = await params;
  const todo = await Todo.findById(id);
  if (!todo) return Response.json({ error: 'Todo not found' }, { status: 404 });
  todo.completed = !todo.completed;
  await todo.save();
  return Response.json(todo);
}

export async function DELETE(request, { params }) {
  await connectDB();
  const { id } = await params;
  await Todo.findByIdAndDelete(id);
  return Response.json({ message: 'Todo deleted' });
}