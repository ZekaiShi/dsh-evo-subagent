import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtemp, writeFile, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseBindingHeader, loadTemplate, setBindingModel, assertRegisteredModel } from '../binding.js'
import { createApply } from '../plugin.js'

const header = effort => `---\nprovider: p\nmodel: m\n${effort === undefined ? '' : `reasoning_effort: ${effort}\n`}---\n`
const llm = {
  listProviders: () => [{ id: 'p' }], listModels: async () => [{ id: 'm' }],
  resolveModelInfo: async () => ({ reasoning: { efforts: [{ id: 'high' }, { id: 'low' }] } }),
}

test('optional effort does not leak front matter into a role prompt', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'evo-effort-'))
  await writeFile(join(dir, 'role.md'), header('high') + '\nRole body')
  const role = await loadTemplate(dir, 'role')
  assert.equal(role.reasoningEffort, 'high')
  assert.equal(role.rolePrompt, 'Role body')
  for (const tail of ['reasoning_effort: \n---', 'reasoning_effort: high extra\n---', 'reasoning_effort: high\n', 'reasoning_effort: high\nreasoning_effort: low\n---']) {
    assert.throws(() => parseBindingHeader('---\nprovider: p\nmodel: m\n' + tail))
  }
})

test('editing effort preserves BOM, CRLF and body; model changes clear stale effort', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'evo-effort-'))
  const file = join(dir, 'role.md')
  const body = '\r\n\r\n# Role\r\nKeep $& and --- unchanged\r\n'
  await writeFile(file, '\uFEFF---\r\nprovider: p\r\nmodel: m\r\n---' + body)
  await setBindingModel(file, 'm', 'p', 'high')
  assert.equal(await readFile(file, 'utf8'), '\uFEFF---\r\nprovider: p\r\nmodel: m\r\nreasoning_effort: high\r\n---' + body)
  assert.equal((await setBindingModel(file, 'm', 'p')).reasoningEffort, 'high')
  assert.equal((await setBindingModel(file, 'm', 'p', null)).reasoningEffort, undefined)
  await setBindingModel(file, 'm', 'p', 'high')
  assert.equal((await setBindingModel(file, 'other', 'p')).reasoningEffort, undefined)
  const before = await readFile(file, 'utf8')
  await assert.rejects(setBindingModel(file, 'bad\nmodel', 'p'))
  await assert.rejects(setBindingModel(file, 'other', 'p', 'high\n---'))
  assert.equal(await readFile(file, 'utf8'), before)
})

test('explicit efforts validate against the exact model, with cancellation forwarded', async () => {
  const signal = new AbortController().signal
  const service = { ...llm, async resolveModelInfo(provider, model, received) {
    assert.equal(provider, 'p'); assert.equal(model, 'm'); assert.equal(received, signal)
    return llm.resolveModelInfo()
  } }
  const route = { provider: 'p', model: 'm', reasoningEffort: 'high' }
  assert.deepEqual(await assertRegisteredModel(service, route, signal), route)
  await assert.rejects(assertRegisteredModel(service, { ...route, reasoningEffort: 'ultra' }, signal), /not supported/)
  service.resolveModelInfo = async () => ({})
  await assert.rejects(assertRegisteredModel(service, route, signal), /not supported/)
})

test('both activation modes receive explicit effort; unsupported effort never starts a child', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'evo-effort-'))
  await writeFile(join(dir, 'role.md'), header('high'))
  const starts = []
  let definition
  createApply(v => v)({
    tools: { register(tool) { definition = tool } }, llm,
    subagents: { async startActivation(spec) {
      starts.push(spec)
      return { childId: 'child', result: Promise.resolve({ stopReason: 'completed', output: [{ type: 'text', text: 'done' }] }), async dispose() {} }
    } },
  }, { bindingsDir: dir, evolution: false })
  const exec = { agent: { options: { provider: 'p', model: 'm', reasoningEffort: 'low' } }, signal: new AbortController().signal }
  for (const run_in_background of [false, true]) await definition.execute({ agent_key: 'role', description: 'Work', prompt: 'Task', run_in_background }, exec)
  assert.deepEqual(starts.map(s => s.request.agentOptions.reasoningEffort), ['high', 'high'])
  assert.equal(exec.agent.options.reasoningEffort, 'low')
  await writeFile(join(dir, 'role.md'), header('ultra'))
  await assert.rejects(definition.execute({ agent_key: 'role', description: 'Work', prompt: 'Task' }, exec), /not supported/)
  assert.equal(starts.length, 2)
})

test('settings persist supported effort, advertise it, and reject unsupported saves without writes', async () => {
  const { mkdir } = await import('node:fs/promises')
  const projectRoot = await mkdtemp(join(tmpdir(), 'evo-effort-settings-'))
  const bindingsDir = join(projectRoot, 'agents')
  await mkdir(bindingsDir)
  const file = join(bindingsDir, 'role.md')
  await writeFile(file, header() + 'Role prompt')
  const routes = new Map()
  createApply(v => v)({
    tools: { register() {} }, llm,
    inject(_services, callback) { callback({ webServer: { register(route) { routes.set(route.path, route) } } }) },
  }, { bindingsDir, projectsBaseDir: projectRoot, evolution: false })
  const invoke = async (path, body) => {
    let data, status
    await routes.get(path).handler({ method: body ? 'POST' : 'GET', async *[Symbol.asyncIterator]() { yield Buffer.from(JSON.stringify(body)) } }, {
      writeHead(value) { status = value }, end(value) { data = JSON.parse(value) },
    })
    return { status, data }
  }
  const request = { projectRoot, agentKey: 'role', provider: 'p', model: 'm', reasoningEffort: 'high' }
  assert.equal((await invoke('/evo-subagent/model', request)).status, 200)
  const saved = await readFile(file, 'utf8')
  assert.equal(parseBindingHeader(saved).reasoningEffort, 'high')
  const summary = await invoke('/evo-subagent/projects')
  assert.equal(summary.status, 200)
  const role = summary.data.projects[0].agents.find(a => a.agentKey === 'role')
  assert.equal(role.reasoningEffort, 'high')
  assert.deepEqual(role.reasoningEfforts.map(e => e.id), ['high', 'low'])
  assert.equal((await invoke('/evo-subagent/model', { ...request, reasoningEffort: 'ultra' })).status, 500)
  assert.equal(await readFile(file, 'utf8'), saved)
  assert.equal((await invoke('/evo-subagent/model', { ...request, reasoningEffort: null })).status, 200)
  assert.equal(parseBindingHeader(await readFile(file, 'utf8')).reasoningEffort, undefined)
})
