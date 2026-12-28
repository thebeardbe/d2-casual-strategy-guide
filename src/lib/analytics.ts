let warned = false

/** Load the Umami tracker when both environment values are configured. */
export function initAnalytics(): void {
  const src = import.meta.env.VITE_UMAMI_SRC?.trim()
  const websiteId = import.meta.env.VITE_UMAMI_WEBSITE_ID?.trim()

  if (!src || !websiteId) {
    if (!warned) {
      warned = true
      console.warn(
        'Analytics disabled: set VITE_UMAMI_SRC and VITE_UMAMI_WEBSITE_ID in .env to load the tracker.',
      )
    }
    return
  }

  if (typeof document === 'undefined') return

  const existing = Array.from(document.head.querySelectorAll('script')).some(
    (script) =>
      script.getAttribute('src') === src && script.getAttribute('data-website-id') === websiteId,
  )
  if (existing) return

  const script = document.createElement('script')
  script.setAttribute('defer', '')
  script.setAttribute('src', src)
  script.setAttribute('data-website-id', websiteId)
  document.head.appendChild(script)
}
