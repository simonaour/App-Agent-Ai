import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";

const connection = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",  
  database: "myapp",
});

export const db = drizzle(connection);
