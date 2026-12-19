import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(path.join(root, '.local/fly-sushida/ocr/package.json'));
const { createWorker } = require('tesseract.js');
const worker = await createWorker('eng', 1, {
  cachePath: path.join(root, '.local/fly-sushida/ocr'),
});
await worker.setParameters({ tessedit_pageseg_mode: '7', tessedit_char_whitelist: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-!?.,0123456789' });
console.log(JSON.stringify({ ready: true }));
for await (const line of createInterface({ input: process.stdin })) {
  try {
    const { image } = JSON.parse(line);
    const { data } = await worker.recognize(Buffer.from(image, 'base64'));
    console.log(JSON.stringify({ text: data.text, confidence: data.confidence }));
  } catch (error) {
    console.log(JSON.stringify({ error: String(error) }));
  }
}
await worker.terminate();
