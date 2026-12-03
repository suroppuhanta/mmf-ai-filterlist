const lib = require("./lib");
try {
  const out = lib.build();
  console.log(`lists.json built: ${out.userlist.length} userlist, ${out.warnlist.length} warnlist entries`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
