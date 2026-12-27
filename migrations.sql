-- Creo il database con utf8mb4, per salvare correttamente accenti e simboli
CREATE DATABASE IF NOT EXISTS reach17
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE reach17;

-- Creo le tipologie di corso: ogni nome può esistere una sola volta
CREATE TABLE IF NOT EXISTS course_types (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT uq_course_types_name UNIQUE (name)
);

-- Creo gli atenei: ogni nome può esistere una sola volta
CREATE TABLE IF NOT EXISTS universities (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT uq_universities_name UNIQUE (name)
);

-- Creo i corsi: ognuno appartiene a una tipologia
CREATE TABLE IF NOT EXISTS courses (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  course_type_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  -- Permetto lo stesso nome solo in tipologie diverse
  CONSTRAINT uq_courses_name_type UNIQUE (name, course_type_id),
  -- Blocco la cancellazione di una tipologia usata da almeno un corso
  CONSTRAINT fk_courses_course_type
    FOREIGN KEY (course_type_id) REFERENCES course_types (id)
    ON DELETE RESTRICT
);

-- Collego corsi e atenei: un corso può svolgersi in più atenei
CREATE TABLE IF NOT EXISTS course_universities (
  course_id INT UNSIGNED NOT NULL,
  university_id INT UNSIGNED NOT NULL,
  -- Uso la coppia come chiave, così non posso ripetere la stessa associazione
  PRIMARY KEY (course_id, university_id),
  -- Se cancello un corso o un ateneo, elimino solo i suoi collegamenti
  CONSTRAINT fk_course_universities_course
    FOREIGN KEY (course_id) REFERENCES courses (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_course_universities_university
    FOREIGN KEY (university_id) REFERENCES universities (id)
    ON DELETE CASCADE
);