CREATE OR REPLACE FUNCTION public.get_sale_order_summary(
    p_start_date DATE DEFAULT NULL,
    p_end_date DATE DEFAULT NULL,
    p_category TEXT DEFAULT NULL,
    p_gender TEXT DEFAULT NULL,
    p_status TEXT DEFAULT NULL,
    p_sort TEXT DEFAULT 'order_date'
)
RETURNS JSONB
LANGUAGE plpgsql
AS $$
DECLARE
    result JSONB;
BEGIN
    IF p_start_date > p_end_date THEN
        RAISE EXCEPTION 'Invalid date range';
    END IF;

    IF p_gender IS NOT NULL
        AND p_gender NOT IN ('M', 'F') THEN
        RAISE EXCEPTION 'Invalid gender';
    END IF;

    IF p_status IS NOT NULL
        AND p_status NOT IN ('COMPLETED', 'PACKING', 'CANCELLED') THEN
        RAISE EXCEPTION 'Invalid status';
    END IF;

    IF p_sort IS NULL OR p_sort NOT IN (
        'order_date', 'total_amount', 'customer_name', 'status'
    ) THEN
        RAISE EXCEPTION 'Invalid sorting option';
    END IF;

    -- Retrieve and group sales data
    WITH sales AS (
        SELECT
            so.id AS order_id,
            so.order_datetime AS order_date,
            m.id AS member_id,
            m.username AS customer_name,
            m.gender,
            p.id AS product_id,
            p.name AS product_name,
            p.product_type AS category,
            SUM(soi.quantity) AS quantity,
            p.unit_price,
            SUM(soi.quantity * p.unit_price) AS total_amount,
            so.status
        FROM public.sale_order so
        JOIN public.member m ON so.member_id = m.id
        JOIN public.sale_order_item soi ON so.id = soi.sale_order_id
        JOIN public.product p ON soi.product_id = p.id
        WHERE
            (p_start_date IS NULL OR so.order_datetime >= p_start_date)
            AND (p_end_date IS NULL OR so.order_datetime < p_end_date + 1)
            AND (p_category IS NULL OR p.product_type = p_category)
            AND (p_gender IS NULL OR m.gender = p_gender)
            AND (p_status IS NULL OR so.status = p_status)
        GROUP BY
            so.id, so.order_datetime, m.id, m.username,
            m.gender, p.id, p.name, p.product_type,
            p.unit_price, so.status
    ),

    -- Total amount for each order
    orders AS (
        SELECT
            order_id,
            member_id,
            status,
            SUM(total_amount) AS order_total
        FROM sales
        GROUP BY order_id, member_id, status
    ),

    -- Summary for each product
    products AS (
        SELECT
            product_id,
            product_name,
            category,
            COUNT(DISTINCT order_id) AS total_orders,
            SUM(quantity) AS total_quantity,
            SUM(total_amount) AS total_amount
        FROM sales
        GROUP BY product_id, product_name, category
    ),

    -- Dashboard statistics
    stats AS (
        SELECT
            COUNT(*) AS total_orders,
            COUNT(DISTINCT member_id) AS total_customers,
            COALESCE(SUM(order_total)
                FILTER (WHERE status = 'COMPLETED'), 0)
                AS total_revenue,
            COALESCE(AVG(order_total)
                FILTER (WHERE status = 'COMPLETED'), 0)
                AS average_order_value
        FROM orders
    )

    SELECT jsonb_build_object(
        'rows', COALESCE(
            (
                SELECT jsonb_agg(
                    to_jsonb(s)
                    ORDER BY
                        CASE WHEN p_sort = 'order_date'
                            THEN order_date END DESC,
                        CASE WHEN p_sort = 'total_amount'
                            THEN total_amount END DESC,
                        CASE WHEN p_sort = 'customer_name'
                            THEN customer_name END ASC,
                        CASE WHEN p_sort = 'status'
                            THEN status END ASC,
                        order_id, product_id
                )
                FROM sales s
            ), '[]'::JSONB
        ),
        'product_summary', COALESCE(
            (
                SELECT jsonb_agg(
                    to_jsonb(p)
                    ORDER BY total_amount DESC, product_id
                )
                FROM products p
            ), '[]'::JSONB
        ),
        'stats', (SELECT to_jsonb(s) FROM stats s)
    ) INTO result;

    RETURN result;
END;
$$;