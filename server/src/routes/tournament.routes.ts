import { Router } from 'express';
import { prisma } from '../config/database.js';
import { TournamentService } from '../services/tournament.service.js';
import { authMiddleware } from '../middleware/auth.middleware.js'; // 👈 On importe la sécurité

const router = Router();

// 1. Lister les tournois (Lobby) -> Tout le monde peut voir
router.get('/', async (req, res) => {
  try {
    const tournaments = await prisma.tournament.findMany({
      where: { 
        status: { in: ['PENDING', 'ACTIVE'] } // On montre aussi ceux en cours ?
      },
      include: { 
        _count: { select: { players: true } } 
      },
      orderBy: { startTime: 'asc' }
    });
    res.json(tournaments);
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de la récupération des tournois" });
  }
});

// 2. Créer un tournoi (Utilise le middleware pour identifier l'admin)
router.post('/create', authMiddleware, async (req: any, res) => {
  try {
    const { name, buyIn, maxPlayers, startTime } = req.body;
    const userId = req.userId; // 👈 Récupéré de façon SÛRE via le token JWT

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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Rejoindre un tournoi (SÉCURISÉ)
router.post('/:id/join', authMiddleware, async (req: any, res) => {
  try {
    const tournamentId = req.params.id;
    const userId = req.userId; // 👈 Impossible de tricher sur l'identité ici

    const registration = await TournamentService.joinTournament(tournamentId, userId);
    res.json({ message: "Inscription réussie !", registration });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// 4. Lancer le tournoi
router.post('/:id/start', authMiddleware, async (req, res) => {
  try {
    // Optionnel : vérifier ici si req.userId est bien le créateur ou un admin
    const result = await TournamentService.startTournament(req.params.id);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;