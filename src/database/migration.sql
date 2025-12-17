CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INTEGER NOT NULL CHECK (age >= 1 AND age <= 150),
    "group" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_students_group ON students("group");
CREATE INDEX IF NOT EXISTS idx_students_created_at ON students("createdAt");

COMMENT ON TABLE students IS 'Таблица для хранения данных студентов';
COMMENT ON COLUMN students.id IS 'Уникальный идентификатор студента';
COMMENT ON COLUMN students.name IS 'Имя студента (1-100 символов)';
COMMENT ON COLUMN students.age IS 'Возраст студента (1-150 лет)';
COMMENT ON COLUMN students."group" IS 'Группа студента';
COMMENT ON COLUMN students."createdAt" IS 'Дата и время создания записи';
COMMENT ON COLUMN students."updatedAt" IS 'Дата и время последнего обновления записи';

