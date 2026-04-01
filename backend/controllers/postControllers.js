import db from "../config/db.js";

export const createPost = (req, res) => {
    try {
        const { depID, postTitle } = req.body;

        if (!depID || !postTitle) {
            return res.status(400).json({
                message: "Department and Post Title are required"
            });
        }

        const query = `
INSERT INTO post (depID, postTitle)
VALUES (?, ?)
`;

        db.query(query, [depID, postTitle], (err, result) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.status(201).json({
                message: "Post created successfully",
                postId: result.insertId
            });

        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            success: false,
            message: "System Error!"
        })
    }
}



export const getAllPosts = (req, res) => {
    try {
        const q = 'SELECT * FROM post';

        db.query(q, (err, result) => {
            if(err){
                return res.status(400).json({
                    success: false,
                    message: 'Ann error Occored!',
                    data: err
                })
            }
            res.status(200).json({
                success: true,
                message: 'Fetch Successfull!',
                data: result
            })
        })
    } catch (err) {
        console.log(err);
        res.status(500).json({
            success: false,
            message: "System Error!"
        })
    }
}


export const updatePost = (req, res) => {
    try {
        const { id } = req.params;
        const { depID, postTitle } = req.body;

        if (!depID || !postTitle) {
            return res.status(400).json({
                success: false,
                message: "Department and Post Title are required"
            });
        }

        const query = `
UPDATE post
SET depID = ?, postTitle = ?
WHERE PostID = ?
`;

        db.query(query, [depID, postTitle, id], (err, result) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Post updated successfully"
            });

        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            success: false,
            message: "System Error!"
        })
    }
}


export const deletePost = (req, res) => {
    try {
        const { id } = req.params;

        const query = `
DELETE FROM post
WHERE PostID = ?
`;

        db.query(query, [id], (err, result) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Post deleted successfully"
            });

        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            success: false,
            message: "System Error!"
        })
    }
}
