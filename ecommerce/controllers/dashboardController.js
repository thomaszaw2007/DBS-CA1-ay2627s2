const dashboardModel = require("../models/dashboardModel");

const getSaleOrderSummary = async (req, res) => {
    try {
        const filters = {
            startDate: req.query.startDate || null,
            endDate: req.query.endDate || null,
            category: req.query.category || null,
            gender: req.query.gender || null,
            status: req.query.status || null,
            sortBy: req.query.sortBy || "order_date"
        };

        const summary = await dashboardModel.getSaleOrderSummary(filters);

        res.json({
            success: true,
            ...summary
        });

    } catch (err) {
        console.error(err);

        if (err.code === "P0001") {
            return res.status(400).json({
                success: false,
                message: err.message
            });
        }

        if (err.code === "22007" || err.code === "22008") {
            return res.status(400).json({
                success: false,
                message: "Invalid date."
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to retrieve sales summary."
        });
    }
};

module.exports = { getSaleOrderSummary };