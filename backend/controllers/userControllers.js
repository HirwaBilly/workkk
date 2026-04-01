import bcrypt from 'bcryptjs';
import db from '../config/db.js';

const normalize = (value) => (value === '' || value === undefined ? null : value);

export const adminLogin = (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required Fields!"
            })
        }
        // check if exist
        const q = `SELECT * FROM users WHERE username = ?`;
        db.query(q, [username], async (err, result) => {
            if (err) {
                return res.status(400).json({
                    success: false,
                    data: err
                })
            }
            if (result.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Admin Not Found!'
                })
            }
            const user = result[0];

            const match = password == user.password ? true : false;

            if (match == false) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid Password!'
                })
            }

            req.session.admin = {
                id: user.userID,
                username: user.username
            }

            res.status(200).json({
                success: true,
                message: "Admin Logged In Successfully",
                admin: req.session.admin
            })
        })


    } catch (err) {
        console.log(err);
        res.status(500).json({
            success: false,
            message: "System Error"
        })
    }
}

export const getAllUsers = (req, res) => {
    try {
        const q = `
SELECT u.userID, u.employeeID, u.username, s.firstName, s.lastName
FROM users u
LEFT JOIN staff s ON u.employeeID = s.employeeID
ORDER BY u.userID DESC
`;
        db.query(q, (err, result) => {
            if (err) {
                return res.status(500).json({ success: false, message: 'DB error', data: err });
            }
            res.status(200).json({ success: true, data: result || [] });
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ success: false, message: "System Error" });
    }
}

export const createUser = (req, res) => {
    try {
        const { employeeID, username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ success: false, message: "username and password are required" });
        }
        const q = `INSERT INTO users (employeeID, username, password) VALUES (?, ?, ?)`;
        db.query(q, [normalize(employeeID), username, password], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({ success: false, message: "Username or employee already linked" });
                }
                return res.status(500).json(err);
            }
            res.status(201).json({ success: true, message: 'User created', userID: result.insertId });
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ success: false, message: "System Error" });
    }
}

export const updateUser = (req, res) => {
    try {
        const { id } = req.params;
        const { employeeID, username, password } = req.body;
        if (!username) {
            return res.status(400).json({ success: false, message: "username is required" });
        }
        const q = `
UPDATE users
SET employeeID = ?, username = ?, password = COALESCE(?, password)
WHERE userID = ?
`;
        db.query(q, [normalize(employeeID), username, normalize(password), id], (err) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({ success: false, message: "Username or employee already linked" });
                }
                return res.status(500).json(err);
            }
            res.status(200).json({ success: true, message: 'User updated' });
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ success: false, message: "System Error" });
    }
}

export const deleteUser = (req, res) => {
    try {
        const { id } = req.params;
        db.query('DELETE FROM users WHERE userID = ?', [id], (err) => {
            if (err) {
                return res.status(500).json(err);
            }
            res.status(200).json({ success: true, message: 'User deleted' });
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ success: false, message: "System Error" });
    }
}

export const adminLogout = (req, res) => {
    try {
        req.session.destroy((err) => {
            if(err){
                return res.status(400).json({
                    success: false,
                    message: "Logout Failed!"
                })
            }

            res.clearCookie('connect.sid');

            res.status(200).json({
                success: true,
                message: 'User Logged out Successfully'
            })
        })
    } catch (err) {
        console.log(err);
        res.status(500).json({
            success: false,
            message: "System Error"
        })
    }
}
