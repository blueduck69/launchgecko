// Bundles the LaunchGecko Worker into a single ESM file for Freebuff Sites.
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { builtinModules } from 'node:module';

mkdirSync('deploy', { recursive: true });

const nodeBuiltins = new Set([...builtinModules, ...builtinModules.map((name) => `node:${name}`)]);

const cloudflareNodeCompat = {
  name: 'cloudflare-node-compat',
  setup(build) {
    // Workerd provides Node built-ins through the nodejs_compat flag.
    build.onResolve({ filter: /^(?:node:|cloudflare:|[a-z_][a-z0-9_./-]*$)/ }, (args) => {
      if (nodeBuiltins.has(args.path) || args.path.startsWith('cloudflare:')) {
        return { path: args.path, external: true };
      }
      if (args.path === 'pg-native') {
        return { path: args.path, external: true };
      }
      return null;
    });
  },
};

await build({
  entryPoints: ['worker/index.ts'],
  outfile: 'deploy/worker.js',
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  conditions: ['workerd', 'worker', 'browser'],
  mainFields: ['browser', 'module', 'main'],
  plugins: [cloudflareNodeCompat],
  // pg is CommonJS and calls require() for Node built-ins. Workerd exposes
  // those built-ins through nodejs_compat, so give the bundle a require().
  banner: {
    js: "import { createRequire as __lgCreateRequire } from 'node:module'; const require = __lgCreateRequire(import.meta.url);",
  },
  minify: true,
  sourcemap: false,
  legalComments: 'none',
  logLevel: 'warning',
});

console.log('Worker bundled to deploy/worker.js');
