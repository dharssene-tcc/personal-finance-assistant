
import Category from "./Category.js";
import Transaction from "./Transaction.js";
import Budget from "./Budget.js";
import AppSettings from "./AppSetting.js";
import Alert from "./Alert.js";
import ChatConversation from "./ChatConversation.js";
import ChatMessage from "./ChatMessage.js";

// Category relationships
Category.hasMany(Transaction, {
  foreignKey: "categoryId",
  onDelete: "RESTRICT"
});

Transaction.belongsTo(Category, {
  foreignKey: "categoryId"
});

Category.hasMany(Budget, {
  foreignKey: "categoryId",
  onDelete: "RESTRICT"
});

Budget.belongsTo(Category, {
  foreignKey: "categoryId"
});

// Chat relationships
ChatConversation.hasMany(ChatMessage, {
  foreignKey: "conversationId",
  onDelete: "CASCADE"
});

ChatMessage.belongsTo(ChatConversation, {
  foreignKey: "conversationId"
});

export {
  Category,
  Transaction,
  Budget,
  AppSettings,
  Alert,
  ChatConversation,
  ChatMessage
};
