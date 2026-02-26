import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../db';

export type Role = 'ADMIN' | 'USER';

export interface UserAttributes {
  id: number;
  login: string;
  passwordHash: string;
  role: Role;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserCreateAttributes extends Optional<UserAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class User extends Model<UserAttributes, UserCreateAttributes> implements UserAttributes {
  declare id: number;
  declare login: string;
  declare passwordHash: string;
  declare role: Role;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

User.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    login: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false },
    role: { type: DataTypes.ENUM('ADMIN', 'USER'), allowNull: false, defaultValue: 'USER' },
  },
  { sequelize, tableName: 'users', timestamps: true }
);
