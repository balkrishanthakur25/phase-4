const API_KEY = "AIzaSyBJ6QjNvUlM95CeAEDGQCvP1S5xuYNoknE";
const API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent";

const tools = {
  ask: {
    title: "Ask Me Anything",
    description: "Ask any question",
    prompt: (text) => `Answer clearly:\n${text}`
  },
  summarize: {
    title: "Quick Summarizer",
    description: "Summarize text",
    prompt: (text) => `Summarize in short:\n${text}`
  },
  ideas: {
    title: "Idea Generator",
    description: "Generate ideas",
    prompt: (text) => `Give useful ideas:\n${text}`
  },
  definition: {
    title: "Definition Finder",
    description: "Find definitions",
    prompt: (text) => `Define the term:\n${text}`
  }
};

let toolName = "ask";
const chats = {
  ask: [],
  summarize: [],
  ideas: [],
  definition: []
};

const historyDiv = document.getElementById("history");
const input = document.getElementById("input");
const title = document.getElementById("title");
const description = document.getElementById("description");
const tabs = document.querySelectorAll(".tab");
const form = document.getElementById("composer-form");

function updateHeader() {
  title.textContent = tools[toolName].title;
  description.textContent = tools[toolName].description;

  tabs.forEach((button) => {
    button.classList.toggle("active", button.dataset.tool === toolName);
  });
}

function render() {
  historyDiv.innerHTML = "";

  chats[toolName].forEach((msg) => {
    const div = document.createElement("div");
    div.className = `message ${msg.role}`;
    div.textContent = msg.text;
    historyDiv.appendChild(div);
  });

  historyDiv.scrollTop = historyDiv.scrollHeight;
}

function addMessage(text, role) {
  chats[toolName].push({ text, role });
  render();
}

function updateMessage(index, text) {
  if (!chats[toolName][index]) return;
  chats[toolName][index].text = text;
  render();
}

async function askAI(text) {
  if (!API_KEY) {
    throw new Error("Missing API key.");
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": API_KEY
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text }]
        }
      ]
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    const message =
  
      errorData?.error?.message ||
      `Request failed with status ${response.status}.`;
    throw new Error(message);
  }

  const data = await response.json();
  console.log(data)
  const parts = data.candidates?.[0]?.content?.parts || [];
  const result = parts
    .map((part) => part.text)
    .join("");

  return result || "No response received.";
}

async function send() {
  const text = input.value.trim();
  if (!text) 
    return window.alert("Please enter a message.");

  addMessage(text, "user");
  input.value = "";

  const prompt = tools[toolName].prompt(text);
  addMessage("Thinking...", "ai");
  const thinkingIndex = chats[toolName].length - 1;

  try {
    const reply = await askAI(prompt);
    updateMessage(thinkingIndex, reply);
  } catch (error) {
    updateMessage(thinkingIndex, error.message || "Something went wrong. Please try again.");
  }
}

tabs.forEach((button) => {
  button.onclick = () => {
    toolName = button.dataset.tool;
    updateHeader();
    render();
  };
});

form.onsubmit = (event) => {
  event.preventDefault();
  send();
};

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    send();
  }
});

updateHeader();
render();
