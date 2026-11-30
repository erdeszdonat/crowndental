import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('the interactive crown can lift independently of the prepared tooth', () => {
  const file = readFileSync(new URL('../public/models/digitalis-terv.glb', import.meta.url));
  assert.equal(file.toString('ascii', 0, 4), 'glTF');
  assert.equal(file.readUInt32LE(4), 2);
  assert.equal(file.readUInt32LE(8), file.length);

  const jsonEnd = 20 + file.readUInt32LE(12);
  const scene = JSON.parse(file.toString('utf8', 20, jsonEnd));
  assert.ok(!(scene.extensionsRequired ?? []).includes('EXT_meshopt_compression'),
    'the interactive model must work without the optional WebAssembly decoder');
  const binary = file.subarray(jsonEnd + 8);
  const animation = scene.animations.find(({ name }) => name === 'LiftCrown');
  assert.ok(animation, 'the crown lift control requires the LiftCrown clip');
  assert.equal(animation.channels.length, 1);
  const { target, sampler } = animation.channels[0];
  assert.equal(scene.nodes[target.node].name, 'CeramicCrown');
  assert.equal(target.path, 'translation');
  assert.ok(scene.nodes.some(({ name }) => name === 'Preparation'));

  function readKeyframe(accessorIndex, frameIndex) {
    const accessor = scene.accessors[accessorIndex];
    const view = scene.bufferViews[accessor.bufferView];
    assert.equal(accessor.componentType, 5126);
    const dimensions = { SCALAR: 1, VEC3: 3 }[accessor.type];
    const start = (view.byteOffset || 0) + (accessor.byteOffset || 0) +
      frameIndex * (view.byteStride || dimensions * 4);
    return Array.from({ length: dimensions }, (_, i) => binary.readFloatLE(start + 4 * i));
  }

  const track = animation.samplers[sampler];
  const last = scene.accessors[track.input].count - 1;
  assert.ok(readKeyframe(track.input, last)[0] > readKeyframe(track.input, 0)[0]);
  const seated = readKeyframe(track.output, 0);
  const lifted = readKeyframe(track.output, last);
  assert.equal(lifted[0], seated[0]);
  assert.ok(lifted[1] > seated[1]);
  assert.equal(lifted[2], seated[2]);
});
