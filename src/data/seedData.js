export const SCHEMA_SQL = `
CREATE TABLE explorers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  rank INTEGER NOT NULL,
  region TEXT NOT NULL
);

CREATE TABLE treasures (
  id INTEGER PRIMARY KEY,
  treasure_name TEXT NOT NULL,
  value INTEGER NOT NULL,
  explorer_id INTEGER NOT NULL,
  FOREIGN KEY (explorer_id) REFERENCES explorers(id)
);
`;

export const SEED_SQL = `
INSERT INTO explorers (id, name, rank, region) VALUES
  (1, 'Arin', 5, 'North'),
  (2, 'Mira', 3, 'East'),
  (3, 'Kian', 7, 'North'),
  (4, 'Tara', 4, 'West'),
  (5, 'Rohan', 2, 'East'),
  (6, 'Zoya', 6, 'West');

INSERT INTO treasures (id, treasure_name, value, explorer_id) VALUES
  (1, 'Sunstone', 450, 1),
  (2, 'Moon Orb', 280, 2),
  (3, 'Crown of Dawn', 720, 3),
  (4, 'Silver Key', 160, 4),
  (5, 'Amber Ring', 340, 1),
  (6, 'Crystal Shard', 510, 6),
  (7, 'Ancient Coin', 90, 5);
`;

export const TABLE_REFERENCE = [
  {
    name: 'explorers',
    description: 'Ancient expedition scouts who mapped the temple.',
    columns: [
      { name: 'id', type: 'INTEGER', key: 'PK' },
      { name: 'name', type: 'TEXT', key: null },
      { name: 'rank', type: 'INTEGER', key: null },
      { name: 'region', type: 'TEXT', key: null },
    ],
  },
  {
    name: 'treasures',
    description: 'Relics uncovered by explorers across the realms.',
    columns: [
      { name: 'id', type: 'INTEGER', key: 'PK' },
      { name: 'treasure_name', type: 'TEXT', key: null },
      { name: 'value', type: 'INTEGER', key: null },
      { name: 'explorer_id', type: 'INTEGER', key: 'FK → explorers.id' },
    ],
  },
];
