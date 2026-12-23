import Ajv from 'ajv'
import addFormats from 'ajv-formats'
export function validator(doc) {
  const ajv = new Ajv({ strict: false })
  addFormats(ajv)
  ajv.addSchema({ components: doc.components }, 'dune')
  return (name) => ajv.compile({ $ref: `dune#/components/schemas/${name}` })
}
