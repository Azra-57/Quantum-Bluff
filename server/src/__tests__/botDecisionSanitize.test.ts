import { sanitizeBotDecision } from '../logic/botDecisionSanitize.js'
import type { BotActionRequest } from '../logic/botAI.js'

const baseReq: BotActionRequest = {
  playerCards: [],
  communityCards: [],
  difficulty: 'medium',
  currentBet: 0,
  playerChips: 1000,
  callAmount: 0,
  minRaise: 100,
  potSize: 150,
  position: 0,
  playersCount: 2,
}

describe('sanitizeBotDecision', () => {
  it('caps raises to the stack remaining after calling', () => {
    const decision = sanitizeBotDecision(
      { action: 'RAISE', amount: 237, reasoning: 'medium: 3bet light' },
      {
        ...baseReq,
        playerChips: 276,
        callAmount: 100,
        minRaise: 100,
      },
    )

    expect(decision).toEqual({
      action: 'RAISE',
      amount: 176,
      reasoning: 'sanitized: capped raise to available stack',
    })
  })

  it('uses a short all-in raise when the bot cannot reach minRaise', () => {
    const decision = sanitizeBotDecision(
      { action: 'RAISE', amount: 200 },
      {
        ...baseReq,
        playerChips: 140,
        callAmount: 100,
        minRaise: 100,
      },
    )

    expect(decision).toEqual({
      action: 'RAISE',
      amount: 40,
      reasoning: 'sanitized: capped to short all-in raise',
    })
  })

  it('calls all-in instead of raising when the call consumes the stack', () => {
    const decision = sanitizeBotDecision(
      { action: 'RAISE', amount: 200 },
      {
        ...baseReq,
        playerChips: 80,
        callAmount: 100,
        minRaise: 100,
      },
    )

    expect(decision).toEqual({
      action: 'CALL',
      amount: 100,
      reasoning: 'sanitized: call all-in instead of impossible raise',
    })
  })

  it('keeps a short all-in call legal instead of folding', () => {
    const decision = sanitizeBotDecision(
      { action: 'CALL', amount: 100, reasoning: 'medium: priced in' },
      {
        ...baseReq,
        playerChips: 80,
        callAmount: 100,
      },
    )

    expect(decision).toEqual({
      action: 'CALL',
      amount: 100,
      reasoning: 'medium: priced in',
    })
  })
})
