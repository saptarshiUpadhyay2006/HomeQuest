const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

// tried in order if one is slow or busy. the last one has a tiny free quota
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.5-flash"];
const RETRY_ON = [429, 500, 503, 504];
const BLOCKED = ["SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII", "IMAGE_SAFETY"];
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

// object so tests can stub these
const api = {
    create: async (model, body, signal) => {
        const response = await fetch(`${BASE}/${model}:generateContent`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
            body: JSON.stringify(body),
            signal
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            const message = `${model}: ${response.status} ${data.error?.message || response.statusText}`;
            throw Object.assign(new Error(message), { status: response.status });
        }
        return data;
    },

    // caller must check the url first
    download: async (url, signal) => {
        const response = await fetch(url, { signal, redirect: "error" });
        const mimeType = (response.headers.get("content-type") || "").split(";")[0];
        if (!response.ok || !/^image\/(jpeg|png|webp)$/.test(mimeType)) throw new Error(`Not a usable image: ${url}`);
        if (Number(response.headers.get("content-length")) > MAX_IMAGE_BYTES) throw new Error(`Image too large: ${url}`);
        const bytes = Buffer.from(await response.arrayBuffer());
        if (bytes.length > MAX_IMAGE_BYTES) throw new Error(`Image too large: ${url}`);
        return { mimeType, data: bytes.toString("base64") };
    }
};

const enabled = () => Boolean(process.env.GEMINI_API_KEY);

const blocked = reason => Object.assign(new Error(`Content blocked: ${reason}`), { blocked: true });

async function askJson({ system, content, properties, timeout = 15000 }) {
    const body = {
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: typeof content === "string" ? [{ text: content }] : content }],
        generationConfig: {
            responseMimeType: "application/json",
            responseJsonSchema: { type: "object", additionalProperties: false, properties, required: Object.keys(properties) },
            maxOutputTokens: 2048,
            thinkingConfig: { thinkingLevel: "minimal" }
        }
    };

    const deadline = Date.now() + 2 * timeout;
    let response;
    for (const [i, model] of MODELS.entries()) {
        try {
            response = await api.create(model, body, AbortSignal.timeout(Math.min(timeout, deadline - Date.now())));
            break;
        } catch (err) {
            const worthRetrying = err.name === "TimeoutError" || RETRY_ON.includes(err.status);
            if (!worthRetrying || i === MODELS.length - 1 || deadline - Date.now() < 1000) throw err;
            console.warn(`Trying the next model. ${err.message.slice(0, 200)}`);
        }
    }

    if (response.promptFeedback?.blockReason) throw blocked(response.promptFeedback.blockReason);
    const candidate = response.candidates?.[0];
    if (BLOCKED.includes(candidate?.finishReason)) throw blocked(candidate.finishReason);
    if (candidate?.finishReason !== "STOP") throw new Error(`Incomplete answer: ${candidate?.finishReason}`);
    return JSON.parse(candidate.content.parts.filter(part => !part.thought).map(part => part.text || "").join(""));
}

module.exports = { MODELS, api, enabled, askJson };
