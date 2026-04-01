import db from "../config/db.js";

const normalize = (value) => (value === "" || value === undefined ? null : value);

const isFutureDate = (dateStr) => {
  if (!dateStr) return false;
  const input = new Date(dateStr);
  const today = new Date();
  // strip time
  input.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return input.getTime() > today.getTime();
};

export const createRecruitment = (req, res) => {
  try {
    const { employeeID, hireDate, salary, status } = req.body;

    if (!hireDate) {
      return res.status(400).json({ success: false, message: "hireDate is required" });
    }
    if (isFutureDate(hireDate)) {
      return res.status(400).json({ success: false, message: "hireDate cannot be in the future" });
    }

    const query = `
INSERT INTO recruitment (employeeID, hireDate, salary, status)
VALUES (?, ?, ?, ?)
`;

    db.query(
      query,
      [normalize(employeeID), hireDate, normalize(salary), normalize(status)],
      (err, result) => {
        if (err) {
          return res.status(500).json(err);
        }
        res.status(201).json({
          success: true,
          message: "Recruitment created successfully",
          resID: result.insertId,
        });
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "System Error!" });
  }
};

export const getAllRecruitments = (req, res) => {
  try {
    const q = `
SELECT
  r.resID,
  r.employeeID,
  r.hireDate,
  r.salary,
  r.status,
  s.firstName,
  s.lastName
FROM recruitment r
LEFT JOIN staff s ON r.employeeID = s.employeeID
ORDER BY r.resID DESC
`;

    db.query(q, (err, result) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "An error occurred!",
          data: err,
        });
      }
      res.status(200).json({ success: true, data: result || [] });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "System Error!" });
  }
};

export const updateRecruitment = (req, res) => {
  try {
    const { id } = req.params;
    const { employeeID, hireDate, salary, status } = req.body;

    if (!hireDate) {
      return res.status(400).json({ success: false, message: "hireDate is required" });
    }
    if (isFutureDate(hireDate)) {
      return res.status(400).json({ success: false, message: "hireDate cannot be in the future" });
    }

    const query = `
UPDATE recruitment
SET employeeID = ?, hireDate = ?, salary = ?, status = ?
WHERE resID = ?
`;

    db.query(
      query,
      [normalize(employeeID), hireDate, normalize(salary), normalize(status), id],
      (err) => {
        if (err) {
          return res.status(500).json(err);
        }
        res.status(200).json({ success: true, message: "Recruitment updated successfully" });
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "System Error!" });
  }
};

export const deleteRecruitment = (req, res) => {
  try {
    const { id } = req.params;

    db.query("DELETE FROM recruitment WHERE resID = ?", [id], (err) => {
      if (err) {
        return res.status(500).json(err);
      }
      res.status(200).json({ success: true, message: "Recruitment deleted successfully" });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "System Error!" });
  }
};
