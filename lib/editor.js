import { spawn, execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'

export async function openEditor({ path, line }) {
  const args = ['--goto', path + ':' + line + ':1']
  let exe = 'code'
  const env = { ...process.env }
  if (process.platform === 'win32') {
    const cmd = execFileSync('where.exe', ['code.cmd'], { encoding: 'utf8', windowsHide: true })
      .split(/\r?\n/)
      .find((name) => /\\bin\\code\.cmd$/i.test(name))
    if (!cmd) throw Error('Không tìm thấy lệnh code của VS Code trong PATH.')
    const launch = await readFile(cmd, 'utf8')
    const cli = launch.match(/%~dp0\.\.\\((?:[a-z0-9._-]+\\)?resources\\app\\out\\cli\.js)/i)
    if (!cli) throw Error('Không xác định được trình khởi động VS Code.')
    exe = resolve(dirname(cmd), '..', 'Code.exe')
    env.ELECTRON_RUN_AS_NODE = '1'
    args.unshift(resolve(dirname(cmd), '..', cli[1]))
  }
  await new Promise((ok, fail) => {
    const proc = spawn(exe, args, { env, windowsHide: true, stdio: 'ignore' })
    proc.on('error', () => fail(Error('Không mở được VS Code. Hãy kiểm tra lệnh code trong PATH.')))
    proc.on('exit', (code) => (code === 0 ? ok() : fail(Error('VS Code báo lỗi khi mở tệp.'))))
  })
}
