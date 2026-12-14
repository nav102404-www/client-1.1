(function () {
    try {
        var savedTheme = localStorage.getItem('blotter-theme');
        if (savedTheme === 'dark' || savedTheme === 'light') {
            document.documentElement.setAttribute('data-theme', savedTheme);
        }
        if (localStorage.getItem('blotter-privacy-mask') === 'on') {
            document.documentElement.setAttribute('data-privacy-mask', 'on');
        }
    } catch (e) {
        // Storage unavailable
    }
})();
