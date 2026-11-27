
import {
  DataTypes,
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional
} from "sequelize";

import sequelize from "../config/db.js";

class Budget extends Model<
  InferAttributes<Budget>,
  InferCreationAttributes<Budget>
> {
  declare id: CreationOptional<number>;
  declare categoryId: number;
  declare amount: string;
  declare period: "WEEKLY" | "MONTHLY";
  declare startDate: string;
  declare endDate: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Budget.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },

    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },

    period: {
      type: DataTypes.ENUM("WEEKLY", "MONTHLY"),
      allowNull: false
    },

    startDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },

    endDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },

    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE
  },
  {
    sequelize,
    tableName: "Budgets",
    timestamps: true
  }
);

export default Budget;
