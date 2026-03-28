import { Router } from 'express';
import { prisma } from '../config/database.js';
import { TournamentService } from '../services/tournament.service.js';

const router = Router();

// 1. Lister les tournois disponibles (Lobby)
router.get('/', async (req, res) => {
  try {
    const tournaments = await prisma.tournament.findMany({
      where: { status: 'PENDING' },
      include: { _count: { select: { players: true } } },
      orderBy: { startTime: 'asc' }
    });
    res.json(tournaments);
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de la récupération des tournois" });
  }
});

// 2. Créer un tournoi (Admin / Host)
router.post('/create', async (req, res) => {
  try {
    // Idéalement, récupérer l'ID via le token de req.user
    const { name, buyIn, maxPlayers, startTime, userId } = req.body;
    
    if (!name || !buyIn || !maxPlayers || !startTime || !userId) {
      return res.status(400).json({ error: "Données manquantes" });
    }

    const tournament = await TournamentService.createTournament({
      name, buyIn, maxPlayers, startTime: new Date(startTime), createdById: userId
    });
    
    res.status(201).json(tournament);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Rejoindre un tournoi (Payer le Buy-in)
router.post('/:id/join', async (req, res) => {
  try {
    const tournamentId = req.params.id;
    const { userId } = req.body; // Dans la vraie vie, pris du middleware auth

    const registration = await TournamentService.joinTournament(tournamentId, userId);
    res.json({ message: "Inscription réussie !", registration });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// 4. Lancer le tournoi et générer les tables (Le Bracketing)
router.post('/:id/start', async (req, res) => {
  try {
    const result = await TournamentService.startTournament(req.params.id);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;