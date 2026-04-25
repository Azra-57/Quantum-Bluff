import { GameTable } from '../logic/GameTable.js';
import { activeGames } from '../shared/activeGames.js';
import { decideBotAction } from '../logic/botAI.js';
import type { BotDifficulty } from '../logic/botAI.js';
import type { Server } from 'socket.io';

export interface BotConfig {
  name: string;
  difficulty: BotDifficulty;
  chips: number;
}

export class BotGameService {
  private static io: Server | null = null;
  private static humanUserIds = new Map<string, string>();

  static setIo(io: Server) {
    this.io = io;
  }

  static async createBotGame(
    userId: string,
    username: string,
    userChips: number,
    bots: BotConfig[]
  ): Promise<string> {
    const gameId = `game_bot_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const players = [
      {
        id: userId,
        name: username,
        chips: userChips,
        cards: [],
        role: 'PLAYER' as const,
        currentBet: 0,
        isActive: true,
        position: 0,
        isDealer: false,
        isConnected: true,
      },
      ...bots.map((bot, index) => ({
        id: `bot_${index + 1}_${gameId}`,
        name: `Bot ${bot.name}`,
        chips: bot.chips,
        cards: [],
        role: 'PLAYER' as const,
        currentBet: 0,
        isActive: true,
        position: index + 1,
        isDealer: false,
        isConnected: true,
      })),
    ];

    const game = new GameTable(gameId, players);
    game.startHand();
    await activeGames.set(gameId, game);

    this.humanUserIds.set(gameId, userId);

    // If human is BB and acts first, send timer after animations settle
    if (game.state.currentTurn === userId && this.io) {
      setTimeout(() => {
        this.io!.to(gameId).emit('TURN_TIMER', { gameId, timeLeft: 30 });
      }, 3500);
    }

    setTimeout(() => this.processBotTurn(gameId, bots), 3000);

    return gameId;
  }

  static async processBotTurn(gameId: string, bots: BotConfig[]) {
    const game = await activeGames.get(gameId);
    if (!game || !(game instanceof GameTable)) return;

    const state = game.state;

    if (state.phase === 'SHOWDOWN' || state.phase === 'WAITING' || state.phase === 'ENDED_OPPONENT_LEFT') {
      setTimeout(async () => {
        const g = await activeGames.get(gameId);
        if (!g || !(g instanceof GameTable)) return;
        const survivors = g.state.players.filter(p => p.chips > 0 && p.isConnected !== false);
        if (survivors.length > 1) {
          g.startHand();
          await activeGames.set(gameId, g);
          this.broadcastState(gameId, g);
          setTimeout(() => this.processBotTurn(gameId, bots), 3000);
        } else {
          this.humanUserIds.delete(gameId);
        }
      }, 6000);
      return;
    }

    const currentPlayer = state.players.find(p => p.id === state.currentTurn);
    if (!currentPlayer) {
      setTimeout(() => this.processBotTurn(gameId, bots), 800);
      return;
    }

    const isBot = currentPlayer.id.startsWith('bot_');
    if (!isBot) {
      setTimeout(() => this.processBotTurn(gameId, bots), 800);
      return;
    }

    const botIndex = parseInt(currentPlayer.id.split('_')[1]) - 1;
    const botConfig = bots[botIndex] ?? { difficulty: 'medium' as BotDifficulty };

    const maxBet = Math.max(0, ...state.players.map(p => p.currentBet ?? 0));
    const callAmount = Math.max(0, maxBet - (currentPlayer.currentBet ?? 0));
    const minRaise = game.getMinRaise();

    const communityCards = state.communityCards.filter(c => c !== null) as { suit: string; rank: string; value: number }[];

    const decision = decideBotAction({
      playerCards: currentPlayer.cards as { suit: string; rank: string; value: number }[],
      communityCards,
      difficulty: botConfig.difficulty,
      currentBet: currentPlayer.currentBet ?? 0,
      playerChips: currentPlayer.chips,
      callAmount,
      minRaise,
      potSize: state.pot,
      position: currentPlayer.position ?? 0,
      playersCount: state.players.filter(p => p.chips > 0 && p.isConnected !== false).length,
    });

    try {
      if (decision.action === 'FOLD') {
        game.handlePlayerAction(currentPlayer.id, 'FOLD');
      } else if (decision.action === 'CHECK') {
        game.handlePlayerAction(currentPlayer.id, 'CHECK');
      } else if (decision.action === 'CALL') {
        game.handlePlayerAction(currentPlayer.id, 'CALL', callAmount);
      } else if (decision.action === 'RAISE' && decision.amount) {
        game.handlePlayerAction(currentPlayer.id, 'RAISE', decision.amount);
      } else {
        game.handlePlayerAction(currentPlayer.id, callAmount === 0 ? 'CHECK' : 'FOLD');
      }
    } catch {
      try {
        game.handlePlayerAction(currentPlayer.id, callAmount === 0 ? 'CHECK' : 'FOLD');
      } catch { /* ignore */ }
    }

    await activeGames.set(gameId, game);
    this.broadcastState(gameId, game);

    // Send timer to human when it's their turn
    const humanUserId = this.humanUserIds.get(gameId);
    const newState = game.state;
    if (humanUserId && newState.currentTurn === humanUserId && this.io) {
      this.io.to(gameId).emit('TURN_TIMER', { gameId, timeLeft: 30 });
    }

    setTimeout(() => this.processBotTurn(gameId, bots), 2500);
  }

  static broadcastState(gameId: string, game: GameTable) {
    if (!this.io) return;
    const room = this.io.in(gameId);
    room.fetchSockets().then(sockets => {
      for (const s of sockets) {
        const uid = (s as unknown as { userId?: string }).userId;
        const snapshot = game.getSanitizedState(uid);
        s.emit('GAME_UPDATE', snapshot);
        s.emit('GAME_STATE_UPDATED', snapshot);
      }
    });
  }
}
