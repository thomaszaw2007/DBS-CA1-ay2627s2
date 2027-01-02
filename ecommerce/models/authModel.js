const { query } = require("../config/database");

const findByUsername = async (username) => {
    const result = await query(
        "SELECT * FROM public.get_member_by_username($1)",
        [username]
    );

    return result.rows[0];
};

const createMember = async (
    username,
    email,
    dob,
    hashedPassword,
    gender
) => {
    const result = await query(
        "SELECT * FROM public.create_member($1, $2, $3, $4, $5)",
        [username, email, dob, hashedPassword, gender]
    );

    return result.rows[0];
};

module.exports = {
    findByUsername,
    createMember
};