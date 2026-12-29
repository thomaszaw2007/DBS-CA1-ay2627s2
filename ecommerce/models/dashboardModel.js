const { query } = require("../config/database");

const getSaleOrderSummary = async (filters) => {
    const result = await query(
        "SELECT public.get_sale_order_summary($1, $2, $3, $4, $5, $6) AS summary",
        [
            filters.startDate,
            filters.endDate,
            filters.category,
            filters.gender,
            filters.status,
            filters.sortBy
        ]
    );

    return result.rows[0].summary;
};

module.exports = { getSaleOrderSummary };