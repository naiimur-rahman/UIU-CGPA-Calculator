document.addEventListener('DOMContentLoaded', () => {
    UIU.uiStyle.init();
    UIU.theme.init();
    UIU.tabs.init();
    UIU.cgpaCalculator.init();
    UIU.courseGrade.init();
    UIU.creditCalculator.init();
    UIU.games.init();

    if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
    }
});
