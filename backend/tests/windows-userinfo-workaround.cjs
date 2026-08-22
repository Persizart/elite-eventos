// Some restricted Windows runners cannot resolve the current account through libuv.
// tsx only needs the home directory to choose a temporary cache location.
const os = require("node:os")

try {
  os.userInfo()
} catch {
  os.userInfo = () => ({
    uid: -1,
    gid: -1,
    username: process.env.USERNAME || "codex",
    homedir: process.env.USERPROFILE || process.cwd(),
    shell: null,
  })
}
