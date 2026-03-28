import { prisma } from '../config/database.js';

export class TournamentService {
  
  // 1. Créer un nouveau tournoi
  static async createTournament(data: { name: string; buyIn: number; maxPlayers: number; startTime: Date; createdById: string }) {
    return prisma.tournament.create({
      data: {
        name: data.name,
        buyIn: data.buyIn,
        maxPlayers: data.maxPlayers,
        startTime: data.startTime,
        createdById: data.createdById,
        status: 'PENDING',
        prizePool: 0,
      }
    });
  }

  // 2. Rejoindre un tournoi (Gestion du Buy-in)
  static async joinTournament(tournamentId: string, userId: string) {
    // On vérifie si le tournoi existe et s'il est encore ouvert
    const tournament = await prisma.tournament.findUnique({
      where: { id: tournamentId },
      include: { players: true }
    });

    if (!tournament) throw new Error("Tournoi introuvable");
    if (tournament.status !== 'PENDING') throw new Error("Les inscriptions sont fermées");
    if (tournament.players.length >= tournament.maxPlayers) throw new Error("Le tournoi est complet");

    // On vérifie si le joueur a assez d'argent
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.chips < tournament.buyIn) {
      throw new Error("Fonds insuffisants pour payer le Buy-in");
    }

    // Transaction : On déduit l'argent, on l'ajoute au Prize Pool, et on inscrit le joueur
    return prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { chips: { decrement: tournament.buyIn } }
      });

      await tx.tournament.update({
        where: { id: tournamentId },
        data: { prizePool: { increment: tournament.buyIn } }
      });

      return tx.tournamentPlayer.create({
        data: { tournamentId, userId }
      });
    });
  }

  // 3. Logique de Bracketing (Générer les tables de 6)
  static async startTournament(tournamentId: string) {
    const tournament = await prisma.tournament.findUnique({
      where: { id: tournamentId },
      include: { players: { include: { user: true } } }
    });

    if (!tournament) throw new Error("Tournoi introuvable");
    if (tournament.players.length < 2) throw new Error("Pas assez de joueurs pour lancer le tournoi");

    // On passe le tournoi en 'ACTIVE'
    await prisma.tournament.update({
      where: { id: tournamentId },
      data: { status: 'ACTIVE' }
    });

    // --- ALGORITHME DE BRACKETING ---
    // On mélange les joueurs aléatoirement
    const shuffledPlayers = tournament.players.sort(() => 0.5 - Math.random());
    
    const MAX_PER_TABLE = 6;
    const tables: Array<any> = [];

    // On découpe la liste des joueurs en groupes de 6 maximum
    for (let i = 0; i < shuffledPlayers.length; i += MAX_PER_TABLE) {
      const tablePlayers = shuffledPlayers.slice(i, i + MAX_PER_TABLE);
      tables.push({
        tableNumber: (i / MAX_PER_TABLE) + 1,
        players: tablePlayers.map(p => ({ id: p.userId, username: p.user.username }))
      });
    }

    // Le backend de jeu (websockets) pourra utiliser cet objet 'tables' 
    // pour créer les vraies instances de jeu en temps réel.
    return {
      message: "Tournoi démarré avec succès",
      tournamentId,
      totalPlayers: shuffledPlayers.length,
      prizePool: tournament.prizePool,
      tables: tables // Ex: [{ tableNumber: 1, players: [...] }, { tableNumber: 2, players: [...] }]
    };
  }
}