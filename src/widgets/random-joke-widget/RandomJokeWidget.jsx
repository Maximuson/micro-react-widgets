import React, { useState, use, Suspense, useEffect } from "react";

// Global promise cache for server-side joke fetching
let serverJokePromise = null;

function getServerJoke(id) {
  if (!serverJokePromise) {
    serverJokePromise = fetch(
      `https://official-joke-api.appspot.com/jokes/${id}`
    )
      .then((res) => res.json())
      .catch(() => ({
        setup: "Why did the chicken cross the road?",
        punchline: "To get to the other side!",
      }));
  }
  return serverJokePromise;
}

// Component that uses the server-fetched joke
function JokeContent() {
  // Get server joke during SSR, use for initial state
  const joke = use(getServerJoke(15));
  const [setup, setSetup] = useState(joke.setup);
  const [punchline, setPunchline] = useState(joke.punchline);
  const [isLoading, setIsLoading] = useState(false);

  // Function to fetch a new joke on button click
  const fetchNewJoke = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        "https://official-joke-api.appspot.com/random_joke"
      );
      const newJoke = await response.json();
      setSetup(newJoke.setup);
      setPunchline(newJoke.punchline);
    } catch (error) {
      console.error("Failed to fetch new joke:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="border p-3">
      <h3>Random Joke Widget </h3>
      <div style={{ marginBottom: "15px" }}>
        <p>
          <strong>Setup:</strong> {setup}
        </p>
        <p>
          <strong>Punchline:</strong> {punchline}
        </p>
      </div>
      <button
        onClick={fetchNewJoke}
        disabled={isLoading}
        className="px-3 py-1 bg-blue-500 text-white rounded disabled:opacity-50"
      >
        {isLoading ? "Loading..." : "Get New Joke"}
      </button>
    </div>
  );
}

export default function RandomJokeWidget() {
  return (
    <Suspense
      fallback={
        <div className="border p-3">
          <h3>Random Joke Widget</h3>
          <p>Loading joke...</p>
        </div>
      }
    >
      <JokeContent />
    </Suspense>
  );
}
