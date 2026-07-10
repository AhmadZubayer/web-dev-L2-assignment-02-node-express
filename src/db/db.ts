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
        CREATE TABLE IF NOT EXISTS issues(
        id SERIAL PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        description TEXT NOT NULL CHECK (char_length(description) >= 20),
        type VARCHAR(20) NOT NULL CHECK (type IN ('bug', 'feature_request')),
        status VARCHAR(20) NOT NULL DEFAULT 'open'
        CHECK (status IN ('open', 'in_progress', 'resolved')),
        reporter_id INT,

        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
      `);

            console.log("Database [NeonDB] connected successfully :)");
        } catch (error) {
            console.log(error);
        }
    }
}

export default DatabaseConn;
