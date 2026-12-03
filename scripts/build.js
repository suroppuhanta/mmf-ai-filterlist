const lib = require("./lib");
try {
  const out = lib.build();
  console.log(`lists.json built: ${out.sloplist.length} sloplist, ${out.warnlist.length} warnlist, ${out.traitorlist.length} traitorlist entries`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
