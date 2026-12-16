const AppRouter = {
    current: null,
    screens: {},
    homeHTML: null,

    init() {
        const app = document.getElementById("app");
        if (app) this.homeHTML = app.innerHTML;
    },

    home() {
        const app = document.getElementById("app");
        if (!app || this.homeHTML === null) return;
        app.innerHTML = this.homeHTML;
        this.current = "home";
    },

    register(name, render) {
        this.screens[name] = render;
    },

    navigate(name, data = {}) {
        const screen = this.screens[name];
        if (!screen) {
            console.error("Экран не найден:", name);
            return;
        }

        const app = document.getElementById("app");
        if (!app) return;

        this.current = name;
        app.innerHTML = screen(data);
        window.scrollTo(0, 0);
    }
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => AppRouter.init());
} else {
    AppRouter.init();
}
