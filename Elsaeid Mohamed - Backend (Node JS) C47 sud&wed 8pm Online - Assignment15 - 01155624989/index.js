const express = require('express');
const connectDB = require('./db/connection');

const app = express();
const port = 3000;

app.use(express.json());

connectDB();

const userRoutes = require('./routes/user.routes');
app.use('/users', userRoutes);

const noteRoutes = require('./routes/note.routes');
app.use('/notes', noteRoutes);

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});