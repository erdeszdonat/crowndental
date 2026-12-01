import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import { createDentition } from './dentition.ts'
import { addContactOcclusion } from './occlusion.ts'
import { createSurfaceTexture } from './surfaceTexture.ts'
import { decodeDentalModel } from '../../components/direct-veneer/renderer/assets.ts'

function topology(g) {
  const edges=new Map(), indices=g.index.array
  for (let i=0;i<indices.length;i+=3) {
    for (let j=0;j<3;j++) {
      const a=indices[i+j], b=indices[i+(j+1)%3]
      assert.notEqual(a,b)
      const id=Math.min(a,b)*65536+Math.max(a,b)
      const previous=edges.get(id) ?? {count:0, orientation:0}
      previous.count++
      previous.orientation += a<b ? 1 : -1
      edges.set(id,previous)
    }
  }
  for(const {count,orientation} of edges.values()) {
    assert.equal(count,2); assert.equal(orientation,0)
  }
}

function volume(position, delta, index, t) {
  let total=0
  for(let i=0;i<index.length;i+=3) {
    const xyz=[]
    for(let k=0;k<3;k++) {
      const p=3*index[i+k]
      for(let j=0;j<3;j++) xyz.push(position[p+j]+t*delta[p+j])
    }
    const [ax,ay,az,bx,by,bz,cx,cy,cz]=xyz
    total += ax*(by*cz-bz*cy)+ay*(bz*cx-bx*cz)+az*(bx*cy-by*cx)
  }
  return total/6
}
for(const detail of ['low','high']) {
  const model=createDentition(detail)
  addContactOcclusion([model.enamel, model.gingiva],detail==='high')
  const base=new URL('../../public/images/veneer-study/',import.meta.url)
  const packed=await readFile(new URL('arch-'+detail+'.dvm',base))
  const rgba=await readFile(new URL('surface-'+detail+'.dvt',base))
  const bytes=gunzipSync(packed)
  const headerSize=bytes.readUInt32LE(0)
  const header=JSON.parse(bytes.subarray(4,4+headerSize))
  const decoded=decodeDentalModel(bytes)
  const tex=createSurfaceTexture(detail==='high')
  assert.deepEqual(gunzipSync(rgba),Buffer.from(tex.image.data))
  tex.dispose()
  const diagnostics={quality:detail,modelBytes:packed.length,textureBytes:rgba.length}
  for(const [s,name] of ['enamel','gingiva'].entries()) {
    const src=model[name], result=decoded[name]
    assert.deepEqual(src.index.array,result.index.array)
    topology(result)
    diagnostics[name+'Triangles']=result.index.count/3
    for(const a of header.surfaces[s].attrs) {
      const input=src.getAttribute(a.name), out=result.getAttribute(a.name)
      assert.equal(out.count,input.count)
      for(let i=0;i<input.count;i++) {
        for(let j=0;j<a.dims;j++) {
          const value=input.getComponent(i,j), quant=a.span[j] ? Math.round((value-a.min[j])/a.span[j]*a.max) : 0
          let expected=Math.fround(a.min[j]+quant*(a.span[j]/a.max))
          if(name==='enamel' && a.name==='dental' && j===3) expected=Math.round(expected)
          assert.equal(out.getComponent(i,j),expected)
          assert.ok(Number.isFinite(expected))
        }
      }
    }
  }
  const enamel=model.enamel, pos=enamel.attributes.position.array
  const delta=enamel.attributes.buildDelta, norm=enamel.attributes.normal, dental=enamel.attributes.dental
  let minDot=0, maximumIncisalExtension=0, facialDepth=0, contextDelta=0
  for(let i=0;i<delta.count;i++) {
    minDot=Math.min(minDot,delta.getX(i)*norm.getX(i)+delta.getY(i)*norm.getY(i)+delta.getZ(i)*norm.getZ(i))
    maximumIncisalExtension=Math.max(maximumIncisalExtension,-delta.getY(i))
    facialDepth=Math.max(facialDepth,delta.getZ(i))
    if(dental.getW(i)===8) contextDelta=Math.max(contextDelta,Math.hypot(delta.getX(i),delta.getY(i),delta.getZ(i)))
  }
  assert.ok(minDot>-.00001); assert.equal(contextDelta,0)
  const volumes=[0,.25,.5,.75,1].map(t=>volume(pos,delta.array,enamel.index.array,t))
  assert.ok(volumes.every((v,i)=>v>0 && (!i||v>volumes[i-1])))
  console.log(JSON.stringify({...diagnostics,minimumOutwardProjectionMm:minDot,maximumIncisalExtensionMm:maximumIncisalExtension,
    largestAnteriorDepthChangeMm:facialDepth,untreatedMovementMm:contextDelta,volumesMm3:volumes}))
  for(const g of [...Object.values(model),...Object.values(decoded)])g.dispose()
}
