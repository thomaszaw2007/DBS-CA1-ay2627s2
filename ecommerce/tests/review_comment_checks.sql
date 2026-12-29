BEGIN;

DO $$
DECLARE
    author_id INTEGER;
    member_id INTEGER;
    product_id INTEGER;
    review_id INTEGER;
    comment_id INTEGER;
    reply_id INTEGER;
BEGIN

    -- Find a completed purchase without an existing review
    SELECT so.member_id, soi.product_id
    INTO author_id, product_id
    FROM public.sale_order so
    JOIN public.sale_order_item soi
        ON so.id = soi.sale_order_id
    WHERE so.status = 'COMPLETED'
    AND so.member_id IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM public.review r
        WHERE r.member_id = so.member_id
        AND r.product_id = soi.product_id
    )
    LIMIT 1;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'No available purchase for testing';
    END IF;

    SELECT m.id INTO member_id
    FROM public.member m
    WHERE m.id <> author_id AND m.role = 2
    LIMIT 1;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Another member is required';
    END IF;

    -- Test review creation
    review_id := public.create_review(
        author_id, product_id, 5, 'Test review'
    );

    RAISE NOTICE 'Review created successfully';

    -- Test review update
    PERFORM public.update_review(
        author_id, review_id, 4, 'Updated review'
    );

    IF NOT EXISTS (
        SELECT 1 FROM public.review r
        WHERE r.id = review_id AND r.rating = 4
    ) THEN
        RAISE EXCEPTION 'Review update failed';
    END IF;

    RAISE NOTICE 'Review updated successfully';

    -- Test comment creation
    comment_id := public.create_comment(
        member_id, review_id, 'Test comment', NULL
    );

    -- Test nested reply
    reply_id := public.create_comment(
        author_id, review_id, 'Test reply', comment_id
    );

    IF NOT EXISTS (
        SELECT 1 FROM public.review_comment c
        WHERE c.id = reply_id
        AND c.parent_comment_id = comment_id
    ) THEN
        RAISE EXCEPTION 'Reply creation failed';
    END IF;

    RAISE NOTICE 'Comment and reply created successfully';

    -- Test unauthorized deletion
    BEGIN
        PERFORM public.delete_comment(author_id, comment_id);

        RAISE EXCEPTION 'Unauthorized deletion was allowed';

    EXCEPTION WHEN raise_exception THEN
        IF SQLERRM <> 'Comment not found or access denied' THEN
            RAISE;
        END IF;
    END;

    RAISE NOTICE 'Comment ownership check passed';

    -- Test comment deletion
    PERFORM public.delete_comment(member_id, comment_id);

    IF NOT EXISTS (
        SELECT 1 FROM public.review_comment c
        WHERE c.id = reply_id
    ) THEN
        RAISE EXCEPTION 'Reply was incorrectly deleted';
    END IF;

    RAISE NOTICE 'Comment deleted and reply preserved';

    -- Test review deletion
    PERFORM public.delete_review(author_id, review_id);

    IF EXISTS (
        SELECT 1 FROM public.review_comment c
        WHERE c.review_id = review_id
    ) THEN
        RAISE EXCEPTION 'Related comments were not removed';
    END IF;

    RAISE NOTICE 'Review and related comments deleted successfully';

END;
$$;

ROLLBACK;