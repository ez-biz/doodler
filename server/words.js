// Word lists categorized by difficulty
const words = {
    easy: [
        // Animals
        'cat', 'dog', 'fish', 'bird', 'cow', 'pig', 'bee', 'ant', 'frog', 'duck',
        'bear', 'lion', 'mouse', 'snake', 'horse', 'sheep', 'goat', 'rabbit', 'tiger', 'elephant',
        // Objects
        'ball', 'book', 'cup', 'door', 'hat', 'key', 'lamp', 'pen', 'star', 'tree',
        'sun', 'moon', 'house', 'car', 'boat', 'plane', 'train', 'chair', 'table', 'bed',
        // Food
        'apple', 'banana', 'cake', 'pizza', 'egg', 'bread', 'milk', 'ice cream', 'cookie', 'candy',
        // Body
        'eye', 'ear', 'nose', 'hand', 'foot', 'head', 'arm', 'leg', 'mouth', 'hair'
    ],
    
    medium: [
        // Animals
        'penguin', 'dolphin', 'kangaroo', 'octopus', 'butterfly', 'dinosaur', 'crocodile', 'flamingo', 'giraffe', 'hedgehog',
        // Objects
        'umbrella', 'telescope', 'keyboard', 'headphones', 'flashlight', 'scissors', 'envelope', 'calendar', 'compass', 'binoculars',
        // Activities
        'swimming', 'dancing', 'cooking', 'painting', 'fishing', 'camping', 'hiking', 'surfing', 'skiing', 'gardening',
        // Places
        'beach', 'castle', 'hospital', 'library', 'museum', 'restaurant', 'airport', 'stadium', 'waterfall', 'volcano',
        // Misc
        'rainbow', 'lightning', 'tornado', 'earthquake', 'treasure', 'pirate', 'wizard', 'robot', 'alien', 'superhero'
    ],
    
    hard: [
        // Abstract
        'democracy', 'jealousy', 'nostalgia', 'sarcasm', 'philosophy', 'evolution', 'gravity', 'electricity', 'photosynthesis', 'metamorphosis',
        // Complex objects
        'chandelier', 'trampoline', 'greenhouse', 'skyscraper', 'escalator', 'helicopter', 'submarine', 'parachute', 'microscope', 'stethoscope',
        // Activities
        'procrastinating', 'brainstorming', 'sleepwalking', 'daydreaming', 'multitasking', 'negotiating', 'improvising', 'meditating', 'celebrating', 'hibernating',
        // Phrases/Actions
        'catching a cold', 'breaking the ice', 'burning bridges', 'climbing the ladder', 'missing the boat', 'riding the wave', 'spilling the beans', 'hitting the jackpot', 'thinking outside the box', 'walking on eggshells'
    ]
};

// Word categories for themed rooms
const categories = {
    animals: [
        'cat', 'dog', 'elephant', 'giraffe', 'penguin', 'dolphin', 'butterfly', 'octopus', 'kangaroo', 'crocodile',
        'flamingo', 'hedgehog', 'peacock', 'chameleon', 'platypus', 'armadillo', 'sloth', 'koala', 'panda', 'cheetah'
    ],
    food: [
        'pizza', 'hamburger', 'spaghetti', 'sushi', 'taco', 'pancake', 'donut', 'popcorn', 'sandwich', 'cupcake',
        'watermelon', 'pineapple', 'strawberry', 'broccoli', 'carrot', 'cheese', 'bacon', 'omelette', 'soup', 'salad'
    ],
    sports: [
        'soccer', 'basketball', 'tennis', 'swimming', 'golf', 'hockey', 'volleyball', 'boxing', 'surfing', 'skiing',
        'skateboarding', 'archery', 'bowling', 'wrestling', 'gymnastics', 'fencing', 'marathon', 'diving', 'cycling', 'weightlifting'
    ],
    movies: [
        'popcorn', 'cinema', 'director', 'camera', 'actor', 'red carpet', 'oscar', 'scene', 'script', 'sequel',
        'superhero', 'villain', 'explosion', 'chase scene', 'love story', 'plot twist', 'credits', 'soundtrack', 'premiere', 'blockbuster'
    ],
    music: [
        'guitar', 'piano', 'drums', 'violin', 'microphone', 'headphones', 'concert', 'karaoke', 'orchestra', 'DJ',
        'rock band', 'jazz', 'hip hop', 'opera', 'choir', 'symphony', 'melody', 'rhythm', 'lyrics', 'album'
    ],
    technology: [
        'smartphone', 'laptop', 'robot', 'drone', 'VR headset', 'smartwatch', 'tablet', 'charger', 'WiFi', 'bluetooth',
        'selfie', 'emoji', 'hashtag', 'password', 'download', 'upload', 'screenshot', 'notification', 'app', 'cloud'
    ]
};

/**
 * Get random words for word selection
 * @param {number} count - Number of words to return
 * @param {string} difficulty - 'easy', 'medium', 'hard', or 'mixed'
 * @param {string[]} customWords - Additional custom words
 * @returns {string[]} Array of random words
 */
function getRandomWords(count = 3, difficulty = 'mixed', customWords = []) {
    let wordPool = [];
    
    if (difficulty === 'mixed') {
        wordPool = [...words.easy, ...words.medium, ...words.hard];
    } else {
        wordPool = [...words[difficulty]];
    }
    
    // Add custom words if provided
    if (customWords && customWords.length > 0) {
        wordPool = [...wordPool, ...customWords];
    }
    
    // Shuffle and pick
    const shuffled = wordPool.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
}

/**
 * Get words from a specific category
 * @param {string} category - Category name
 * @param {number} count - Number of words
 * @returns {string[]} Array of random words from category
 */
function getWordsFromCategory(category, count = 3) {
    if (!categories[category]) {
        return getRandomWords(count);
    }
    const shuffled = categories[category].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
}

/**
 * Check if a guess is close to the word
 * @param {string} guess - Player's guess
 * @param {string} word - Actual word
 * @returns {boolean} True if guess is close
 */
function isCloseGuess(guess, word) {
    const g = guess.toLowerCase().trim();
    const w = word.toLowerCase().trim();
    
    // Exact match check (shouldn't happen, but safety)
    if (g === w) return false;
    
    // If word is in guess or guess is in word
    if (w.includes(g) || g.includes(w)) return true;
    
    // Levenshtein distance for typos
    const distance = levenshteinDistance(g, w);
    const threshold = Math.max(1, Math.floor(w.length * 0.3));
    
    return distance <= threshold && distance > 0;
}

/**
 * Calculate Levenshtein distance between two strings
 */
function levenshteinDistance(a, b) {
    const matrix = [];
    
    for (let i = 0; i <= b.length; i++) {
        matrix[i] = [i];
    }
    
    for (let j = 0; j <= a.length; j++) {
        matrix[0][j] = j;
    }
    
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    
    return matrix[b.length][a.length];
}

/**
 * Generate a hint for the word
 * @param {string} word - The word to hint
 * @param {number} revealPercent - Percentage of letters to reveal (0-1)
 * @returns {string} Hint with some letters revealed
 */
function generateHint(word, revealPercent = 0) {
    const letters = word.split('');
    const totalToReveal = Math.floor(letters.length * revealPercent);
    const revealedIndices = new Set();
    
    // Always show spaces
    letters.forEach((char, i) => {
        if (char === ' ') revealedIndices.add(i);
    });
    
    // Randomly reveal letters
    while (revealedIndices.size < totalToReveal + letters.filter(c => c === ' ').length) {
        const randomIndex = Math.floor(Math.random() * letters.length);
        if (letters[randomIndex] !== ' ') {
            revealedIndices.add(randomIndex);
        }
    }
    
    return letters.map((char, i) => 
        revealedIndices.has(i) ? char : '_'
    ).join(' ');
}

module.exports = {
    words,
    categories,
    getRandomWords,
    getWordsFromCategory,
    isCloseGuess,
    generateHint
};
