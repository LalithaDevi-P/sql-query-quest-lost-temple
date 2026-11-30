export const REGISTERED_TEAMS = [
  {
    id: 'team-1',
    teamNumber: 1,
    teamName: 'Team 1',
    guildTitle: 'Order of the Sunstone',
    members: ['DARSHAN', 'NANDAN S G'],
  },
  {
    id: 'team-2',
    teamNumber: 2,
    teamName: 'Team 2',
    guildTitle: 'Keepers of the Moon Orb',
    members: ['Pallavi Nagaraj B Patil', 'Monisha S'],
  },
  {
    id: 'team-3',
    teamNumber: 3,
    teamName: 'Team 3',
    guildTitle: 'Seekers of the Dawn Crown',
    members: ['Vinanthi T S', 'Tejashree M N'],
  },
  {
    id: 'team-4',
    teamNumber: 4,
    teamName: 'Team 4',
    guildTitle: 'Wardens of the Silver Key',
    members: ['Meghana k m', 'Thanushree K P'],
  },
  {
    id: 'team-5',
    teamNumber: 5,
    teamName: 'Team 5',
    guildTitle: 'Guardians of the Amber Ring',
    members: ['Vasudha Bhat', 'Himani B L'],
  },
  {
    id: 'team-6',
    teamNumber: 6,
    teamName: 'Team 6',
    guildTitle: 'Sentinels of the Crystal Shard',
    members: ['J J Nishanth', 'Adarsh j s'],
  },
];

/**
 * Normalizes a participant name for case-insensitive, whitespace-tolerant matching.
 * Trims leading/trailing spaces and collapses multiple internal spaces to one.
 */
export function normalizeName(input) {
  if (typeof input !== 'string') return '';
  return input.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Finds the registered team and canonical member name for a given login string.
 * Returns null if the name is not among the 12 registered participants.
 */
export function authenticateParticipant(rawName) {
  const normalized = normalizeName(rawName);
  if (!normalized) return null;

  for (const team of REGISTERED_TEAMS) {
    for (const member of team.members) {
      if (normalizeName(member) === normalized) {
        return {
          team,
          memberName: member,
        };
      }
    }
  }
  return null;
}

export function getTeamById(teamId) {
  return REGISTERED_TEAMS.find((t) => t.id === teamId) || null;
}
