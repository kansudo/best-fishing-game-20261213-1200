// The fish catalogue: 64 species, one row each. Every row is real game data —
// body shape and colours for the painter, size and price for the economy,
// spots / times / weather / seasons / depth for where it can be met, a fight
// style for the reel-in, and the bait and lure families it prefers.
// Row: name, shape, body, belly, accent, pattern, minKg, maxKg, coinsPerKg,
// rarity 1..5, spotIds, times, weathers, seasons, depthBand, fight, bait, lure, note.
const T = {
  dawn: 'dawn', morning: 'morning', noon: 'noon', dusk: 'dusk', night: 'night',
};
const ALL_TIMES = [T.dawn, T.morning, T.noon, T.dusk, T.night];
const ALL_WEATHER = ['clear', 'rain', 'fog', 'wind'];
const ALL_SEASONS = ['spring', 'summer', 'autumn', 'winter'];

const ROWS = [
  ['Willow Perch', 'perch', '#7fae4c', '#e8e3b0', '#3d6428', 'bars', 0.2, 1.4, 18, 1, [0, 1, 3], [T.dawn, T.morning, T.dusk], ALL_WEATHER, ALL_SEASONS, [0.15, 0.55], 'shaker', 'worm', 'spinner', 'Striped pond regular that tests the bobber twice.'],
  ['Ember Guppy', 'round', '#e8843c', '#ffe3b3', '#b84a1e', 'spots', 0.05, 0.3, 30, 1, [0, 8], [T.morning, T.noon], ['clear', 'rain'], ['spring', 'summer'], [0.05, 0.3], 'shaker', 'bread', 'fly', 'A warm spark near the surface reeds.'],
  ['Mudskipper Bream', 'flat', '#8a7a52', '#d9cfa8', '#5c4f30', 'mottle', 0.3, 2.2, 14, 1, [0, 1, 8], [T.morning, T.noon, T.dusk], ALL_WEATHER, ALL_SEASONS, [0.5, 0.95], 'steady', 'worm', 'jig', 'Hugs the mud and pulls like a wet boot.'],
  ['Silver Dace', 'long', '#b9c9cc', '#f2f5f2', '#6f8b90', 'stripe', 0.1, 0.8, 16, 1, [2, 3, 9], [T.dawn, T.morning, T.noon], ['clear', 'wind'], ALL_SEASONS, [0.1, 0.45], 'runner', 'bread', 'fly', 'Flashes in the current, gone in a blink.'],
  ['Pond Koi', 'koi', '#e8e0d0', '#fff6e8', '#d94f30', 'patch', 0.8, 6.5, 42, 3, [0, 9], [T.morning, T.noon, T.dusk], ['clear', 'fog'], ['spring', 'summer', 'autumn'], [0.2, 0.6], 'steady', 'bread', 'fly', 'An old garden fish with a painter\u2019s coat.'],
  ['Lantern Tetra', 'round', '#3c6e8a', '#cfe8dd', '#ffd76a', 'glow', 0.04, 0.25, 55, 2, [0, 3, 9], [T.dusk, T.night], ['clear', 'fog'], ALL_SEASONS, [0.1, 0.4], 'shaker', 'bread', 'fly', 'Its flank lights up when the pond goes dark.'],
  ['Reed Pike', 'pike', '#5d7a3a', '#dfe3b8', '#33491e', 'mottle', 1.2, 9.0, 26, 2, [1, 3, 8], [T.dawn, T.dusk], ALL_WEATHER, ALL_SEASONS, [0.25, 0.7], 'runner', 'minnow', 'spoon', 'Ambush hunter of the reed beds.'],
  ['Marsh Catfish', 'catfish', '#4c4a58', '#9a94a8', '#2c2a38', 'mottle', 1.0, 14.0, 20, 2, [1, 8, 9], [T.dusk, T.night], ['rain', 'fog', 'clear'], ['spring', 'summer', 'autumn'], [0.6, 1.0], 'diver', 'worm', 'jig', 'Whiskers first, opinions later.'],
  ['Bog Eel', 'eel', '#3f5a44', '#a8b89a', '#24382a', 'plain', 0.4, 3.5, 34, 2, [1, 8], [T.night, T.dusk], ['rain', 'fog'], ['summer', 'autumn'], [0.55, 1.0], 'shaker', 'worm', 'jig', 'Ties itself in knots around your line.'],
  ['Cranberry Trout', 'trout', '#a85a6a', '#f0d8c8', '#7a3040', 'spots', 0.3, 2.8, 48, 2, [2, 7], [T.dawn, T.morning], ['clear', 'fog'], ['spring', 'autumn', 'winter'], [0.2, 0.6], 'jumper', 'insect', 'fly', 'Leaps clear of the riffles at first light.'],
  ['Stonebridge Chub', 'carp', '#7a8a72', '#e3e6d2', '#4c5a44', 'scales', 0.4, 3.2, 15, 1, [2, 0], ALL_TIMES, ALL_WEATHER, ALL_SEASONS, [0.3, 0.8], 'steady', 'bread', 'spinner', 'Lives under the bridge, eats everything.'],
  ['River Barbel', 'carp', '#9a7a4c', '#ecd9ae', '#6a4f26', 'plain', 0.8, 7.5, 22, 2, [2], [T.morning, T.dusk, T.night], ['rain', 'clear'], ALL_SEASONS, [0.6, 1.0], 'diver', 'worm', 'jig', 'Roots along the gravel like a plough.'],
  ['Glass Minnow', 'long', '#cfe0e2', '#ffffff', '#8fb4ba', 'stripe', 0.03, 0.2, 24, 1, [2, 4, 5], [T.morning, T.noon], ['clear'], ['spring', 'summer'], [0.05, 0.35], 'runner', 'bread', 'fly', 'Almost invisible until it turns.'],
  ['Mist Lake Char', 'trout', '#5a6e7a', '#e8d9c9', '#c96a4a', 'spots', 0.5, 4.5, 52, 3, [3, 7], [T.dawn, T.dusk, T.night], ['fog', 'rain'], ['autumn', 'winter', 'spring'], [0.45, 0.9], 'diver', 'insect', 'spoon', 'Orange-finned ghost of the cold depths.'],
  ['Mirror Carp', 'carp', '#b08a4e', '#f2e2bc', '#7a5a28', 'patch', 1.5, 16.0, 30, 3, [3, 0, 9], [T.dawn, T.noon, T.dusk], ['clear', 'fog'], ['spring', 'summer', 'autumn'], [0.4, 0.85], 'steady', 'corn', 'jig', 'Scales like coins scattered on brass.'],
  ['Night Walleye', 'perch', '#6a7a5a', '#e8e8c8', '#3f4c33', 'bars', 0.6, 5.5, 44, 3, [3, 9], [T.dusk, T.night], ALL_WEATHER, ALL_SEASONS, [0.4, 0.9], 'runner', 'minnow', 'jig', 'Eyes built for the last of the light.'],
  ['Harbor Mackerel', 'long', '#3a6a8a', '#eef2ee', '#1e4258', 'bars', 0.3, 1.8, 20, 1, [4, 5, 6], [T.morning, T.noon], ['clear', 'wind'], ['summer', 'autumn'], [0.15, 0.5], 'runner', 'shrimp', 'spinner', 'Runs in silver schools past the pier.'],
  ['Pier Codling', 'long', '#7a7a62', '#e6e2cc', '#4c4c3a', 'mottle', 0.5, 4.0, 24, 1, [4, 6], ALL_TIMES, ['wind', 'rain', 'clear'], ['autumn', 'winter', 'spring'], [0.55, 1.0], 'steady', 'shrimp', 'jig', 'A chin whisker and a stubborn streak.'],
  ['Rusty Grouper', 'perch', '#9a5a3c', '#eccdb0', '#66381e', 'mottle', 1.0, 12.0, 38, 2, [4, 5], [T.morning, T.noon, T.dusk], ALL_WEATHER, ALL_SEASONS, [0.5, 1.0], 'diver', 'crab', 'jig', 'Backs into the rocks and dares you.'],
  ['Sailfin Trevally', 'flat', '#8aa8b4', '#eef4f2', '#52707e', 'plain', 0.8, 8.0, 40, 2, [4, 5, 6], [T.dawn, T.morning, T.dusk], ['clear', 'wind'], ['summer', 'spring'], [0.2, 0.65], 'runner', 'minnow', 'spoon', 'Fast, flat, and furious on light line.'],
  ['Coral Parrotfish', 'round', '#3aa88a', '#c8f0dc', '#e86a8a', 'patch', 0.4, 3.0, 46, 2, [5], [T.morning, T.noon], ['clear'], ['summer', 'spring'], [0.2, 0.6], 'shaker', 'shrimp', 'fly', 'Crunches coral with a beak of bone.'],
  ['Azure Damsel', 'round', '#2a6ad4', '#bcd8ff', '#ffd76a', 'stripe', 0.05, 0.35, 58, 2, [5], [T.morning, T.noon], ['clear'], ['summer'], [0.1, 0.45], 'shaker', 'bread', 'fly', 'A scrap of sky that guards one coral head.'],
  ['Reef Snapper', 'perch', '#c95a4a', '#f4dcc4', '#8a3428', 'stripe', 0.6, 6.0, 50, 3, [5, 6], [T.dusk, T.night, T.morning], ALL_WEATHER, ALL_SEASONS, [0.4, 0.9], 'diver', 'shrimp', 'jig', 'Red as brick, strong as the tide.'],
  ['Spotted Ray', 'ray', '#7a8a94', '#e8ecec', '#3c4c56', 'spots', 2.0, 22.0, 36, 3, [5, 4, 6], [T.noon, T.dusk], ['clear', 'wind'], ['summer', 'autumn'], [0.65, 1.0], 'steady', 'crab', 'jig', 'A kite that flies along the sand.'],
  ['Channel Tuna', 'long', '#2c4a72', '#dfe8ee', '#16283e', 'stripe', 3.0, 38.0, 62, 4, [6], [T.dawn, T.morning], ['clear', 'wind'], ['summer', 'autumn'], [0.25, 0.7], 'runner', 'minnow', 'spoon', 'Pure engine; bring a reel you trust.'],
  ['Deepwater Ling', 'eel', '#5a4a6a', '#c4b4d4', '#382a48', 'mottle', 1.5, 18.0, 44, 3, [6], [T.night, T.dusk], ALL_WEATHER, ['winter', 'autumn'], [0.7, 1.0], 'diver', 'crab', 'jig', 'Rises from water that never sees noon.'],
  ['Lanternfish', 'round', '#2c3e5e', '#9ab4cc', '#7ae8d4', 'glow', 0.1, 0.9, 70, 3, [6, 9], [T.night], ['clear', 'fog'], ALL_SEASONS, [0.5, 0.95], 'shaker', 'shrimp', 'fly', 'Carries its own harbour lights.'],
  ['Swordtail Marlin', 'pike', '#3a5a8c', '#e2ecf4', '#1e3454', 'stripe', 8.0, 65.0, 90, 5, [6], [T.morning, T.noon], ['clear', 'wind'], ['summer'], [0.15, 0.55], 'jumper', 'minnow', 'spoon', 'The channel\u2019s silver spear. Rare, enormous, unforgettable.'],
  ['Glacier Grayling', 'trout', '#7a94a8', '#eef0e4', '#c96a8a', 'spots', 0.3, 2.4, 56, 3, [7], [T.dawn, T.morning, T.noon], ['clear', 'fog'], ['spring', 'summer', 'winter'], [0.2, 0.6], 'jumper', 'insect', 'fly', 'A sail for a dorsal fin, rose at the edges.'],
  ['Icefin Pike', 'pike', '#a8c4cc', '#f4f8f8', '#5e8894', 'mottle', 1.0, 11.0, 48, 3, [7, 3], [T.morning, T.dusk], ['fog', 'wind', 'clear'], ['winter', 'spring'], [0.3, 0.75], 'runner', 'minnow', 'spoon', 'Pale as the tarn ice it hunts beneath.'],
  ['Tarn Perch', 'perch', '#c98a3c', '#f4e4bc', '#8a5a1e', 'bars', 0.2, 1.6, 34, 2, [7], ALL_TIMES, ALL_WEATHER, ALL_SEASONS, [0.25, 0.7], 'shaker', 'worm', 'spinner', 'Golden in water the colour of slate.'],
  ['Mangrove Snapper', 'perch', '#8a6a4a', '#ecdcc0', '#5a4026', 'stripe', 0.5, 5.0, 42, 2, [8, 4], [T.dawn, T.dusk, T.night], ALL_WEATHER, ALL_SEASONS, [0.35, 0.85], 'diver', 'shrimp', 'jig', 'Threads the roots like it owns them.'],
  ['Archerfish', 'round', '#c9c2a4', '#f6f2e2', '#4c4632', 'bars', 0.15, 0.9, 52, 3, [8], [T.morning, T.noon], ['clear', 'rain'], ['summer', 'spring'], [0.05, 0.3], 'jumper', 'insect', 'fly', 'Shoots insects off leaves with a jet of water.'],
  ['Mud Crab-Eater', 'catfish', '#6a5a44', '#d4c4a4', '#403424', 'mottle', 0.8, 9.0, 28, 2, [8, 1], [T.dusk, T.night], ['rain', 'clear'], ALL_SEASONS, [0.55, 1.0], 'steady', 'crab', 'jig', 'Crushes shells you can hear from the boat.'],
  ['Moonlit Sturgeon', 'long', '#6e7a84', '#e4e8ea', '#424e58', 'scales', 4.0, 42.0, 85, 5, [9], [T.night], ['clear', 'fog'], ['autumn', 'winter'], [0.6, 1.0], 'diver', 'worm', 'jig', 'An armoured elder older than the reservoir dam.'],
  ['Reservoir Bass', 'perch', '#5e7a48', '#e6ecc9', '#38502a', 'stripe', 0.5, 5.5, 40, 2, [9, 3, 0], [T.dawn, T.morning, T.dusk], ALL_WEATHER, ['spring', 'summer', 'autumn'], [0.2, 0.65], 'jumper', 'minnow', 'spinner', 'Explodes on a lure worked past the snags.'],
  ['Golden Rudd', 'flat', '#d4a83c', '#fdf0c4', '#9a741e', 'scales', 0.2, 1.8, 32, 2, [0, 3, 9], [T.morning, T.noon, T.dusk], ['clear'], ['summer', 'spring'], [0.1, 0.45], 'shaker', 'bread', 'fly', 'Red fins, brass flanks, summer itself.'],
  ['Tench', 'carp', '#4c6a3e', '#c9d4a8', '#2e4624', 'plain', 0.5, 4.5, 26, 2, [0, 1], [T.dawn, T.dusk, T.night], ['fog', 'rain', 'clear'], ['summer', 'spring'], [0.5, 0.95], 'steady', 'worm', 'jig', 'The doctor fish of the old pond books.'],
  ['Crucian Carp', 'carp', '#a88a52', '#f0e0b8', '#71582c', 'scales', 0.3, 2.6, 18, 1, [0, 1, 9], ALL_TIMES, ALL_WEATHER, ALL_SEASONS, [0.4, 0.9], 'steady', 'corn', 'jig', 'Survives winters that empty other ponds.'],
  ['Rainbow Trout', 'trout', '#7a9a8a', '#f2e8dc', '#d46a8a', 'spots', 0.4, 5.0, 54, 2, [2, 7, 3], [T.dawn, T.morning, T.dusk], ALL_WEATHER, ALL_SEASONS, [0.2, 0.65], 'jumper', 'insect', 'spinner', 'A ribbon of rose down a silver flank.'],
  ['Brown Trout', 'trout', '#8a6a44', '#eeddb8', '#5a3e20', 'spots', 0.4, 6.5, 58, 3, [2, 7], [T.dusk, T.night, T.dawn], ['rain', 'fog', 'clear'], ['autumn', 'spring'], [0.3, 0.8], 'diver', 'insect', 'fly', 'Wary, spotted, worth every cast.'],
  ['Atlantic Salmon', 'long', '#8aa4b4', '#f0f2ee', '#546a7a', 'spots', 1.5, 14.0, 78, 4, [2, 6], [T.dawn, T.morning], ['rain', 'wind', 'clear'], ['autumn', 'spring'], [0.25, 0.7], 'jumper', 'insect', 'spoon', 'Runs the river home, silver from the sea.'],
  ['Zander', 'perch', '#7a8464', '#ececd2', '#4c543c', 'bars', 0.7, 8.5, 46, 3, [3, 9, 2], [T.dusk, T.night], ALL_WEATHER, ALL_SEASONS, [0.45, 0.9], 'runner', 'minnow', 'jig', 'Glass-eyed hunter of the half-dark.'],
  ['European Eel', 'eel', '#55684e', '#c2cfae', '#33422e', 'plain', 0.3, 3.0, 60, 3, [1, 2, 8, 9], [T.night], ['rain', 'fog'], ['autumn', 'summer'], [0.55, 1.0], 'shaker', 'worm', 'jig', 'Born in a far ocean, bound back to it.'],
  ['Harbor Mullet', 'long', '#94a4a8', '#f2f4f0', '#5e7076', 'stripe', 0.4, 3.5, 17, 1, [4, 8], [T.morning, T.noon, T.dusk], ALL_WEATHER, ALL_SEASONS, [0.1, 0.5], 'runner', 'bread', 'fly', 'Grazes the pier shadows in grey processions.'],
  ['Black Bream', 'flat', '#4a5058', '#b8bcc0', '#2a2e34', 'bars', 0.3, 2.8, 30, 2, [4, 5], ALL_TIMES, ['wind', 'clear'], ALL_SEASONS, [0.4, 0.9], 'steady', 'shrimp', 'jig', 'Dark, deep-bodied, fond of harbour walls.'],
  ['Garfish', 'pike', '#4a8a7a', '#e4f0e6', '#2a5a4c', 'plain', 0.3, 2.2, 36, 2, [4, 5], [T.morning, T.noon], ['clear'], ['summer', 'spring'], [0.05, 0.35], 'jumper', 'shrimp', 'spinner', 'A green needle with teeth.'],
  ['Triggerfish', 'round', '#6a7a8c', '#dfe6ec', '#3c4a5c', 'patch', 0.5, 4.0, 44, 3, [5], [T.noon, T.morning], ['clear'], ['summer', 'autumn'], [0.3, 0.75], 'shaker', 'crab', 'jig', 'Locks its spine and refuses the net.'],
  ['Moray Eel', 'eel', '#7a8a3c', '#e2e8bc', '#4c5a1e', 'mottle', 1.0, 9.5, 48, 3, [5, 6], [T.night, T.dusk], ALL_WEATHER, ALL_SEASONS, [0.5, 1.0], 'diver', 'crab', 'jig', 'A ribbon of muscle in the reef cracks.'],
  ['Giant Trevally', 'flat', '#5e6e7a', '#dde4e8', '#36444e', 'plain', 2.5, 32.0, 68, 4, [6, 5], [T.dawn, T.dusk], ['wind', 'clear'], ['summer', 'autumn'], [0.2, 0.65], 'runner', 'minnow', 'spoon', 'The reef bully; the first run decides it.'],
  ['Opah', 'round', '#c95a6a', '#f6dcc9', '#8a3040', 'spots', 3.0, 28.0, 95, 5, [6], [T.morning, T.noon], ['clear'], ['summer'], [0.45, 0.9], 'steady', 'shrimp', 'jig', 'Warm-blooded, moon-shaped, crimson-finned.'],
  ['Arctic Char', 'trout', '#6a7a8a', '#f0e2d2', '#d46a4a', 'spots', 0.5, 5.5, 64, 3, [7], [T.dawn, T.morning, T.dusk], ['clear', 'wind', 'fog'], ['winter', 'spring', 'autumn'], [0.35, 0.85], 'diver', 'insect', 'spoon', 'Fire belly under ice-blue water.'],
  ['Burbot', 'eel', '#6a5e44', '#d8ccae', '#423824', 'mottle', 0.6, 7.0, 40, 3, [7, 3, 9], [T.night, T.dusk], ['fog', 'rain'], ['winter'], [0.6, 1.0], 'steady', 'worm', 'jig', 'The freshwater cod that spawns under ice.'],
  ['Tarpon', 'long', '#a8bcc4', '#f4f8f8', '#647c88', 'scales', 4.0, 45.0, 82, 4, [8, 6], [T.dawn, T.dusk], ['clear', 'wind'], ['summer', 'spring'], [0.15, 0.6], 'jumper', 'minnow', 'spoon', 'Silver king of the creek mouths.'],
  ['Snook', 'pike', '#8a9a7a', '#eef0da', '#2c2c2c', 'stripe', 0.8, 10.0, 56, 3, [8, 4], [T.dusk, T.night, T.dawn], ALL_WEATHER, ['summer', 'autumn', 'spring'], [0.25, 0.7], 'runner', 'shrimp', 'spinner', 'Black lateral line, ambush at the roots.'],
  ['Giant Gourami', 'round', '#9a8a6a', '#ece2c9', '#665636', 'patch', 1.0, 11.0, 38, 3, [8, 0], [T.morning, T.noon], ['rain', 'clear'], ['summer'], [0.2, 0.6], 'steady', 'bread', 'fly', 'Breathes air, judges your bait slowly.'],
  ['Wels Catfish', 'catfish', '#4e5a4a', '#b4bfa6', '#2e382c', 'mottle', 3.0, 55.0, 66, 4, [9, 3], [T.night, T.dusk], ['rain', 'fog', 'clear'], ['summer', 'autumn'], [0.6, 1.0], 'diver', 'minnow', 'jig', 'A river legend with a mouth like a bucket.'],
  ['Pumpkinseed', 'round', '#c97a3c', '#f6e4bc', '#3a7a8c', 'spots', 0.1, 0.7, 28, 1, [0, 9], [T.morning, T.noon, T.dusk], ['clear', 'rain'], ['spring', 'summer'], [0.1, 0.45], 'shaker', 'worm', 'fly', 'A coin of orange and turquoise.'],
  ['Roach', 'flat', '#aab4b0', '#f2f4ee', '#c94a3c', 'scales', 0.15, 1.5, 13, 1, [0, 2, 3, 9], ALL_TIMES, ALL_WEATHER, ALL_SEASONS, [0.2, 0.65], 'shaker', 'bread', 'spinner', 'Red-finned staple of every quiet water.'],
  ['Gudgeon', 'long', '#9a8a68', '#ece0c4', '#665636', 'spots', 0.05, 0.4, 15, 1, [2, 0], [T.morning, T.noon, T.dusk], ALL_WEATHER, ALL_SEASONS, [0.55, 0.95], 'shaker', 'worm', 'jig', 'Small, speckled, always on the gravel.'],
  ['Sea Bass', 'perch', '#8fa4ae', '#f0f4f4', '#546a76', 'plain', 0.6, 7.5, 58, 3, [4, 6, 8], [T.dawn, T.dusk, T.night], ['wind', 'rain', 'clear'], ['autumn', 'summer', 'spring'], [0.2, 0.7], 'runner', 'minnow', 'spoon', 'Silver hunter of the surf line.'],
  ['John Dory', 'flat', '#b4a86a', '#f2ecc9', '#3c3826', 'patch', 0.5, 4.5, 62, 4, [6, 4], [T.noon, T.morning], ['clear', 'fog'], ['winter', 'spring'], [0.45, 0.9], 'steady', 'shrimp', 'jig', 'One dark thumbprint on a golden disc.'],
  ['Coelacanth Dream', 'long', '#3a4a72', '#aab8d4', '#1e2a48', 'spots', 6.0, 60.0, 140, 5, [6], [T.night], ['fog', 'clear'], ['winter'], [0.75, 1.0], 'steady', 'crab', 'jig', 'A living fossil from the lightless shelf. The catch of a lifetime.'],
  ['Twilight Arowana', 'long', '#b4c4c9', '#f4f6ee', '#7a5aa8', 'scales', 0.8, 7.0, 72, 4, [8, 9], [T.dusk, T.night], ['clear', 'fog'], ['summer', 'autumn'], [0.08, 0.4], 'jumper', 'insect', 'fly', 'A violet-silver dragon that hunts the surface film at dusk.'],
];

export const FISH = ROWS.map((r, i) => ({
  id: i, name: r[0], shape: r[1], body: r[2], belly: r[3], accent: r[4], pattern: r[5],
  minKg: r[6], maxKg: r[7], pricePerKg: r[8], rarity: r[9], spots: r[10], times: r[11],
  weathers: r[12], seasons: r[13], depth: r[14], fight: r[15], bait: r[16], lure: r[17], note: r[18],
}));

export const TIMES = ALL_TIMES;
export const WEATHERS = ALL_WEATHER;
export const SEASONS = ALL_SEASONS;

// How strongly a species wants to bite right now. Pure function of the
// catalogue and the conditions, so tests can sweep every combination.
export function biteWeight(fish, cond) {
  if (!fish.spots.includes(cond.spot)) return 0;
  let w = [0, 100, 62, 34, 15, 5][fish.rarity];
  w *= fish.times.includes(cond.time) ? 1 : 0.12;
  w *= fish.weathers.includes(cond.weather) ? 1 : 0.3;
  w *= fish.seasons.includes(cond.season) ? 1 : 0.18;
  const d = cond.depth;
  if (d < fish.depth[0] - 0.18 || d > fish.depth[1] + 0.18) w *= 0.08;
  else if (d >= fish.depth[0] && d <= fish.depth[1]) w *= 1.7;
  if (cond.bait === fish.bait) w *= 2.1;
  if (cond.lure === fish.lure) w *= 1.8;
  return w;
}

export function poolFor(cond) {
  return FISH.map((f) => ({ fish: f, weight: biteWeight(f, cond) })).filter((e) => e.weight > 0);
}
