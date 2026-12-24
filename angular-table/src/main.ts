import { createApplication } from '@angular/platform-browser'
import { createCustomElement } from '@angular/elements'
import { TableDemo } from './table-demo'

// Registers <mm-table>, so any page can use it: React, Angular or plain HTML.
const app = await createApplication()

if (!customElements.get('mm-table')) {
  customElements.define('mm-table', createCustomElement(TableDemo, { injector: app.injector }))
}
