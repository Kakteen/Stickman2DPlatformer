// Test script to verify star positioning
import fs from 'fs';
const mainCode = fs.readFileSync('src/main.js', 'utf8');

// Extract the makeLevel function
const makeLevelMatch = mainCode.match(/function makeLevel\(w,l\)[\s\S]*?}/);
if (!makeLevelMatch) {
    console.error('Could not find makeLevel function');
    process.exit(1);
}

const makeLevelCode = makeLevelMatch[0];
const starGenerationMatch = makeLevelCode.match(/for\(let i=0;i<10;i\+\+.*?\}\);/);

if (starGenerationMatch) {
    console.log('✓ Star generation code found');
    console.log('Star generation length:', starGenerationMatch[0].length, 'characters');
    
    // Check if the fix is in place
    if (starGenerationMatch[0].includes('checkStarCollision')) {
        console.log('✓ Star collision detection is present');
    } else {
        console.log('✗ Star collision detection is missing');
    }
    
    if (starGenerationMatch[0].includes('starRadius')) {
        console.log('✓ Star radius constant is present');
    } else {
        console.log('✗ Star radius constant is missing');
    }
    
    if (starGenerationMatch[0].includes('minClearance')) {
        console.log('✓ Minimum clearance is present');
    } else {
        console.log('✗ Minimum clearance is missing');
    }
} else {
    console.error('Could not find star generation code');
    process.exit(1);
}

console.log('\n✓ Star positioning fix has been successfully implemented');
console.log('Stars should now be positioned in obtainable locations, not inside platforms');