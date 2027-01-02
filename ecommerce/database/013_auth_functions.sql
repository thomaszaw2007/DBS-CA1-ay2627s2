CREATE OR REPLACE FUNCTION public.get_member_by_username(
    p_username VARCHAR
)
RETURNS TABLE (
    id INTEGER,
    username VARCHAR(50),
    email VARCHAR(50),
    password VARCHAR(255),
    role INTEGER,
    gender CHARACTER(1),
    role_name VARCHAR(25)
)
LANGUAGE SQL
AS $$
    SELECT m.id, m.username, m.email,
        m.password, m.role, m.gender,
        mr.name
    FROM public.member m
    JOIN public.member_role mr
        ON m.role = mr.id
    WHERE m.username = p_username;
$$;


CREATE OR REPLACE FUNCTION public.create_member(
    p_username VARCHAR,
    p_email VARCHAR,
    p_dob DATE,
    p_password VARCHAR,
    p_gender CHARACTER(1)
)
RETURNS TABLE (
    id INTEGER,
    username VARCHAR(50),
    email VARCHAR(50)
)
LANGUAGE SQL
AS $$
    INSERT INTO public.member AS m (
        username, email, dob, password, role, gender
    )
    VALUES (
        p_username, p_email, p_dob, p_password, 2, p_gender
    )
    RETURNING m.id, m.username, m.email;
$$;