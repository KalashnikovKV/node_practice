import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../database/database.client';

export interface SubjectAttributes {
  id: string;
  subjectName: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SubjectCreationAttributes extends Optional<SubjectAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class Subject extends Model<SubjectAttributes, SubjectCreationAttributes> implements SubjectAttributes {
  public id!: string;
  public subjectName!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Subject.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false
    },
    subjectName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'subject_name',
      validate: {
        notEmpty: true,
        len: [1, 255]
      }
    }
  },
  {
    sequelize,
    tableName: 'subjects',
    timestamps: true,
    underscored: false
  }
);

