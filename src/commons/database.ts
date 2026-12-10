import { Sequelize } from "sequelize";

export function connectDatabase(databaseUrl: string): Sequelize {
  return new Sequelize(databaseUrl, { dialect: "postgres", logging: false });
}
