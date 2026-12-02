
import Report from "../models/Report.js";
import User from "../models/User.js";

// CREATE REPORT
export const createReport = async (req, res) => {
  try {
    const { reportedUser, reason, description } = req.body;

    if (!reportedUser || !reason) {
      return res.status(400).json({
        success: false,
        message: "Reported user and reason are required",
      });
    }

    if (reportedUser === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot report yourself",
      });
    }

    const validReasons = [
      "FAKE_PROFILE",
      "HARASSMENT",
      "SCAM",
      "INAPPROPRIATE_CONTENT",
      "SPAM",
      "OTHER",
    ];

    if (!validReasons.includes(reason)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report reason",
      });
    }

    const userExists = await User.exists({
      _id: reportedUser,
    });

    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: "Reported user not found",
      });
    }

    const report = await Report.create({
      reporter: req.user.id,
      reportedUser,
      reason,
      description: description || "",
    });

    res.status(201).json({
      success: true,
      message: "Report submitted successfully",
      report: {
        id: report._id,
        reason: report.reason,
        status: report.status,
        createdAt: report.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to submit report",
    });
  }
};

// GET MY SUBMITTED REPORTS
export const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({
      reporter: req.user.id,
    })
      .select("reportedUser reason description status createdAt reviewedAt")
      .populate("reportedUser", "name profileImage")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      reports,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch reports",
    });
  }
};
