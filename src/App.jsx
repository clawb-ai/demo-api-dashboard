import { useState, useEffect, useCallback } from 'react'

const SOURCES = [
  { name: 'Stripe', icon: '💳', color: 'text-purple-400' },
  { name: 'GitHub', icon: '🐙', color: 'text-gray-300' },
  { name: 'Slack', icon: '💬', color: 'text-yellow-400' },
  { name: 'Twilio', icon: '📱', color: 'text-red-400' },
  { name: 'Shopify', icon: '🛒', color: 'text-green-400' },
]

const EVENT_TYPES = {
  Stripe: ['payment_intent.succeeded', 'invoice.paid', 'charge.refunded', 'customer.created', 'subscription.updated'],
  GitHub: ['push', 'pull_request.opened', 'issues.closed', 'release.published', 'workflow_run.completed'],
  Slack: ['message.posted', 'channel.created', 'reaction_added', 'file_shared', 'app_mention'],
  Twilio: ['sms.received', 'call.completed', 'recording.available', 'message.delivered'],
  Shopify: ['orders/create', 'products/update', 'checkouts/create', 'fulfillments/create'],
}

const STATUSES = ['success', 'success', 'success', 'success', 'success', 'success', 'success', 'failed', 'pending']

function randomId() {
  return 'evt_' + Math.random().toString(36).slice(2, 11)
}

function randomMs() {
  return Math.floor(Math.random() * 450) + 12
}

function generateEvent() {
  const source = SOURCES[Math.floor(Math.random() * SOURCES.length)]
  const types = EVENT_TYPES[source.name]
  const type = types[Math.floor(Math.random() * types.length)]
  const status = STATUSES[Math.floor(Math.random() * STATUSES.length)]
  return {
    id: randomId(),
    source,
    type,
    status,
    responseTime: randomMs(),
    timestamp: new Date(),
    payload: `{ "id": "${randomId()}", "object": "${type.split('.')[0]}" }`,
  }
}

function StatusBadge({ status }) {
  const styles = {
    success: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    failed: 'bg-red-500/20 text-red-400 border-red-500/30',
    pending: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  }
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}>
      {status === 'success' && '✓ '}{status === 'failed' && '✗ '}{status === 'pending' && '◌ '}{status}
    </span>
  )
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-5 backdrop-blur-sm">
      <p className="text-gray-400 text-sm font-medium mb-1">{label}</p>
      <p className={`text-3xl font-bold ${accent || 'text-white'}`}>{value}</p>
      {sub && <p className="text-gray-500 text-xs mt-1">{sub}</p>}
    </div>
  )
}

function EndpointConfig() {
  const endpoints = [
    { url: 'https://api.clawb.io/webhooks/stripe', method: 'POST', auth: 'Bearer sk_live_•••••••4mTt', retries: 3, timeout: 30 },
    { url: 'https://api.clawb.io/webhooks/github', method: 'POST', auth: 'sha256=•••••••a1b2', retries: 5, timeout: 15 },
    { url: 'https://api.clawb.io/webhooks/slack', method: 'POST', auth: 'xoxb-•••••••-•••', retries: 3, timeout: 10 },
  ]
  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-5 backdrop-blur-sm">
      <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
        <span className="text-blue-400">⚙</span> Endpoint Configuration
      </h3>
      <div className="space-y-3">
        {endpoints.map((ep, i) => (
          <div key={i} className="bg-gray-900/50 rounded-lg p-3 border border-gray-700/30">
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-blue-500/20 text-blue-400 text-xs font-mono px-2 py-0.5 rounded">{ep.method}</span>
              <code className="text-gray-300 text-sm truncate">{ep.url}</code>
            </div>
            <div className="flex gap-4 text-xs text-gray-500">
              <span>Auth: <code className="text-gray-400">{ep.auth}</code></span>
              <span>Retries: {ep.retries}</span>
              <span>Timeout: {ep.timeout}s</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function EventRow({ event, isNew }) {
  return (
    <div className={`flex items-center gap-3 py-2.5 px-3 rounded-lg transition-all duration-500 ${isNew ? 'bg-blue-500/10 border border-blue-500/20' : 'hover:bg-gray-800/30'}`}>
      <span className="text-lg w-7 text-center">{event.source.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`font-medium text-sm ${event.source.color}`}>{event.source.name}</span>
          <code className="text-gray-400 text-xs truncate">{event.type}</code>
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
          <span>{event.id}</span>
          <span>{event.responseTime}ms</span>
          <span>{event.timestamp.toLocaleTimeString()}</span>
        </div>
      </div>
      <StatusBadge status={event.status} />
    </div>
  )
}

export default function App() {
  const [events, setEvents] = useState(() => Array.from({ length: 20 }, generateEvent))
  const [newIds, setNewIds] = useState(new Set())
  const [tab, setTab] = useState('events')

  const addEvent = useCallback(() => {
    const evt = generateEvent()
    setEvents(prev => [evt, ...prev.slice(0, 99)])
    setNewIds(prev => new Set([...prev, evt.id]))
    setTimeout(() => setNewIds(prev => { const n = new Set(prev); n.delete(evt.id); return n }), 2000)
  }, [])

  useEffect(() => {
    const interval = setInterval(addEvent, 2500 + Math.random() * 2000)
    return () => clearInterval(interval)
  }, [addEvent])

  const total = events.length
  const successCount = events.filter(e => e.status === 'success').length
  const failedCount = events.filter(e => e.status === 'failed').length
  const rate = total ? ((successCount / total) * 100).toFixed(1) : '0'
  const avgTime = total ? Math.round(events.reduce((a, e) => a + e.responseTime, 0) / total) : 0

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">C</div>
            <div>
              <h1 className="text-lg font-bold text-white">Webhook Relay Dashboard</h1>
              <p className="text-xs text-gray-500">Built by <span className="text-blue-400 font-medium">Clawb Agency</span></p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs text-emerald-400">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
              Live
            </span>
            <span className="text-xs text-gray-500 bg-gray-800 px-3 py-1 rounded-full">v2.4.1</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Events Processed" value={total.toLocaleString()} sub="Last 24 hours" accent="text-white" />
          <StatCard label="Success Rate" value={`${rate}%`} sub={`${failedCount} failed`} accent="text-emerald-400" />
          <StatCard label="Avg Response" value={`${avgTime}ms`} sub="p95: ~420ms" accent="text-blue-400" />
          <StatCard label="Active Endpoints" value="8" sub="3 sources configured" accent="text-purple-400" />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-800/50 p-1 rounded-lg w-fit">
          {['events', 'endpoints'].map(t => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${tab === t ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-gray-200'}`}>
              {t === 'events' ? '📡 Event Feed' : '⚙ Endpoints'}
            </button>
          ))}
        </div>

        {/* Content */}
        {tab === 'events' ? (
          <div className="bg-gray-800/30 border border-gray-700/50 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-gray-700/50 flex items-center justify-between">
              <h3 className="text-white font-semibold text-sm">Real-time Event Feed</h3>
              <div className="flex gap-2">
                {SOURCES.map(s => (
                  <span key={s.name} className="text-lg cursor-pointer opacity-80 hover:opacity-100 transition-opacity" title={s.name}>{s.icon}</span>
                ))}
              </div>
            </div>
            <div className="divide-y divide-gray-800/50 max-h-[520px] overflow-y-auto">
              {events.map(event => (
                <EventRow key={event.id} event={event} isNew={newIds.has(event.id)} />
              ))}
            </div>
          </div>
        ) : (
          <EndpointConfig />
        )}

        {/* Footer */}
        <footer className="text-center py-6 text-gray-600 text-xs">
          <p>🦅 Powered by <span className="text-blue-400">Clawb Agency</span> — API Integration & Automation</p>
        </footer>
      </main>
    </div>
  )
}
