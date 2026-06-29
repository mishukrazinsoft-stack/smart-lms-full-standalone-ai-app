const env = require("../config/env");
const ApiError = require("../utils/apiError");

async function callOllama(prompt, options = {}) {
  const model = options.model || env.ollamaModel;
  const url = `${env.ollamaBaseUrl.replace(/\/$/, "")}/api/generate`;

  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
        options: {
          temperature: options.temperature ?? 0.3,
          num_predict: options.maxTokens ?? 900
        }
      })
    });
  } catch (error) {
    throw new ApiError(
      503,
      "Local AI service is not reachable. Make sure Ollama is running and the model is pulled.",
      { error: error.message }
    );
  }

  if (!response.ok) {
    const body = await response.text();
    throw new ApiError(503, "Local AI service returned an error.", {
      status: response.status,
      body
    });
  }

  const data = await response.json();

  return {
    provider: "ollama",
    model,
    text: data.response || "",
    raw: data
  };
}

async function generateAiText(prompt, options = {}) {
  if (env.aiProvider !== "ollama") {
    throw new ApiError(500, "Only local Ollama provider is configured in this starter project.");
  }

  return callOllama(prompt, options);
}

module.exports = {
  generateAiText
};
