import type { GameOut } from "../../types/kirves.ts"
import type { PreviewPage } from "../types.ts"

import { KirvesGame } from "../../components/kirves/KirvesGame.tsx"
import { Header } from "../../components/shared/Header.tsx"
import {
  game,
  game2,
  dealerGame,
  waitingGame,
  waitingFourGame,
  speakingGame,
  suitGame,
  tableGames,
  twoPlayerSpeakGame,
  yhteinenGame,
} from "../data/games.ts"
import { logAction } from "../logAction.ts"

const baseData = {
  join: logAction("join"),
  action: logAction("action"),
  showAllCards: logAction("showAllCards"),
  authStatus: "authenticated" as const,
}

// The site header is included so the fit-to-viewport layout is checked as on the live page.
const page = (gameData: GameOut) => () => (
  <>
    <Header loggedIn={true} logout={logAction("logout")} />
    <KirvesGame {...baseData} game={gameData} />
  </>
)

export default {
  title: "KirvesGame",
  group: "Containers",
  variants: {
    waitingForPlayers: page(waitingGame),
    loading: () => <KirvesGame {...baseData} loading />,
    loadError: () => (
      <KirvesGame {...baseData} error="Yhteys palvelimeen epäonnistui" retry={logAction("retry")} />
    ),
    joinError: () => (
      <KirvesGame {...baseData} game={waitingGame} operationError="Peli on täynnä" />
    ),
    pendingAction: () => <KirvesGame {...baseData} game={speakingGame} pending />,
    waitingFourPlayers: page(waitingFourGame),
    gameStart: page(game),
    gameEnd: page(game2),
    speak: page(speakingGame),
    speakSuit: page(suitGame),
    twoPlayerSpeak: page(twoPlayerSpeakGame),
    yhteinen: page(yhteinenGame),
    sixPlayers: page(tableGames[6]),
    lostGameChooseDealer: page(dealerGame),
  },
} satisfies PreviewPage
