// Run with Node 22.18+ (native TypeScript stripping).
import { mkdir, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { createDentition } from './dentition.ts'
import { addContactOcclusion } from './occlusion.ts'
import { createSurfaceTexture } from './surfaceTexture.ts'

const folder = new URL('../../public/images/veneer-study/', import.meta.url)
await mkdir(folder, { recursive:true })

// One lane per (axis, byte significance). Quantized adjacent vertex samples
// are strongly correlated; their modular first difference compresses natively.
function lanes(count, dims, bytes, sample) {
  const block = new Uint8Array(count * dims * bytes)
  for (let j = 0; j < dims; j++) {
    let previous = 0
    for (let i = 0; i < count; i++) {
      const current = sample(i,j)
      const delta = current - previous
      previous = current
      for (let b = 0; b < bytes; b++) block[(j * bytes + b) * count + i] = delta >>> (8 * b)
    }
  }
  return block
}

function encode(geometry) {
  const buffers = [], attrs = []
  let length = 0
  function append(bytes) {
    const start = length
    buffers.push(bytes)
    length += bytes.length
    return {start, length: bytes.length}
  }
  for (const [name, attr] of Object.entries(geometry.attributes)) {
    const dims = attr.itemSize
    const small = ['visibility', 'dental'].includes(name)
    const bits = small ? 8 : 16
    const precision = small ? 8 : name === 'position' ? 14 : name === 'buildDelta' ? 12 : 11
    const max = 2 ** precision - 1
    const min = Array(dims).fill(Infinity), span = Array(dims).fill(-Infinity)
    for (let i=0; i<attr.count; i++) for (let j=0; j<dims; j++) {
      const value = attr.getComponent(i,j)
      min[j] = Math.min(min[j], value)
      span[j] = Math.max(span[j], value)
    }
    for (let j=0; j<dims; j++) span[j] -= min[j]
    const raw = lanes(attr.count, dims, bits / 8, (i,j) => span[j]
      ? Math.round((attr.getComponent(i,j)-min[j])/span[j]*max) : 0)
    attrs.push({name, dims, bits, max, count:attr.count, min, span, ...append(raw)})
  }
  const i = geometry.index.array
  if (!(i instanceof Uint16Array)) throw new Error('DVM2 requires 16-bit indices')
  const indices = {count:i.length, size:2, ...append(lanes(i.length,1,2,k=>i[k]))}
  return {meta:{attrs,indices,length},data:Buffer.concat(buffers)}
}
for (const quality of ['low','high']) {
  const model = createDentition(quality)
  const surfaces = [model.enamel, model.gingiva]
  addContactOcclusion(surfaces, quality === 'high')
  const chunks = surfaces.map(encode)
  const header = Buffer.from(JSON.stringify({version:2,surfaces:chunks.map(c => c.meta)}))
  const headerSize = Buffer.alloc(4)
  headerSize.writeUInt32LE(header.length)
  const geometry = gzipSync(Buffer.concat([headerSize,header,...chunks.map(c=>c.data)]),{level:9})
  const texture = createSurfaceTexture(quality === 'high')
  const texels = gzipSync(texture.image.data,{level:9})
  await writeFile(new URL('arch-'+quality+'.dvm',folder), geometry)
  await writeFile(new URL('surface-'+quality+'.dvt',folder), texels)
  console.log(quality, geometry.byteLength+' bytes of geometry, '+texels.byteLength+' bytes of RGBA texture')
  surfaces.forEach(s=>s.dispose())
  texture.dispose()
}
