import Alpine from 'alpinejs'
import 'iconify-icon'

Alpine.data('searchApp', () => ({
  text: '',
  result: null,
  debounceTimer: null,

  get indicatorText() {
    return this.result?.totalMatches > 0
      ? `${this.result.activeMatch}/${this.result.totalMatches}`
      : '-/-'
  },

  init() {
    this.cancelResult = window.SC?.onResult?.(res => {
      this.result = res
      if (res.text) this.text = res.text
    })
  },

  destroy() {
    clearTimeout(this.debounceTimer)
    this.cancelResult?.()
  },

  handleInput() {
    clearTimeout(this.debounceTimer)
    if (!this.text) {
      this.result = null
      window.SC.search({ type: 'clear' })
    } else {
      this.debounceTimer = setTimeout(() => {
        window.SC.search({ type: 'search', text: this.text })
      }, 150)
    }
  },

  handleKey(e) {
    if (e.key === 'Enter') {
      window.SC.search(e.shiftKey ? { type: 'prev' } : { type: 'next' })
    } else if (e.key === 'Escape') {
      const input = this.$refs.searchInput
      if (this.text && (input.selectionStart !== 0 || input.selectionEnd !== this.text.length)) {
        input.select()
      } else {
        clearTimeout(this.debounceTimer)
        this.debounceTimer = null
        window.SC.search({ type: 'stop' })
      }
    }
  },

  searchPrev: () => window.SC.search({ type: 'prev' }),
  searchNext: () => window.SC.search({ type: 'next' })
}))

Alpine.start()
