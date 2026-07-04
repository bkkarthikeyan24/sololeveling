INSERT INTO achievements (code, name, description, xp_reward) VALUES
('FIRST_QUEST', 'First Quest Completed', 'Complete your first daily quest.', 25),
('STREAK_7', '7 Day Streak', 'Stay consistent for seven days.', 75),
('STREAK_30', '30 Day Streak', 'Build a month of momentum.', 250),
('TASKS_100', '100 Tasks Completed', 'Complete one hundred real-life quests.', 300),
('LEVEL_10', 'Level 10', 'Reach level 10.', 150),
('LEVEL_25', 'Level 25', 'Reach level 25.', 400),
('LEVEL_50', 'Level 50', 'Reach level 50.', 1000);

INSERT INTO skills (code, name, category, point_cost, prerequisite_code) VALUES
('MIND_FOCUS_I', 'Focused Reading', 'MIND', 1, NULL),
('MIND_DEEP_WORK', 'Deep Work', 'MIND', 2, 'MIND_FOCUS_I'),
('BODY_FOUNDATION', 'Body Foundation', 'BODY', 1, NULL),
('BODY_CONDITIONING', 'Conditioning', 'BODY', 2, 'BODY_FOUNDATION'),
('CAREER_PRACTICE', 'Daily Practice', 'CAREER', 1, NULL),
('CAREER_PORTFOLIO', 'Portfolio Builder', 'CAREER', 2, 'CAREER_PRACTICE'),
('DISCIPLINE_WAKE', 'Early Start', 'DISCIPLINE', 1, NULL),
('DISCIPLINE_STREAK', 'Streak Shield', 'DISCIPLINE', 3, 'DISCIPLINE_WAKE');

INSERT INTO challenges (title, description, target_count, xp_reward, stat_point_reward) VALUES
('Seven Day Clear', 'Complete all active daily quests for 7 days.', 7, 500, 5),
('Iron Routine', 'Exercise daily for 14 days.', 14, 650, 4),
('Scholar Week', 'Study two focused hours per day for a week.', 7, 600, 4);
