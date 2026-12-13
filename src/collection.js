import { zipSync } from "fflate";

// Keep the synchronous path for browsers that block dedicated workers.
export function compress(files) {
  return zipSync(files);
}
export function attach(scope) {
  scope.onmessage = ({ data }) => {
    const bytes = compress(data);
    scope.postMessage(bytes, [bytes.buffer]);
  };
}
export async function collection(files, WorkerClass = globalThis.Worker) {
  let worker;
  try {
    worker = new WorkerClass("./collection.js");
    return await new Promise((resolve, reject) => {
      worker.onmessage = ({ data }) => resolve(data);
      worker.onerror = reject;
      worker.postMessage(files);
    });
  } catch {
    return compress(files);
  } finally {
    worker?.terminate();
  }
}
