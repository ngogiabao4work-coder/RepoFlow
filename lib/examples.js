import express from 'express'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { join } from 'node:path'
import { catalog } from './github.js'
import { root } from './source.js'

const examples = express.Router()
examples.get('/books', (_, res) => res.json([{ id: 7, title: 'Dế Mèn' }]))
examples.get('/users/7', (_, res) => res.json({ name: 'An' }))
examples.get('/users/99', (_, res) => res.status(404).json({ message: 'Không tìm thấy hồ sơ' }))
examples.get('/repos/psf/requests', async (_, res) => {
  const { items } = await catalog()
  const target = items.find((x) => x.id === 'psf/requests')
  res.json({ full_name: target.id, stargazers_count: target.stars })
})

examples.post('/python', async (req, res) => {
  const { name, branch } = req.body
  if (!['flask', 'requests'].includes(name) || ![0, 1].includes(branch)) return res.sendStatus(400)
  try {
    const { stdout } = await promisify(execFile)(
      'python',
      ['-I', join(root, 'lib/examples.py'), name, String(branch)],
      { windowsHide: true, timeout: 12000, env: { ...process.env, NO_PROXY: '127.0.0.1' } }
    )
    res.json(JSON.parse(stdout))
  } catch (error) {
    console.error(error.message)
    res
      .status(500)
      .json({ error: 'Bài thử Python chưa chạy được. Kiểm tra Python và các thư viện ở .cache/python.' })
  }
})
export default examples
