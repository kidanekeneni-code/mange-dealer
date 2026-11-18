console.log("SERVER FILE STARTED");

import { app } from "./app";
import { env } from "./config/env";

console.log("IMPORTS SUCCESSFUL");

const server = app.listen(env.port, () => {
  console.log(`Server running on port ${env.port}`);
});

process.on("unhandledRejection", (reason) => {
  console.error(reason);
  server.close(() => process.exit(1));
});