const mongoose = require('mongoose');

const connectDB = () => {
    mongoose.connect('mongodb://127.0.0.1:27017/sticky_notes_assignment')
        .then(() => console.log('DB Connected Successfully'))
        .catch((err) => console.log('DB Connection Failed', err));
};

module.exports = connectDB;