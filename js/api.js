const API_BASE = "https://kuro-market-backend.onrender.com/api";

async function apiRequest(path, options = {}) {
    const {
        telegramAuth = "header",
        ...fetchOptions
    } = options;

    const initData = window.Telegram?.WebApp?.initData;

    if (telegramAuth !== "none" && !initData) {
        throw new Error("Откройте приложение через Telegram");
    }

    const headers = { ...(fetchOptions.headers || {}) };
    let body = fetchOptions.body;

    if (telegramAuth === "body") {
        let data = typeof body === "string"
            ? JSON.parse(body)
            : (body || {});

        body = JSON.stringify({ ...data, initData });

        if (!headers["Content-Type"]) {
            headers["Content-Type"] = "application/json";
        }
    } else if (telegramAuth === "header") {
        headers["X-Telegram-Init-Data"] = initData;
    }

    const response = await fetch(`${API_BASE}${path}`, {
        ...fetchOptions,
        headers,
        body
    });

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("Сервер вернул некорректный ответ");
    }

    if (!response.ok) {
        throw new Error(result.error || "Ошибка запроса");
    }

    return result;
}
