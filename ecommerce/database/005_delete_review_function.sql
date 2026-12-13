CREATE OR REPLACE FUNCTION public.delete_review(
    p_member_id INTEGER,
    p_review_id INTEGER
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
BEGIN

    -- Delete review belonging to the member
    DELETE FROM public.review
    WHERE id = p_review_id
    AND member_id = p_member_id;

    -- Check whether the review was deleted
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Review not found or access denied';
    END IF;

    RETURN p_review_id;

END;
$$;