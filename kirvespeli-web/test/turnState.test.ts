import type { ActionName, CardCode } from "../src/types/kirves.ts"
import { test } from "node:test"
import assert from "node:assert/strict"
import {
  changer,
  departingPlayers,
  eileisetHolder,
  handTypeSummary,
  hasPlayStarted,
  playersInTurn,
  turnActivity,
} from "../src/components/kirves/turnState.ts"

const player = (
  email: string,
  availableActions: ActionName[] = [],
  playedCards: CardCode[] = [],
) => ({
  email,
  availableActions,
  playedCards,
})

test("player with a required action is in turn even when turn points elsewhere", () => {
  const game = { turn: "a", players: [player("a"), player("b", ["SPEAK_SUIT"])] }
  assert.deepEqual([...playersInTurn(game)], ["b"])
})

test("FOLD alone does not put a player in turn", () => {
  const game = { turn: "a", players: [player("a", ["PLAY_CARD"]), player("b", ["FOLD"])] }
  assert.deepEqual([...playersInTurn(game)], ["a"])
})

test("CONTINUE_GAME alone does not put the admin in turn", () => {
  const game = {
    turn: "a",
    players: [player("a", ["CONTINUE_GAME"]), player("b", ["ACKNOWLEDGE_DEPARTURE"])],
  }
  assert.deepEqual([...playersInTurn(game)], ["b"])
})

test("several players can be in turn at once", () => {
  const game = { turn: "a", players: [player("a", ["CUT"]), player("b", ["SET_DEALER"])] }
  assert.deepEqual([...playersInTurn(game)].sort(), ["a", "b"])
})

test("falls back to game.turn when nobody has actions", () => {
  assert.deepEqual([...playersInTurn({ turn: "b", players: [player("a"), player("b")] })], ["b"])
  assert.equal(playersInTurn({ players: [player("a")] }).size, 0)
})

test("play has started once a card is playable or played", () => {
  assert.equal(hasPlayStarted({ players: [player("a", ["SPEAK"])] }), false)
  assert.equal(hasPlayStarted({ players: [player("a", ["PLAY_CARD"])] }), true)
  assert.equal(hasPlayStarted({ players: [player("a", [], ["AS"])] }), true)
})

test("departing players are in turn until they acknowledge, regardless of game.turn", () => {
  const game = {
    turn: "c",
    players: [
      { ...player("a", [], ["AS"]), inGame: false },
      { ...player("b", ["ACKNOWLEDGE_DEPARTURE"], ["KS"]), departurePending: true },
      player("c", [], ["QS"]),
    ],
  }
  assert.deepEqual([...playersInTurn(game)], ["b"])
  assert.deepEqual(
    departingPlayers(game).map(p => p.email),
    ["b"],
  )
  assert.equal(departingPlayers({ players: [player("c")] }).length, 0)
})

test("turn activity names what the player in turn is doing", () => {
  assert.equal(turnActivity({ availableActions: ["CUT"] }), "Nostaa")
  assert.equal(turnActivity({ availableActions: ["DEAL"] }), "Jakaa")
  assert.equal(turnActivity({ availableActions: ["SPEAK"] }), "Puhuu")
  assert.equal(turnActivity({ availableActions: ["PLAY_CARD", "FOLD"] }), "Lyö")
  assert.equal(turnActivity({ availableActions: [] }), "Vuorossa")
})

test("eileiset belongs to the player who first won two tricks", () => {
  const won = (email: string, roundsWon: number[]) => ({ email, roundsWon })
  assert.equal(eileisetHolder([won("a", [0]), won("b", [1])]), undefined)
  assert.equal(eileisetHolder([won("a", [0, 3]), won("b", [1, 2])])?.email, "b")
  assert.equal(eileisetHolder([won("a", [0, 1, 4]), won("b", [2, 3])])?.email, "a")
  assert.equal(eileisetHolder(null), undefined)
})

test("hand type summary names the players who must play", () => {
  const seat = (nickname: string, declaredPlayer = false, extraCard: CardCode | null = null) => ({
    email: `${nickname}@x`,
    nickname,
    declaredPlayer,
    extraCard,
  })
  assert.equal(handTypeSummary({ handType: null, players: [seat("a", true)] }), null)
  assert.equal(
    handTypeSummary({ handType: "YHTEINEN", players: [seat("a", false, "JH"), seat("b", true)] }),
    "Yhteinen: a ja b",
  )
  assert.equal(
    handTypeSummary({ handType: "VAKINAINEN", players: [seat("a"), seat("b", true)] }),
    "Väkinäinen: b",
  )
})

test("changer is a player who said Värjäisin", () => {
  assert.equal(changer([{ speak: "PASS" }, { speak: null }]), undefined)
  assert.deepEqual(changer([{ speak: "PASS" }, { speak: "CHANGE" }]), { speak: "CHANGE" })
})
