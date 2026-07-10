// USED SINGLE TONE - CREATIONAL DESIGN PATTERN HERE
import { Pool } from "pg";
import config from "../config/config";

class DatabaseConn {
    private static instance: DatabaseConn;
    private pool: Pool;

    private constructor() {
        this.pool = new Pool({
            connectionString: config.connectionString,
        });
    }

    public static getConnectionInstance(): DatabaseConn {
        if (!DatabaseConn.instance) {
            DatabaseConn.instance = new DatabaseConn();
        }
        return DatabaseConn.instance;
    }

    public getPool(): Pool {
        return this.pool;
    }

    public async initDB(): Promise<void> {
        try {
            await this.pool.query(`
        CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'contributor'
          CHECK (role IN ('contributor', 'maintainer')),

        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
        )
      `);

            await this.pool.query(`
        CREATE TABLE issues (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        type ENUM('bug', 'feature_request') NOT NULL,
        status ENUM('open', 'in_progress', 'resolved')
        NOT NULL DEFAULT 'open',
        reporter_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

        CONSTRAINT fk_reporter
        FOREIGN KEY (reporter_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);
      )
      `);

            console.log("Database [NeonDB] connected successfully :)");
        } catch (error) {
            console.log(error);
        }
    }
}

export default DatabaseConn;
