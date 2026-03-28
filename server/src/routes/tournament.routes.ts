import { Router } from 'express';
import { prisma } from '../config/database.js';
import { TournamentService } from '../services/tournament.service.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

// 1. Lister les tournois (Lobby) -> Tout le monde peut voir
router.get('/', async (req, res) => {
  try {
    const tournaments = await prisma.tournament.findMany({
      where: { 
        status: { in: ['PENDING', 'ACTIVE'] } 
      },
      include: { 
        _count: { select: { players: true } } 
      },
      orderBy: { startTime: 'asc' }
    });
    res.json(tournaments);
  } catch {
    res.status(500).json({ error: "Erreur lors de la récupération des tournois" });
  }
});

// 2. Créer un tournoi
router.post('/create', authMiddleware, async (req, res) => {
  try {
    const { name, buyIn, maxPlayers, startTime } = req.body;
    const userId = req.userId as string; // 👈 "as string" rassure TypeScript

    if (!name || buyIn === undefined || !maxPlayers || !startTime) {
      return res.status(400).json({ error: "Données manquantes" });
    }

    const tournament = await TournamentService.createTournament({
      name, 
      buyIn: Number(buyIn), 
      maxPlayers: Number(maxPlayers), 
      startTime: new Date(startTime), 
      createdById: userId
    });
    
    res.status(201).json(tournament);
  } catch (error) {
    // 👈 La façon propre de lire une erreur en TypeScript strict
    const msg = error instanceof Error ? error.message : "Erreur serveur";
    res.status(500).json({ error: msg });
  }
});

// 3. Rejoindre un tournoi
router.post('/:id/join', authMiddleware, async (req, res) => {
  try {
    const tournamentId = req.params.id;
    const userId = req.userId as string;

    const registration = await TournamentService.joinTournament(tournamentId, userId);
    res.json({ message: "Inscription réussie !", registration });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Erreur lors de l'inscription";
    res.status(400).json({ error: msg });
  }
});

// 4. Lancer le tournoi
router.post('/:id/start', authMiddleware, async (req, res) => {
  try {
    const result = await TournamentService.startTournament(req.params.id);
    res.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Erreur lors du lancement";
    res.status(400).json({ error: msg });
  }
});

export default router;