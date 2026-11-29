import app from "./app";
import { initDB } from "./config/db";
import config from "./config/env";

const main =async () => {
  await initDB();
  app.listen(config.port, () => {
    console.log(`Express server is running on port: ${config.port}`);
  });
};
main()