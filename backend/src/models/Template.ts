import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../db';

export interface FormFieldSchema {
  name: string;
  label: string;
  type?: string;
}

export interface TemplateAttributes {
  id: number;
  name: string;
  htmlContent: string;
  formSchema: FormFieldSchema[] | unknown;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TemplateCreateAttributes extends Optional<TemplateAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class Template extends Model<TemplateAttributes, TemplateCreateAttributes> implements TemplateAttributes {
  declare id: number;
  declare name: string;
  declare htmlContent: string;
  declare formSchema: FormFieldSchema[] | unknown;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Template.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(255), allowNull: false },
    htmlContent: { type: DataTypes.TEXT, allowNull: false },
    formSchema: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] as unknown },
  },
  { sequelize, tableName: 'templates', timestamps: true }
);
