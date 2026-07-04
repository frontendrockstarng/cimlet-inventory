/**
 * CIMLET Google Sheet CSV → Supabase Import Script
 * ==================================================
 * Tailored for the CIMLET inventory spreadsheet format:
 *   S/N | CATEGORY | BRAND | MODEL | SPECIFICATION | sum QTY | PRICE | PICTURES
 *
 * HOW TO USE:
 *   1. Export Google Sheet → File → Download → CSV
 *   2. Save as "products.csv" in this /scripts folder
 *   3. Ensure .env.local has correct Supabase credentials
 *   4. Run:  npx tsx scripts/import-csv.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// ── Load .env.local ─────────────────────────────────────────────────────
const envPath = path.resolve(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf-8');
const envVars: Record<string, string> = {};
for (const line of envContent.split('\n')) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const eqIndex = trimmed.indexOf('=');
  if (eqIndex === -1) continue;
  envVars[trimmed.slice(0, eqIndex).trim()] = trimmed.slice(eqIndex + 1).trim();
}

const SUPABASE_URL = envVars['NEXT_PUBLIC_SUPABASE_URL'];
const SUPABASE_KEY = envVars['NEXT_PUBLIC_SUPABASE_ANON_KEY'];

if (!SUPABASE_URL || SUPABASE_URL.includes('your-project-id')) {
  console.error('❌  Supabase URL is not configured in .env.local');
  console.error('    Update NEXT_PUBLIC_SUPABASE_URL with your actual project URL.');
  process.exit(1);
}
if (!SUPABASE_KEY || SUPABASE_KEY === 'your-anon-key-here') {
  console.error('❌  Supabase Anon Key is not configured in .env.local');
  console.error('    Update NEXT_PUBLIC_SUPABASE_ANON_KEY with your actual key.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ── CSV Parser (handles quoted fields with commas inside) ───────────────
function parseCSVLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        fields.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
  }
  fields.push(current.trim());
  return fields;
}

// ── Slug generator ──────────────────────────────────────────────────────
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ── Smart spec parser ───────────────────────────────────────────────────
// Parses a combined specification string like:
//   "AMD RYZEN 7,1 TB SSD,16 GB RAM,6GB RTX 4050"
// into structured fields: processor, generation, ram, storage, gpu, screen_size
function parseSpecification(spec: string): {
  processor: string;
  generation: string | null;
  ram: string;
  storage: string;
  gpu: string | null;
  screen_size: string;
} {
  const result = {
    processor: '',
    generation: null as string | null,
    ram: '',
    storage: '',
    gpu: null as string | null,
    screen_size: '',
  };

  if (!spec) return result;

  // Split by comma and clean up each part
  const parts = spec.split(',').map((p) => p.trim()).filter(Boolean);

  for (const part of parts) {
    const upper = part.toUpperCase();

    // ── RAM detection (e.g. "16 GB RAM", "8GB", "16GB RAM", "32BG RAM")
    if (/\d+\s*(?:GB|BG)\s*(?:RAM)?$/i.test(part) && !upper.includes('SSD') && !upper.includes('RTX') && !upper.includes('GTX') && !upper.includes('QUADRO') && !upper.includes('RADEON') && !upper.includes('NVDIA') && !upper.includes('NVIDIA') && !upper.includes('T1') && !upper.includes('A1') && !upper.includes('GEFORCE')) {
      const match = part.match(/(\d+)\s*(?:GB|BG)/i);
      if (match) {
        result.ram = `${match[1]}GB`;
      }
    }
    // ── Storage detection (e.g. "1 TB SSD", "512 SSD", "256SSD", "1TBSSD")
    else if (/\d+\s*(?:TB|GB)?\s*SSD/i.test(upper) || /SSD/i.test(upper)) {
      const tbMatch = part.match(/(\d+)\s*TB/i);
      const gbMatch = part.match(/(\d+)\s*(?:GB)?\s*SSD/i);
      if (tbMatch) {
        result.storage = `${tbMatch[1]}TB SSD`;
      } else if (gbMatch) {
        result.storage = `${gbMatch[1]}GB SSD`;
      }
    }
    // ── GPU detection (RTX, GTX, Quadro, Radeon, GeForce, etc.)
    else if (/RTX|GTX|QUADRO|RADEON|GEFORCE|NVDIA|NVIDIA|T1200|T1000|A1000/i.test(upper)) {
      // Extract the full GPU string
      result.gpu = part.trim();
    }
    // ── Generation detection (e.g. "12TH GEN", "13TH GEN", "2020", "Late 2023")
    else if (/\d+(?:ST|ND|RD|TH)\s*GEN/i.test(upper) || /^\d{4}$/i.test(part.trim())) {
      result.generation = part.trim();
    }
    // ── Processor detection (Intel, AMD, M1/M2/M3, Ryzen, Core, Snap Dragon, Ultra)
    else if (/INTEL|AMD|RYZEN|CORE\s*I[3579]|SNAP\s*DRAGON|ULTRA\s*[5789]|^M[123]$/i.test(upper)) {
      // Could also contain generation info like "INTEL CORE I7"
      // Check if there's a generation embedded
      const genMatch = part.match(/(\d+(?:ST|ND|RD|TH)\s*GEN)/i);
      if (genMatch) {
        result.generation = genMatch[1].trim();
        result.processor = part.replace(genMatch[1], '').replace(/,/g, '').trim();
      } else {
        result.processor = part.trim();
      }
    }
  }

  // ── Second pass: look for generation in processor string ──────────────
  // Sometimes generation is embedded in the processor like "INTELCORE I7,13TH GEN"
  // and we caught gen separately but not merged with the first part
  if (!result.processor) {
    // Fallback: use first part as processor
    if (parts.length > 0) {
      result.processor = parts[0].trim();
    }
  }

  // Clean up processor name formatting
  result.processor = result.processor
    .replace(/INTELCORE/i, 'Intel Core')
    .replace(/INTELULTRA/i, 'Intel Ultra')
    .replace(/INTEL CORE/i, 'Intel Core')
    .replace(/INTEL ULTRA/i, 'Intel Ultra')
    .replace(/INTELCOREI/i, 'Intel Core I')
    .replace(/AMD RYZEN/i, 'AMD Ryzen')
    .replace(/SNAP DRAGON/i, 'Snapdragon')
    .replace(/CORE I(\d)/i, 'Core i$1')
    .replace(/\s+/g, ' ')
    .trim();

  // Clean up generation formatting
  if (result.generation) {
    result.generation = result.generation
      .replace(/(\d+)(?:ST|ND|RD|TH)\s*GEN/i, '$1th Gen')
      .replace(/(\d+)th/i, '$1th')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Default screen_size (not in the spreadsheet, set to blank — can be updated later)
  result.screen_size = result.screen_size || 'N/A';

  return result;
}

// ── Map CATEGORY to condition ───────────────────────────────────────────
function mapCondition(category: string): string {
  const upper = category.toUpperCase().trim();
  if (upper.includes('BRAND NEW')) return 'New';
  if (upper.includes('OPEN BOX')) return 'Open Box';
  if (upper.includes('REFURBISH')) return 'Refurbished';
  return 'Used';
}

// ── Parse quantity from "1 PCS", "2 PCS", etc. ─────────────────────────
function parseQuantity(qtyStr: string): number {
  const match = qtyStr.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 1;
}

// ── Parse price from "₦1,400,000" ──────────────────────────────────────
function parsePrice(priceStr: string): number {
  const cleaned = priceStr.replace(/[₦$,\s]/g, '');
  const val = parseFloat(cleaned);
  return isNaN(val) ? 0 : val;
}

// ── Main Import ─────────────────────────────────────────────────────────
async function importCSV() {
  const csvPath = path.resolve(__dirname, 'products.csv');

  if (!fs.existsSync(csvPath)) {
    console.error('❌  CSV file not found!');
    console.error(`    Expected at: ${csvPath}`);
    console.error('');
    console.error('    Steps:');
    console.error('    1. Open your Google Sheet');
    console.error('    2. File → Download → Comma-separated values (.csv)');
    console.error('    3. Save it as "products.csv" in the scripts/ folder');
    process.exit(1);
  }

  const raw = fs.readFileSync(csvPath, 'utf-8');
  const lines = raw.split(/\r?\n/);

  // ── Find the header row (contains "S/N" and "BRAND") ──────────────────
  let headerIndex = -1;
  for (let i = 0; i < Math.min(lines.length, 20); i++) {
    const upper = lines[i].toUpperCase();
    if (upper.includes('S/N') && upper.includes('BRAND') && upper.includes('MODEL')) {
      headerIndex = i;
      break;
    }
  }

  if (headerIndex === -1) {
    console.error('❌  Could not find header row (expected columns: S/N, BRAND, MODEL)');
    process.exit(1);
  }

  const headers = parseCSVLine(lines[headerIndex]);
  console.log(`\n📋 Found header row at line ${headerIndex + 1}:`);
  console.log(`   ${headers.join(' | ')}`);

  // Map column positions
  const colIndex: Record<string, number> = {};
  headers.forEach((h, i) => {
    const key = h.toUpperCase().trim();
    if (key.includes('S/N') || key === 'SN') colIndex['sn'] = i;
    if (key === 'CATEGORY') colIndex['category'] = i;
    if (key === 'BRAND') colIndex['brand'] = i;
    if (key === 'MODEL') colIndex['model'] = i;
    if (key.includes('SPEC')) colIndex['spec'] = i;
    if (key.includes('QTY') || key.includes('QUANTITY')) colIndex['qty'] = i;
    if (key === 'PRICE') colIndex['price'] = i;
    if (key.includes('PICTURE') || key.includes('IMAGE')) colIndex['pictures'] = i;
  });

  console.log('\n✅ Column mapping:');
  Object.entries(colIndex).forEach(([key, idx]) => {
    console.log(`   ${key} → column ${idx} ("${headers[idx]}")`);
  });

  // ── Parse data rows ───────────────────────────────────────────────────
  const products: Record<string, unknown>[] = [];
  const warnings: string[] = [];
  const slugCounts: Record<string, number> = {};

  for (let i = headerIndex + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line === ',,,,,,,') continue;

    const values = parseCSVLine(line);

    // Skip empty rows (no brand or model)
    const brand = values[colIndex['brand']]?.trim() || '';
    const model = values[colIndex['model']]?.trim() || '';
    if (!brand || !model) continue;

    const category = values[colIndex['category']]?.trim() || 'Used';
    const specStr = values[colIndex['spec']]?.trim() || '';
    const qtyStr = values[colIndex['qty']]?.trim() || '1';
    const priceStr = values[colIndex['price']]?.trim() || '0';

    // Parse the combined specification string
    const specs = parseSpecification(specStr);

    // Warn about missing critical fields
    if (!specs.processor) {
      warnings.push(`Row ${i + 1}: No processor detected in "${specStr}" for ${brand} ${model}`);
    }
    if (!specs.ram) {
      warnings.push(`Row ${i + 1}: No RAM detected in "${specStr}" for ${brand} ${model}`);
    }
    if (!specs.storage) {
      warnings.push(`Row ${i + 1}: No storage detected in "${specStr}" for ${brand} ${model}`);
    }

    // Generate unique slug (handle duplicates by appending a suffix)
    let baseSlug = slugify(`${brand} ${model}`);
    if (!baseSlug) baseSlug = slugify(`product-${i}`);

    slugCounts[baseSlug] = (slugCounts[baseSlug] || 0) + 1;
    const slug = slugCounts[baseSlug] > 1
      ? `${baseSlug}-${slugCounts[baseSlug]}`
      : baseSlug;

    products.push({
      slug,
      brand: brand,
      model: model,
      price: parsePrice(priceStr),
      quantity: parseQuantity(qtyStr),
      condition: mapCondition(category),
      processor: specs.processor || 'N/A',
      generation: specs.generation,
      ram: specs.ram || 'N/A',
      storage: specs.storage || 'N/A',
      gpu: specs.gpu,
      screen_size: specs.screen_size,
      description: specStr, // Store original spec string as description
      status: 'Available',
    });
  }

  if (warnings.length > 0) {
    console.log(`\n⚠️  ${warnings.length} warnings:`);
    warnings.slice(0, 10).forEach((w) => console.log(`   ${w}`));
    if (warnings.length > 10) {
      console.log(`   ... and ${warnings.length - 10} more.`);
    }
  }

  console.log(`\n📦 Parsed ${products.length} products from CSV.`);

  if (products.length === 0) {
    console.error('❌  No valid products to import.');
    process.exit(1);
  }

  // ── Preview ───────────────────────────────────────────────────────────
  console.log('\n🔍 Preview (first 5):');
  products.slice(0, 5).forEach((p, i) => {
    console.log(`   ${i + 1}. ${p.brand} ${p.model}`);
    console.log(`      Price: ₦${Number(p.price).toLocaleString()} | Qty: ${p.quantity} | ${p.condition}`);
    console.log(`      CPU: ${p.processor} ${p.generation || ''} | RAM: ${p.ram} | Storage: ${p.storage} | GPU: ${p.gpu || 'Integrated'}`);
    console.log(`      Slug: ${p.slug}`);
    console.log('');
  });

  // ── Insert into Supabase ──────────────────────────────────────────────
  console.log('⬆️  Uploading to Supabase...\n');

  const BATCH_SIZE = 25;
  let inserted = 0;
  let failed = 0;

  for (let i = 0; i < products.length; i += BATCH_SIZE) {
    const batch = products.slice(i, i + BATCH_SIZE);
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(products.length / BATCH_SIZE);

    process.stdout.write(`   Batch ${batchNum}/${totalBatches}... `);

    const { data, error } = await supabase.from('products').insert(batch).select('id');

    if (error) {
      console.log(`⚠️  batch error: ${error.message}`);
      // Retry one-by-one
      for (const product of batch) {
        const { error: singleError } = await supabase.from('products').insert(product);
        if (singleError) {
          console.log(`   ❌ ${product.brand} ${product.model}: ${singleError.message}`);
          failed++;
        } else {
          inserted++;
        }
      }
    } else {
      inserted += data?.length || batch.length;
      console.log(`✅ ${data?.length || batch.length} products`);
    }
  }

  console.log(`\n${'═'.repeat(50)}`);
  console.log(`✅ Successfully imported: ${inserted} products`);
  if (failed > 0) {
    console.log(`❌ Failed: ${failed} products`);
  }
  console.log(`${'═'.repeat(50)}`);
  console.log('');
  console.log('🎉 Done! Your inventory is now live in Supabase.');
  console.log('   Refresh your app to see the real products in the catalog.');
}

importCSV().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
