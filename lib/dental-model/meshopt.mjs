// The dental model uses ordinary glTF buffers. Skip the optional Meshopt
// decoder, which otherwise compiles WebAssembly as soon as the viewer opens.
export const MeshoptDecoder = { supported: false };
