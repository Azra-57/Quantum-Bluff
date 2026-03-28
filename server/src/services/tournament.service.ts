import { prisma } from '../config/database.js';

export class TournamentService {
  
  static async createTournament(data: { name: string; buyIn: number; maxPlayers: number; startTime: Date; createdById: string }) {
    return prisma.tournament.create({
      data: {
        ...data,
        status: 'PENDING',
        prizePool: 0,
      }
    });
  }

  static async joinTournament(tournamentId: string, userId: string) {
    return prisma.$transaction(async (tx) => {
      // 1. On récupère le tournoi ET on compte les joueurs DANS la transaction
      const tournament = await tx.tournament.findUnique({
        where: { id: tournamentId },
        include: { _count: { select: { players: true } } }
      });

      if (!tournament) throw new Error("Tournoi introuvable");
      if (tournament.status !== 'PENDING') throw new Error("Les inscriptions sont fermées");
      if (tournament._count.players >= tournament.maxPlayers) throw new Error("Le tournoi est complet");

      // 2. On vérifie le solde DANS la transaction
      const user = await tx.user.findUnique({ where: { id: userId } });
      if (!user || user.chips < tournament.buyIn) {
        throw new Error("Fonds insuffisants pour payer le Buy-in");
      }

      // 3. Update atomique : Déduction + Inscription + Prize Pool
      await tx.user.update({
        where: { id: userId },
        data: { chips: { decrement: tournament.buyIn } }
      });

      await tx.tournament.update({
        where: { id: tournamentId },
        data: { prizePool: { increment: tournament.buyIn } }
      });

      // Remplacement du rootLogger par un console.log classique
      console.log(`[Tournoi] Joueur ${userId} a rejoint le tournoi ${tournamentId} (Buy-in: ${tournament.buyIn})`);

      return tx.tournamentPlayer.create({
        data: { tournamentId, userId }
      });
    });
  }

  static async startTournament(tournamentId: string) {
    const tournament = await prisma.tournament.findUnique({
      where: { id: tournamentId },
      include: { players: { include: { user: { select: { id: true, username: true } } } } }
    });

    if (!tournament) throw new Error("Tournoi introuvable");
    if (tournament.players.length < 2) throw new Error("Pas assez de joueurs (minimum 2)");

    // On passe le tournoi en 'ACTIVE'
    await prisma.tournament.update({
      where: { id: tournamentId },
      data: { status: 'ACTIVE' }
    });

    // --- ALGORITHME DE BRACKETING ---
    // Mélange de Fisher-Yates (plus robuste)
    const players = [...tournament.players];
    for (let i = players.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [players[i], players[j]] = [players[j], players[i]];
    }
    
    const MAX_PER_TABLE = 6;
    const tables = [];

    for (let i = 0; i < players.length; i += MAX_PER_TABLE) {
      const slice = players.slice(i, i + MAX_PER_TABLE);
      tables.push({
        tableNumber: Math.floor(i / MAX_PER_TABLE) + 1,
        players: slice.map(p => ({ id: p.userId, username: p.user.username }))
      });
    }

    // Remplacement du rootLogger par un console.log classique
    console.log(`[Tournoi] Lancement du tournoi ${tournamentId} avec ${tables.length} tables`);

    return {
      tournamentId,
      totalPlayers: players.length,
      prizePool: tournament.prizePool,
      tables
    };
  }
}