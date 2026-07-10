import Database from "./db/db"
import config from "./config/config";
import app from "./app";

const main = async () => {
    await Database.getConnectionInstance().initDB(); // Singleton creational design pattern
    app.listen(config.port, () => {
    console.log(`DevPulse Express app listening on port ${config.port}`);
  });
}

main();