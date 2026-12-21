import { prepare } from '../lib/source.js'

const ids = process.argv.slice(2)
if (!ids.length) throw Error('npm run prepare-repo -- https://github.com/owner/repo')
for (const id of ids) {
  try {
    const [repo, ref] = id.split('@')
    console.log(await prepare(repo, ref))
  } catch (error) {
    console.error(id, error.message)
    process.exitCode = 1
  }
}
