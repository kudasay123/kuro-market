const API_BASE = "https://kuro-market-backend.onrender.com/api";
const API_REQUEST_TIMEOUT_MS = 20000;

async function apiRequest(path, options = {}) {
    const {
        telegramAuth = "header",
        timeoutMs = API_REQUEST_TIMEOUT_MS,
        signal: externalSignal,
        ...fetchOptions
    } = options;

    const initData = window.Telegram?.WebApp?.initData;
    if (telegramAuth !== "none" && !initData) {
        throw new Error("Откройте приложение через Telegram");
    }

    const headers = { ...(fetchOptions.headers || {}) };
    let body = fetchOptions.body;

    if (telegramAuth === "body") {
        let data;
        try {
            data = typeof body === "string" ? JSON.parse(body) : (body || {});
        } catch {
            throw new Error("Не удалось подготовить данные запроса");
        }
        body = JSON.stringify({ ...data, initData });
        if (!Object.keys(headers).some(key => key.toLowerCase() === "content-type")) {
            headers["Content-Type"] = "application/json";
        }
    } else if (telegramAuth === "header") {
        headers["X-Telegram-Init-Data"] = initData;
    }

    const controller = new AbortController();
    let timedOut = false;
    let timer = null;
    const abortFromCaller = () => controller.abort();
    if (externalSignal?.aborted) controller.abort();
    else externalSignal?.addEventListener("abort", abortFromCaller, { once: true });

    if (Number.isFinite(timeoutMs) && timeoutMs > 0) {
        timer = setTimeout(() => {
            timedOut = true;
            controller.abort();
        }, timeoutMs);
    }

    try {
        const response = await fetch(`${API_BASE}${path}`, {
            ...fetchOptions,
            headers,
            body,
            signal: controller.signal
        });

        let result;
        try {
            result = await response.json();
        } catch {
            throw new Error("Сервер вернул некорректный ответ");
        }

        if (!response.ok) {
            const message = typeof result?.error === "string" && result.error.trim()
                ? result.error.trim()
                : `Ошибка запроса (${response.status})`;
            throw new Error(message);
        }

        return result;
    } catch (error) {
        if (timedOut) throw new Error("Сервер долго не отвечает. Проверь соединение и повтори попытку.");
        if (externalSignal?.aborted) throw new Error("Запрос отменён.");
        if (error instanceof TypeError) throw new Error("Не удалось связаться с сервером. Проверь интернет и попробуй снова.");
        throw error;
    } finally {
        if (timer !== null) clearTimeout(timer);
        externalSignal?.removeEventListener("abort", abortFromCaller);
    }
}
