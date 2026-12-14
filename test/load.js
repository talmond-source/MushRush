// Load MushRush source files into Node (no Phaser) for logic/data tests.
const fs = require("fs"), path = require("path"), vm = require("vm");
module.exports = function load(filter = (f) => /^(00|05|1\d|2\d)[a-z]?_/.test(f), extra = {}) {
  const ctx = { console, Math, Date, JSON, performance: { now: () => Date.now() }, setTimeout, localStorage: { _: {}, getItem(k) { return this._[k] || null; }, setItem(k, v) { this._[k] = v; } } };
  Object.assign(ctx, extra);
  ctx.globalThis = ctx; vm.createContext(ctx);
  vm.runInContext("globalThis.MR = { BUILD: {flavor:'test'} };", ctx);
  const dir = path.join(__dirname, "..", "src");
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".js")).sort().filter(filter)) {
    vm.runInContext(`(function(){ const MR = globalThis.MR;\n${fs.readFileSync(path.join(dir, f), "utf8")}\n})();`, ctx, { filename: f });
  }
  return ctx.MR;
};
