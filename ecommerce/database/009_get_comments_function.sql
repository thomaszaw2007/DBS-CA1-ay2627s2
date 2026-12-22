CREATE OR REPLACE FUNCTION public.get_comments(
    p_review_id INTEGER
)
RETURNS TABLE (
    comment_id INTEGER,
    member_id INTEGER,
    username VARCHAR(50),
    comment_text TEXT,
    created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
AS $$
BEGIN

    -- Check if review exists
    IF NOT EXISTS (
        SELECT 1 FROM public.review
        WHERE id = p_review_id
    ) THEN
        RAISE EXCEPTION 'Review does not exist';
    END IF;

    -- Retrieve comments and their authors
    RETURN QUERY
    SELECT
        c.id,
        c.member_id,
        m.username,
        c.comment_text,
        c.created_at
    FROM public.review_comment c
    JOIN public.member m
        ON c.member_id = m.id
    WHERE c.review_id = p_review_id
    ORDER BY c.created_at ASC, c.id ASC;

END;
$$;