CREATE OR REPLACE FUNCTION public.delete_comment(
    p_member_id INTEGER,
    p_comment_id INTEGER
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
BEGIN

    -- Delete comment belonging to the member
    DELETE FROM public.review_comment
    WHERE id = p_comment_id
    AND member_id = p_member_id;

    -- Check whether deletion was successful
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Comment not found or access denied';
    END IF;

    RETURN p_comment_id;

END;
$$;