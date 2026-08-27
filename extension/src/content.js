console.log("🚀 Chat Assistant is running on WhatsApp!");

let activeInput = null;

function trackActiveInput() {
  document.addEventListener(
    "focusin",
    (event) => {
      const element = event.target;

      if (
        element &&
        element.getAttribute("contenteditable") === "true"
      ) {
        activeInput = element;

        console.log("Chat input detected:", activeInput);
      }
    },
    true
  );
}

trackActiveInput();

function getInput() {
  return activeInput;
}

function insertTextIntoInput(text) {
  const input = getInput();

  if (!input) {
    return {
      success: false,
      message: "No WhatsApp message input found.",
    };
  }

  input.focus();

  // Select all existing text
  const selection = window.getSelection();
  const range = document.createRange();

  range.selectNodeContents(input);

  selection.removeAllRanges();
  selection.addRange(range);

  // Delete existing text
  document.execCommand("delete", false);

  // Insert new text like user input
  document.execCommand("insertText", false, text);

  // Trigger input event
  input.dispatchEvent(
    new InputEvent("input", {
      bubbles: true,
      inputType: "insertText",
      data: text,
    })
  );

  return {
    success: true,
    message: "Text inserted successfully!",
  };
}

chrome.runtime.onMessage.addListener(
  (message, sender, sendResponse) => {
    if (message.type === "TEST_CONNECTION") {
      sendResponse({
        message: "Successfully connected to WhatsApp Web! 🎉",
      });
    }

    if (message.type === "GET_INPUT_INFO") {
      const input = getInput();

      if (!input) {
        sendResponse({
          found: false,
          message: "No WhatsApp message input found. Click inside the WhatsApp message box first.",
        });

        return;
      }

      sendResponse({
        found: true,
        text: input.innerText || "",
      });
    }

    if (message.type === "INSERT_TEXT") {
      const result = insertTextIntoInput(message.text);

      sendResponse(result);
    }
  }
);