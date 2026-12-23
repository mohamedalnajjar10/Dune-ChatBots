import type { components } from '@dune/contracts'
import Ajv from 'ajv'
import addFormats from 'ajv-formats'
export function validator(doc: { components: object }) {
  const ajv = new Ajv({ strict: false })
  addFormats(ajv)
  ajv.addSchema({ components: doc.components }, 'dune')
  return (name: keyof components['schemas']) =>
    ajv.compile({ $ref: `dune#/components/schemas/${name}` })
}
