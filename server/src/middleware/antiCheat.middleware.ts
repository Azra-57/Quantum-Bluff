import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database.js';
import { AntiCheatService } from '../services/antiCheat.service.js';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// On crée un type propre pour rassurer TypeScript sur l'existence potentielle de "cookies"
type RequestWithCookies = Request & { cookies?: Record<string, string> };

export const antiCheatMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 1. Extraction du token (Header ou Cookies)
    const authHeader = req.headers.authorization;
    const reqWithCookies = req as RequestWithCookies; // 👈 Le secret est ici !

    const token = (authHeader && authHeader.startsWith('Bearer ')) 
      ? authHeader.split(' ')[1] 
      : reqWithCookies.cookies?.token;

    let userId: string | undefined;

    // 2. Décodage silencieux du token
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as { id?: string, userId?: string };
        userId = decoded.id || decoded.userId; 
      } catch {
        // Token invalide : on ignore ici, le authMiddleware classique s'en chargera
      }
    }
    
    // Si aucun utilisateur n'est identifié (visiteur ou route publique), on laisse passer
    if (!userId) return next(); 

    // 3. Vérification du statut de bannissement
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return next();

    if (user.bannedUntil && user.bannedUntil > new Date()) {
      return res.status(403).json({ 
          error: `Votre compte a été suspendu pour activités suspectes (Multi-compte ou Bot). Fin de la sanction : ${user.bannedUntil.toLocaleString('fr-FR')}` 
      });
    }

    // 4. Récupération de l'IP du joueur
    let ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    if (Array.isArray(ip)) ip = ip[0];

    // 5. Analyse multi-comptes en arrière-plan (ne bloque pas le temps de réponse)
    if (ip !== 'unknown') {
      AntiCheatService.logIpAndCheckMultiAccount(userId, ip).catch((err) => {
        // Vérification propre pour TypeScript
        const msg = err instanceof Error ? err.message : String(err);
        console.error("[AntiCheat Background Error]", msg);
      });
    }

    next();
  } catch (error) {
    // Vérification propre pour TypeScript
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[AntiCheat Middleware Error]", msg);
    next(); // On ne bloque pas le serveur si l'anti-triche rencontre une erreur
  }
};