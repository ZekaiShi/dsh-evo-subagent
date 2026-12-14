import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const AGENT_KEY = /^[A-Za-z0-9][A-Za-z0-9_-]*$/
const FRONT_MATTER_DELIMITER = '---'
const PROVIDER_LINE = /^provider:[ \t]*([^\s]+)[ \t]*$/
const MODEL_LINE = /^model:[ \t]*([^\s]+)[ \t]*$/
const EFFORT_LINE = /^reasoning_effort:[ \t]*([^\s]+)[ \t]*$/

export function assertAgentKey(agentKey) {
  if (typeof agentKey !== 'string' || !AGENT_KEY.test(agentKey)) {
    throw new Error('evo-subagent: agent_key must match [A-Za-z0-9][A-Za-z0-9_-]*')
  }
  return agentKey
}

export function parseBindingHeader(text, filename = '<binding>') {
  if (typeof text !== 'string') throw new TypeError('evo-subagent: binding content must be text')
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/, 6)
  if (lines[0] !== FRONT_MATTER_DELIMITER) {
    throw new Error(`${filename}: line 1 must be exactly "---"`)
  }
  const provider = PROVIDER_LINE.exec(lines[1] ?? '')?.[1]
  const model = MODEL_LINE.exec(lines[2] ?? '')?.[1]
  if (provider === undefined) {
    throw new Error(`${filename}: line 2 must be exactly "provider: <registered-provider-id>"`)
  }
  if (model === undefined) {
    throw new Error(`${filename}: line 3 must be exactly "model: <registered-model-id>"`)
  }
  const reasoningEffort = lines[3] === FRONT_MATTER_DELIMITER ? undefined : EFFORT_LINE.exec(lines[3] ?? '')?.[1]
  if (lines[3] !== FRONT_MATTER_DELIMITER && reasoningEffort === undefined) {
    throw new Error(`${filename}: line 4 must be exactly "---" or "reasoning_effort: <supported-effort-id>"`)
  }
  if (reasoningEffort !== undefined && lines[4] !== FRONT_MATTER_DELIMITER) {
    throw new Error(`${filename}: line 5 must be exactly "---"`)
  }
  return Object.freeze({ provider, model, ...(reasoningEffort === undefined ? {} : { reasoningEffort }) })
}

export async function loadBinding(bindingsDir, agentKey) {
  const key = assertAgentKey(agentKey)
  const filename = resolve(bindingsDir, `${key}.md`)
  let text
  try {
    text = await readFile(filename, 'utf8')
  } catch (error) {
    if (error?.code === 'ENOENT') return undefined
    throw new Error(`evo-subagent: failed to read ${filename}`, { cause: error })
  }
  return { ...parseBindingHeader(text, filename), filename }
}

/**
 * Rewrite routing fields in a binding file's fenced
 * front matter and return the new header. Preserves everything after the
 * front matter untouched, so the settings card can switch an agent's routing
 * by editing the same file a developer would edit by hand.
 *
 * @param {string} filename - absolute path to the binding `.md` file
 * @param {string} model - new model id
 * @param {string} [provider] - new provider id (optional; keeps the current
 *   provider line when omitted)
 * @param {string|null} [reasoningEffort] - explicit effort; null clears it,
 *   omission preserves it only when the model route is unchanged
 * @returns {Promise<{provider: string, model: string, reasoningEffort?: string}>}
 */
export async function setBindingModel(filename, model, provider, reasoningEffort) {
  if (typeof model !== 'string' || !/^\S+$/.test(model)) {
    throw new TypeError('evo-subagent: model must be a non-empty string')
  }
  if (provider !== undefined && (typeof provider !== 'string' || !/^\S+$/.test(provider))) {
    throw new TypeError('evo-subagent: provider must be a non-empty string when given')
  }
  const text = await readFile(filename, 'utf8')
  const previous = parseBindingHeader(text, filename)
  const nextProvider = provider ?? previous.provider
  const routeChanged = nextProvider !== previous.provider || model !== previous.model
  // null explicitly clears the override; an omitted value preserves it only
  // when staying on the same model. Never carry an effort to a different model.
  const effort = reasoningEffort === undefined ? (routeChanged ? undefined : previous.reasoningEffort) : reasoningEffort ?? undefined
  if (effort !== undefined && (typeof effort !== 'string' || !/^\S+$/.test(effort))) {
    throw new TypeError('evo-subagent: reasoning_effort must be a non-empty effort id')
  }
  const ending = text.includes('\r\n') ? '\r\n' : '\n'
  const header = ['---', `provider: ${nextProvider}`, `model: ${model}`, ...(effort === undefined ? [] : [`reasoning_effort: ${effort}`]), '---'].join(ending)
  const updated = text.replace(/(^\uFEFF?)---\r?\n[^\n]*\n[^\n]*\n(?:reasoning_effort:[^\n]*\n)?---/, (_match, bom) => bom + header)
  const parsed = parseBindingHeader(updated, filename)
  await writeFile(filename, updated, 'utf8')
  return parsed
}

/**
 * Resolve an agent key to a built-in template. Mirrors loadBinding but reads
 * from the plugin's own templates directory and also returns the role prompt
 * (the body after the front matter) so the plugin can inject it into the
 * child's task when the caller did not supply one.
 *
 * @param {string} templatesDir - absolute path to the bundled templates dir.
 * @param {string} agentKey - validated routing key.
 * @returns {Promise<{provider: string, model: string, filename: string, rolePrompt: string} | undefined>}
 */
export async function loadTemplate(templatesDir, agentKey) {
  const key = assertAgentKey(agentKey)
  const filename = resolve(templatesDir, `${key}.md`)
  let text
  try {
    text = await readFile(filename, 'utf8')
  } catch (error) {
    if (error?.code === 'ENOENT') return undefined
    throw new Error(`evo-subagent: failed to read built-in template ${filename}`, { cause: error })
  }
  const header = parseBindingHeader(text, filename)
  const rolePrompt = text.replace(/^\uFEFF/, '').split(/\r?\n/).slice(header.reasoningEffort === undefined ? 4 : 5).join('\n').trim()
  return { ...header, filename, rolePrompt }
}

export async function assertRegisteredModel(llm, binding, signal) {
  const providers = llm.listProviders()
  if (!providers.some(entry => entry.id === binding.provider)) {
    throw new Error(
      `evo-subagent: provider ${JSON.stringify(binding.provider)} from ${binding.filename} is not registered`,
    )
  }
  const models = await llm.listModels(binding.provider)
  if (!models.some(entry => entry.id === binding.model)) {
    throw new Error(
      `evo-subagent: model ${JSON.stringify(binding.model)} is not registered under provider `
      + `${JSON.stringify(binding.provider)} in ${binding.filename}`,
    )
  }
  if (binding.reasoningEffort !== undefined) {
    const info = await llm.resolveModelInfo(binding.provider, binding.model, signal)
    if (!info.reasoning?.efforts?.some(effort => effort.id === binding.reasoningEffort)) {
      throw new Error(`evo-subagent: reasoning_effort ${JSON.stringify(binding.reasoningEffort)} is not supported by ${binding.provider}/${binding.model}`)
    }
  }
  return Object.freeze({ provider: binding.provider, model: binding.model,
    ...(binding.reasoningEffort === undefined ? {} : { reasoningEffort: binding.reasoningEffort }) })
}
