CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  avatar VARCHAR(255),
  age INT,
  height_cm DECIMAL(5,1),
  weight_kg DECIMAL(5,1),
  target_weight_kg DECIMAL(5,1),
  weekly_goal INT NOT NULL DEFAULT 4,
  goal VARCHAR(50) NOT NULL DEFAULT 'Tăng cơ',
  experience VARCHAR(50) NOT NULL DEFAULT 'Mới bắt đầu',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS exercises (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  name VARCHAR(120) NOT NULL,
  muscle_group VARCHAR(50) NOT NULL,
  secondary_muscle VARCHAR(100),
  equipment VARCHAR(100),
  instructions TEXT,
  media_url VARCHAR(500),
  suggested_sets INT NOT NULL DEFAULT 3,
  suggested_reps INT NOT NULL DEFAULT 10,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS workout_schedules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  muscle_group VARCHAR(100),
  workout_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  status ENUM('planned','done','missed') NOT NULL DEFAULT 'planned',
  INDEX (user_id, workout_date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS schedule_exercises (
  id INT AUTO_INCREMENT PRIMARY KEY,
  schedule_id INT NOT NULL,
  exercise_id INT NOT NULL,
  sets INT NOT NULL DEFAULT 3,
  reps INT NOT NULL DEFAULT 10,
  FOREIGN KEY (schedule_id) REFERENCES workout_schedules(id) ON DELETE CASCADE,
  FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS workout_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  schedule_id INT NULL,
  title VARCHAR(150) NOT NULL,
  started_at DATETIME NOT NULL,
  ended_at DATETIME NULL,
  note TEXT,
  INDEX (user_id, started_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (schedule_id) REFERENCES workout_schedules(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS workout_sets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id INT NOT NULL,
  exercise_id INT NOT NULL,
  weight_kg DECIMAL(6,2) NOT NULL DEFAULT 0,
  reps INT NOT NULL,
  rest_seconds INT NOT NULL DEFAULT 90,
  FOREIGN KEY (session_id) REFERENCES workout_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS progress (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  recorded_on DATE NOT NULL,
  weight_kg DECIMAL(5,1) NOT NULL,
  body_fat DECIMAL(4,1),
  waist_cm DECIMAL(5,1),
  UNIQUE KEY (user_id, recorded_on),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  ref_key VARCHAR(80) NOT NULL,
  message VARCHAR(255) NOT NULL,
  is_read TINYINT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY (user_id, ref_key),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
