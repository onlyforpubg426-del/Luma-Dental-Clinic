// The project ships its own ES module in public, shared by the jaw and hero.
const path = new URL("/three.js", document.baseURI).href;
const runtime = await import(/* @vite-ignore */ path);
export default runtime;
