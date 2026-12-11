import type { PlayerOut, GameOut } from "../../types/kirves.ts"
import { Tooltip } from "@mui/material"
import Icon from "../shared/Icon.tsx"
import { SvgImage } from "../shared/images.tsx"
import Cards from "./Cards.tsx"
import {
  eileisetHolder,
  handTypeLabel,
  hasPlayStarted,
  playersInTurn,
  turnActivity,
} from "./turnState.ts"
import { useMotionRef } from "./CardMotion.tsx"
import { playedKey } from "./cardMotion.ts"

export const PlayedCards = ({
  player,
  game,
  cardsVisible,
}: Pick<Props, "player" | "game" | "cardsVisible">) => {
  const motionRef = useMotionRef()
  return (
    <div className="played-cards">
      <Cards
        cards={player.playedCards}
        roundsWon={player.roundsWon}
        numOfPlayedRounds={game.numOfPlayedRounds}
        cardsVisible={cardsVisible}
        slotRef={motionRef && (card => motionRef(playedKey(player.email, card)))}
      />
    </div>
  )
}

interface Props {
  player: PlayerOut
  game: GameOut
  cardsVisible?: boolean
  position?: string
  onSelectDealer?: () => void
  pending?: boolean
  playing?: boolean
  inTurn?: boolean
  eileiset?: boolean
}
const Seat = ({
  player,
  game,
  cardsVisible,
  position = "bottom",
  onSelectDealer,
  pending = false,
  playing = hasPlayStarted(game),
  inTurn = playersInTurn(game).has(player.email),
  eileiset = eileisetHolder(game.players)?.email === player.email,
}: Props) => {
  const selectable = Boolean(onSelectDealer)
  const currentDealer = game.dealer === player.email
  const SeatInfo = selectable ? "button" : "div"
  const nickname = player.nickname || player.email
  const state = player.folded
    ? "Pakassa"
    : player.departurePending
      ? "Poistumassa"
      : player.inGame === false
        ? "Sivussa"
        : ""
  // a departing player's cards stay on the table until acknowledged, so the seat is not dimmed
  const inactive = state && !player.departurePending
  const activity = inTurn ? turnActivity(player) : null
  // yhteinen, väkinäinen or hakki: the players who must play are named on their seats
  const handType = player.declaredPlayer || player.extraCard ? handTypeLabel(game.handType) : null
  return (
    <div
      className={`seat seat-${position}${inactive ? " seat-inactive" : ""}${inTurn ? " seat-turn" : ""}${selectable ? " seat-selectable" : ""}`}
      data-email={player.email}
      role="group"
      aria-label={`${nickname}${activity ? `, vuorossa: ${activity}` : ""}${eileiset ? ", eileiset" : ""}`}
    >
      {activity && (
        <span className="seat-activity" aria-hidden="true">
          {activity}
        </span>
      )}
      <Tooltip title={state}>
        <SeatInfo
          className="seat-info"
          type={selectable ? "button" : undefined}
          onClick={selectable && !currentDealer ? onSelectDealer : undefined}
          aria-label={
            selectable
              ? currentDealer
                ? `${nickname}, nykyinen jakaja`
                : `Valitse ${nickname} jakajaksi`
              : undefined
          }
          disabled={selectable ? pending : undefined}
          aria-pressed={selectable ? currentDealer : undefined}
          aria-disabled={selectable && currentDealer ? true : undefined}
        >
          <span className="seat-name">{nickname}</span>
          <span className="seat-details">
            <span className="seat-status">
              {!playing && currentDealer && <Icon name="dealer" />}
              {player.declaredPlayer && !handType && <Icon name="declared" />}
              {handType && <span className="seat-badge seat-badge-hand-type">{handType}</span>}
              {eileiset && <span className="seat-badge seat-badge-eileiset">Eileiset</span>}
              {!playing && player.speak && <Icon name={player.speak} />}
              {state && <span className="seat-state">{state}</span>}
            </span>
            {/* public card counts only: never registered for motion */}
            <span className="seat-hand" aria-label={`${player.cardsInHand ?? 0} korttia kädessä`}>
              {Array.from({ length: player.cardsInHand ?? 0 }, (_, i) => (
                <SvgImage key={i} name="back" className="seat-card" />
              ))}
              {player.extraCard && (
                <SvgImage
                  name={player.extraCard}
                  className="seat-card extra-card"
                  alt={`Ylimääräinen kortti ${player.extraCard}`}
                />
              )}
            </span>
          </span>
        </SeatInfo>
      </Tooltip>
      <PlayedCards player={player} game={game} cardsVisible={cardsVisible} />
    </div>
  )
}
export default Seat
