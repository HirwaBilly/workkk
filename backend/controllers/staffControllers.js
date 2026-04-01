import db from "../config/db.js";

const normalize = (value) => (value === "" || value === undefined ? null : value);

export const createStaff = (req, res) => {
  try {
    const { depID, postID, firstName, lastName, gender, DOB, email, phone, address } = req.body;

    if (!firstName || !lastName) {
      return res.status(400).json({
        success: false,
        message: "firstName and lastName are required",
      });
    }

    const query = `
INSERT INTO staff (depID, postID, firstName, lastName, gender, DOB, email, phone, address)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

    const values = [
      normalize(depID),
      normalize(postID),
      firstName,
      lastName,
      normalize(gender),
      normalize(DOB),
      normalize(email),
      normalize(phone),
      normalize(address),
    ];

    db.query(query, values, (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(409).json({
            success: false,
            message: "Email already exists",
          });
        }
        return res.status(500).json(err);
      }

      res.status(201).json({
        success: true,
        message: "Staff created successfully",
        employeeID: result.insertId,
      });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "System Error!",
    });
  }
};

export const getAllStaff = (req, res) => {
  try {
    const q = `
SELECT
  s.employeeID,
  s.depID,
  s.postID,
  s.firstName,
  s.lastName,
  s.gender,
  DATE_FORMAT(s.DOB, '%Y-%m-%d') AS DOB,
  s.email,
  s.phone,
  s.address,
  d.depName,
  p.postTitle,
  r.resID,
  DATE_FORMAT(r.hireDate, '%Y-%m-%d') AS hireDate,
  r.status AS recruitStatus,
  r.salary AS recruitSalary
FROM staff s
LEFT JOIN department d ON s.depID = d.depID
LEFT JOIN post p ON s.postID = p.PostID
LEFT JOIN recruitment r ON r.employeeID = s.employeeID
ORDER BY s.employeeID DESC
`;

    db.query(q, (err, result) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "An error occurred!",
          data: err,
        });
      }

      res.status(200).json({
        success: true,
        data: result || [],
      });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "System Error!",
    });
  }
};

export const updateStaff = (req, res) => {
  try {
    const { id } = req.params;
    const { depID, postID, firstName, lastName, gender, DOB, email, phone, address } = req.body;

    if (!firstName || !lastName) {
      return res.status(400).json({
        success: false,
        message: "firstName and lastName are required",
      });
    }

    const query = `
UPDATE staff
SET depID = ?, postID = ?, firstName = ?, lastName = ?, gender = ?, DOB = ?, email = ?, phone = ?, address = ?
WHERE employeeID = ?
`;

    const values = [
      normalize(depID),
      normalize(postID),
      firstName,
      lastName,
      normalize(gender),
      normalize(DOB),
      normalize(email),
      normalize(phone),
      normalize(address),
      id,
    ];

    db.query(query, values, (err) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(409).json({
            success: false,
            message: "Email already exists",
          });
        }
        return res.status(500).json(err);
      }

      res.status(200).json({
        success: true,
        message: "Staff updated successfully",
      });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "System Error!",
    });
  }
};

export const deleteStaff = (req, res) => {
  try {
    const { id } = req.params;

    const query = `
DELETE FROM staff
WHERE employeeID = ?
`;

    db.query(query, [id], (err) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.status(200).json({
        success: true,
        message: "Staff deleted successfully",
      });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "System Error!",
    });
  }
};
