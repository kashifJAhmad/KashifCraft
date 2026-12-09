// Centralized world layout, colliders, interactive props, checkpoints, collectibles, and NPC dialogue

export const SPAWN_POINT = {
  position: [0, 0.5, 8],
  padCenter: [0, 0.5, 8],
  title: 'Welcome to KashifCraft',
  subtitle: 'Explore buildings, collect tokens, or build in the center zone!',
}

// Axis-Aligned Bounding Boxes for solid world obstacles (minX, maxX, minZ, maxZ, maxY)
export const BUILDING_COLLIDERS = [
  // Wooden House (About Me) at [-24, 0, -14]
  { id: 'about', minX: -26.8, maxX: -21.2, minZ: -16.8, maxZ: -11.2, maxY: 5.2 },
  // Mining Area (Skills) at [24, 0, -14]
  { id: 'skills', minX: 21.2, maxX: 26.8, minZ: -16.8, maxZ: -11.2, maxY: 4.8 },
  // Construction Zone (Projects) at [-24, 0, 16]
  { id: 'projects', minX: -26.8, maxX: -21.2, minZ: 13.2, maxZ: 18.8, maxY: 5.5 },
  // Diamond Palace (Achievements) at [24, 0, 4]
  { id: 'achievements', minX: 21.2, maxX: 26.8, minZ: 1.2, maxZ: 6.8, maxY: 5.8 },
  // Library (Education) at [0, 0, -25]
  { id: 'education', minX: -2.9, maxX: 2.9, minZ: -27.8, maxZ: -22.2, maxY: 5.0 },
  // Village (Contact) at [0, 0, 26]
  { id: 'contact', minX: -3.2, maxX: 3.2, minZ: 23.2, maxZ: 28.6, maxY: 4.5 },
  // Goals Beacon Shrine at [13, 0, 0]
  { id: 'goals', minX: 11.2, maxX: 14.8, minZ: -1.8, maxZ: 1.8, maxY: 4.5 },
]

export const TREE_POSITIONS = [
  // Inner scenic groves (away from roads & buildings)
  { pos: [-8, -6], h: 4, leaves: '#2e7d32' },
  { pos: [-11, 8], h: 5, leaves: '#2e7d32' },
  { pos: [7, -8], h: 4, leaves: '#2e7d32' },
  { pos: [8, 8], h: 4, leaves: '#1b5e20' },
  { pos: [-10, -16], h: 4, leaves: '#388e3c' },
  { pos: [10, -14], h: 5, leaves: '#43a047' },
  { pos: [-9, 15], h: 5, leaves: '#2e7d32' },
  { pos: [9, 14], h: 4, leaves: '#388e3c' },

  // Expanded outer forest & meadow groves
  { pos: [-18, -22], h: 5, leaves: '#1b5e20' },
  { pos: [-29, -8], h: 4, leaves: '#2e7d32' },
  { pos: [-18, 7], h: 4, leaves: '#388e3c' },
  { pos: [-30, 8], h: 5, leaves: '#2e7d32' },
  { pos: [-17, 25], h: 4, leaves: '#2e7d32' },
  { pos: [-29, 23], h: 5, leaves: '#1b5e20' },
  { pos: [18, -24], h: 4, leaves: '#43a047' },
  { pos: [30, -8], h: 5, leaves: '#2e7d32' },
  { pos: [19, -7], h: 4, leaves: '#388e3c' },
  { pos: [31, 9], h: 4, leaves: '#388e3c' },
  { pos: [18, 11], h: 5, leaves: '#2e7d32' },
  { pos: [-10, -29], h: 5, leaves: '#1b5e20' },
  { pos: [10, -29], h: 4, leaves: '#2e7d32' },
  { pos: [-10, 31], h: 4, leaves: '#43a047' },
  { pos: [11, 30], h: 5, leaves: '#1b5e20' },
  { pos: [-32, -19], h: 5, leaves: '#1b5e20' },
  { pos: [32, -20], h: 4, leaves: '#2e7d32' },
  { pos: [33, 19], h: 4, leaves: '#388e3c' },
  { pos: [-20, -6], h: 4, leaves: '#2e7d32' },
  { pos: [6, -19], h: 5, leaves: '#1b5e20' },
]

export const WORLD_BOUNDS = {
  minX: -38.5,
  maxX: 38.5,
  minZ: -38.5,
  maxZ: 38.5,
}

export const WATER_BOUNDS = {
  minX: 17,
  maxX: 29,
  minZ: 17,
  maxZ: 29,
  center: [23, 0, 23],
  pier: { minX: 16.2, maxX: 21.5, minZ: 19.0, maxZ: 21.2 },
}

// Mountain collider regions matching Terrain.jsx on expanded 81x81 land
export function getMountainTerrainHeight(x, z) {
  const gx = Math.round(x)
  const gz = Math.round(z)
  if (gx <= -30 && gz <= -24) {
    const h = 4 + Math.floor(Math.sin(gx * 0.45) * 2 + Math.cos(gz * 0.45) * 2)
    return h + 0.5
  }
  if (gx >= 30 && gz <= -27) {
    const h = 3 + Math.floor(Math.cos(gx * 0.4) * 1.5 + Math.sin(gz * 0.4) * 1.5)
    return h + 0.5
  }
  if (gx <= -33) {
    return 2 + Math.floor(Math.abs(gx + 33) * 0.45) + 0.5
  }
  if (gz <= -33) {
    return 2 + Math.floor(Math.abs(gz + 33) * 0.45) + 0.5
  }
  return 0.5
}

// Interactive NPC Guide
export const NPC_GUIDE = {
  id: 'npc-guide',
  name: 'Aria',
  role: 'World Guide',
  position: [-3.2, 0.5, 6.8],
  radius: 3.4,
  dialogue: [
    {
      speaker: 'Aria — World Guide',
      text: "Welcome to KashifCraft! I'm Aria, your guide through Kashif Ahmad's expanded 3D developer portfolio.",
    },
    {
      speaker: 'Aria — World Guide',
      text: 'Walk with WASD / Arrows (or the on-screen joystick). Rotate camera with Mouse Drag (Left or Right click) or Q / R keys, and press E near buildings!',
    },
    {
      speaker: 'Aria — World Guide',
      text: 'Equip your Pickaxe (Key 1) to hold it in hand and mine blocks fast, or pick blocks (Keys 2–9) and click the golden Build Zone to create!',
    },
    {
      speaker: 'Aria — World Guide',
      text: 'Explore the 7 themed districts across the expanded valley, collect 10 glowing Data Crystals, and unlock Checkpoint Pads. Have fun!',
    },
  ],
}

// Interactive Checkpoints (Roblox-inspired)
export const CHECKPOINTS = [
  {
    id: 'cp-spawn',
    name: 'Spawn Plaza',
    position: [0, 0.52, 8],
    spawnPos: [0, 0.5, 8],
    description: 'Central starting hub of KashifCraft.',
  },
  {
    id: 'cp-library',
    name: 'North Library Gate',
    position: [0, 0.52, -19.5],
    spawnPos: [0, 0.5, -18.5],
    description: 'Checkpoint overlooking the Education Library.',
  },
  {
    id: 'cp-workshop',
    name: 'West Creative Crossroads',
    position: [-18, 0.52, 0],
    spawnPos: [-17, 0.5, 0],
    description: 'Leading to the Wooden House (About) and Construction Zone (Projects).',
  },
  {
    id: 'cp-palace',
    name: 'East Mastery Crossroads',
    position: [18.5, 0.52, 0],
    spawnPos: [17.5, 0.5, 0],
    description: 'Between the Emerald Shrine, Mining Area (Skills), and Diamond Palace.',
  },
  {
    id: 'cp-village',
    name: 'South Village Promenade',
    position: [0, 0.52, 20.0],
    spawnPos: [0, 0.5, 19.5],
    description: 'Junction for Contact Village and the Lakeside Pier.',
  },
]

// Collectible Portfolio Data Crystals
export const COLLECTIBLES = [
  {
    id: 'crystal-ai',
    title: 'AI Algorithm Spark',
    fact: 'Built an AI Algorithm Visualizer and Connect Four AI using Minimax & Alpha-Beta Pruning.',
    position: [-24, 1.35, -9.5],
    color: '#4AEDD9',
  },
  {
    id: 'crystal-aws',
    title: 'Cloud Leader Shard',
    fact: 'AWS Builder Campus Leader helping peers learn cloud computing and AWS services.',
    position: [24, 1.35, -1.5],
    color: '#FF9900',
  },
  {
    id: 'crystal-iot',
    title: 'Embedded IoT Core',
    fact: 'Created Smart Home Automation (ESP32) and a Smart Irrigation System using sensors.',
    position: [-24, 1.35, 20.5],
    color: '#50C878',
  },
  {
    id: 'crystal-data',
    title: 'Data Science Gem',
    fact: 'Completed Data Science training with Unlox Academy and works with Python, Pandas & NumPy.',
    position: [24, 1.35, -9.5],
    color: '#FFD700',
  },
  {
    id: 'crystal-db',
    title: 'PostgreSQL Relic',
    fact: 'Completed specialized PostgreSQL database management and querying training.',
    position: [4.5, 1.35, -24],
    color: '#60A5FA',
  },
  {
    id: 'crystal-web',
    title: 'Frontend Prism',
    fact: 'Built full-stack web tools including the Student Attendance Tracking Portal & this 3D React/Three.js world.',
    position: [-4.5, 1.35, 25],
    color: '#F472B6',
  },
  {
    id: 'crystal-pond',
    title: 'Lakeside Inspiration',
    fact: 'Explores creative technology intersections across AI, Web Development, and IoT.',
    position: [19.5, 1.45, 20.1],
    color: '#38BDF8',
  },
  {
    id: 'crystal-ridge',
    title: 'Engineering Mindset',
    fact: 'Pursuing B.E. in Computer Engineering at Shalaka Foundation’s Keystone School of Engineering, Pune.',
    position: [-28, 1.35, -22],
    color: '#A78BFA',
  },
  {
    id: 'crystal-north',
    title: 'Horizon Beacon',
    fact: 'Passionate about building open-source and AI-powered tools with measurable impact.',
    position: [0, 1.35, -30.5],
    color: '#34D399',
  },
  {
    id: 'crystal-west',
    title: 'Forest Explorer Gem',
    fact: 'Experienced across Python, C, Java, JavaScript, React, SQL, and AWS Cloud.',
    position: [-29, 1.35, 0],
    color: '#FBBF24',
  },
]

// Interactive Signs & World Props
export const WORLD_SIGNS = [
  {
    id: 'sign-welcome',
    title: 'Welcome to KashifCraft',
    text: 'North: Build Zone & Library | West: About & Projects | East: Goals, Skills & Achievements | South: Contact Village & Pier.',
    position: [2.8, 0.5, 6.8],
    rotationY: -0.35,
  },
  {
    id: 'sign-build',
    title: 'Build My Developer Journey',
    text: 'Equip Pickaxe (Key 1) to mine, or select blocks (Keys 2–9) and click the golden Build Zone to build!',
    position: [-4.8, 0.5, 3.8],
    rotationY: 0.6,
  },
  {
    id: 'sign-pond',
    title: 'Reflective Lagoon & Pier',
    text: 'Walk onto the wooden pier to collect the Lakeside Crystal and enjoy the expanded valley!',
    position: [15.2, 0.5, 18.2],
    rotationY: -0.8,
  },
  {
    id: 'sign-north-lookout',
    title: 'Northern Lookout Trail',
    text: 'Explore the expanded northern meadow and mountain ridge beyond the Library!',
    position: [3.2, 0.5, -28.5],
    rotationY: -0.3,
  },
]

// Decorative interactive world stations
export const INTERACTIVE_PROPS = [
  {
    id: 'prop-campfire',
    type: 'campfire',
    title: 'Explorer Campfire',
    description: 'A warm voxel campfire at the Spawn Plaza. Toggle Night mode in Settings to see it glow!',
    position: [3.2, 0.5, 9.8],
    radius: 2.8,
  },
  {
    id: 'prop-workbench',
    type: 'workbench',
    title: 'Crafting Station',
    description: 'Open the Creative Inventory (🎒 / Key I) or press 1–9 to equip tools, lights, and journey blocks.',
    position: [-4.8, 0.5, -2.5],
    radius: 2.6,
  },
  {
    id: 'prop-road-north',
    type: 'milestone-pillar',
    title: 'Main Boulevard',
    description: 'Expanded cobblestone avenue linking Spawn Plaza, Build Zone, Library, and Outer Districts.',
    position: [-2.0, 0.5, -6.5],
    radius: 2.5,
  },
]
