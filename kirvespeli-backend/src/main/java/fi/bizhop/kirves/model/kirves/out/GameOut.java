package fi.bizhop.kirves.model.kirves.out;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class GameOut {
    List<PlayerOut> players;
    List<String> messages;
    int cardsInDeck;
    String turn;
    String dealer;
    List<String> myCardsInHand;
    String myExtraCard;
    List<String> myAvailableActions;
    boolean canJoin;
    //game has not started and is still open for more players (regardless of whether the viewer is in it)
    boolean waitingForPlayers;
    boolean canDeclineCut;
    String trumpCard;
    String trump;
    String cutCard;
    String secondCutCard;
    Long id;
    Integer playersTotal;
    String firstCardSuit;
    List<ScoreOut> scores;
    List<ScoreHistoryOut> scoresHistory;
    //seconds until pending departures are acknowledged automatically, null when none are pending
    Integer departureSecondsLeft;
    //YHTEINEN, VAKINAINEN or HAKKI for a hand without speaking, null otherwise
    String handType;

    public int getNumOfPlayedRounds() {
        if(this.players == null) {
            return 0;
        }

        return this.players.stream().mapToInt(playerOut -> playerOut.getRoundsWon().size()).sum();
    }

    public GameOut setId(Long id) {
        this.id = id;
        return this;
    }
}
