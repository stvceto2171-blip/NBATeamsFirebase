import "@/src/app/styles.css"; // Imports the global CSS styles for the application.
import Header from "@/src/components/Header.jsx"; // Imports the client-side Header component.
import { getAuthenticatedAppForUser } from "@/src/lib/firebase/serverApp"; // Imports the server utility to get the authenticated user.
// Force next.js to treat this route as server-side rendered
// Without this line, during the build process, next.js will treat this route as static and build a static HTML file for it
export const dynamic = "force-dynamic"; // Ensures this Server Component runs dynamically on every request (necessary due to cookie dependency).

export const metadata = { // Defines the metadata object for the page (used for SEO).
  title: "FriendlyEats", // Sets the page title shown in the browser tab.
  description: // Sets the page description for search engines.
    "FriendlyEats is a restaurant review website built with Next.js and Firebase.", // The description content.
};

export default async function RootLayout({ children }) { // Defines the main asynchronous RootLayout Server Component, taking page content as children.
  const { currentUser } = await getAuthenticatedAppForUser(); // Calls the server utility to authenticate and retrieve the current user based on the request cookie.
  return ( // Starts the JSX return block for the page structure.
    <html lang="en"> // Defines the HTML root element with the language set to English.
      <body> // Defines the body of the page.
        <Header initialUser={currentUser?.toJSON()} /> // Renders the client-side Header, passing the server-resolved user object (serialized with toJSON()).

        <main>{children}</main> // Renders the content of the current page (`children`) inside the main semantic tag.
      </body> // Closes the body tag.
    </html> // Closes the HTML tag.
  ); // Closes the JSX return.
} // Closes the RootLayout function.
