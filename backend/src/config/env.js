const path = require("node:path");

// Keep deployment variables first, then backend settings, then root defaults.
require("dotenv").config({
  path: [
    path.resolve(__dirname, "../../.env"),
    path.resolve(__dirname, "../../../.env"),
  ],
  quiet: true,
});

// Optional process-wide resolver override for networks that refuse Atlas SRV queries.
if (process.env.DNS_SERVERS?.trim()) {
  const servers = process.env.DNS_SERVERS.split(",").map((ip) => ip.trim());
  require("node:dns").setServers(servers);
}
