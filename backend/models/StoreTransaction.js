const mongoose = require('mongoose');

const storeTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    itemId: {
      type: String,
      required: true,
    },
    itemName: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    balanceAfter: {
      type: Number,
      required: true,
      min: 0,
    },
    type: {
      type: String,
      enum: ['PURCHASE'],
      default: 'PURCHASE',
    },
  },
  {
    timestamps: true,
  }
);

storeTransactionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('StoreTransaction', storeTransactionSchema);
