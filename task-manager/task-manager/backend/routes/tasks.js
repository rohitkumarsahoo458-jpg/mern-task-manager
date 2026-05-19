const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const auth = require('../middleware/auth');

// Create Task
router.post('/', auth, async (req, res) => {
  try {
    const { title, description } = req.body;
    const newTask = new Task({ user: req.user, title, description });
    await newTask.save();
    res.json(newTask);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Read Tasks
router.get('/', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Update Task Status/Content
router.put('/:id', auth, async (req, res) => {
  try {
    const updatedTask = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user },
      req.body,
      { new: true }
    );
    res.json(updatedTask);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Delete Task
router.delete('/:id', auth, async (req, res) => {
  try {
    await Task.findOneAndDelete({ _id: req.params.id, user: req.user });
    res.json({ message: 'Task deleted successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;