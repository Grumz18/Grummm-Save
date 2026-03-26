import ZAI from 'z-ai-web-dev-sdk';
import { createWriteStream } from 'fs';
import { join } from 'path';

const zai = await ZAI.create();

// Generate app icon
const response = await zai.images.generations.create({
  prompt: 'Simple modern app icon with link chain symbol, minimal design, blue gradient background, clean and professional, app icon style',
  size: '1024x1024'
});

const imageBase64 = response.data[0].base64;
const buffer = Buffer.from(imageBase64, 'base64');

// Save icons
const sizes = [192, 512];
const publicDir = join(process.cwd(), 'public');

for (const size of sizes) {
  const filename = `icon-${size}.png`;
  const filepath = join(publicDir, filename);

  // Write the image
  const writeStream = createWriteStream(filepath);
  writeStream.write(buffer);
  writeStream.end();

  console.log(`✓ Generated ${filename}`);
}

console.log('Icons generated successfully!');
