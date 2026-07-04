CREATE DATABASE IF NOT EXISTS solo_leveling;
USE solo_leveling;

CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(80) NOT NULL UNIQUE,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL,
  level INT NOT NULL DEFAULT 1,
  xp INT NOT NULL DEFAULT 0,
  stat_points INT NOT NULL DEFAULT 0,
  rank VARCHAR(4) NOT NULL DEFAULT 'E',
  current_streak INT NOT NULL DEFAULT 0,
  weekly_streak INT NOT NULL DEFAULT 0,
  monthly_streak INT NOT NULL DEFAULT 0,
  avatar_url VARCHAR(255),
  strength INT NOT NULL DEFAULT 1,
  discipline INT NOT NULL DEFAULT 1,
  intelligence INT NOT NULL DEFAULT 1,
  health INT NOT NULL DEFAULT 1,
  focus INT NOT NULL DEFAULT 1,
  joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE quests (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  title VARCHAR(120) NOT NULL,
  description VARCHAR(500),
  xp_reward INT NOT NULL,
  stat_type VARCHAR(40) NOT NULL,
  predefined BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_quests_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE quest_completions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  quest_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  completed_date DATE NOT NULL,
  xp_granted INT NOT NULL,
  completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_quest_completion_day (quest_id, completed_date),
  CONSTRAINT fk_completion_quest FOREIGN KEY (quest_id) REFERENCES quests(id),
  CONSTRAINT fk_completion_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE achievements (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(500) NOT NULL,
  xp_reward INT NOT NULL
);

CREATE TABLE user_achievements (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  achievement_id BIGINT NOT NULL,
  unlocked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_user_achievement (user_id, achievement_id),
  CONSTRAINT fk_user_achievement_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_user_achievement_achievement FOREIGN KEY (achievement_id) REFERENCES achievements(id)
);

CREATE TABLE skills (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(20) NOT NULL,
  point_cost INT NOT NULL,
  prerequisite_code VARCHAR(80)
);

CREATE TABLE user_skills (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  skill_id BIGINT NOT NULL,
  unlocked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_user_skill (user_id, skill_id),
  CONSTRAINT fk_user_skill_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_user_skill_skill FOREIGN KEY (skill_id) REFERENCES skills(id)
);

CREATE TABLE challenges (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(140) NOT NULL,
  description VARCHAR(600) NOT NULL,
  target_count INT NOT NULL,
  xp_reward INT NOT NULL,
  stat_point_reward INT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE user_challenges (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  challenge_id BIGINT NOT NULL,
  progress INT NOT NULL DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_challenge_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_user_challenge_challenge FOREIGN KEY (challenge_id) REFERENCES challenges(id)
);

CREATE TABLE notifications (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  type VARCHAR(40) NOT NULL,
  title VARCHAR(160) NOT NULL,
  message VARCHAR(600) NOT NULL,
  read_flag BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES users(id)
);
