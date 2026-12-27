BEGIN;

ALTER TABLE public.review_comment
ADD COLUMN parent_comment_id INTEGER,
ADD COLUMN is_deleted BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.review_comment
ADD CONSTRAINT uq_comment_review UNIQUE (id, review_id);

ALTER TABLE public.review_comment
ADD CONSTRAINT fk_parent_comment
FOREIGN KEY (parent_comment_id, review_id)
REFERENCES public.review_comment(id, review_id);

CREATE INDEX idx_comment_parent
ON public.review_comment(parent_comment_id);


-- Create comments and replies
DROP FUNCTION public.create_comment(INTEGER, INTEGER, TEXT);

CREATE FUNCTION public.create_comment(
    p_member_id INTEGER,
    p_review_id INTEGER,
    p_comment_text TEXT,
    p_parent_comment_id INTEGER DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_comment_id INTEGER;
    v_review_author INTEGER;
    v_parent_author INTEGER;
BEGIN

    IF NOT EXISTS (
        SELECT 1 FROM public.member
        WHERE id = p_member_id
    ) THEN
        RAISE EXCEPTION 'Member does not exist';
    END IF;

    SELECT member_id INTO v_review_author
    FROM public.review
    WHERE id = p_review_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Review does not exist';
    END IF;

    IF p_comment_text IS NULL
        OR p_comment_text !~ '[^[:space:]]' THEN
        RAISE EXCEPTION 'Comment cannot be empty';
    END IF;

    IF p_parent_comment_id IS NULL THEN

        IF p_member_id = v_review_author THEN
            RAISE EXCEPTION
                'You cannot comment directly on your own review';
        END IF;

    ELSE

        SELECT member_id INTO v_parent_author
        FROM public.review_comment
        WHERE id = p_parent_comment_id
        AND review_id = p_review_id
        AND is_deleted = FALSE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Parent comment is invalid';
        END IF;

        IF p_member_id = v_review_author
            AND p_member_id = v_parent_author THEN
            RAISE EXCEPTION
                'You can only reply to other members';
        END IF;

    END IF;

    INSERT INTO public.review_comment (
        member_id,
        review_id,
        comment_text,
        parent_comment_id
    )
    VALUES (
        p_member_id,
        p_review_id,
        TRIM(p_comment_text),
        p_parent_comment_id
    )
    RETURNING id INTO v_comment_id;

    RETURN v_comment_id;

END;
$$;


-- Delete comments while preserving replies
CREATE OR REPLACE FUNCTION public.delete_comment(
    p_member_id INTEGER,
    p_comment_id INTEGER
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_review_id INTEGER;
BEGIN

    SELECT review_id INTO v_review_id
    FROM public.review_comment
    WHERE id = p_comment_id
    AND member_id = p_member_id
    AND is_deleted = FALSE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Comment not found or access denied';
    END IF;

    PERFORM 1 FROM public.review
    WHERE id = v_review_id
    FOR UPDATE;

    PERFORM 1 FROM public.review_comment
    WHERE id = p_comment_id
    AND member_id = p_member_id
    AND is_deleted = FALSE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Comment not found or access denied';
    END IF;

    IF EXISTS (
        SELECT 1 FROM public.review_comment
        WHERE parent_comment_id = p_comment_id
    ) THEN

        UPDATE public.review_comment
        SET comment_text = '[Deleted comment]',
            is_deleted = TRUE
        WHERE id = p_comment_id;

    ELSE

        DELETE FROM public.review_comment
        WHERE id = p_comment_id;

    END IF;

    RETURN p_comment_id;

END;
$$;


-- Retrieve comments and their relationships
DROP FUNCTION public.get_comments(INTEGER);

CREATE FUNCTION public.get_comments(
    p_review_id INTEGER
)
RETURNS TABLE (
    comment_id INTEGER,
    member_id INTEGER,
    username VARCHAR(50),
    comment_text TEXT,
    created_at TIMESTAMPTZ,
    parent_comment_id INTEGER,
    is_deleted BOOLEAN
)
LANGUAGE plpgsql
AS $$
BEGIN

    IF NOT EXISTS (
        SELECT 1 FROM public.review
        WHERE id = p_review_id
    ) THEN
        RAISE EXCEPTION 'Review does not exist';
    END IF;

    RETURN QUERY
    SELECT
        c.id,
        c.member_id,
        m.username,
        c.comment_text,
        c.created_at,
        c.parent_comment_id,
        c.is_deleted
    FROM public.review_comment c
    JOIN public.member m
        ON c.member_id = m.id
    WHERE c.review_id = p_review_id
    ORDER BY c.created_at ASC, c.id ASC;

END;
$$;

COMMIT;