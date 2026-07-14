const { execSync } = require('node:child_process')
const { copyFileSync, existsSync } = require('node:fs')
const { join } = require('node:path')

const root = join(__dirname, '..')

function ensureEnv(folder) {
  const target = join(root, folder, '.env')
  const example = join(root, folder, '.env.example')

  if (!existsSync(target)) {
    copyFileSync(example, target)
    console.log(`Created ${folder}/.env from .env.example`)
  }
}

function install(folder) {
  console.log(`Installing ${folder} dependencies...`)
  execSync('npm install', {
    cwd: join(root, folder),
    stdio: 'inherit',
  })
}

ensureEnv('backend')
ensureEnv('frontend')
install('backend')
install('frontend')

console.log('\nSetup package selesai.')
console.log('Berikutnya:')
console.log('1. Periksa backend/.env')
console.log('2. Jalankan: npm run db:setup')
console.log('3. Jalankan: npm run dev')
