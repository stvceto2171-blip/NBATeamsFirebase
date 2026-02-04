// Import helper function that generates mock team and review data for testing or demo purposes
import { generateFakeTeamsAndReviews } from "@/src/lib/fakeTeams.js";

// Import necessary Firestore functions from Firebase SDK
import {
  collection,      // Reference a Firestore collection
  onSnapshot,      // Real-time listener for query/document updates
  query,           // Build a Firestore query
  getDocs,         // Fetch query results once
  doc,             // Reference a specific Firestore document
  getDoc,          // Fetch a single document by reference
  updateDoc,       // Update fields in a document
  orderBy,         // Sort query results
  Timestamp,       // Firestore timestamp object
  runTransaction,  // Perform atomic read-write operations safely
  where,           // Apply conditional filters to queries
  addDoc,          // Add a new document to a collection
} from "firebase/firestore";

// Import the shared Firestore database instance from the Firebase client
import { db } from "@/src/lib/firebase/clientApp";

/**
 * Updates the photo URL reference for a team document in Firestore.
 * @param {string} teamId - The team’s Firestore document ID.
 * @param {string} publicImageUrl - The public image URL to store.
 */
export async function updateTeamImageReference(teamId, publicImageUrl) {
  // Get a reference to the specific team document
  const teamRef = doc(collection(db, "teams"), teamId);

  // Update the document’s photo field with the new image URL
  if (teamRef) {
    await updateDoc(teamRef, { photo: publicImageUrl });
  }
}

/**
 * Internal helper for Firestore transaction that updates team rating statistics.
 * Calculates and updates new averages after a review is added.
 */
const updateWithRating = async (transaction, docRef, newRatingDocument, review) => {
  // Read the current team document inside a transaction
  const team = await transaction.get(docRef);
  const data = team.data();

  // Compute updated rating statistics
  const newNumRatings = data?.numRatings ? data.numRatings + 1 : 1;
  const newSumRating = (data?.sumRating || 0) + Number(review.rating);
  const newAverage = newSumRating / newNumRatings;

  // Update team’s aggregate rating data
  transaction.update(docRef, {
    numRatings: newNumRatings,
    sumRating: newSumRating,
    avgRating: newAverage,
  });

  // Add the new review under the team’s “ratings” subcollection
  transaction.set(newRatingDocument, {
    ...review,
    timestamp: Timestamp.fromDate(new Date()), // Use a server-friendly timestamp
  });
};

/**
 * Adds a new review document and updates the team’s rating statistics atomically.
 */
export async function addReviewToTeam(db, teamId, review) {
  if (!teamId) {
    throw new Error("No team ID has been provided.");
  }

  if (!review) {
    throw new Error("A valid review has not been provided.");
  }

  try {
    // Get a reference to the team document
    const docRef = doc(collection(db, "teams"), teamId);

    // Prepare a new review document reference within the ratings subcollection
    const newRatingDocument = doc(collection(db, `teams/${teamId}/ratings`));

    // Run Firestore transaction to update both team and review atomically
    await runTransaction(db, (transaction) =>
      updateWithRating(transaction, docRef, newRatingDocument, review)
    );
  } catch (error) {
    console.error("There was an error adding the rating to the team", error);
    throw error;
  }
}

/**
 * Helper function that applies filtering and sorting to a Firestore team query.
 */
function applyQueryFilters(q, { category, city, price, sort }) {
  // Filter by category (Conference), if specified
  if (category) {
    q = query(q, where("category", "==", category));
  }

  // Filter by city, if specified
  if (city) {
    q = query(q, where("city", "==", city));
  }

  // Filter by price level (represented by string length of price symbols like "$$")
  if (price) {
    q = query(q, where("price", "==", price.length));
  }

  // Sort results based on user’s selected sort option
  if (sort === "Rating" || !sort) {
    q = query(q, orderBy("avgRating", "desc"));
  } else if (sort === "Review") {
    q = query(q, orderBy("numRatings", "desc"));
  }

  return q;
}

/**
 * Retrieves a list of teams from Firestore, optionally filtered/sorted.
 * Converts Firestore timestamps into plain Date objects.
 */
export async function getTeams(db = db, filters = {}) {
  let q = query(collection(db, "teams"));
  q = applyQueryFilters(q, filters);

  const results = await getDocs(q);

  // Map Firestore documents into plain JavaScript objects
  return results.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    timestamp: doc.data().timestamp.toDate(), // Convert Firestore timestamp
  }));
}

/**
 * Sets up a real-time listener for the teams collection.
 * Calls the provided callback whenever data changes.
 */
export function getTeamsSnapshot(cb, filters = {}) {
  if (typeof cb !== "function") {
    console.log("Error: The callback parameter is not a function");
    return;
  }

  let q = query(collection(db, "teams"));
  q = applyQueryFilters(q, filters);

  // Listen to snapshot changes in real-time
  return onSnapshot(q, (querySnapshot) => {
    const results = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().timestamp.toDate(),
    }));

    cb(results);
  });
}

/**
 * Fetch a single team document by its Firestore ID.
 */
export async function getTeamById(db, teamId) {
  if (!teamId) {
    console.log("Error: Invalid ID received: ", teamId);
    return;
  }

  const docRef = doc(db, "teams", teamId);
  const docSnap = await getDoc(docRef);

  return {
    ...docSnap.data(),
    timestamp: docSnap.data().timestamp.toDate(),
  };
}

/**
 * Real-time listener for updates to a single team document.
 */
export function getTeamSnapshotById(teamId, cb) {
  if (!teamId) {
    console.log("Error: Invalid ID received: ", teamId);
    return;
  }

  if (typeof cb !== "function") {
    console.log("Error: The callback parameter is not a function");
    return;
  }

  const docRef = doc(db, "teams", teamId);
  return onSnapshot(docRef, (docSnap) => {
    cb({
      ...docSnap.data(),
      timestamp: docSnap.data().timestamp.toDate(),
    });
  });
}

/**
 * Fetch all reviews for a specific team, ordered by most recent first.
 */
export async function getReviewsByTeamId(db, teamId) {
  if (!teamId) {
    console.log("Error: Invalid teamId received: ", teamId);
    return;
  }

  const q = query(
    collection(db, "teams", teamId, "ratings"),
    orderBy("timestamp", "desc")
  );

  const results = await getDocs(q);

  return results.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    timestamp: doc.data().timestamp.toDate(),
  }));
}

/**
 * Real-time listener for reviews on a specific team.
 * Updates the provided callback whenever reviews change.
 */
export function getReviewsSnapshotByTeamId(teamId, cb) {
  if (!teamId) {
    console.log("Error: Invalid teamId received: ", teamId);
    return;
  }

  const q = query(
    collection(db, "teams", teamId, "ratings"),
    orderBy("timestamp", "desc")
  );

  // Subscribe to real-time updates on this team’s reviews
  return onSnapshot(q, (querySnapshot) => {
    const results = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().timestamp.toDate(),
    }));
    cb(results);
  });
}

/**
 * Seeds the Firestore database with fake team and review data.
 * Useful for testing and demo environments.
 */
export async function addFakeTeamsAndReviews() {
  // Generate fake team and review data
  const data = await generateFakeTeamsAndReviews();

  for (const { teamData, ratingsData } of data) {
    try {
      // Add each fake team to Firestore
      const docRef = await addDoc(collection(db, "teams"), teamData);

      // Add each associated review under the team’s “ratings” subcollection
      for (const ratingData of ratingsData) {
        await addDoc(collection(db, "teams", docRef.id, "ratings"), ratingData);
      }
    } catch (e) {
      console.log("There was an error adding the document");
      console.error("Error adding document: ", e);
    }
  }
}
