function toggleMenu() {
    const menu = document.getElementById("sideMenu");
    const overlay = document.getElementById("menuOverlay");
    if (!menu || !overlay) return;
    menu.classList.toggle("open");
    overlay.classList.toggle("open");
}

function closeMenu() {
    document.getElementById("sideMenu")?.classList.remove("open");
    document.getElementById("menuOverlay")?.classList.remove("open");
}
