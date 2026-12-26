const { query } = require("../config/database");

const createComment = async (memberId, reviewId, commentText) => {
    const result = await query(
        "SELECT public.create_comment($1, $2, $3) AS comment_id",
        [memberId, reviewId, commentText]
    );

    return result.rows[0];
};

const getComments = async (reviewId) => {
    const result = await query(
        "SELECT * FROM public.get_comments($1)",
        [reviewId]
    );

    return result.rows;
};

const deleteComment = async (memberId, commentId) => {
    const result = await query(
        "SELECT public.delete_comment($1, $2) AS comment_id",
        [memberId, commentId]
    );

    return result.rows[0];
};

module.exports = {
    createComment,
    getComments,
    deleteComment
};