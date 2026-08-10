import { spawn } from 'node:child_process'
import { readFile, realpath, stat, writeFile } from 'node:fs/promises'
import { dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import { applyEdits, modify, parse } from 'jsonc-parser'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const appsDirectory = resolve(projectRoot, 'apps')
const args = process.argv.slice(2)
if (args[0] === '--') args.shift()
const [id] = args

if (!id || args.length !== 1 || !/^[a-z0-9](?:[a-z0-9-]{0,55}[a-z0-9])?$/.test(id)) {
  throw new Error('Usage: vp run store:ship -- <id> (1-57 lowercase letters, digits, and hyphens)')
}

const appDirectory = resolve(appsDirectory, id)
const wranglerConfigPath = resolve(appDirectory, 'wrangler.jsonc')
const generatedWranglerConfigPath = resolve(appDirectory, 'dist/server/wrangler.json')
const storeConfigPath = resolve(appDirectory, 'store.json')
const storeUrl = `https://${id}.storekit.darjs.dev`
const databaseName = id
const bucketName = `${id}-media`
const kvNames = {
  CACHE: `${id}-cache`,
  AUTH_KV: `${id}-auth`,
  SESSION: `${id}-session`,
} as const

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const assertAppDirectory = async () => {
  const appsPath = await realpath(appsDirectory)
  let appPath: string
  try {
    appPath = await realpath(appDirectory)
  } catch {
    throw new Error(`Unknown store: apps/${id} does not exist.`)
  }
  const fromApps = relative(appsPath, appPath)
  if (!fromApps || fromApps.startsWith(`..${sep}`) || fromApps === '..') {
    throw new Error(`apps/${id} must be a store directory inside this workspace.`)
  }
  if (!(await stat(appPath)).isDirectory()) throw new Error(`apps/${id} is not a directory.`)
  await Promise.all([
    stat(wranglerConfigPath),
    stat(storeConfigPath),
    stat(resolve(appDirectory, 'data/catalog.seed.json')),
  ])
}

const run = (command: string, args: string[], cwd = appDirectory) =>
  new Promise<void>((resolvePromise, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: 'inherit',
    })
    child.once('error', reject)
    child.once('exit', (code, signal) => {
      if (code === 0) resolvePromise()
      else {
        reject(
          new Error(
            `${command} failed${signal ? ` with signal ${signal}` : ` with exit code ${code}`}.`,
          ),
        )
      }
    })
  })

const captureWrangler = (args: string[], allowFailure = false) =>
  new Promise<{ stdout: string; succeeded: boolean }>((resolvePromise, reject) => {
    const child = spawn('vp', ['exec', 'wrangler', ...args], {
      cwd: appDirectory,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let stdout = ''
    child.stdout.setEncoding('utf8')
    child.stdout.on('data', chunk => {
      stdout += chunk
    })
    child.stderr.resume()
    child.once('error', reject)
    child.once('exit', code => {
      if (code === 0) resolvePromise({ stdout, succeeded: true })
      else if (allowFailure) resolvePromise({ stdout, succeeded: false })
      else reject(new Error(`Wrangler failed while provisioning resources for apps/${id}.`))
    })
  })

const parseJson = (source: string) => JSON.parse(source) as unknown

const d1Id = async () => {
  const args = ['d1', 'info', databaseName, '--json', '--config', wranglerConfigPath]
  let result = await captureWrangler(args, true)
  if (!result.succeeded) {
    await captureWrangler(['d1', 'create', databaseName, '--config', wranglerConfigPath])
    process.stdout.write(`Created D1 database ${databaseName}.\n`)
    result = await captureWrangler(args)
  }

  const info = parseJson(result.stdout)
  if (!isRecord(info) || typeof info.uuid !== 'string') {
    throw new Error(`Wrangler returned no ID for D1 database ${databaseName}.`)
  }
  return info.uuid
}

const kvIds = async () => {
  const list = async () => {
    const result = await captureWrangler([
      'kv',
      'namespace',
      'list',
      '--config',
      wranglerConfigPath,
    ])
    const value = parseJson(result.stdout)
    if (!Array.isArray(value)) throw new Error('Wrangler returned an invalid KV namespace list.')
    return value.filter(isRecord)
  }

  let namespaces = await list()
  for (const title of Object.values(kvNames)) {
    if (namespaces.some(namespace => namespace.title === title)) continue
    await captureWrangler(['kv', 'namespace', 'create', title, '--config', wranglerConfigPath])
    process.stdout.write(`Created KV namespace ${title}.\n`)
  }
  namespaces = await list()

  const idFor = (title: string) => {
    const namespace = namespaces.find(item => item.title === title)
    if (!namespace || typeof namespace.id !== 'string') {
      throw new Error(`Wrangler returned no ID for KV namespace ${title}.`)
    }
    return namespace.id
  }

  return {
    CACHE: idFor(kvNames.CACHE),
    AUTH_KV: idFor(kvNames.AUTH_KV),
    SESSION: idFor(kvNames.SESSION),
  }
}

const ensureBucket = async () => {
  const infoArgs = ['r2', 'bucket', 'info', bucketName, '--json', '--config', wranglerConfigPath]
  const info = await captureWrangler(infoArgs, true)
  if (info.succeeded) return
  await captureWrangler(['r2', 'bucket', 'create', bucketName, '--config', wranglerConfigPath])
  process.stdout.write(`Created R2 bucket ${bucketName}.\n`)
}

const updateJsonc = async (
  path: string,
  changes: { path: (string | number)[]; value: unknown }[],
) => {
  let source = await readFile(path, 'utf8')
  const formattingOptions = { insertSpaces: true, tabSize: 2, eol: '\n' }
  for (const change of changes) {
    source = applyEdits(source, modify(source, change.path, change.value, { formattingOptions }))
  }
  await writeFile(path, source.endsWith('\n') ? source : `${source}\n`)
}

const deploymentConfig = (
  current: Record<string, unknown>,
  databaseId: string,
  namespaceIds: Record<keyof typeof kvNames, string>,
) => {
  const currentVars = isRecord(current.vars) ? current.vars : {}
  return {
    ...current,
    name: id,
    d1_databases: [
      {
        binding: 'DB',
        database_name: databaseName,
        database_id: databaseId,
        migrations_dir: '../../packages/db/migrations',
        migrations_pattern: '../../packages/db/migrations/*/migration.sql',
      },
    ],
    kv_namespaces: [
      { binding: 'CACHE', id: namespaceIds.CACHE },
      { binding: 'AUTH_KV', id: namespaceIds.AUTH_KV },
      { binding: 'SESSION', id: namespaceIds.SESSION },
    ],
    r2_buckets: [{ binding: 'MEDIA', bucket_name: bucketName }],
    images: { binding: 'IMAGES' },
    vars: {
      ...currentVars,
      DEPLOYMENT_ENV: 'development',
      PUBLIC_APP_URL: storeUrl,
      PUBLIC_MEDIA_BASE_URL: `${storeUrl}/`,
      QPAY_BASE_URL:
        typeof currentVars.QPAY_BASE_URL === 'string'
          ? currentVars.QPAY_BASE_URL
          : 'https://merchant.qpay.mn',
    },
    routes: [{ pattern: `${id}.storekit.darjs.dev`, custom_domain: true }],
  }
}

const writeStoreConfig = async () => {
  const source = await readFile(storeConfigPath, 'utf8')
  const value: unknown = parse(source)
  if (!isRecord(value) || typeof value.name !== 'string') {
    throw new Error(`apps/${id}/store.json must contain a store name.`)
  }
  await updateJsonc(storeConfigPath, [
    { path: ['id'], value: id },
    { path: ['publicBaseUrl'], value: storeUrl },
  ])
}

await assertAppDirectory()
const wranglerSource = await readFile(wranglerConfigPath, 'utf8')
const wranglerValue: unknown = parse(wranglerSource)
if (!isRecord(wranglerValue)) throw new Error(`apps/${id}/wrangler.jsonc is invalid.`)
await writeStoreConfig()

process.stdout.write(`Provisioning isolated Cloudflare resources for ${id}.\n`)
const [databaseId, namespaceIds] = await Promise.all([d1Id(), kvIds(), ensureBucket()])

const currentEnvironment =
  isRecord(wranglerValue.env) && isRecord(wranglerValue.env.development)
    ? wranglerValue.env.development
    : {}
const topLevel = deploymentConfig(wranglerValue, databaseId, namespaceIds)
const development = deploymentConfig(currentEnvironment, databaseId, namespaceIds)
await updateJsonc(wranglerConfigPath, [
  { path: ['name'], value: topLevel.name },
  { path: ['d1_databases'], value: topLevel.d1_databases },
  { path: ['kv_namespaces'], value: topLevel.kv_namespaces },
  { path: ['r2_buckets'], value: topLevel.r2_buckets },
  { path: ['images'], value: topLevel.images },
  { path: ['vars'], value: topLevel.vars },
  { path: ['routes'], value: topLevel.routes },
  { path: ['env', 'development'], value: development },
])

const wranglerEnvironmentArgs = ['--env', 'development', '--config', wranglerConfigPath]
await run('vp', [
  'exec',
  'wrangler',
  'd1',
  'migrations',
  'apply',
  'DB',
  '--remote',
  ...wranglerEnvironmentArgs,
])

const bucketVariable = `${id.toUpperCase().replaceAll('-', '_')}_MEDIA_BUCKET`
process.env[bucketVariable] = bucketName
await run(
  'node',
  [
    '--experimental-strip-types',
    'catalog-seed.ts',
    '--environment',
    'development',
    '--only',
    'media',
    '--app',
    id,
  ],
  dirname(fileURLToPath(import.meta.url)),
)
await run(
  'node',
  [
    '--experimental-strip-types',
    'catalog-seed.ts',
    '--environment',
    'development',
    '--only',
    'data',
    '--app',
    id,
  ],
  dirname(fileURLToPath(import.meta.url)),
)

await run('vp', ['exec', 'wrangler', 'types', ...wranglerEnvironmentArgs])
process.env.CLOUDFLARE_ENV = 'development'
await run('vp', ['exec', 'astro', 'build'])
await run('vp', ['exec', 'wrangler', 'deploy', '--strict', '--config', generatedWranglerConfigPath])

process.stdout.write(`${storeUrl}\n`)
