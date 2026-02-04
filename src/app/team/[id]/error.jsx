"use client";

import React from "react";

export default function Error({ error, reset }) {
    return (
        <html>
            <body>
                <main className="error">
                    <img src="/error.svg" alt="Error" />
                    <h2>We can't find that team!</h2>
                    <p>Please try again or select a different team.</p>
                </main>
            </body>
        </html>
    );
}
