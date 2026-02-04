// Random NBA team data that is added to Firestore
// After you've signed into the NBA Teams Explorer, click the dropdown
// menu in the top right corner and select "Add random data"

export const randomData = {
  teamNames: [
    "Atlanta Hawks", "Boston Celtics", "Brooklyn Nets", "Charlotte Hornets", "Chicago Bulls",
    "Cleveland Cavaliers", "Dallas Mavericks", "Denver Nuggets", "Detroit Pistons", "Golden State Warriors",
    "Houston Rockets", "Indiana Pacers", "LA Clippers", "Los Angeles Lakers", "Memphis Grizzlies",
    "Miami Heat", "Milwaukee Bucks", "Minnesota Timberwolves", "New Orleans Pelicans", "New York Knicks",
    "Oklahoma City Thunder", "Orlando Magic", "Philadelphia 76ers", "Phoenix Suns", "Portland Trail Blazers",
    "Sacramento Kings", "San Antonio Spurs", "Toronto Raptors", "Utah Jazz", "Washington Wizards"
  ],
  teamCities: [
    "Atlanta", "Boston", "Brooklyn", "Charlotte", "Chicago", "Cleveland", "Dallas", "Denver", "Detroit", "San Francisco",
    "Houston", "Indianapolis", "Los Angeles", "Memphis", "Miami", "Milwaukee", "Minneapolis", "New Orleans", "New York", "Oklahoma City",
    "Orlando", "Philadelphia", "Phoenix", "Portland", "Sacramento", "San Antonio", "Toronto", "Salt Lake City", "Washington"
  ],
  teamConferences: [
    "Eastern", "Western"
  ],
  teamReviews: [
    { text: "Best team in the league! Championship bound!", rating: 5 },
    { text: "Incredible hustle and teamwork. Love watching them play.", rating: 5 },
    { text: "A legendary franchise with a great culture.", rating: 5 },
    { text: "They have a really promising young core.", rating: 4 },
    { text: "Always a tough opponent. High IQ basketball.", rating: 4 },
    { text: "Decent season so far, but need better bench depth.", rating: 4 },
    { text: "Mediocre performance this year. Need a big trade.", rating: 3 },
    { text: "Disappointing defense. They let too many easy points in.", rating: 3 },
    { text: "Frustrating to watch. Too many turnovers.", rating: 2 },
    { text: "Worst season in history. Rebuild needed immediately.", rating: 1 },
    { text: "Zero chemistry. It's painful to see them struggle like this.", rating: 1 },
  ],
};
