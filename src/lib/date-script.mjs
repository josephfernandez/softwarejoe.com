import {build} from 'esbuild';

// Compile the same date modules into each document at build time. The reader's
// device still supplies today's date, even when the HTML comes from a cache.
export async function dateScript(entry) {
  const result = await build({
    entryPoints: ['src/lib/' + entry],
    platform: 'browser',
    target: 'es2020',
    format: 'iife',
    bundle: true,
    minify: true,
    write: false,
  });
  return result.outputFiles[0].text;
}
