import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { root, prepare, readJSON, repoId, sha, safeFile } from './source.js'

const directory = join(root, 'lessons')
export async function lessons() {
  const items = []
  for (const file of await readdir(directory)) {
    if (!/^[\w.-]+\.json$/i.test(file)) continue
    const data = await readJSON(join(directory, file))
    repoId(data.id)
    sha(data.commit)
    if (
      !data.title ||
      !data.intro ||
      !data.scenarios?.length ||
      !data.lab ||
      !data.takeaway ||
      !data.quiz?.choices?.[data.quiz.answer] ||
      !data.quiz.why
    )
      throw Error('Thiếu nội dung trong ' + file)
    for (const scenario of data.scenarios) {
      if (!scenario.path?.length || scenario.path.some((key) => !Object.hasOwn(data.steps, key))) {
        throw Error('Kiểm tra đường đi trong ' + file)
      }
    }
    items.push({ ...data, key: file.slice(0, -5) })
  }
  return items
}

export async function locate(lesson, key) {
  if (!Object.hasOwn(lesson.steps, key)) throw Error('Bước học không tồn tại.')
  const { file, line, anchor } = lesson.steps[key]
  const { folder } = await prepare(lesson.id, lesson.commit)
  const path = safeFile(folder, file)
  const lines = (await readFile(path, 'utf8')).split(/\r?\n/)
  if (!Number.isSafeInteger(line) || !anchor || lines[line - 1]?.trim() !== anchor) {
    throw Error('Dòng mã nguồn chưa khớp. Kiểm tra lại bài học và commit.')
  }
  return { path, line }
}

export function promptFor(id) {
  return [
    'Hãy thêm một bài học tiếng Việt cho https://github.com/' + repoId(id) + ' vào RepoFlow ở ' + root + '.',
    'Đọc AGENTS.md trong thư mục RepoFlow. Ưu tiên kiến thức ứng dụng cho người mới. Chọn một tình huống thực tế, giải thích đầu vào, đầu ra, các bước và một nhánh xử lý khác. Viết bài tập kèm câu hỏi tự kiểm tra.',
    'Đối chiếu từng bước với mã nguồn ở một commit cố định, lưu bài học và kiểm chứng bằng npm run check. Làm trọn trong một lượt. Tôi muốn tập trung vào '
  ].join('\n')
}
