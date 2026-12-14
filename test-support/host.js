import { randomUUID } from 'node:crypto'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { ToolRuntime } from '@deepseek-ai/dsh-tools'

const host = createRequire(createRequire(import.meta.url).resolve('@deepseek-ai/dsh/package.json'))
const service = name => import(pathToFileURL(host.resolve('@deepseek-ai/dsh-' + name)))
const legacy = (await service('session')).SessionStore

export async function installTools(ctx) {
  await ctx.plugin(ToolRuntime)
  if (!legacy) await ctx.plugin(await service('tool-registry-native'))
}

export async function executeTool(ctx, input) {
  if (legacy) return ctx.tools.execute(input)
  const { agent, signal, callId, name } = input
  const batch = await ctx.tools.execute({
    agent, signal,
    calls: [{ type: 'tool-call', id: callId, name, arguments: JSON.stringify(input.arguments) }],
  })
  return batch.results[0].result
}

// DSH 0.3 split the session store, data and projections into separate services.
export async function installSessions(ctx) {
  if (legacy) {
    await ctx.plugin(legacy)
    return
  }
  await ctx.plugin((await service('session-data-persisted')).PersistedSessionDataService)
  await ctx.plugin((await service('session-store')).SessionStore)
  await ctx.plugin((await service('session-projection')).SessionProjectionRegistry)
}

export async function createSession(ctx, id = randomUUID(), meta = {}) {
  const options = meta.isSeeded ? { seed: [], inheritedEventCount: 0 } : {}
  if (legacy) return ctx.sessions.create(id, { ...options, meta })
  const data = await ctx.sessionData.create(id, meta, options)
  const session = ctx.sessions.prepare(data, { mode: 'create' })
  ctx.sessions.enter(session)
  ctx.sessions.announce(session)
  return session
}

export async function installWeb(ctx) {
  const records = new Map()
  ctx.provide('credentials', {
    async readRecord(key) { return records.get(key) },
    async modifyRecord(key, callback) {
      const result = await callback(records.get(key))
      if (result !== undefined) records.set(key, result)
      return records.get(key)
    },
  })
  await ctx.plugin((await service('host-webserver')).WebServer, { host: '127.0.0.1', port: 0 })
  await ctx.plugin(await service('client-connection'))
  if (ctx.connection.authenticatedUrl) {
    ctx.webServer.register({ kind: 'exact', path: '/', handler(req, res) {
      if (ctx.connection.authorizeIndex(req, res)) { res.writeHead(200); res.end('test') }
    } })
  } else {
    await ctx.plugin(await service('host-authentication-token'), { logoutRealm: 'test' })
  }
}

export async function login(ctx) {
  const base = ctx.webServer.getOrigin() + '/'
  const entries = []
  if (!ctx.connection.authenticatedUrl) await ctx.parallel('webserver/entry-url', base, entries)
  const url = ctx.connection.authenticatedUrl?.(base) ?? entries[0].url
  return fetch(url, { redirect: 'manual' })
}
