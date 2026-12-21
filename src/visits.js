import { inject } from './vercel-analytics.js'

// All rooms share one page. Never send URL parameters, fragments or custom events.
inject({
  mode: 'production',
  beforeSend(event) {
    if (event.type !== 'pageview') return null
    return { type: 'pageview', url: location.origin + '/' }
  },
})
