import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../database/database.client';

export interface GradeAttributes {
  id: string;
  subjectId: string;
  studentId: string;
  grade: number;
  evaluatedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface GradeCreationAttributes extends Optional<GradeAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class Grade extends Model<GradeAttributes, GradeCreationAttributes> implements GradeAttributes {
  public id!: string;
  public subjectId!: string;
  public studentId!: string;
  public grade!: number;
  public evaluatedAt!: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Grade.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false
    },
    subjectId: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'subject_id',
      references: {
        model: 'subjects',
        key: 'id'
      }
    },
    studentId: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'student_id',
      references: {
        model: 'students',
        key: 'id'
      }
    },
    grade: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 100
      }
    },
    evaluatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'evaluated_at',
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'grades',
    timestamps: true,
    underscored: false
  }
);

