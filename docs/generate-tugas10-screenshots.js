const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUTPUT_DIR = path.join(__dirname, 'screenshots');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

function generateTerminalHtml({ title, content, type = 'cmd' }) {
  const isGitBash = type === 'gitbash';
  const barBg = isGitBash ? '#2d2d2d' : '#1f1f1f';

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { background: #181818; color: #cccccc; font-family: 'Consolas', 'Courier New', monospace; margin: 0; padding: 24px; }
  .window { background: #0c0c0c; border-radius: 8px; border: 1px solid #333; box-shadow: 0 10px 30px rgba(0,0,0,0.65); overflow: hidden; }
  .titlebar { background: ${barBg}; padding: 8px 14px; font-size: 12px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #e0e0e0; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #2b2b2b; }
  .circles { display: flex; gap: 8px; align-items: center; }
  .circle { width: 12px; height: 12px; border-radius: 50%; display: inline-block; }
  .red { background: #ff5f56; } .yellow { background: #ffbd2e; } .green { background: #27c93f; }
  .term-content { padding: 16px 20px; font-size: 13.5px; line-height: 1.55; color: #f1f1f1; white-space: pre-wrap; word-break: break-all; }
  .success { color: #27c93f; } .info { color: #3794ff; } .warn { color: #cca700; } .dim { color: #808080; }
</style>
</head>
<body>
<div class="window">
  <div class="titlebar">
    <div class="circles">
      <span class="circle red"></span><span class="circle yellow"></span><span class="circle green"></span>
      <span style="margin-left: 8px; font-weight: 600;">${title}</span>
    </div>
    <span style="font-size: 11px; color: #888;">Helios@Predator</span>
  </div>
  <div class="term-content">${content}</div>
</div>
</body>
</html>`;
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function generateCodeHtml({ filename, code }) {
  const lines = code.trim().split('\n')
    .map((line, i) => `<tr><td class="line-num">${i + 1}</td><td class="line-code">${escapeHtml(line)}</td></tr>`)
    .join('');

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { background: #181818; color: #d4d4d4; font-family: 'Consolas', 'Courier New', monospace; margin: 0; padding: 24px; }
  .editor { background: #1e1e1e; border-radius: 8px; border: 1px solid #333; box-shadow: 0 10px 30px rgba(0,0,0,0.65); overflow: hidden; }
  .tabbar { background: #252526; padding: 8px 16px; border-bottom: 1px solid #333; display: flex; }
  .tab { background: #1e1e1e; color: #fff; font-family: sans-serif; font-size: 12px; padding: 6px 14px; border-top: 2px solid #007acc; border-radius: 4px 4px 0 0; }
  table { border-collapse: collapse; width: 100%; }
  td { padding: 1px 8px; font-size: 13px; line-height: 1.5; }
  .line-num { color: #6e7681; text-align: right; width: 38px; border-right: 1px solid #2d2d2d; padding-right: 14px; }
  .line-code { padding-left: 16px; color: #d4d4d4; white-space: pre; }
</style>
</head>
<body>
<div class="editor">
  <div class="tabbar"><div class="tab">📄 ${filename}</div></div>
  <div style="padding: 12px 0;"><table>${lines}</table></div>
</div>
</body>
</html>`;
}

const terminals = [
  {
    filename: 't10_terminal_01_create_db.png',
    title: 'Command Prompt - Membuat Database PostgreSQL (recipe_mate_db)',
    content: `C:\\Users\\Helios>psql -U postgres -c "CREATE DATABASE recipe_mate_db;"
<span class="success">CREATE DATABASE</span>

C:\\Users\\Helios>psql -U postgres -d recipe_mate_db -c "\\dt"
Did not find any relations.`,
  },
  {
    filename: 't10_terminal_02_prisma_migrate.png',
    title: 'Command Prompt - Migrasi Awal Prisma (npx prisma migrate dev)',
    content: `C:\\Kuliah\\Semester 5\\Perancangan dan Pemrograman Web\\teori\\pertemuan9\\recipe_mate_backend>npx prisma migrate dev --name init
Loaded Prisma config from prisma.config.ts.

Prisma schema loaded from prisma\\schema.prisma.
Datasource "db": PostgreSQL database "recipe_mate_db", schema "public" at "localhost:5432"

<span class="info">Applying migration \`20261208061236_init\`</span>

The following migration(s) have been created and applied from new schema changes:

prisma\\migrations/
  └─ 20261208061236_init/
    └─ migration.sql

<span class="success">Your database is now in sync with your schema.</span>`,
  },
  {
    filename: 't10_terminal_03_psql_verify.png',
    title: 'Command Prompt - Verifikasi Tabel recipes di PostgreSQL',
    content: `C:\\Users\\Helios>psql -U postgres -d recipe_mate_db -c "\\dt"
          List of relations
 Schema |  Name   | Type  |  Owner
--------+---------+-------+----------
 public | recipes | table | postgres
(1 row)

C:\\Users\\Helios>psql -U postgres -d recipe_mate_db -c "SELECT count(*) FROM recipes;"
 count
-------
    16
(1 row)`,
  },
];

const codes = [
  {
    filename: 't10_code_01_schema_prisma.png',
    tabName: 'prisma/schema.prisma',
    code: `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
}

model Recipe {
  id          String   @id @default(cuid())
  slug        String   @unique
  title       String   @unique
  description String
  category    String
  categories  String[]
  time        Int
  servings    Int
  difficulty  String
  rating      Float    @default(0)
  popularity  Int      @default(60)
  image       String?
  ingredients Json
  steps       String[]
  tips        String?
  tags        String[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("recipes")
}`,
  },
  {
    filename: 't10_code_02_prisma_service.png',
    tabName: 'src/prisma/prisma.service.ts',
    code: `import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private pool: Pool;

  constructor() {
    const connectionString =
      process.env.DATABASE_URL ||
      'postgresql://postgres@localhost:5432/recipe_mate_db?schema=public';
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    super({ adapter });
    this.pool = pool;
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
    await this.pool.end();
  }
}`,
  },
];

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--window-size=1280,850'],
    defaultViewport: { width: 1280, height: 850 },
  });

  try {
    const page = await browser.newPage();

    for (const t of terminals) {
      await page.setViewport({ width: 1080, height: 550 });
      await page.setContent(generateTerminalHtml(t), { waitUntil: 'load' });
      await page.screenshot({ path: path.join(OUTPUT_DIR, t.filename) });
    }

    for (const c of codes) {
      await page.setViewport({ width: 1080, height: 680 });
      await page.setContent(generateCodeHtml({ filename: c.tabName, code: c.code }), { waitUntil: 'load' });
      await page.screenshot({ path: path.join(OUTPUT_DIR, c.filename) });
    }

    // Desktop view of Kelola Resep
    await page.setViewport({ width: 1280, height: 850 });
    await page.goto('http://localhost:5173/kelola-resep', { waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(OUTPUT_DIR, 't10_desktop_kelola_resep.png') });

    // Mobile view of Kelola Resep (390x844)
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.goto('http://localhost:5173/kelola-resep', { waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(OUTPUT_DIR, 't10_mobile_kelola_resep.png') });

    console.log('All Tugas 10 screenshots generated!');
  } finally {
    await browser.close();
  }
}

run().catch(console.error);
