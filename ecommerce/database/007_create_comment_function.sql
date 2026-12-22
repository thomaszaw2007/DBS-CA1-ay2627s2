CREATE OR REPLACE FUNCTION public.create_comment(
    p_member_id INTEGER,
    p_review_id INTEGER,
    p_comment_text TEXT
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_comment_id INTEGER;
BEGIN

    -- Check if member exists
    IF NOT EXISTS (
        SELECT 1 FROM public.member
        WHERE id = p_member_id
    ) THEN
        RAISE EXCEPTION 'Member does not exist';
    END IF;

    -- Check if review exists
    IF NOT EXISTS (
        SELECT 1 FROM public.review
        WHERE id = p_review_id
    ) THEN
        RAISE EXCEPTION 'Review does not exist';
    END IF;

    -- Validate comment text
    IF p_comment_text IS NULL
        OR p_comment_text !~ '[^[:space:]]' THEN
        RAISE EXCEPTION 'Comment cannot be empty';
    END IF;

    -- Insert comment
    INSERT INTO public.review_comment (
        member_id,
        review_id,
        comment_text
    )
    VALUES (
        p_member_id,
        p_review_id,
        TRIM(p_comment_text)
    )
    RETURNING id INTO v_comment_id;

    RETURN v_comment_id;

END;
$$;