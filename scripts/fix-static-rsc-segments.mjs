import fs from 'node:fs';
import path from 'node:path';

/**
 * Flattens nested `__next.*` RSC segment folders generated during Windows static builds
 * into the dot-delimited `__next.<segments>.txt` filenames expected by the Next.js router.
 * Safe no-op on POSIX hosts where filenames are already flattened.
 */
function flattenNextSegmentDirs(outDir) {
  if (!fs.existsSync(outDir)) {
    return 0;
  }

  let fixedCount = 0;

  function walkRouteDirs(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) {
        continue;
      }

      const fullPath = path.join(dir, entry.name);
      if (entry.name.startsWith('__next.')) {
        flattenPrefixDir(dir, entry.name, fullPath);
        fs.rmSync(fullPath, { recursive: true, force: true });
      } else {
        walkRouteDirs(fullPath);
      }
    }
  }

  function flattenPrefixDir(routeDir, prefixName, currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        flattenPrefixDir(routeDir, `${prefixName}.${entry.name}`, fullPath);
      } else if (entry.name.endsWith('.txt')) {
        const destFile = path.join(routeDir, `${prefixName}.${entry.name}`);
        fs.copyFileSync(fullPath, destFile);
        fixedCount += 1;
      }
    }
  }

  walkRouteDirs(outDir);
  return fixedCount;
}

const outRoot = path.join(process.cwd(), 'out');
const count = flattenNextSegmentDirs(outRoot);
if (count > 0) {
  process.stdout.write(`Flattened ${count} static RSC segment files.\n`);
}
