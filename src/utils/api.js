// API utilities for fetching Pokémon data by region

// Cache for API responses
const apiCache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const REGION_RANGES = {
  kanto: { start: 1, end: 151 },
  johto: { start: 152, end: 251 },
  hoenn: { start: 252, end: 386 },
  sinnoh: { start: 387, end: 493 },
  unova: { start: 494, end: 649 },
  kalos: { start: 650, end: 721 },
  alola: { start: 722, end: 809 },
  galar: { start: 810, end: 905 },
  paldea: { start: 906, end: 1025 }
};

// Use Sets for O(1) lookup instead of array includes
const LEGENDARY_IDS = new Set([
  144, 145, 146, 150, 151, // Mewtwo, Mew
  243, 244, 245, 249, 250, 251, // Legendary birds, beasts, dogs
  377, 378, 379, 380, 381, 382, 383, 384, 385, 386, // Gen 3 legendaries
  480, 481, 482, 483, 484, 487, 488, // Gen 4 legendaries
  638, 639, 640, 641, 642, 643, 644, 645, 646, 647, 648, 649, // Gen 5 legendaries
  716, 717, 718, 719, 720, 721, // Gen 6 legendaries
  785, 786, 787, 788, 789, 790, 791, 792, 793, 794, 795, 796, 797, 798, 799, 800, 801, 802, 803, 804, 805, 806, 807, 808, 809, // Gen 7 legendaries
  888, 889, 890, 891, 892, 893, 894, 895, 896, 897, 898, // Gen 8 legendaries
  990, 991, 992, 993, 994, 995, 996, 997, 998, 999, 1000, 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012, 1013, 1014, 1015, 1016, 1017, 1018, 1019, 1020, 1021, 1022, 1023, 1024, 1025 // Gen 9 legendaries
]);

const MYTHICAL_IDS = new Set([
  151, // Mew
  251, // Celebi
  385, // Jirachi
  386, // Deoxys
  491, // Darkrai
  492, // Shaymin
  493, // Arceus
  494, // Victini
  647, // Keldeo
  648, // Meloetta
  649, // Genesect
  719, // Diancie
  720, // Hoopa
  721, // Volcanion
  806, // Marshadow
  807, // Poipole
  808, // Nagandel
  809, // Stakataka
  810, // Blacephalon
  801, // Magearna
  802, // Zeraora
  898, // Meltan
  899, // Melmetal
  1008, // Zarude
  1025 // Pecharunt
]);

// Helper functions with O(1) lookup
const isLegendary = (pokemon) => LEGENDARY_IDS.has(pokemon.id);
const isMythical = (pokemon) => MYTHICAL_IDS.has(pokemon.id);

// Cache management
const getCacheKey = (startId, endId) => `pokemon_${startId}_${endId}`;

const getCachedData = (key) => {
  const cached = apiCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
};

const setCachedData = (key, data) => {
  apiCache.set(key, {
    data,
    timestamp: Date.now()
  });
};

// Clear old cache entries
const clearOldCache = () => {
  const now = Date.now();
  for (const [key, value] of apiCache.entries()) {
    if (now - value.timestamp > CACHE_DURATION) {
      apiCache.delete(key);
    }
  }
};

// Clear cache periodically
setInterval(clearOldCache, CACHE_DURATION);

export const fetchPokemonByRegion = async (region) => {
  try {
    if (region === 'all') {
      return fetchAllPokemon(1, 1025);
    }
    
    const range = REGION_RANGES[region];
    if (!range) {
      throw new Error(`Unknown region: ${region}`);
    }
    
    return fetchAllPokemon(range.start, range.end);
  } catch (error) {
    console.error('Error fetching Pokémon by region:', error);
    throw error;
  }
};

export const fetchAllPokemon = async (startId, endId) => {
  try {
    const cacheKey = getCacheKey(startId, endId);
    const cachedData = getCachedData(cacheKey);
    
    if (cachedData) {
      console.log('Using cached data for', cacheKey);
      return cachedData;
    }

    // Fetch basic list first
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${endId - startId + 1}&offset=${startId - 1}`);
    const data = await response.json();
    
    // Batch fetch detailed data (limit concurrent requests)
    const BATCH_SIZE = 10;
    const pokemonDetails = [];
    
    for (let i = 0; i < data.results.length; i += BATCH_SIZE) {
      const batch = data.results.slice(i, i + BATCH_SIZE);
      const promises = batch.map((poke) =>
        fetch(poke.url).then((res) => res.json())
      );
      
      const batchResults = await Promise.all(promises);
      pokemonDetails.push(...batchResults);
    }
    
    // Format the data (optimized mapping)
    const formattedData = pokemonDetails.map((poke) => ({
      id: poke.id,
      name: poke.name,
      image: poke.sprites.front_default,
      types: poke.types.map((type) => type.type.name),
      stats: poke.stats.map((stat) => ({
        name: stat.stat.name,
        value: stat.base_stat
      })),
      abilities: poke.abilities.map((ability) => ability.ability.name),
      height: poke.height,
      weight: poke.weight,
      species_url: poke.species.url,
      legendary: isLegendary(poke),
      mythical: isMythical(poke)
    }));
    
    // Cache the results
    setCachedData(cacheKey, formattedData);
    
    return formattedData;
  } catch (error) {
    console.error('Error fetching Pokémon data:', error);
    throw error;
  }
};