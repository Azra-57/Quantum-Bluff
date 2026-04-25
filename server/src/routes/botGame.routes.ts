import express from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { prisma } from '../config/database.js';
import { BotGameService } from '../services/botGame.service.js';
import { intChips } from '../utils/chips.js';

const router = express.Router();

/** POST /api/bot-game/create */
router.post('/create', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId!;
    const { bots } = req.body as {
      bots: { name: string; difficulty: string; chips: number }[];
    };

    if (!bots || bots.length < 1 || bots.length > 5) {
      return res.status(400).json({ error: 'Entre 1 et 5 bots requis.' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { username: true, chips: true }
    });

    if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });

    const userChips = intChips(user.chips);
    if (userChips <= 0) {
      return res.status(400).json({ error: 'Solde insuffisant.' });
    }

    const gameId = await BotGameService.createBotGame(
      userId,
      user.username,
      userChips,
      bots.map(b => ({
        name: b.name,
        difficulty: b.difficulty as 'easy' | 'medium' | 'hard' | 'expert',
        chips: Math.max(100, b.chips),
      }))
    );

    return res.json({ gameId });
  } catch (error) {
    console.error('Erreur création partie bot:', error);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
});

export default router;
