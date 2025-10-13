"use client"; // Marks this component for client-side rendering in Next.js.
import React, { useEffect } from "react"; // Imports React and the useEffect hook for side effects.
import Link from "next/link"; // Imports the Next.js Link component for client-side navigation.
import { // Starts a block import for Firebase authentication functions.
  signInWithGoogle, // Function to sign in the user using Google OAuth.
  signOut, // Function to sign out the current user.
  onIdTokenChanged, // Firebase listener for changes in the user's authentication token/state.
} from "@/src/lib/firebase/auth.js"; // Specifies the path to the custom Firebase authentication utility file.
import { addFakeRestaurantsAndReviews } from "@/src/lib/firebase/firestore.js"; // Imports function to seed Firestore with sample data.
import { setCookie, deleteCookie } from "cookies-next"; // Imports utilities for managing cookies from a third-party library.

function useUserSession(initialUser) { // Defines a custom hook to manage the user session state.
  useEffect(() => { // Runs side effects when the component mounts or dependencies change.
    return onIdTokenChanged(async (user) => { // Sets up the Firebase Auth state listener and returns a cleanup function.
      if (user) { // Checks if a user is currently logged in.
        const idToken = await user.getIdToken(); // Fetches the latest Firebase ID token.
        await setCookie("__session", idToken); // Sets the ID token as a session cookie for server-side validation.
      } else { // Executes if the user is signed out.
        await deleteCookie("__session"); // Deletes the session cookie.
      }
      if (initialUser?.uid === user?.uid) { // Compares the initial server-side user ID with the current client-side user ID.
        return; // If the user hasn't changed (e.g., token refresh), stop here.
      }
      window.location.reload(); // Forces a full page reload to trigger a new Server-Side Render (SSR) with the updated cookie.
    }); // Closes the onIdTokenChanged callback.
  }, [initialUser]); // The effect re-runs only if the initialUser prop changes.

  return initialUser; // Returns the current user object (provided initially by the server).
} // Closes the useUserSession hook.

export default function Header({ initialUser }) { // Defines the main Header component, receiving user data from SSR.
  const user = useUserSession(initialUser); // Calls the custom hook to manage and update the user session.

  const handleSignOut = (event) => { // Defines the function to handle user sign out.
    event.preventDefault(); // Prevents the default anchor tag action (page reload).
    signOut(); // Calls the Firebase sign out utility function.
  }; // Closes handleSignOut.

  const handleSignIn = (event) => { // Defines the function to handle user sign in.
    event.preventDefault(); // Prevents the default anchor tag action (page reload).
    signInWithGoogle(); // Calls the Firebase sign in utility function.
  }; // Closes handleSignIn.

  return ( // Starts the JSX return block for the component rendering.
    <header> // Main header element.
      <Link href="/" className="logo"> // Next.js Link for the application logo/home button.
        <img src="/friendly-eats.svg" alt="FriendlyEats" /> // Logo image.
        Friendly Eats // Logo text.
      </Link> // Closes the Link component.
      {user ? ( // Conditional rendering: Check if a user is logged in.
        <> // Fragment for multiple elements.
          <div className="profile"> // Container for the user profile area.
            <p> // Paragraph containing the profile display.
              <img // User profile image.
                className="profileImage" // Class for styling the image.
                src={user.photoURL || "/profile.svg"} // Uses user photo URL or a default image.
                alt={user.email} // Alternative text using the user's email.
              /> // Closes the image tag.
              {user.displayName} // Displays the user's name.
            </p> // Closes the paragraph.

            <div className="menu"> // Dropdown menu container.
              ... // Placeholder content (likely CSS-driven hover/dropdown).
              <ul> // List for menu items.
                <li>{user.displayName}</li> // Displays the user's name as a static menu item.

                <li> // List item for adding sample data.
                  <a href="#" onClick={addFakeRestaurantsAndReviews}> // Anchor tag that triggers the function to add sample data.
                    Add sample restaurants // Link text.
                  </a> // Closes anchor tag.
                </li> // Closes list item.

                <li> // List item for sign out.
                  <a href="#" onClick={handleSignOut}> // Anchor tag that triggers the sign out function.
                    Sign Out // Link text.
                  </a> // Closes anchor tag.
                </li> // Closes list item.
              </ul> // Closes the menu list.
            </div> // Closes the menu div.
          </div> // Closes the profile div.
        </> // Closes the fragment.
      ) : ( // If the user is NOT logged in.
        <div className="profile"> // Container for the sign-in link.
          <a href="#" onClick={handleSignIn}> // Anchor tag that triggers the Google sign-in function.
            <img src="/profile.svg" alt="A placeholder user image" /> // Default profile image for the sign-in prompt.
            Sign In with Google // Sign-in link text.
          </a> // Closes anchor tag.
        </div> // Closes the profile div.
      )} // Closes the conditional rendering block.
    </header> // Closes the header element.
  ); // Closes the JSX return.
} // Closes the Header function component.
