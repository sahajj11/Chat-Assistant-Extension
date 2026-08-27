import { useState } from "react";

function App() {
  const [response, setResponse] = useState("");
  const [suggestion, setSuggestion] = useState("");

  const sendMessageToContentScript = async (message) => {
    const tabs = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    const activeTab = tabs[0];

    return new Promise((resolve) => {
      chrome.tabs.sendMessage(
        activeTab.id,
        message,
        (response) => {
          if (chrome.runtime.lastError) {
            resolve({
              error: "Could not connect to WhatsApp Web.",
            });

            return;
          }

          resolve(response);
        }
      );
    });
  };

  const handleImproveText = async () => {
  setResponse("");
  setSuggestion("");

  const result = await sendMessageToContentScript({
    type: "GET_INPUT_INFO",
  });

  if (!result?.found) {
    setResponse(
      result?.message ||
        result?.error ||
        "No input found."
    );
    return;
  }

  if (!result.text.trim()) {
    setResponse("Please type a message first.");
    return;
  }

  try {
    setResponse("Improving your message...");

    const response = await fetch(
      "http://localhost:5000/api/ai/improve",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: result.text,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Failed to improve text"
      );
    }

    setSuggestion(data.data.improvedText);
    setResponse("");
  } catch (error) {
    console.error(error);

    setResponse(
      error.message ||
        "Something went wrong while improving text."
    );
  }
};

  const handleInsertText = async () => {
    const result = await sendMessageToContentScript({
      type: "INSERT_TEXT",
      text: suggestion,
    });

    setResponse(result?.message || result?.error);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>✨ Chat Assistant</h1>

      <p>Improve your messages with AI.</p>

      <button onClick={handleImproveText}>
        ✨ Improve Text
      </button>

      {suggestion && (
        <div
          style={{
            marginTop: "20px",
            padding: "15px",
            border: "1px solid #ccc",
            borderRadius: "8px",
          }}
        >
          <h3>AI Suggestion</h3>

          <p>{suggestion}</p>

          <button onClick={handleInsertText}>
            Use this response
          </button>
        </div>
      )}

      {response && (
        <p style={{ marginTop: "20px" }}>
          {response}
        </p>
      )}
    </div>
  );
}

export default App;