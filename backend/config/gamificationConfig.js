const SKILL_BRANCHES = [
  { id: 'programming', name: 'Programming', color: '#3b82f6', description: 'Coding, lab programs, and technical builds.' },
  { id: 'knowledge', name: 'Knowledge', color: '#8b5cf6', description: 'Study sessions, assignments, and exam revision.' },
  { id: 'creativity', name: 'Creativity', color: '#ec4899', description: 'Design, presentations, and creative projects.' },
  { id: 'leadership', name: 'Leadership', color: '#f59e0b', description: 'Organising events and leading initiatives.' },
  { id: 'collaboration', name: 'Collaboration', color: '#10b981', description: 'Group projects and club participation.' },
  { id: 'research', name: 'Research', color: '#06b6d4', description: 'Research papers, experiments, and exploration.' },
];

const STAGE_NAMES = ['Beginner', 'Explorer', 'Specialist', 'Expert', 'Master'];

// 6 branches x 5 stages = 30 skill nodes
const SKILL_NODES = SKILL_BRANCHES.flatMap((branch) =>
  STAGE_NAMES.map((stageLabel, idx) => {
    const stage = idx + 1;
    return {
      id: `${branch.id}_stage_${stage}`,
      branch: branch.id,
      stage,
      stageLabel,
      name: `${branch.name} ${stageLabel}`,
      description: `Stage ${stage} mastery in ${branch.name.toLowerCase()}: ${branch.description}`,
      requiredPoints: stage,
      prerequisiteId: stage > 1 ? `${branch.id}_stage_${stage - 1}` : null,
      rewardTitle: stage === 3 ? `${branch.name} Specialist` : stage === 5 ? `${branch.name} Master` : null,
    };
  })
);

const CATEGORY_DEFAULT_SKILL = {
  Assignment: 'knowledge',
  Study: 'knowledge',
  Lab: 'programming',
  Project: 'creativity',
  Club: 'collaboration',
  Other: 'research',
};

const BOSS_CHARACTERS = [
  { id: 'network_titan', name: 'The Network Titan', title: 'Mechanical Guardian of Packets', defaultDifficulty: 'Hard' },
  { id: 'database_golem', name: 'The Database Golem', title: 'Stone Keeper of Schemas', defaultDifficulty: 'Hard' },
  { id: 'algorithm_serpent', name: 'The Algorithm Serpent', title: 'Weaver of Complexity', defaultDifficulty: 'Medium' },
  { id: 'deadline_dragon', name: 'The Deadline Dragon', title: 'Warden of the Final Hour', defaultDifficulty: 'Hard' },
  { id: 'compiler_colossus', name: 'The Compiler Colossus', title: 'Sentinel of Syntax', defaultDifficulty: 'Medium' },
  { id: 'exam_overlord', name: 'The Exam Overlord', title: 'Archmage of Finals', defaultDifficulty: 'Hard' },
];

const BOSS_REWARD_MAP = {
  Easy: { maxHP: 100, bonusXP: 40, bonusCoins: 25, skillPoints: 1 },
  Medium: { maxHP: 150, bonusXP: 75, bonusCoins: 45, skillPoints: 2 },
  Hard: { maxHP: 200, bonusXP: 120, bonusCoins: 75, skillPoints: 3 },
};

const CHAIN_REWARDS = {
  bonusXP: 60,
  bonusCoins: 35,
  skillPoints: 2,
};

const ACADEMIC_TITLES = [
  { id: 'Novice Scholar', description: 'Starting title for every CampusQuest student.', condition: 'Default title' },
  { id: 'Curious Explorer', description: 'Complete your first academic quest.', condition: '1+ completed quest' },
  { id: 'Knowledge Seeker', description: 'Reach Level 2 or earn 100+ XP.', condition: 'Level 2+' },
  { id: 'Code Apprentice', description: 'Unlock your first Programming skill node.', condition: 'Programming Stage 1' },
  { id: 'Lab Specialist', description: 'Complete 2 or more Lab quests.', condition: '2+ Lab quests' },
  { id: 'Project Architect', description: 'Complete 2 or more Project quests or a Quest Chain.', condition: '2+ Projects or 1 Chain' },
  { id: 'Research Pioneer', description: 'Unlock Research Stage 2 or complete 3 Research activities.', condition: 'Research Stage 2' },
  { id: 'Algorithm Master', description: 'Reach Programming Stage 3 or defeat a Boss Battle.', condition: 'Programming Stage 3 or 1 Boss' },
  { id: 'Quest Conqueror', description: 'Defeat at least 1 Academic Boss Battle.', condition: '1+ Boss Victory' },
  { id: 'Campus Legend', description: 'Reach Level 10 or unlock 15+ achievements.', condition: 'Level 10+ or 15+ Achievements' },
];

// 32 Meaningful Achievements (preserving all 6 original IDs)
const ACHIEVEMENTS = [
  // ACADEMIC (6)
  { id: 'first_quest', title: 'First Blood', category: 'Academic', rarity: 'Common', description: 'Complete your first campus quest.', xpReward: 15, coinReward: 10, target: 1 },
  { id: 'assignment_ace', title: 'Assignment Ace', category: 'Academic', rarity: 'Common', description: 'Complete 3 Assignment quests.', xpReward: 20, coinReward: 15, target: 3 },
  { id: 'lab_specialist', title: 'Lab Specialist', category: 'Academic', rarity: 'Uncommon', description: 'Complete at least 2 Lab work quests.', xpReward: 20, coinReward: 15, target: 2 },
  { id: 'project_builder', title: 'Project Builder', category: 'Academic', rarity: 'Uncommon', description: 'Complete 2 Project quests.', xpReward: 25, coinReward: 20, target: 2 },
  { id: 'knowledge_seeker', title: 'Knowledge Seeker', category: 'Academic', rarity: 'Uncommon', description: 'Complete 3 Study quests.', xpReward: 25, coinReward: 20, target: 3 },
  { id: 'academic_explorer', title: 'Academic Explorer', category: 'Academic', rarity: 'Rare', description: 'Complete quests across 4 different categories.', xpReward: 35, coinReward: 25, target: 4 },

  // PROGRESSION (6)
  { id: 'century_club', title: 'Century Club', category: 'Progression', rarity: 'Common', description: 'Accumulate 100 or more total XP.', xpReward: 30, coinReward: 20, target: 100 },
  { id: 'level_3_scholar', title: 'Campus Legend', category: 'Progression', rarity: 'Uncommon', description: 'Advance your character to Level 3 or beyond.', xpReward: 50, coinReward: 35, target: 3 },
  { id: 'rising_scholar', title: 'Rising Scholar', category: 'Progression', rarity: 'Uncommon', description: 'Accumulate 250 or more total XP.', xpReward: 35, coinReward: 25, target: 250 },
  { id: 'level_5_scholar', title: 'Level 5 Scholar', category: 'Progression', rarity: 'Rare', description: 'Reach Level 5.', xpReward: 50, coinReward: 40, target: 5 },
  { id: 'level_10_scholar', title: 'Level 10 Scholar', category: 'Progression', rarity: 'Epic', description: 'Reach Level 10.', xpReward: 80, coinReward: 60, target: 10 },
  { id: 'level_20_scholar', title: 'Level 20 Grandmaster', category: 'Progression', rarity: 'Legendary', description: 'Reach Level 20.', xpReward: 120, coinReward: 100, target: 20 },

  // CONSISTENCY (4)
  { id: 'streak_master', title: 'Streak Novice', category: 'Consistency', rarity: 'Common', description: 'Achieve a 3-day active quest streak.', xpReward: 25, coinReward: 15, target: 3 },
  { id: 'seven_day_streak', title: 'Seven-Day Progress', category: 'Consistency', rarity: 'Rare', description: 'Maintain a 7-day study streak.', xpReward: 45, coinReward: 30, target: 7 },
  { id: 'two_week_streak', title: 'Two-Week Progress', category: 'Consistency', rarity: 'Epic', description: 'Maintain a 14-day study streak.', xpReward: 75, coinReward: 50, target: 14 },
  { id: 'monthly_milestone', title: 'Monthly Milestone', category: 'Consistency', rarity: 'Legendary', description: 'Maintain a 30-day study streak.', xpReward: 120, coinReward: 90, target: 30 },

  // BOSS BATTLES (5)
  { id: 'hard_hitter', title: 'Boss Slayer', category: 'Boss Battles', rarity: 'Uncommon', description: 'Conquer a Hard difficulty quest.', xpReward: 40, coinReward: 25, target: 1 },
  { id: 'first_boss_victory', title: 'First Boss Victory', category: 'Boss Battles', rarity: 'Uncommon', description: 'Defeat your first Academic Boss Battle.', xpReward: 45, coinReward: 30, target: 1 },
  { id: 'titan_defeater', title: 'Titan Defeater', category: 'Boss Battles', rarity: 'Rare', description: 'Defeat The Network Titan or any Hard Boss.', xpReward: 55, coinReward: 40, target: 1 },
  { id: 'dragon_conqueror', title: 'Dragon Conqueror', category: 'Boss Battles', rarity: 'Rare', description: 'Defeat The Deadline Dragon or Exam Overlord.', xpReward: 55, coinReward: 40, target: 1 },
  { id: 'five_boss_victories', title: 'Five Boss Victories', category: 'Boss Battles', rarity: 'Epic', description: 'Defeat 5 Academic Boss Battles.', xpReward: 100, coinReward: 75, target: 5 },

  // SKILLS (5)
  { id: 'first_skill_unlock', title: 'First Skill Unlock', category: 'Skills', rarity: 'Common', description: 'Unlock your first node on the Skill Tree.', xpReward: 20, coinReward: 15, target: 1 },
  { id: 'programming_specialist', title: 'Programming Specialist', category: 'Skills', rarity: 'Rare', description: 'Reach Stage 3 in Programming.', xpReward: 40, coinReward: 30, target: 3 },
  { id: 'knowledge_specialist', title: 'Knowledge Specialist', category: 'Skills', rarity: 'Rare', description: 'Reach Stage 3 in Knowledge.', xpReward: 40, coinReward: 30, target: 3 },
  { id: 'multi_skill_explorer', title: 'Multi-Skill Explorer', category: 'Skills', rarity: 'Rare', description: 'Unlock at least 1 node in 3 different skill branches.', xpReward: 45, coinReward: 35, target: 3 },
  { id: 'skill_master', title: 'Skill Master', category: 'Skills', rarity: 'Legendary', description: 'Unlock Stage 5 in any skill branch.', xpReward: 100, coinReward: 80, target: 5 },

  // CHALLENGES & CHAINS (3)
  { id: 'first_daily_mission', title: 'First Daily Mission', category: 'Challenges', rarity: 'Common', description: 'Claim your first Daily Mission reward.', xpReward: 20, coinReward: 15, target: 1 },
  { id: 'weekly_champion', title: 'Weekly Champion', category: 'Challenges', rarity: 'Rare', description: 'Complete a Weekly Challenge.', xpReward: 50, coinReward: 35, target: 1 },
  { id: 'quest_chain_finisher', title: 'Quest Chain Finisher', category: 'Challenges', rarity: 'Rare', description: 'Complete a multi-stage Quest Chain.', xpReward: 50, coinReward: 35, target: 1 },

  // CAMPUS & COMPANIONS (3)
  { id: 'first_campus_upgrade', title: 'First Campus Upgrade', category: 'Campus', rarity: 'Common', description: 'Unlock your first campus building upgrade (Level 2).', xpReward: 25, coinReward: 20, target: 2 },
  { id: 'campus_architect', title: 'Campus Architect', category: 'Campus', rarity: 'Epic', description: 'Reach Level 10 to unlock the Research Centre upgrade.', xpReward: 70, coinReward: 50, target: 10 },
  { id: 'companion_explorer', title: 'Companion Explorer', category: 'Campus', rarity: 'Common', description: 'Adopt a Virtual Study Companion.', xpReward: 15, coinReward: 15, target: 1 },
];

const DAILY_MISSION_TEMPLATES = [
  { id: 'daily_any_1', title: 'Daily Momentum', description: 'Complete 1 academic quest today.', type: 'quests_completed', target: 1, xpReward: 15, coinReward: 10 },
  { id: 'daily_study_1', title: 'Focused Revision', description: 'Complete 1 Study or Assignment quest today.', type: 'study_or_assignment', target: 1, xpReward: 20, coinReward: 12 },
  { id: 'daily_cats_2', title: 'Well-Rounded Scholar', description: 'Complete quests from 2 different categories today.', type: 'distinct_categories', target: 2, xpReward: 30, coinReward: 20 },
];

const WEEKLY_CHALLENGE_TEMPLATES = [
  { id: 'weekly_quests_5', title: 'Weekly Quest Sprint', description: 'Complete 5 academic quests this week.', type: 'quests_completed', target: 5, xpReward: 50, coinReward: 30 },
  { id: 'weekly_labs_2', title: 'Lab Mastery', description: 'Complete 2 Lab or Project quests this week.', type: 'lab_or_project', target: 2, xpReward: 45, coinReward: 25 },
  { id: 'weekly_hard_2', title: 'Challenge Seeker', description: 'Complete 2 Medium or Hard quests this week.', type: 'medium_or_hard', target: 2, xpReward: 55, coinReward: 35 },
  { id: 'weekly_days_3', title: 'Consistent Week', description: 'Complete quests on 3 separate days this week.', type: 'active_days', target: 3, xpReward: 60, coinReward: 40 },
];

module.exports = {
  SKILL_BRANCHES,
  SKILL_NODES,
  CATEGORY_DEFAULT_SKILL,
  BOSS_CHARACTERS,
  BOSS_REWARD_MAP,
  CHAIN_REWARDS,
  ACADEMIC_TITLES,
  ACHIEVEMENTS,
  DAILY_MISSION_TEMPLATES,
  WEEKLY_CHALLENGE_TEMPLATES,
};
