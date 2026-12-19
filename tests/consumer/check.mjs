import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as ui from 'mrcap-ui'
import { auditMrcapUi } from 'mrcap-ui/gate'

for (const story of ui.FOUNDATION_STORIES) {
  for (const name of story.exports) assert.ok(Object.hasOwn(ui, name), name)
}
for (const path of ['startup.js', 'styles.css', 'skills/mrcap-ui.md', 'skills/visual-and-info.md',
  'skills/interaction-and-state.md', 'skills/mobile-guidelines.md', 'skills/audit-and-gates.md']) {
  assert.ok(readFileSync(new URL(import.meta.resolve('mrcap-ui/' + path))).length, path)
}
const cwd = fileURLToPath(new URL('./', import.meta.url))
assert.deepEqual(auditMrcapUi({ cwd, srcDir: '.', cssPath: 'index.css', mobile: true }), [])
