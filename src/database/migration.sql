CREATE TABLE IF NOT EXISTS roles (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_roles_name ON roles(name);

COMMENT ON TABLE roles IS 'Таблица для хранения ролей пользователей';
COMMENT ON COLUMN roles.id IS 'Уникальный идентификатор роли';
COMMENT ON COLUMN roles.name IS 'Название роли (1-50 символов)';

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    surname VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role_id VARCHAR(255) NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role_id ON users(role_id);

COMMENT ON TABLE users IS 'Таблица для хранения данных пользователей';
COMMENT ON COLUMN users.id IS 'Уникальный идентификатор пользователя';
COMMENT ON COLUMN users.name IS 'Имя пользователя (1-100 символов)';
COMMENT ON COLUMN users.surname IS 'Фамилия пользователя (1-100 символов)';
COMMENT ON COLUMN users.email IS 'Email пользователя (уникальный)';
COMMENT ON COLUMN users.password IS 'Зашифрованный пароль пользователя';
COMMENT ON COLUMN users.role_id IS 'Идентификатор роли пользователя';

CREATE TABLE IF NOT EXISTS subjects (
    id VARCHAR(255) PRIMARY KEY,
    subject_name VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_subjects_name ON subjects(subject_name);

COMMENT ON TABLE subjects IS 'Таблица для хранения информации о предметах';
COMMENT ON COLUMN subjects.id IS 'Уникальный идентификатор предмета';
COMMENT ON COLUMN subjects.subject_name IS 'Название предмета (1-255 символов)';

DELETE FROM students;

CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INTEGER NOT NULL CHECK (age >= 1 AND age <= 150),
    "group" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'students' AND column_name = 'user_id'
    ) THEN
        ALTER TABLE students ADD COLUMN user_id VARCHAR(255) NOT NULL;
        
        ALTER TABLE students 
        ADD CONSTRAINT fk_students_user_id 
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
    ELSE
        ALTER TABLE students ALTER COLUMN user_id SET NOT NULL;
        
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.table_constraints 
            WHERE table_name = 'students' 
            AND constraint_name = 'fk_students_user_id'
        ) THEN
            ALTER TABLE students 
            ADD CONSTRAINT fk_students_user_id 
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
        END IF;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_students_group ON students("group");
CREATE INDEX IF NOT EXISTS idx_students_created_at ON students("createdAt");
CREATE INDEX IF NOT EXISTS idx_students_user_id ON students(user_id);

COMMENT ON TABLE students IS 'Таблица для хранения данных студентов';
COMMENT ON COLUMN students.id IS 'Уникальный идентификатор студента';
COMMENT ON COLUMN students.name IS 'Имя студента (1-100 символов)';
COMMENT ON COLUMN students.age IS 'Возраст студента (1-150 лет)';
COMMENT ON COLUMN students."group" IS 'Группа студента';
COMMENT ON COLUMN students.user_id IS 'Идентификатор пользователя, связанного со студентом';
COMMENT ON COLUMN students."createdAt" IS 'Дата и время создания записи';
COMMENT ON COLUMN students."updatedAt" IS 'Дата и время последнего обновления записи';

CREATE TABLE IF NOT EXISTS grades (
    id VARCHAR(255) PRIMARY KEY,
    subject_id VARCHAR(255) NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    student_id VARCHAR(255) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    grade INTEGER NOT NULL CHECK (grade >= 1 AND grade <= 100),
    evaluated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_grades_subject_id ON grades(subject_id);
CREATE INDEX IF NOT EXISTS idx_grades_student_id ON grades(student_id);
CREATE INDEX IF NOT EXISTS idx_grades_evaluated_at ON grades(evaluated_at);

COMMENT ON TABLE grades IS 'Таблица для хранения оценок студентов';
COMMENT ON COLUMN grades.id IS 'Уникальный идентификатор оценки';
COMMENT ON COLUMN grades.subject_id IS 'Идентификатор предмета';
COMMENT ON COLUMN grades.student_id IS 'Идентификатор студента';
COMMENT ON COLUMN grades.grade IS 'Оценка (1-100)';
COMMENT ON COLUMN grades.evaluated_at IS 'Дата и время выставления оценки';

