import fs from 'fs';
import path from 'path';

const RAW_DIR = path.resolve('raw-lists');
const OUT_DIR = path.resolve('extension/rules');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

// Convert StevenBlack Hosts
function convertHosts(filename, outname, startId) {
  const filePath = path.join(RAW_DIR, filename);
  if (!fs.existsSync(filePath)) {
    console.log(`Skipping ${filename} (not found in raw-lists/)`);
    return 0;
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');
  const rules = [];
  let id = startId;

  for (let line of lines) {
    line = line.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    if (parts.length >= 2) {
      const domain = parts[1];
      if (domain && domain !== 'localhost') {
        rules.push({
          id: id++,
          priority: 1,
          action: { type: "block" },
          condition: {
            urlFilter: `||${domain}^`,
            resourceTypes: ["script", "image", "sub_frame", "xmlhttprequest", "stylesheet"]
          }
        });
      }
    }
  }

  fs.writeFileSync(path.join(OUT_DIR, outname), JSON.stringify(rules, null, 2));
  console.log(`Converted ${filename}: Generated ${rules.length} rules.`);
  return rules.length;
}

// Convert EasyList / EasyPrivacy (ABP format)
function convertABPList(filename, outname, startId) {
  const filePath = path.join(RAW_DIR, filename);
  if (!fs.existsSync(filePath)) {
    console.log(`Skipping ${filename} (not found in raw-lists/)`);
    return 0;
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');
  const rules = [];
  let id = startId;

  for (let line of lines) {
    line = line.trim();
    if (!line || line.startsWith('!') || line.includes('##') || line.startsWith('@@')) continue;

    if (line.startsWith('||')) {
      const cleanPattern = line.split('$')[0].trim();
      if (cleanPattern.length > 3) {
        rules.push({
          id: id++,
          priority: 1,
          action: { type: "block" },
          condition: {
            urlFilter: cleanPattern,
            resourceTypes: ["script", "image", "sub_frame", "xmlhttprequest", "stylesheet"]
          }
        });
      }
    }
  }

  fs.writeFileSync(path.join(OUT_DIR, outname), JSON.stringify(rules, null, 2));
  console.log(`Converted ${filename}: Generated ${rules.length} network rules.`);
  return rules.length;
}

let nextId = 1;
nextId += convertHosts('stevenblack-hosts', 'stevenblack.json', nextId);
nextId += convertABPList('easylist.txt', 'easylist.json', nextId);
convertABPList('easyprivacy.txt', 'easyprivacy.json', nextId);