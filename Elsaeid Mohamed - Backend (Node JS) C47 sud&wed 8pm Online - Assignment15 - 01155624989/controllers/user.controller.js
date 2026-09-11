const User = require('../models/user.model');
const bcrypt = require('bcryptjs');
const CryptoJS = require("crypto-js");
const jwt = require('jsonwebtoken');

// 1. Signup
const signup = async (req, res) => {
    try {
        const { name, email, password, phone, age } = req.body;

        const isEmailExist = await User.findOne({ email });
        if (isEmailExist) {
            return res.status(409).json({ message: "Email already exists." });
        }

        const hashedPassword = bcrypt.hashSync(password, 8);

        const encryptedPhone = CryptoJS.AES.encrypt(phone, 'mySuperSecretKey').toString();

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            phone: encryptedPhone,
            age
        });

        res.status(201).json({ message: "User added successfully." });

    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 2. Login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const isMatch = bcrypt.compareSync(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign({ userId: user._id }, 'myTokenSecret', { expiresIn: '1h' });

        res.status(200).json({ message: "Login successful", token });

    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 3. Update logged-in user information
const updateUser = async (req, res) => {
    try {
        const { name, email, phone, age } = req.body;
        const userId = req.userId; 

        if (email) {
            const emailExist = await User.findOne({ email, _id: { $ne: userId } });
            if (emailExist) {
                return res.status(409).json({ message: "Email already exists" });
            }
        }

        let updateData = { name, email, age };

        if (phone) {
             updateData.phone = CryptoJS.AES.encrypt(phone, 'mySuperSecretKey').toString();
        }

        const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true });
        
        if (!updatedUser) {
             return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ message: "User updated" });

    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 4. Delete logged-in user
const deleteUser = async (req, res) => {
    try {
        const userId = req.userId;

        const deletedUser = await User.findByIdAndDelete(userId);
        
        if (!deletedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ message: "User deleted" });

    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 5. Get logged-in user data by his ID
const getUserData = async (req, res) => {
    try {
        const userId = req.userId;
        const user = await User.findById(userId);

        if (!user) {
             return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json(user);

    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

module.exports = {
    signup,
    login,
    updateUser,
    deleteUser,
    getUserData
};