import { messages } from '@dune/i18n'

class DuneChat extends HTMLElement {
  connectedCallback() {
    const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' })
    const copy = messages[this.lang === 'en' ? 'en' : 'ar']
    const button = document.createElement('button')
    const panel = document.createElement('p')
    panel.dir = copy.dir
    panel.textContent = copy.soon
    button.style.cssText =
      'background:#16483e;color:white;border:none;padding:12px 24px;border-radius:30px;font:16px system-ui;cursor:pointer'
    function toggle(open: boolean) {
      panel.hidden = !open
      button.textContent = open ? copy.close : copy.chat
      button.setAttribute('aria-expanded', String(open))
    }
    toggle(false)
    button.onclick = () => toggle(panel.hidden)
    root.replaceChildren(panel, button)
  }
}
if (!customElements.get('dune-chat')) customElements.define('dune-chat', DuneChat)
