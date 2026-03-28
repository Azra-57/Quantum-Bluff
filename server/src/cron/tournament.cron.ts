import cron from 'node-cron';
import { prisma } from '../config/database.js';
import { TournamentService } from '../services/tournament.service.js';

/**
 * Ce job s'exécute TOUTES LES MINUTES.
 * Il cherche les tournois qui devraient déjà être lancés.
 */
cron.schedule('* * * * *', async () => {
  const now = new Date();

  try {
    // 1. Trouver les tournois en attente (PENDING) dont l'heure de début est passée
    const tournamentsToStart = await prisma.tournament.findMany({
      where: {
        status: 'PENDING',
        startTime: { lte: now } // lte = "Less Than or Equal" (avant ou maintenant)
      }
    });

    if (tournamentsToStart.length > 0) {
      console.log(`[CRON] Vérification : ${tournamentsToStart.length} tournois à lancer...`);

      for (const tournament of tournamentsToStart) {
        try {
          // 2. Appeler le service pour faire le bracketing et changer le statut
          await TournamentService.startTournament(tournament.id);
          
          console.log(`[CRON] ✅ Tournoi "${tournament.name}" (ID: ${tournament.id}) lancé avec succès !`);
        } catch (startError) {
          const msg = startError instanceof Error ? startError.message : String(startError);
          console.error(`[CRON] ❌ Erreur au lancement du tournoi ${tournament.id}:`, msg);
        }
      }
    }
  } catch (dbError) {
    const msg = dbError instanceof Error ? dbError.message : String(dbError);
    console.error('[CRON] ❌ Erreur base de données:', msg);
  }
});