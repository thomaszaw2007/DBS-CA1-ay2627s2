CREATE OR REPLACE FUNCTION public.get_product_details(
    p_product_id INTEGER
)
RETURNS TABLE (
    id INTEGER,
    name VARCHAR(255),
    description TEXT,
    unit_price NUMERIC,
    stock_quantity NUMERIC,
    country VARCHAR(100),
    product_type VARCHAR(50),
    image_url VARCHAR(255),
    manufactured_on TIMESTAMP,
    review_count BIGINT,
    average_rating NUMERIC
)
LANGUAGE SQL
AS $$
    SELECT p.*,
        COUNT(r.id),
        ROUND(AVG(r.rating), 1)
    FROM public.product p
    LEFT JOIN public.review r
        ON p.id = r.product_id
    WHERE p.id = p_product_id
    GROUP BY p.id;
$$;


CREATE OR REPLACE FUNCTION public.get_product_reviews(
    p_product_id INTEGER
)
RETURNS TABLE (
    id INTEGER,
    member_id INTEGER,
    rating INTEGER,
    review_text TEXT,
    updated_at TIMESTAMPTZ,
    member_username VARCHAR(50)
)
LANGUAGE SQL
AS $$
    SELECT r.id, r.member_id, r.rating,
        r.review_text, r.updated_at,
        m.username
    FROM public.review r
    JOIN public.member m
        ON r.member_id = m.id
    WHERE r.product_id = p_product_id
    ORDER BY r.updated_at DESC, r.id DESC;
$$;