import { lessons, locate } from '../lib/lessons.js'
import { catalog, identity } from '../lib/github.js'
import { repoId } from '../lib/source.js'
import assert from 'node:assert/strict'

const { items } = await catalog()
const ids = new Set(items.map(identity))
assert.equal(ids.size, items.length)
for (const item of items) {
  assert.equal(repoId(item.id), item.id)
  assert.ok(item.group && item.topic && item.name && Number.isFinite(item.stars), item.id)
}
const all = await lessons()
for (const lesson of all) {
  const keys = Object.keys(lesson.steps)
  for (const key of keys) {
    await locate(lesson, key)
    assert.ok(
      lesson.scenarios.some((s) => s.path.includes(key)),
      key
    )
  }
  console.log(lesson.id, lesson.commit.slice(0, 7), keys.length, 'bước đúng nguồn')
}
console.log(
  items.length,
  'repo,',
  new Set(items.map((x) => x.group)).size,
  'lĩnh vực,',
  all.length,
  'bài học'
)
