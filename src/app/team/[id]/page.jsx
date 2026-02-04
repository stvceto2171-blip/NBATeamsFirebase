import Restaurant from "@/src/components/Restaurant.jsx";
import {
    getTeamById,
    getReviewsByTeamId,
} from "@/src/lib/firebase/firestore.js";
import { getAuthenticatedAppForUser } from "@/src/lib/firebase/serverApp.js";
import { getFirestore } from "firebase/firestore";
import ReviewsList from "@/src/components/Reviews/ReviewsList.jsx";

export default async function Page(props) {
    const params = await props.params;
    const { firebaseServerApp } = await getAuthenticatedAppForUser();
    const team = await getTeamById(getFirestore(firebaseServerApp), params.id);
    const reviews = await getReviewsByTeamId(
        getFirestore(firebaseServerApp),
        params.id
    );

    return (
        <main className="main__restaurant">
            <Restaurant id={params.id} initialTeam={team}>
                <ReviewsList initialReviews={reviews} />
            </Restaurant>
        </main>
    );
}
