export function lifecycle() {
  const cleanup = [],
    frames = new Set();
  function listen(target, event, handler, options) {
    target.addEventListener(event, handler, options);
    cleanup.push(() => target.removeEventListener(event, handler, options));
  }
  function observe(Type, ...args) {
    const instance = new Type(...args);
    cleanup.push(() => instance.disconnect());
    return instance;
  }
  function frame(fn) {
    const id = requestAnimationFrame((t) => {
      frames.delete(id);
      fn(t);
    });
    frames.add(id);
  }
  return {
    cleanup,
    listen,
    observe,
    frame,
    dispose() {
      for (const id of frames) cancelAnimationFrame(id);
      for (const f of cleanup.reverse()) f();
    },
  };
}
