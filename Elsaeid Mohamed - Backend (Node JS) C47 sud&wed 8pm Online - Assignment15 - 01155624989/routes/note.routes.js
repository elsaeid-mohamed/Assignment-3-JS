const express = require('express');
const {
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
} = require('../controllers/note.controller');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.post('/', createNote);
router.patch('/all', updateAllNotes);
router.get('/paginate-sort', getPaginatedNotes);
router.get('/note-by-content', getNoteByContent);
router.get('/note-with-user', getNotesWithUser);
router.get('/aggregate', getNotesAggregation);
router.delete('/', deleteAllNotes);

router.put('/replace/:id', replaceNote);
router.patch('/:id', updateNote);
router.get('/:id', getNoteById);
router.delete('/:id', deleteNote);

module.exports = router;