// enforces that this code can only be called on the server
// https://nextjs.org/docs/app/building-your-application/rendering/composition-patterns#keeping-server-only-code-out-of-the-client-environment
import "server-only"; // Next.js directive: explicitly marks this file as server-only, preventing client bundle inclusion.

import { cookies } from "next/headers"; // Imports the function to access request cookies on the server.
import { initializeServerApp, initializeApp } from "firebase/app"; // Imports Firebase core initialization functions, including the server-specific one.

import { getAuth } from "firebase/auth"; // Imports the function to get the Firebase Auth instance.

// Returns an authenticated client SDK instance for use in Server Side Rendering
// and Static Site Generation
export async function getAuthenticatedAppForUser() { // Defines an async function to retrieve an authenticated Firebase App instance.
  const authIdToken = (await cookies()).get("__session")?.value; // Retrieves the Firebase ID token from the "__session" cookie set by the client.

  // Firebase Server App is a new feature in the JS SDK that allows you to
  // instantiate the SDK with credentials retrieved from the client & has
  // other affordances for use in server environments.
  const firebaseServerApp = initializeServerApp( // Initializes a special, temporary Firebase App instance for the server request.
    // https://github.com/firebase/firebase-js-sdk/issues/8863#issuecomment-2751401913
    initializeApp(), // Uses the standard, unauthenticated client configuration to bootstrap the server app.
    { // Passes the configuration object to authenticate the server app instance.
      authIdToken, // Authenticates the app instance using the ID token retrieved from the cookie.
    } // Closes the configuration object for initializeServerApp.
  ); // Closes the initializeServerApp function call.

  const auth = getAuth(firebaseServerApp); // Gets the Firebase Auth service instance for the server-side app.
  await auth.authStateReady(); // Waits for the Auth service to finish resolving the user state based on the ID token.

  return { firebaseServerApp, currentUser: auth.currentUser }; // Returns the authenticated server app and the resolved user object.
} // Closes the function definition.
