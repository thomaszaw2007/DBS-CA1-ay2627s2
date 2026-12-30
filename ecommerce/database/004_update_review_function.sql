CREATE OR REPLACE FUNCTION public.update_review(
    p_member_id INTEGER,
    p_review_id INTEGER,
    p_rating INTEGER,
    p_review_text TEXT
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
BEGIN

    -- Validate rating
    IF p_rating IS NULL OR p_rating NOT BETWEEN 1 AND 5 THEN
        RAISE EXCEPTION 'Rating must be between 1 and 5';
    END IF;

    -- Validate review text
   IF p_review_text IS NULL
    OR p_review_text !~ '[^[:space:]]' THEN
        RAISE EXCEPTION 'Review text cannot be empty';
    END IF;

    -- Update review belonging to the member
    UPDATE public.review
    SET rating = p_rating,
        review_text = TRIM(p_review_text),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_review_id
    AND member_id = p_member_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Review not found or access denied';
    END IF;

    RETURN p_review_id;

END;
$$;