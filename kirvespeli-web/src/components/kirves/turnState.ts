import type { ActionName, GameOut, HandType, PlayerOut } from "../../types/kirves.ts"

// Only the fields these helpers read, so live games, replays and fixtures all fit.
type TurnPlayer = Partial<
  Pick<PlayerOut, "availableActions" | "playedCards" | "departurePending">
> &
  Pick<PlayerOut, "email">
interface TurnGame {
  players?: readonly TurnPlayer[] | null
  turn?: GameOut["turn"]
}

export const hasPlayStarted = (game: TurnGame): boolean =>
  (game.players ?? []).some(
    p => p.availableActions?.includes("PLAY_CARD") || (p.playedCards?.length ?? 0) > 0,
  )

// FOLD is offered to waiting players too, and the admin may CONTINUE_GAME for departing
// players, so neither puts a player in turn.
const optionalActions = ["FOLD", "CONTINUE_GAME"]
const mustAct = (player: TurnPlayer): boolean =>
  player.availableActions?.some(a => !optionalActions.includes(a)) ?? false

// Players who are expected to act now. The backend does not always move `turn` to them
// (e.g. SPEAK_SUIT, CUT for a joining player, SET_DEALER), so actions take precedence.
export const playersInTurn = (game: TurnGame): Set<string> => {
  const acting = (game.players ?? []).filter(mustAct).map(p => p.email)
  return new Set(acting.length > 0 ? acting : [game.turn].filter((t): t is string => Boolean(t)))
}

// Players who reached three points and must acknowledge leaving before the next hand starts.
export const departingPlayers = <P extends TurnPlayer>(game: {
  players?: readonly P[] | null
}): P[] => (game.players ?? []).filter(p => p.departurePending)

// What a player in turn is doing, in priority order: the first matching action names it.
const activities: [ActionName, string][] = [
  ["ACKNOWLEDGE_DEPARTURE", "Kuittaa poistumisen"],
  ["CUT", "Nostaa"],
  ["DEAL", "Jakaa"],
  ["ACE_OR_TWO_DECISION", "Päättää hakin"],
  ["DISCARD", "Hylkää kortin"],
  ["SPEAK", "Puhuu"],
  ["SPEAK_SUIT", "Valitsee valtin"],
  ["PLAY_CARD", "Lyö"],
  ["SET_DEALER", "Valitsee jakajan"],
]
// Label for a player in turn; "Vuorossa" when the turn comes from `game.turn` alone.
export const turnActivity = (player: Pick<TurnPlayer, "availableActions">): string =>
  activities.find(([action]) => player.availableActions?.includes(action))?.[1] ?? "Vuorossa"

// Eileiset: the player who first won two tricks in the current hand. `roundsWon` holds the
// trick indexes, so the second item tells when a player reached two tricks.
export const eileisetHolder = <P extends Pick<PlayerOut, "email" | "roundsWon">>(
  players: readonly P[] | null | undefined,
): P | undefined =>
  (players ?? [])
    .filter(p => (p.roundsWon?.length ?? 0) >= 2)
    .reduce<P | undefined>(
      (first, p) => (first && first.roundsWon[1] <= p.roundsWon[1] ? first : p),
      undefined,
    )

const handTypeLabels: Record<HandType, string> = {
  YHTEINEN: "Yhteinen",
  VAKINAINEN: "Väkinäinen",
  HAKKI: "Hakki",
}
export const handTypeLabel = (handType: HandType | null | undefined): string | null =>
  handType ? handTypeLabels[handType] : null

// A hand without speaking, with the players who must play it: declared players and a cutter
// who still holds the jack or joker (yhteinen, before discarding), e.g. "Yhteinen: Asko ja Ville".
export const handTypeSummary = (
  game: Pick<GameOut, "handType"> & {
    players?: readonly Pick<PlayerOut, "nickname" | "email" | "declaredPlayer" | "extraCard">[]
  },
): string | null => {
  const label = handTypeLabel(game.handType)
  if (!label) return null
  const names = (game.players ?? [])
    .filter(p => p.declaredPlayer || p.extraCard)
    .map(p => p.nickname || p.email)
  return names.length ? `${label}: ${names.join(" ja ")}` : label
}

// A player who has said Värjäisin in this speaking round. Another Värjäisin would have no
// effect: the first one chooses the trump if nobody takes the hand with Päältä.
export const changer = <P extends Pick<PlayerOut, "speak">>(
  players: readonly P[] | null | undefined,
): P | undefined => (players ?? []).find(p => p.speak === "CHANGE")
