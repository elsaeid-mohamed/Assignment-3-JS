const Note = require('../models/note.model');
const mongoose = require('mongoose');

// 1. Create a Single Note
const createNote = async (req, res) => {
    try {
        const { title, content } = req.body;
        const userId = req.userId;

        const newNote = await Note.create({ title, content, userId });
        res.status(201).json({ message: "Note created", note: newNote });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 2. Update a single Note by its id
const updateNote = async (req, res) => {
    try {
        const { id } = req.params; // noteId
        const { title, content } = req.body;
        const userId = req.userId;

        const note = await Note.findById(id);
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        if (note.userId.toString() !== userId) {
            return res.status(403).json({ message: "You are not the owner" });
        }

        const updatedNote = await Note.findByIdAndUpdate(
            id,
            { title, content },
            { new: true, runValidators: true }
        );

        res.status(200).json({ message: "updated", note: updatedNote });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 3. Replace the entire note document
const replaceNote = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content } = req.body;
        const userId = req.userId;

        const note = await Note.findById(id);
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        if (note.userId.toString() !== userId) {
            return res.status(403).json({ message: "You are not the owner" });
        }

        const replacedNote = await Note.findOneAndReplace(
            { _id: id },
            { title, content, userId },
            { new: true, runValidators: true }
        );

        res.status(200).json({ message: "updated", note: replacedNote });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 4. Update the title of all notes created by a logged-in user
const updateAllNotes = async (req, res) => {
    try {
        const { title } = req.body;
        const userId = req.userId;

        const result = await Note.updateMany(
            { userId },
            { title },
            { runValidators: true }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: "No note found" });
        }

        res.status(200).json({ message: "All notes updated" });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 5. Delete a single Note by its id
const deleteNote = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        const note = await Note.findById(id);
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        if (note.userId.toString() !== userId) {
            return res.status(403).json({ message: "You are not the owner" });
        }

        const deletedNote = await Note.findByIdAndDelete(id);
        res.status(200).json({ message: "deleted", note: deletedNote });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 6. Retrieve a paginated list of notes for the logged-in user
const getPaginatedNotes = async (req, res) => {
    try {
        const userId = req.userId;
        let { page = 1, limit = 5 } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;

        const notes = await Note.find({ userId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json(notes);
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 7. Get a note by its id (Only owner)
const getNoteById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        const note = await Note.findById(id);
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        if (note.userId.toString() !== userId) {
            return res.status(403).json({ message: "You are not the owner" });
        }

        res.status(200).json(note);
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 8. Get a note for logged-in user by its content
const getNoteByContent = async (req, res) => {
    try {
        const userId = req.userId;
        const { content } = req.query;

        const notes = await Note.find({ 
            userId, 
            content: { $regex: content, $options: 'i' } 
        });

        if (notes.length === 0) {
            return res.status(404).json({ message: "No note found" });
        }

        res.status(200).json(notes);
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 9. Retrieves all notes for the logged-in user with user information (Populate)
const getNotesWithUser = async (req, res) => {
    try {
        const userId = req.userId;

        const notes = await Note.find({ userId })
            .select('title userId createdAt')
            .populate('userId', 'email');

        res.status(200).json(notes);
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 10. Using aggregation: notes with user info and search by title
const getNotesAggregation = async (req, res) => {
    try {
        const userId = req.userId;
        const { title } = req.query;

        const matchStage = {
            userId: new mongoose.Types.ObjectId(userId)
        };
        if (title) {
            matchStage.title = { $regex: title, $options: 'i' };
        }

        const notes = await Note.aggregate([
            { $match: matchStage },
            {
                $lookup: {
                    from: 'users',
                    localField: 'userId',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            { $unwind: '$user' },
            {
                $project: {
                    title: 1,
                    createdAt: 1,
                    userId: 1,
                    'user.name': 1,
                    'user.email': 1
                }
            }
        ]);

        res.status(200).json(notes);
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 11. Delete all notes for the logged-in user
const deleteAllNotes = async (req, res) => {
    try {
        const userId = req.userId;

        await Note.deleteMany({ userId });
        res.status(200).json({ message: "Deleted" });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

module.exports = {
    createNote,
    updateNote,
    replaceNote,
    updateAllNotes,
    deleteNote,
    getPaginatedNotes,
    getNoteById,
    getNoteByContent,
    getNotesWithUser,
    getNotesAggregation,
    deleteAllNotes
};