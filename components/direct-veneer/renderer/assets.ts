import { BufferAttribute, BufferGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three'

type Block = { start:number; length:number }
type Attribute = Block & { name:string; dims:number; bits:8|16; max:number; count:number; min:number[]; span:number[] }
type Surface = { attrs:Attribute[]; indices:Block & {count:number; size:2}; length:number }

async function unpack(url:string, signal:AbortSignal) {
  const response = await fetch(url,{signal})
  if (!response.ok) throw new Error('Unavailable dental asset ('+response.status+')')
  const bytes = new Uint8Array(await response.arrayBuffer())
  if (bytes[0] !== 31 || bytes[1] !== 139) return bytes
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

// The mesh is an indexed pair of closed surfaces. Reconstruct the quantized
// integers directly from first differences stored in separate byte planes.
function readLane(data:Uint8Array, offset:number, count:number, bytes:number, accept:(i:number,v:number)=>void) {
  let value = 0
  const mask = bytes === 2 ? 65535 : 255
  for (let i=0; i<count; i++) {
    const delta = data[offset+i] | (bytes === 2 ? data[offset+count+i] << 8 : 0)
    value = (value + delta) & mask
    accept(i,value)
  }
}
function checkBlock(block:Block, byteLength:number, expected:number) {
  if (!Number.isSafeInteger(expected) || expected < 0 || !Number.isSafeInteger(block.start) ||
      block.start < 0 || block.length !== expected || block.start+expected > byteLength) {
    throw new Error('Invalid dental asset block')
  }
}
function geometryFrom(surface:Surface, data:Uint8Array) {
  const geometry = new BufferGeometry()
  for (const a of surface.attrs) {
    const bytes = a.bits / 8
    if ((bytes !== 1 && bytes !== 2) || !Number.isInteger(a.dims) || a.dims<1 || a.dims>4 ||
        !Number.isInteger(a.count) || a.count < 1 || a.count > 65536 || a.max <= 0 ||
        a.min.length !== a.dims || a.span.length !== a.dims) throw new Error('Invalid dental attribute')
    checkBlock(a, data.length, a.count*a.dims*bytes)
    const values = new Float32Array(a.count*a.dims)
    for (let j=0; j<a.dims; j++) {
      const gain = a.span[j]/a.max
      readLane(data, a.start+j*bytes*a.count, a.count, bytes, (i,q)=>{
        values[i*a.dims+j] = a.min[j]+gain*q
      })
    }
    geometry.setAttribute(a.name, new BufferAttribute(values,a.dims))
  }
  const dental=geometry.getAttribute('dental')
  if (geometry.hasAttribute('buildDelta')) {
    for (let i=0;i<dental.count;i++) dental.setW(i,Math.round(dental.getW(i)))
  }
  const idx=surface.indices
  if (idx.size !== 2 || !Number.isInteger(idx.count) || idx.count < 3 || idx.count%3) throw new Error('Invalid mesh indices')
  checkBlock(idx, data.length, idx.count*2)
  const indices = new Uint16Array(idx.count)
  readLane(data,idx.start,idx.count,2,(i,value)=>{indices[i]=value})
  geometry.setIndex(new BufferAttribute(indices,1))
  geometry.computeBoundingSphere()
  return geometry
}
export function decodeDentalModel(packed:Uint8Array) {
  if (packed.byteLength < 4) throw new Error('Missing dental asset header')
  const headerSize = new DataView(packed.buffer,packed.byteOffset,4).getUint32(0,true)
  if (headerSize > packed.byteLength-4 || headerSize > 65536) throw new Error('Invalid dental asset header')
  const header = JSON.parse(new TextDecoder().decode(packed.subarray(4,4+headerSize))) as {version:number;surfaces:Surface[]}
  if (header.version !== 2 || header.surfaces.length !== 2) throw new Error('Unsupported dental asset version')
  let pos = 4+headerSize
  const [enamel,gingiva] = header.surfaces.map(s=>{
    if (!Number.isSafeInteger(s.length) || s.length < 0 || pos+s.length>packed.length) throw new Error('Invalid surface size')
    const mesh = geometryFrom(s,packed.subarray(pos,pos+s.length))
    pos += s.length
    return mesh
  })
  return {enamel,gingiva}
}
export async function loadDentalAssets(base:string, low:boolean, signal:AbortSignal) {
  const folder=base.replace(/\/$/,'')
  const quality=low?'low':'high'
  const [packed,rgba] = await Promise.all([
    unpack(folder+'/arch-'+quality+'.dvm',signal),
    unpack(folder+'/surface-'+quality+'.dvt',signal)
  ])
  signal.throwIfAborted()
  const size=low?128:256
  if (rgba.byteLength!==size*size*4) throw new Error('Invalid surface texture size')
  const model=decodeDentalModel(packed)
  const texture=new DataTexture(rgba,size,size)
  texture.wrapS=texture.wrapT=RepeatWrapping
  texture.minFilter=LinearMipmapLinearFilter
  texture.magFilter=LinearFilter
  texture.generateMipmaps=true
  texture.needsUpdate=true
  return {...model,texture}
}
export type DentalAssets = Awaited<ReturnType<typeof loadDentalAssets>>
