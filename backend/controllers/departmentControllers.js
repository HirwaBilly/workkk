import db from "../config/db.js";
import colors from "@colors/colors";

export const getAllDepartments = (req, res) => {
    try {
        const q = 'SELECT * FROM department';

        db.query(q, async (err, result) => {
            if (err) {
                return res.status(400).json({
                    success: false,
                    message: "Ann error Occured",
                    data: err
                })
            }
            res.status(200).json({
                success: true,
                data: result || []
            })
        })
    } catch (err) {
        console.log(colors.red(err));
        res.status(500).json({
            success: false,
            message: "System Error!"
        })
    }
}

export const createDepartment = (req, res) => {
    try {
        const { depName } = req.body;

        if (!depName) {
            return res.status(400).json({
                message: "Department name is required"
            });
        }

        const query = "INSERT INTO department (depName) VALUES (?)";

        db.query(query, [depName], (err, result) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.status(201).json({
                message: "Department created successfully",
                departmentId: result.insertId
            });

        });
    } catch (err) {
        console.log(colors.red(err));
        res.status(500).json({
            success: false,
            message: "System Error!"
        })
    }
}

export const updateDeaprtment = (req, res) => {
    try {
        const { id } = req.params;
        const { depName } = req.body;
        console.log(id)

        db.query('SELECT * FROM department WHERE depID = ? LIMIT 1', [id], (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'db error',
                    error: err
                });
            }

            if (result.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Invalid Id!'
                })
            }

            if (!depName) {
                return res.status(400).json({
                    success: false,
                    message: "Please fill in the depName Field!",

                })
            }
            const query = "UPDATE department SET depName = ? WHERE depID = ?";

            db.query(query, [depName, id], (err, updateResult) => {

                if (err) {
                    return res.status(500).json(err);
                }

                res.status(200).json({
                    success: true,
                    message: "Department updated successfully",
                    data: updateResult
                });

            });
        })


    } catch (err) {
        console.log(colors.red(err));
        res.status(500).json({
            success: false,
            message: "System Error!"
        })
    }
}

export const deleteDepartment = (req, res) => {
    try {
        const { id } = req.params;

        db.query('SELECT * FROM department WHERE depID = ? LIMIT 1', [id], (err, result) => {
            if(err){
                return res.status(500).json({
                    success: false,
                    message: "DB error",
                    error: err
                })
            }
            if(result.length === 0){
                return res.status(404).json({
                    succes: false,
                    message: "Incvalid ID!"
                })
            }

            const query = "DELETE FROM department WHERE depID = ?";

            db.query(query, [id], (err, deleteResult) => {

                if (err) {
                    return res.status(500).json(err);
                }

                res.status(200).json({
                    success: true,
                    message: "Department deleted successfully"
                });

            });
        })



    } catch (err) {
        console.log(colors.red(err));
        res.status(500).json({
            success: false,
            message: "System Error!"
        })
    }
}
