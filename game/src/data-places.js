// Places, gear, quests, achievements and modes: the data the shop, the map
// and the log read. Spots carry their own sky/water palette and scenery kind,
// so travelling changes the whole frame, not just the species table.

export const SPOTS = [
  { id: 0, name: 'Willow Pond', kind: 'pond', unlockLevel: 1, travelCost: 0,
    sky: ['#bfe3ee', '#eaf6ef'], water: ['#3f8f7a', '#17473e'], bank: '#5d8a4c', accent: '#ffd76a',
    depth: 4, blurb: 'Still water under trailing willows. Perch, koi and first lessons.' },
  { id: 1, name: 'Reed Marsh', kind: 'marsh', unlockLevel: 1, travelCost: 10,
    sky: ['#cfe0d8', '#f2ecd8'], water: ['#5a7a52', '#24381f'], bank: '#7a8a4c', accent: '#e8c96a',
    depth: 3, blurb: 'A maze of reeds where pike wait and eels knot your line.' },
  { id: 2, name: 'Stonebridge River', kind: 'river', unlockLevel: 2, travelCost: 20,
    sky: ['#b8dcef', '#eef6e8'], water: ['#3a7a9a', '#173e55'], bank: '#6a7a62', accent: '#f2e3b3',
    depth: 5, blurb: 'Fast riffles, a stone bridge, trout rising at dawn.' },
  { id: 3, name: 'Mist Lake', kind: 'lake', unlockLevel: 3, travelCost: 35,
    sky: ['#c4d4dc', '#eef0ea'], water: ['#3c6274', '#142c3a'], bank: '#4c6658', accent: '#f0c9a0',
    depth: 14, blurb: 'Cold and deep. Char and mirror carp under the fog.' },
  { id: 4, name: 'Harbor Pier', kind: 'harbor', unlockLevel: 4, travelCost: 50,
    sky: ['#a8d4ee', '#f6ecd2'], water: ['#2c6a94', '#123a56'], bank: '#7a6a52', accent: '#e86a4a',
    depth: 9, blurb: 'Gulls, crates, mackerel schools and harbour walls.' },
  { id: 5, name: 'Coral Shallows', kind: 'reef', unlockLevel: 6, travelCost: 90,
    sky: ['#9fe0e8', '#fdf3d8'], water: ['#2aa8b4', '#0e5a72'], bank: '#e8d9ae', accent: '#ff8a7a',
    depth: 7, blurb: 'Glass-clear water over coral heads and rays.' },
  { id: 6, name: 'The Deep Channel', kind: 'channel', unlockLevel: 8, travelCost: 150,
    sky: ['#8ab8dc', '#e8ecd8'], water: ['#1e4a72', '#081e36'], bank: '#3c4c5c', accent: '#ffd76a',
    depth: 40, blurb: 'Open sea. Tuna, marlin, and things from the lightless shelf.' },
  { id: 7, name: 'Glacier Tarn', kind: 'tarn', unlockLevel: 5, travelCost: 70,
    sky: ['#cfe4f2', '#f4f6f2'], water: ['#4a8aa8', '#1a4258'], bank: '#8a9aa4', accent: '#ffffff',
    depth: 11, blurb: 'A mountain bowl of meltwater, grayling and icefin pike.' },
  { id: 8, name: 'Mangrove Creek', kind: 'mangrove', unlockLevel: 5, travelCost: 70,
    sky: ['#c8e4cc', '#f6eeda'], water: ['#3a7a62', '#14382c'], bank: '#4c6a3e', accent: '#e8a84c',
    depth: 6, blurb: 'Root tangles, archerfish, tarpon at the creek mouth.' },
  { id: 9, name: 'Moonlit Reservoir', kind: 'reservoir', unlockLevel: 7, travelCost: 110,
    sky: ['#a8bcd4', '#e8e4da'], water: ['#2c4e6e', '#0e2438'], bank: '#46586a', accent: '#f2e3b3',
    depth: 18, blurb: 'A dam wall, deep water, and a sturgeon older than both.' },
];

// Gear: five families. Rods throw further and forgive the hook-set, reels
// win line back faster, line holds more strain, lures and baits are matched
// against each species' taste in the catalogue.
export const RODS = [
  { name: 'Bamboo Cane', price: 0, power: 0.55, control: 0.8, blurb: 'Grandad\u2019s cane. Honest, bendy.' },
  { name: 'Willow Whip', price: 120, power: 0.68, control: 0.95, blurb: 'Light in the hand, quick on the strike.' },
  { name: 'River Glass', price: 320, power: 0.78, control: 1.05, blurb: 'Fibreglass that forgives a late hook-set.' },
  { name: 'Harbor Carbon', price: 750, power: 0.88, control: 1.15, blurb: 'Stiff, salt-proof, casts past the boats.' },
  { name: 'Reef Traveler', price: 1600, power: 0.95, control: 1.28, blurb: 'Four pieces, one very serious backbone.' },
  { name: 'Channel Beast', price: 3400, power: 1.05, control: 1.4, blurb: 'Built for fish that tow the boat.' },
  { name: 'Lantern Master', price: 7000, power: 1.15, control: 1.55, blurb: 'Cork, brass, and a century of balance.' },
  { name: 'Tidecaller', price: 14000, power: 1.28, control: 1.75, blurb: 'The rod other anglers pretend not to envy.' },
];
export const REELS = [
  { name: 'Wooden Spool', price: 0, drag: 0.7, speed: 0.8, blurb: 'Clicks, creaks, mostly works.' },
  { name: 'Brass Clicker', price: 140, drag: 0.85, speed: 0.95, blurb: 'A satisfying ratchet song.' },
  { name: 'River Spin', price: 380, drag: 1.0, speed: 1.1, blurb: 'Smooth drag for running trout.' },
  { name: 'Harbor Winch', price: 850, drag: 1.18, speed: 1.22, blurb: 'Hauls grouper off the rocks.' },
  { name: 'Reef Runner', price: 1800, drag: 1.35, speed: 1.38, blurb: 'Sealed against sand and spray.' },
  { name: 'Channel Torque', price: 3800, drag: 1.55, speed: 1.55, blurb: 'Two speeds, zero mercy.' },
  { name: 'Moonphase', price: 7800, drag: 1.8, speed: 1.75, blurb: 'Drag so smooth it feels illegal.' },
  { name: 'Tide Engine', price: 15000, drag: 2.1, speed: 2.0, blurb: 'Machined like a watch, pulls like a tractor.' },
];
export const LINES = [
  { name: 'Twine 2kg', price: 0, strength: 0.7, blurb: 'Fine for perch, brave for pike.' },
  { name: 'Mono 4kg', price: 90, strength: 0.9, blurb: 'The classic all-rounder.' },
  { name: 'Mono 7kg', price: 260, strength: 1.12, blurb: 'Extra margin on the surge.' },
  { name: 'Braid 10kg', price: 620, strength: 1.35, blurb: 'Feels every nibble through the rod.' },
  { name: 'Braid 16kg', price: 1400, strength: 1.6, blurb: 'Thin as thread, strong as wire.' },
  { name: 'Fluoro 24kg', price: 3000, strength: 1.9, blurb: 'Invisible in clear reef water.' },
  { name: 'Harbor Cable', price: 6500, strength: 2.3, blurb: 'For channel fish with opinions.' },
];
export const LURES = [
  { name: 'Cork Bobber', family: 'fly', price: 0, blurb: 'Float fishing the slow, honest way.' },
  { name: 'Dawn Dry Fly', family: 'fly', price: 110, blurb: 'Sits on the film; trout approve.' },
  { name: 'Brass Spinner', family: 'spinner', price: 160, blurb: 'Flash and thump for perch and bass.' },
  { name: 'Reed Spoon', family: 'spoon', price: 240, blurb: 'Wobbles like a wounded baitfish.' },
  { name: 'Bottom Jig', family: 'jig', price: 200, blurb: 'Hops along gravel where catfish wait.' },
  { name: 'Pearl Spoon', family: 'spoon', price: 520, blurb: 'Mother-of-pearl flash for sea fish.' },
  { name: 'Storm Spinner', family: 'spinner', price: 680, blurb: 'Big blade, bigger vibration.' },
  { name: 'Coral Jig', family: 'jig', price: 760, blurb: 'Weighted for reef drops.' },
  { name: 'Moon Moth Fly', family: 'fly', price: 900, blurb: 'Pale wings for night risers.' },
  { name: 'Channel Popper', family: 'spoon', price: 1500, blurb: 'Throws spray; trevally lose their minds.' },
  { name: 'Lantern Lure', family: 'jig', price: 2200, blurb: 'Glows faintly in deep water.' },
  { name: 'Golden Spinner', family: 'spinner', price: 3200, blurb: 'Probably overkill. Definitely shiny.' },
];
export const BAITS = [
  { name: 'Garden Worm', family: 'worm', price: 0, blurb: 'The universal language of fish.' },
  { name: 'Bread Crust', family: 'bread', price: 40, blurb: 'Carp and rudd cannot resist.' },
  { name: 'Sweet Corn', family: 'corn', price: 70, blurb: 'Golden kernels for bottom feeders.' },
  { name: 'Live Minnow', family: 'minnow', price: 130, blurb: 'Pike and zander dinner bell.' },
  { name: 'River Insect', family: 'insect', price: 120, blurb: 'Mayflies gathered at the riffles.' },
  { name: 'Harbor Shrimp', family: 'shrimp', price: 180, blurb: 'Saltwater staple, snapper candy.' },
  { name: 'Shore Crab', family: 'crab', price: 260, blurb: 'For grouper, rays and morays.' },
  { name: 'Bloodworm', family: 'worm', price: 300, blurb: 'Tiny, red, irresistible in winter.' },
  { name: 'Cheese Paste', family: 'bread', price: 340, blurb: 'Smells dreadful. Works wonderfully.' },
  { name: 'Squid Strip', family: 'shrimp', price: 480, blurb: 'Tough bait for deep channel fish.' },
  { name: 'Glow Grub', family: 'insect', price: 720, blurb: 'Faintly luminous; night fish gather.' },
  { name: 'Golden Minnow', family: 'minnow', price: 1100, blurb: 'A small fortune that swims.' },
];

export const MODES = [
  { id: 'day', name: 'Day Trip', blurb: 'Free fishing. The clock turns, weather drifts, sell at dusk.' },
  { id: 'tournament', name: 'Harbor Tournament', blurb: 'Three minutes on the clock. Heaviest basket wins the day.' },
  { id: 'daily', name: 'Daily Water', blurb: 'One seeded day for everyone: same spot, sky and luck.' },
  { id: 'zen', name: 'Lantern Zen', blurb: 'No clock, no score. Just water, line and patience.' },
];

// Quests: checked against lifetime stats; reward in coins.
export const QUESTS = [
  { id: 'q-first', name: 'First Cast', goal: 'Land your first fish', stat: 'caught', target: 1, reward: 50 },
  { id: 'q-ten', name: 'Getting Warm', goal: 'Land 10 fish', stat: 'caught', target: 10, reward: 150 },
  { id: 'q-fifty', name: 'Regular', goal: 'Land 50 fish', stat: 'caught', target: 50, reward: 600 },
  { id: 'q-hundred', name: 'Old Hand', goal: 'Land 100 fish', stat: 'caught', target: 100, reward: 1500 },
  { id: 'q-dex10', name: 'Field Notes', goal: 'Record 10 species in the logbook', stat: 'species', target: 10, reward: 250 },
  { id: 'q-dex25', name: 'Naturalist', goal: 'Record 25 species', stat: 'species', target: 25, reward: 900 },
  { id: 'q-dex45', name: 'Ichthyologist', goal: 'Record 45 species', stat: 'species', target: 45, reward: 3000 },
  { id: 'q-dexall', name: 'The Complete Angler', goal: 'Record every species', stat: 'species', target: 64, reward: 12000 },
  { id: 'q-big5', name: 'Heavy Hands', goal: 'Land a fish over 5 kg', stat: 'bestKg', target: 5, reward: 300 },
  { id: 'q-big15', name: 'Boat Rocking', goal: 'Land a fish over 15 kg', stat: 'bestKg', target: 15, reward: 1000 },
  { id: 'q-big40', name: 'Legendary Arms', goal: 'Land a fish over 40 kg', stat: 'bestKg', target: 40, reward: 4000 },
  { id: 'q-perfect5', name: 'Read the Water', goal: 'Hook 5 fish with a perfect strike', stat: 'perfect', target: 5, reward: 400 },
  { id: 'q-perfect25', name: 'Strike Master', goal: 'Hook 25 perfect strikes', stat: 'perfect', target: 25, reward: 1600 },
  { id: 'q-rare', name: 'Something Shiny', goal: 'Land a rarity-4 fish', stat: 'rare4', target: 1, reward: 800 },
  { id: 'q-legend', name: 'The One That Stayed', goal: 'Land a rarity-5 legend', stat: 'rare5', target: 1, reward: 5000 },
  { id: 'q-sell1k', name: 'Market Day', goal: 'Earn 1,000 coins selling fish', stat: 'earned', target: 1000, reward: 300 },
  { id: 'q-sell10k', name: 'Fishmonger', goal: 'Earn 10,000 coins selling fish', stat: 'earned', target: 10000, reward: 2500 },
  { id: 'q-night', name: 'Night Owl', goal: 'Land 8 fish after dark', stat: 'nightCaught', target: 8, reward: 500 },
  { id: 'q-rain', name: 'Rain or Shine', goal: 'Land 8 fish in the rain', stat: 'rainCaught', target: 8, reward: 500 },
  { id: 'q-spots', name: 'Wanderer', goal: 'Fish at 6 different spots', stat: 'spotsVisited', target: 6, reward: 700 },
  { id: 'q-allspots', name: 'Every Water', goal: 'Fish at all 10 spots', stat: 'spotsVisited', target: 10, reward: 2500 },
  { id: 'q-tourney', name: 'Tournament Nerves', goal: 'Finish a tournament basket over 12 kg', stat: 'bestTournamentKg', target: 12, reward: 900 },
  { id: 'q-streak', name: 'Hot Streak', goal: 'Land 6 fish without one escaping', stat: 'bestStreak', target: 6, reward: 600 },
  { id: 'q-jump', name: 'Air Show', goal: 'Land 5 jumping fish', stat: 'jumpers', target: 5, reward: 550 },
];

// Achievements: one-line badges for the logbook page.
export const ACHIEVEMENTS = [
  'First Splash', 'Bobber Watcher', 'Reed Whisperer', 'Dawn Patrol', 'Dusk Settler',
  'Rain Dancer', 'Fog Walker', 'Wind Reader', 'Ice Breaker', 'Coral Guest',
  'Channel Crosser', 'Harbor Regular', 'Marsh Mystic', 'River Runner', 'Lake Keeper',
  'Pond Philosopher', 'Tarn Climber', 'Mangrove Ghost', 'Reservoir Sage', 'Perfect Strike',
  'Line Saver', 'Drag Whisperer', 'Net Artist', 'Scale Reader', 'Basket Filler',
  'Coin Counter', 'Species Hunter', 'Legend Chaser', 'Tournament Heart', 'Lantern Bearer',
];

export const GEAR_FAMILIES = [
  { key: 'rod', label: 'Rods', items: RODS },
  { key: 'reel', label: 'Reels', items: REELS },
  { key: 'line', label: 'Line', items: LINES },
  { key: 'lure', label: 'Lures', items: LURES },
  { key: 'bait', label: 'Bait', items: BAITS },
];
