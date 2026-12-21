const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const execAsync = promisify(exec);
const rootDir = __dirname;
const blocksDir = path.join(rootDir, 'blocks');
const globalInput = path.join(rootDir, 'styles', 'tailwind.css');
const globalOutput = path.join(rootDir, 'styles', 'styles.css');
const proxyInput = path.join(rootDir, 'styles', 'proxy-tailwind.css');
const generatedMarker = '/* tailwind-generated:start */';

async function runTailwind(args, env = {}) {
  const command = `npx tailwindcss ${args}`;
  await execAsync(command, {
    cwd: rootDir,
    env: { ...process.env, ...env },
  });
}

async function buildGlobalCss() {
  await runTailwind(`-i "${globalInput}" -o "${globalOutput}"`, {
    IMPORTANT_WRAPPER: '',
    TAILWIND_CONTENT: '',
  });
}

async function buildBlockCss(blockDir) {
  const blockName = path.basename(blockDir);
  const blockJs = path.join(blockDir, `${blockName}.js`);
  if (!fs.existsSync(blockJs)) return;

  const tempOutput = path.join(blockDir, '.tailwind-generated.css');
  await runTailwind(
    `-i "${proxyInput}" --content "${blockJs}" -o "${tempOutput}"`,
    {
      IMPORTANT_WRAPPER: `.${blockName}-wrapper`,
      TAILWIND_CONTENT: blockJs,
    },
  );

  const blockCss = path.join(blockDir, `${blockName}.css`);
  const existingCss = fs.existsSync(blockCss) ? fs.readFileSync(blockCss, 'utf8') : '';
  const markerIndex = existingCss.indexOf(generatedMarker);
  const authoredCss = markerIndex === -1
    ? existingCss.trimEnd()
    : existingCss.slice(0, markerIndex).trimEnd();
  const rawGeneratedCss = fs.readFileSync(tempOutput, 'utf8').trim();
  const generatedCss = authoredCss.startsWith('/* stylelint-disable */')
    ? rawGeneratedCss.replace(/\/\* stylelint-disable \*\//g, '').trim()
    : rawGeneratedCss;
  const combinedCss = [
    authoredCss,
    generatedMarker,
    generatedCss,
  ].filter(Boolean).join('\n\n');

  fs.writeFileSync(blockCss, `${combinedCss}\n`, 'utf8');
  fs.unlinkSync(tempOutput);
}

async function build() {
  await buildGlobalCss();
  const blockDirs = fs.readdirSync(blocksDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(blocksDir, entry.name));

  await blockDirs.reduce(
    (previous, blockDir) => previous.then(() => buildBlockCss(blockDir)),
    Promise.resolve(),
  );
}

build().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error);
  process.exitCode = 1;
});
