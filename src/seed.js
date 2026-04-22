import mongoose  from 'mongoose';
import fs        from 'fs';
import { parse } from 'csv-parse/sync';
import Studio    from './models/Studio.js';
import Game      from './models/Game.js';
import Review    from './models/Review.js';

await mongoose.connect('mongodb://localhost:27017/videogamesdb');
console.log('Connected to MongoDB');

// Clear existing data
await Studio.deleteMany();
await Game.deleteMany();
await Review.deleteMany();
console.log('Cleared existing data');

// Read and parse the CSV file
const fileContent = fs.readFileSync('./vgsales.csv', 'utf8');
const records = parse(fileContent, {
  columns: true,
  skip_empty_lines: true,
  trim: true,
});

console.log(`Found ${records.length} games in CSV...`);

// Step 1 — collect all unique publishers and create Studios
const publisherNames = [
  ...new Set(
    records
      .map(r => r.Publisher)
      .filter(p => p && p !== 'N/A' && p !== '')
  )
];

console.log(`Creating ${publisherNames.length} studios...`);

const studioMap = {}; // maps publisher name → MongoDB _id

for (const name of publisherNames) {
  const studio = await Studio.create({
    name,
    country: 'Unknown',
    foundedYear: null,
  });
  studioMap[name] = studio._id;
}

console.log('Studios created!');

// Step 2 — import all games
console.log('Importing games (this may take a moment)...');

let imported = 0;
let skipped  = 0;

for (const record of records) {
  const title = record.Name?.trim();
  const genre = record.Genre?.trim();

  // skip rows with missing essential data
  if (!title || !genre || genre === 'N/A') {
    skipped++;
    continue;
  }

  const releaseYear  = parseInt(record.Year);
  const globalSales  = parseFloat(record.Global_Sales);
  const studioId     = studioMap[record.Publisher] || null;

  await Game.create({
    title,
    genre,
    releaseYear:  isNaN(releaseYear) ? null : releaseYear,
    globalSales:       isNaN(globalSales) ? null : globalSales, // using sales as popularity score
    platform:     record.Platform?.trim() || null,
    studioId,
  });

  imported++;

  // show progress every 1000 games
  if (imported % 1000 === 0) {
    console.log(`  ${imported} games imported so far...`);
  }
}

console.log(`\n✅ Done!`);
console.log(`   ${imported} games imported`);
console.log(`   ${skipped} rows skipped (missing data)`);
console.log(`   ${publisherNames.length} studios created`);

await mongoose.disconnect();