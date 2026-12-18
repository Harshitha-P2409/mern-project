const crypto = require('crypto');
const User = require('../models/User');
const StoreTransaction = require('../models/StoreTransaction');
const RewardLedger = require('../models/RewardLedger');
const {
  STORE_CATEGORIES,
  STORE_CATALOG,
  CATALOG_BY_ID,
  CAMPUS_DECORATION_ZONES,
  ZONES_BY_ID,
} = require('../config/storeCatalog');

const EQUIP_SLOTS = ['outfit', 'avatarAccessory', 'companionAccessory', 'profileFrame', 'colorTheme'];

exports.getCatalog = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select(
      'coins inventory equippedCosmetics placedDecorations'
    );
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const ownedSet = new Set((user.inventory || []).map((i) => i.itemId));
    const equipped = user.equippedCosmetics || {};

    const items = STORE_CATALOG.map((item) => ({
      ...item,
      owned: ownedSet.has(item.id),
      equipped: item.slot !== 'campusDecoration' && equipped[item.slot] === item.id,
    }));

    return res.status(200).json({
      success: true,
      categories: STORE_CATEGORIES,
      zones: CAMPUS_DECORATION_ZONES,
      items,
      coins: user.coins || 0,
      inventory: user.inventory || [],
      equippedCosmetics: equipped,
      placedDecorations: user.placedDecorations || [],
    });
  } catch (err) {
    next(err);
  }
};

exports.purchaseItem = async (req, res, next) => {
  try {
    const { itemId } = req.body;
    if (!itemId || typeof itemId !== 'string') {
      return res.status(400).json({ success: false, message: 'itemId is required' });
    }

    const item = CATALOG_BY_ID.get(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Catalogue item not found' });
    }

    // Atomic deduction + ownership grant preventing duplicate purchases & negative balances
    const updatedUser = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        coins: { $gte: item.price },
        'inventory.itemId': { $ne: itemId },
      },
      {
        $inc: { coins: -item.price },
        $push: {
          inventory: {
            itemId,
            quantity: 1,
            acquiredAt: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!updatedUser) {
      const current = await User.findById(req.user._id).select('coins inventory');
      if (!current) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }
      const alreadyOwned = (current.inventory || []).some((entry) => entry.itemId === itemId);
      if (alreadyOwned) {
        return res.status(409).json({
          success: false,
          message: `You already own "${item.name}".`,
        });
      }
      return res.status(400).json({
        success: false,
        message: `Insufficient coins. You need ${item.price} coins but have ${current.coins || 0}.`,
      });
    }

    const transaction = await StoreTransaction.create({
      userId: updatedUser._id,
      itemId: item.id,
      itemName: item.name,
      category: item.category,
      price: item.price,
      balanceAfter: updatedUser.coins,
      type: 'PURCHASE',
    });

    return res.status(200).json({
      success: true,
      message: `Purchased "${item.name}" for ${item.price} coins!`,
      item,
      coins: updatedUser.coins,
      inventory: updatedUser.inventory,
      equippedCosmetics: updatedUser.equippedCosmetics,
      transaction,
    });
  } catch (err) {
    next(err);
  }
};

exports.equipItem = async (req, res, next) => {
  try {
    const { itemId } = req.body;
    const item = CATALOG_BY_ID.get(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Catalogue item not found' });
    }
    if (!EQUIP_SLOTS.includes(item.slot)) {
      return res.status(400).json({
        success: false,
        message: 'Campus decorations are placed on the Campus Map rather than equipped in a slot.',
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const ownsItem = (user.inventory || []).some((entry) => entry.itemId === itemId);
    if (!ownsItem) {
      return res.status(403).json({
        success: false,
        message: 'You must purchase this item before equipping it.',
      });
    }

    if (!user.equippedCosmetics) {
      user.equippedCosmetics = {};
    }
    user.equippedCosmetics[item.slot] = item.id;
    user.markModified('equippedCosmetics');
    await user.save();

    return res.status(200).json({
      success: true,
      message: `Equipped "${item.name}"`,
      equippedCosmetics: user.equippedCosmetics,
    });
  } catch (err) {
    next(err);
  }
};

exports.unequipSlot = async (req, res, next) => {
  try {
    const { slot } = req.body;
    if (!EQUIP_SLOTS.includes(slot)) {
      return res.status(400).json({ success: false, message: 'Invalid cosmetic slot' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (!user.equippedCosmetics) {
      user.equippedCosmetics = {};
    }
    user.equippedCosmetics[slot] = null;
    user.markModified('equippedCosmetics');
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Cosmetic unequipped',
      equippedCosmetics: user.equippedCosmetics,
    });
  } catch (err) {
    next(err);
  }
};

exports.restoreDefaults = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.equippedCosmetics = {
      outfit: null,
      avatarAccessory: null,
      companionAccessory: null,
      profileFrame: null,
      colorTheme: null,
    };
    user.markModified('equippedCosmetics');
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Restored default appearance',
      equippedCosmetics: user.equippedCosmetics,
    });
  } catch (err) {
    next(err);
  }
};

exports.placeDecoration = async (req, res, next) => {
  try {
    const { itemId, zoneId, rotation = 0 } = req.body;
    const item = CATALOG_BY_ID.get(itemId);
    if (!item || item.category !== 'campus_decoration') {
      return res.status(404).json({ success: false, message: 'Campus decoration not found' });
    }

    const zone = ZONES_BY_ID.get(zoneId);
    if (!zone) {
      return res.status(400).json({ success: false, message: 'Invalid campus placement zone' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const ownsItem = (user.inventory || []).some((entry) => entry.itemId === itemId);
    if (!ownsItem) {
      return res.status(403).json({
        success: false,
        message: 'You must purchase this decoration before placing it on your campus.',
      });
    }

    const existingInZone = (user.placedDecorations || []).find((d) => d.zoneId === zoneId);
    if (existingInZone) {
      return res.status(409).json({
        success: false,
        message: `${zone.name} already has a decoration placed. Remove or move it first.`,
      });
    }

    const parsedRotation = Number.isFinite(Number(rotation)) ? Number(rotation) : 0;
    const placement = {
      id: `deco_${crypto.randomBytes(6).toString('hex')}`,
      itemId: item.id,
      zoneId: zone.id,
      x: zone.x,
      z: zone.z,
      rotation: parsedRotation,
    };

    user.placedDecorations.push(placement);
    await user.save();

    return res.status(201).json({
      success: true,
      message: `Placed "${item.name}" at ${zone.name}`,
      placement,
      placedDecorations: user.placedDecorations,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateDecoration = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { zoneId, rotation } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const target = (user.placedDecorations || []).find((d) => d.id === id);
    if (!target) {
      return res.status(404).json({ success: false, message: 'Placed decoration not found' });
    }

    if (zoneId && zoneId !== target.zoneId) {
      const zone = ZONES_BY_ID.get(zoneId);
      if (!zone) {
        return res.status(400).json({ success: false, message: 'Invalid campus placement zone' });
      }
      const occupied = (user.placedDecorations || []).some(
        (d) => d.id !== id && d.zoneId === zoneId
      );
      if (occupied) {
        return res.status(409).json({
          success: false,
          message: `${zone.name} is already occupied.`,
        });
      }
      target.zoneId = zone.id;
      target.x = zone.x;
      target.z = zone.z;
    }

    if (rotation !== undefined && Number.isFinite(Number(rotation))) {
      target.rotation = Number(rotation);
    }

    user.markModified('placedDecorations');
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Decoration updated',
      placedDecorations: user.placedDecorations,
    });
  } catch (err) {
    next(err);
  }
};

exports.removeDecoration = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const beforeLen = (user.placedDecorations || []).length;
    user.placedDecorations = (user.placedDecorations || []).filter((d) => d.id !== id);

    if (user.placedDecorations.length === beforeLen) {
      return res.status(404).json({ success: false, message: 'Placed decoration not found' });
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Decoration removed and returned to your inventory',
      placedDecorations: user.placedDecorations,
    });
  } catch (err) {
    next(err);
  }
};

exports.getTransactions = async (req, res, next) => {
  try {
    const { filter = 'all' } = req.query;
    const user = await User.findById(req.user._id).select('coins');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const [ledgerRows, purchaseRows] = await Promise.all([
      RewardLedger.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(150).lean(),
      StoreTransaction.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(150).lean(),
    ]);

    const earnedEvents = ledgerRows
      .filter((row) => (row.coins || 0) > 0 || (row.xp || 0) > 0)
      .map((row) => ({
        id: `earn_${row._id}`,
        direction: 'earned',
        sourceType: row.sourceType,
        title: row.metadata?.title || row.metadata?.name || formatSourceLabel(row.sourceType),
        coinsDelta: row.coins || 0,
        xpDelta: row.xp || 0,
        category: row.sourceType === 'QUEST_COMPLETED'
          ? 'quest'
          : row.sourceType === 'ACHIEVEMENT_UNLOCKED'
            ? 'achievement'
            : 'reward',
        createdAt: row.createdAt,
      }));

    const spentEvents = purchaseRows.map((row) => ({
      id: `spend_${row._id}`,
      direction: 'spent',
      sourceType: 'STORE_PURCHASE',
      title: `Purchased ${row.itemName}`,
      itemId: row.itemId,
      itemCategory: row.category,
      coinsDelta: -(row.price || 0),
      xpDelta: 0,
      balanceAfter: row.balanceAfter,
      category: 'purchase',
      createdAt: row.createdAt,
    }));

    const totalEarned = earnedEvents.reduce((sum, e) => sum + Math.max(0, e.coinsDelta), 0);
    const totalSpent = spentEvents.reduce((sum, e) => sum + Math.abs(e.coinsDelta), 0);

    let combined = [...earnedEvents, ...spentEvents].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    if (filter === 'earned') {
      combined = combined.filter((e) => e.direction === 'earned' && e.coinsDelta > 0);
    } else if (filter === 'spent' || filter === 'purchase') {
      combined = combined.filter((e) => e.direction === 'spent');
    } else if (filter === 'quest') {
      combined = combined.filter((e) => e.sourceType === 'QUEST_COMPLETED');
    } else if (filter === 'achievement') {
      combined = combined.filter((e) => e.sourceType === 'ACHIEVEMENT_UNLOCKED');
    }

    return res.status(200).json({
      success: true,
      summary: {
        currentBalance: user.coins || 0,
        totalEarned,
        totalSpent,
      },
      transactions: combined,
    });
  } catch (err) {
    next(err);
  }
};

function formatSourceLabel(sourceType) {
  const labels = {
    QUEST_COMPLETED: 'Quest Completed',
    DAILY_BONUS: 'Daily Reward Chest',
    BOSS_MILESTONE_COMPLETED: 'Boss Milestone',
    BOSS_DEFEATED: 'Boss Defeated',
    DAILY_MISSION: 'Daily Mission',
    WEEKLY_CHALLENGE: 'Weekly Challenge',
    QUEST_CHAIN_COMPLETED: 'Quest Chain Completed',
    ACHIEVEMENT_UNLOCKED: 'Achievement Unlocked',
  };
  return labels[sourceType] || 'Academic Reward';
}
