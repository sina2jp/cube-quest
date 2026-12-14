/* Cube Quest - works out the coach's plan away from the page, so the cube never freezes while it thinks. */
self.window = self;
importScripts('cube.js', 'solve.js');
self.onmessage = (e) => {
  const { id, state, twist } = e.data;
  let plan = null;
  try { plan = self.CQ.plan(state, { twist: !!twist }); } catch (err) { plan = null; }
  self.postMessage({ id, plan });
};
