import { spawnSync } from 'node:child_process'
import { cpSync, lstatSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const sdk = path.resolve(import.meta.dirname, '..')
const probe = path.join(tmpdir(), `oss-rn-check-${process.pid}`)
const link = path.join(probe, 'node_modules', '@alicloud', 'oss-v2')

/** Removes the package link without following it into this repository. */
function removeLink() {
  try {
    if (lstatSync(link).isSymbolicLink()) rmSync(link, { force: true })
    else rmSync(link, { recursive: false, force: true })
  } catch {
    // The install did not create the link.
  }
}

function cleanup() {
  removeLink()
  rmSync(probe, { recursive: true, force: true })
}

/**
 * Runs a command and returns its status, printing both streams.
 * `npm` on Windows is a `.cmd` script, so only that call needs a shell. The Node
 * executable path contains spaces and must be spawned directly.
 * @param {string} command
 * @param {string[]} args
 * @param {string} cwd
 * @param {boolean} shell
 * @returns {number}
 */
function run(command, args, cwd, shell) {
  const child = spawnSync(command, args, { cwd, stdio: 'inherit', shell })
  return child.status ?? 1
}

mkdirSync(probe, { recursive: true })
writeFileSync(
  path.join(probe, 'package.json'),
  JSON.stringify(
    {
      name: 'oss-rn-check',
      private: true,
      dependencies: {
        '@babel/plugin-transform-modules-commonjs': '7.28.6',
        metro: '0.83.3',
      },
    },
    null,
    2,
  ),
)
writeFileSync(path.join(probe, 'index.js'), "require('@alicloud/oss-v2')\n")
writeFileSync(
  path.join(probe, 'babel.config.js'),
  "module.exports = { plugins: ['@babel/plugin-transform-modules-commonjs'] }\n",
)
writeFileSync(
  path.join(probe, 'metro.config.js'),
  `module.exports = {
  resolver: {
    resolverMainFields: ['react-native', 'browser', 'main'],
    unstable_enablePackageExports: true,
    unstable_conditionNames: ['react-native'],
    unstable_conditionsByPlatform: { web: ['browser'] },
  },
}
`,
)
writeFileSync(
  path.join(probe, 'check-node.mjs'),
  `import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const cjs = require.resolve('@alicloud/oss-v2').replaceAll('\\\\', '/')
const esm = import.meta.resolve('@alicloud/oss-v2').replaceAll('\\\\', '/')
if (!cjs.endsWith('/dist/cjs/index.js')) throw new Error('Node require resolved ' + cjs)
if (!esm.endsWith('/dist/esm/index.js')) throw new Error('Node import resolved ' + esm)
console.log('node require', cjs)
console.log('node import', esm)
`,
)
writeFileSync(
  path.join(probe, 'bundle.mjs'),
  `import { readFileSync } from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const Metro = require('metro')
const required = 'a browser cannot stream this request body'
const forbidden = ['node:fs', 'node:http', 'node:events', 'node:stream', 'createNodeTransport']

try {
const config = await Metro.loadConfig()
for (const platform of ['android', 'ios']) {
  const out = path.join(process.cwd(), platform + '.js')
  await Metro.runBuild(config, {
    entry: path.join(process.cwd(), 'index.js'),
    platform,
    minify: false,
    dev: false,
    sourceMap: false,
    out,
  })
  const text = readFileSync(out, 'utf8')
  if (!text.includes(required)) throw new Error(platform + ' bundle is missing the browser transport')
  for (const token of forbidden) {
    if (text.includes(token)) throw new Error(platform + ' bundle contains ' + token)
  }
  console.log(platform, 'bundle', text.length, 'bytes')
}
} catch (error) {
  console.error(error)
  process.exit(1)
}
`,
)

/** A registry install is a real directory. Metro does not follow a `file:` junction. */
function installBuiltPackage() {
  removeLink()
  mkdirSync(link, { recursive: true })
  cpSync(path.join(sdk, 'package.json'), path.join(link, 'package.json'))
  cpSync(path.join(sdk, 'dist'), path.join(link, 'dist'), { recursive: true })
}

let status = 1
try {
  status = run('npm', ['install', '--no-package-lock', '--ignore-scripts'], probe, process.platform === 'win32')
  if (status === 0) {
    installBuiltPackage()
    status = run(process.execPath, ['check-node.mjs'], probe, false)
  }
  if (status === 0) status = run(process.execPath, ['bundle.mjs'], probe, false)
} finally {
  cleanup()
}
if (status !== 0) process.exit(status)
