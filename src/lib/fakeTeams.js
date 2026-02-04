import { Timestamp } from "firebase/firestore";
import { randomData } from "@/src/lib/randomData.js";

function randomNumberBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
}

function getRandomDateBefore() {
    const now = new Date();
    const daysAgo = randomNumberBetween(1, 30);
    now.setDate(now.getDate() - daysAgo);
    return now;
}

function getRandomDateAfter(startDate) {
    const now = new Date();
    const start = new Date(startDate);
    const diff = now.getTime() - start.getTime();
    const randomTime = Math.random() * diff;
    return new Date(start.getTime() + randomTime);
}

export async function generateFakeTeamsAndReviews() {
    const teamsToAdd = 10;
    const data = [];

    for (let i = 0; i < teamsToAdd; i++) {
        const teamTimestamp = Timestamp.fromDate(getRandomDateBefore());

        const ratingsData = [];
        const numRatings = randomNumberBetween(3, 8);
        for (let j = 0; j < numRatings; j++) {
            const reviewTimestamp = Timestamp.fromDate(
                getRandomDateAfter(teamTimestamp.toDate())
            );
            const randomReview =
                randomData.teamReviews[
                randomNumberBetween(0, randomData.teamReviews.length - 1)
                ];

            ratingsData.push({
                rating: randomReview.rating,
                text: randomReview.text,
                userName: "NBA Fan",
                timestamp: reviewTimestamp,
            });
        }

        const avgRating =
            ratingsData.reduce((acc, curr) => acc + curr.rating, 0) / numRatings;

        const teamData = {
            category:
                randomData.teamConferences[
                randomNumberBetween(0, randomData.teamConferences.length - 1)
                ],
            name: randomData.teamNames[
                randomNumberBetween(0, randomData.teamNames.length - 1)
            ],
            city: randomData.teamCities[
                randomNumberBetween(0, randomData.teamCities.length - 1)
            ],
            price: randomNumberBetween(1, 4),
            avgRating,
            numRatings,
            photo: `https://storage.googleapis.com/firestore-corp.appspot.com/teams/team_${randomNumberBetween(1, 10)}.jpg`,
            timestamp: teamTimestamp,
        };

        data.push({
            teamData,
            ratingsData,
        });
    }

    return data;
}
