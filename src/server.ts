import config from "./config/config";
import app from "./app";
import DatabaseConn from "./db/db";

const main = async () => {
    await DatabaseConn.getConnectionInstance().initDB(); // Singleton creational design pattern
    app.listen(config.port, () => {
    console.log(`DevPulse Express app listening on port ${config.port}`);
  });
}

main();
