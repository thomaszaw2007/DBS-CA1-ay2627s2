CREATE OR REPLACE FUNCTION public.create_review(
    p_member_id INTEGER,
    p_product_id INTEGER,
    p_rating INTEGER,
    p_review_text TEXT
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_review_id INTEGER;
BEGIN

    -- Check if member exists
    IF NOT EXISTS (
        SELECT 1 FROM public.member
        WHERE id = p_member_id
    ) THEN
        RAISE EXCEPTION 'Member does not exist';
    END IF;

    -- Check if product exists
    IF NOT EXISTS (
        SELECT 1 FROM public.product
        WHERE id = p_product_id
    ) THEN
        RAISE EXCEPTION 'Product does not exist';
    END IF;

    -- Check if member has completed an order for this product
    IF NOT EXISTS (
        SELECT 1
        FROM public.sale_order so
        JOIN public.sale_order_item soi
            ON so.id = soi.sale_order_id
        WHERE so.member_id = p_member_id
        AND soi.product_id = p_product_id
        AND so.status = 'COMPLETED'
    ) THEN
        RAISE EXCEPTION
            'You can only review products you have purchased and completed';
    END IF;

    -- Validate rating
    IF p_rating IS NULL OR p_rating NOT BETWEEN 1 AND 5 THEN
        RAISE EXCEPTION 'Rating must be between 1 and 5';
    END IF;

    -- Validate review text
    IF p_review_text IS NULL
    OR p_review_text !~ '[^[:space:]]' THEN
        RAISE EXCEPTION 'Review text cannot be empty';
    END IF;

    -- Check for existing review
    IF EXISTS (
        SELECT 1 FROM public.review
        WHERE member_id = p_member_id
        AND product_id = p_product_id
    ) THEN
        RAISE EXCEPTION 'You have already reviewed this product';
    END IF;

    -- Insert the review
    INSERT INTO public.review (
        member_id,
        product_id,
        rating,
        review_text
    )
    VALUES (
        p_member_id,
        p_product_id,
        p_rating,
        TRIM(p_review_text)
    )
    RETURNING id INTO v_review_id;

    RETURN v_review_id;

END;
$$;