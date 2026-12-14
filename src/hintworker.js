/* Cube Quest - works out the coach's plan away from the page, so the cube never freezes while it thinks.
   Only the newest question matters: requests that arrive while a plan is being worked out are dropped except the
   last one, so a quick run of turns never piles up a queue of stale work (the page ignores old answers anyway). */
self.window = self;
importScripts('cube.js', 'solve.js');
let next = null;
self.onmessage = (e) => {
  const idle = next === null;
  next = e.data;
  if (idle) setTimeout(work, 0);
};
function work() {
  const { id, state, twist, first } = next;
  next = null;
  let plan = null;
  try { plan = self.CQ.plan(state, { twist: !!twist, first }); } catch (err) { plan = null; }
  self.postMessage({ id, plan });
}
