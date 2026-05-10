import { loadConfig } from "./infrastructure/config/loadConfig.js";
import { Container } from "./infrastructure/di/Container.js";

const config = loadConfig();
const container = new Container(config);

container.scheduler.start();

const shutdown = (): void => {
  container.scheduler.stop();
  process.exit(0);
};

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
