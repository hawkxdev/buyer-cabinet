import { execFileSync } from 'node:child_process'
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const REPO_ROOT = process.cwd()
const DIST_DIR = resolve(REPO_ROOT, 'dist')
const EXTERNAL_FONT_CDN_PATTERNS = [
  /fonts\.googleapis\.com/i,
  /fonts\.gstatic\.com/i,
  /fonts\.bunny\.net/i,
  /use\.typekit\.net/i
]

function parseArgs(argv) {
  let dryRun = false
  let remote = 'origin'

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--dry-run') {
      dryRun = true
    } else if (arg === '--remote') {
      const next = argv[i + 1]
      if (!next || next.startsWith('-')) {
        throw new Error('Missing value for --remote')
      }
      remote = next
      i += 1
    } else if (arg.startsWith('--remote=')) {
      remote = arg.slice('--remote='.length)
      if (!remote) {
        throw new Error('Missing value for --remote')
      }
    } else if (arg === '--help' || arg === '-h') {
      console.log(
        [
          'Usage: node scripts/deploy-pages.mjs [--dry-run] [--remote <name>]',
          '',
          'Options:',
          '  --dry-run        Build and verify dist/ without pushing to any Git remote',
          '  --remote <name>  Git remote to push HEAD:gh-pages (default: origin)',
          '  -h, --help       Show this help message'
        ].join('\n')
      )
      process.exit(0)
    } else {
      throw new Error(`Unknown option: ${arg}`)
    }
  }

  return { dryRun, remote }
}

function runCommand(command, args, options = {}) {
  return execFileSync(command, args, {
    cwd: options.cwd ?? REPO_ROOT,
    env: options.env ?? process.env,
    encoding: 'utf8',
    stdio: options.capture ? ['ignore', 'pipe', 'pipe'] : 'inherit'
  })
}

function runGitCapture(args, cwd = REPO_ROOT) {
  return runCommand('git', args, { cwd, capture: true }).trim()
}

function collectFilesRecursive(dir) {
  const results = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(fullPath))
    } else if (entry.isFile()) {
      results.push(fullPath)
    }
  }
  return results
}

function verifyDistBundle() {
  const indexHtmlPath = join(DIST_DIR, 'index.html')
  const invoicePdfPath = join(DIST_DIR, 'documents', 'invoice-demo.pdf')

  if (!existsSync(indexHtmlPath)) {
    throw new Error(`Expected build artifact missing: ${indexHtmlPath}`)
  }
  if (!existsSync(invoicePdfPath) || statSync(invoicePdfPath).size === 0) {
    throw new Error(`Expected PDF artifact missing or empty: ${invoicePdfPath}`)
  }

  const allFiles = collectFilesRecursive(DIST_DIR)
  const woff2Files = allFiles.filter((filePath) => filePath.endsWith('.woff2'))
  if (woff2Files.length === 0) {
    throw new Error('Expected bundled .woff2 fonts in dist/, found none')
  }

  const textBundleFiles = allFiles.filter((filePath) =>
    /\.(html|css|js|webmanifest)$/i.test(filePath)
  )
  for (const filePath of textBundleFiles) {
    const content = readFileSync(filePath, 'utf8')
    for (const pattern of EXTERNAL_FONT_CDN_PATTERNS) {
      if (pattern.test(content)) {
        throw new Error(
          `External font CDN reference (${pattern.source}) found in ${filePath}`
        )
      }
    }
  }

  return {
    woff2Count: woff2Files.length,
    invoiceBytes: statSync(invoicePdfPath).size
  }
}

function printPlannedOrphanSteps(remote) {
  console.log('')
  console.log('[deploy-pages] Dry-run verification passed. Planned orphan gh-pages steps:')
  console.log('  1. mkdtempSync(join(tmpdir(), "buyer-cabinet-pages-"))')
  console.log('  2. Copy dist/* into temporary directory and create .nojekyll')
  console.log('  3. Copy dist/index.html -> 404.html fallback if not present')
  console.log('  4. git init && git checkout --orphan gh-pages')
  console.log('  5. git add -A && git commit -m "chore(deploy): publish static build to gh-pages"')
  console.log(`  6. git push --force <${remote} URL> HEAD:gh-pages`)
  console.log('  7. Remove temporary directory in finally')
}

function main() {
  const { dryRun, remote } = parseArgs(process.argv.slice(2))
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm'

  console.log('[deploy-pages] Building production bundle with VITE_BASE_PATH=./ ...')
  runCommand(npmCmd, ['run', 'build'], {
    env: {
      ...process.env,
      VITE_BASE_PATH: './'
    }
  })

  const stats = verifyDistBundle()
  console.log(
    `[deploy-pages] Verified dist/: index.html present, invoice-demo.pdf (${stats.invoiceBytes} bytes), ${stats.woff2Count} bundled .woff2 font files, zero external font CDN URLs.`
  )

  if (dryRun) {
    printPlannedOrphanSteps(remote)
    return
  }

  const remoteUrl = runGitCapture(['remote', 'get-url', remote])
  if (!remoteUrl) {
    throw new Error(`Could not resolve URL for Git remote "${remote}"`)
  }

  let sourceSha = 'unknown'
  try {
    sourceSha = runGitCapture(['rev-parse', '--short', 'HEAD'])
  } catch {
    // Allow publishing even if repository metadata is minimal.
  }

  let gitUserName = 'buyer-cabinet-deploy'
  let gitUserEmail = 'deploy@example.invalid'
  try {
    const configuredName = runGitCapture(['config', 'user.name'])
    if (configuredName) gitUserName = configuredName
  } catch {
    // Fallback to default commit author name.
  }
  try {
    const configuredEmail = runGitCapture(['config', 'user.email'])
    if (configuredEmail) gitUserEmail = configuredEmail
  } catch {
    // Fallback to default commit author email.
  }

  const tempDir = mkdtempSync(join(tmpdir(), 'buyer-cabinet-pages-'))

  try {
    cpSync(DIST_DIR, tempDir, { recursive: true })
    writeFileSync(join(tempDir, '.nojekyll'), '', 'utf8')

    const fallback404 = join(tempDir, '404.html')
    if (!existsSync(fallback404)) {
      copyFileSync(join(tempDir, 'index.html'), fallback404)
    }

    runCommand('git', ['init'], { cwd: tempDir, capture: true })
    runCommand('git', ['checkout', '--orphan', 'gh-pages'], { cwd: tempDir, capture: true })
    runCommand('git', ['config', 'user.name', gitUserName], { cwd: tempDir, capture: true })
    runCommand('git', ['config', 'user.email', gitUserEmail], { cwd: tempDir, capture: true })
    runCommand('git', ['add', '-A'], { cwd: tempDir, capture: true })
    runCommand(
      'git',
      ['commit', '-m', `chore(deploy): publish static build (${sourceSha}) to gh-pages`],
      { cwd: tempDir, capture: true }
    )

    console.log(`[deploy-pages] Pushing orphan gh-pages commit to remote "${remote}"...`)
    runCommand('git', ['push', '--force', remoteUrl, 'HEAD:gh-pages'], { cwd: tempDir })
    console.log('[deploy-pages] Static build published to gh-pages.')
  } finally {
    rmSync(tempDir, { recursive: true, force: true })
  }
}

try {
  main()
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  console.error(`[deploy-pages] Error: ${message}`)
  process.exit(1)
}
