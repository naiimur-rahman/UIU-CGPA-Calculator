window.UIU = window.UIU || {};

UIU.utils = {
    getEl(id) {
        return document.getElementById(id);
    },

    clamp(value, min, max) {
        const n = typeof value === 'number' ? value : parseFloat(value);
        if (isNaN(n)) return min;
        return Math.min(Math.max(n, min), max);
    },

    shuffle(array) {
        return array.sort(() => Math.random() - 0.5);
    },

    showNotification(message, type = 'success') {
        const container = UIU.utils.getEl('notification-container');
        if (!container) return;
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        let icon;
        switch (type) {
            case 'error': icon = 'alert-circle'; break;
            case 'info': icon = 'info'; break;
            case 'warning': icon = 'alert-triangle'; break;
            default: icon = 'check-circle';
        }
        notification.innerHTML = `<i data-lucide="${icon}" class="w-5 h-5"></i><span>${message}</span>`;
        container.appendChild(notification);
        if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
            lucide.createIcons();
        }
        setTimeout(() => notification.classList.add('show'), 10);
        setTimeout(() => {
            notification.classList.remove('show');
            notification.addEventListener('transitionend', () => notification.remove());
        }, 3000);
    }
};

UIU.theme = {
    init() {
        const { getEl } = UIU.utils;
        const body = document.body;
        const themeToggle = getEl('theme-toggle-checkbox');
        const themeIcon = getEl('theme-icon');

        const updateTheme = (isDark) => {
            body.setAttribute('data-theme', isDark ? 'dark' : 'light');
            if (themeToggle) themeToggle.checked = isDark;
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            const iconHtml = isDark
                ? '<i data-lucide="moon" class="w-5 h-5 text-blue-300"></i>'
                : '<i data-lucide="sun" class="w-5 h-5 text-yellow-500"></i>';
            if (themeIcon) themeIcon.innerHTML = iconHtml;
            if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
                lucide.createIcons();
            }
        };

        if (themeToggle) {
            themeToggle.addEventListener('change', () => updateTheme(themeToggle.checked));
        }

        const savedTheme = localStorage.getItem('theme');
        updateTheme(savedTheme === 'dark');
    }
};

UIU.tabs = {
    init() {
        // --- Tab Switching Logic with Animation --- //
        const
            cgpaTabBtn = document.getElementById('cgpa-tab-btn');
        const 
            courseGradeTabBtn = document.getElementById('course-grade-tab-btn');
        const
            creditTabBtn = document.getElementById('credit-tab-btn');
        const 
            gradingPolicyTabBtn = document.getElementById('grading-policy-tab-btn');
        
        const 
            cgpaCalculatorTab = document.getElementById('cgpa-calculator-tab');
        const 
            courseGradeTab = document.getElementById('course-grade-tab');
        const
            creditTab = document.getElementById('credit-tab');
        const 
            gradingPolicyTab = document.getElementById('grading-policy-tab');
        
        const 
            allTabs = [cgpaCalculatorTab, courseGradeTab, creditTab, gradingPolicyTab];
        const 
            allTabBtns = [cgpaTabBtn, courseGradeTabBtn, creditTabBtn, gradingPolicyTabBtn];
        
        const 
            switchTab = (tabToShow, btnToActivate) => {
            // First, set all tabs to inactive and add exiting animation
            allTabs.forEach(tab => {
                if (tab.classList.contains('active')) {
                    tab.classList.add('exiting');
                    tab.classList.remove('active');
                    setTimeout(() => {
                        tab.classList.remove('exiting');
                        tab.style.display = 'none';
                    }, 300);
                } else {
                    tab.style.display = 'none';
                }
            });
        
            // Update tab buttons
            allTabBtns.forEach(btn => {
                btn.classList.remove('text-indigo-600', 'dark:text-indigo-400', 'border-indigo-500');
                btn.classList.add('text-gray-500', 'dark:text-gray-400', 'border-transparent');
            });
        
            // Show the new tab with animation
            setTimeout(() => {
                tabToShow.style.display = 'block';
                setTimeout(() => {
                    tabToShow.classList.add('active');
                }, 10);
            }, 300);
        
            btnToActivate.classList.add('text-indigo-600', 'dark:text-indigo-400', 'border-indigo-500');
            btnToActivate.classList.remove('text-gray-500', 'dark:text-gray-400', 'border-transparent');
        };
        
        cgpaTabBtn.addEventListener('click', () => 
            switchTab(cgpaCalculatorTab, cgpaTabBtn));
        courseGradeTabBtn.addEventListener('click', () => 
            switchTab(courseGradeTab, courseGradeTabBtn));
        creditTabBtn.addEventListener('click', () => 
            switchTab(creditTab, creditTabBtn));
        gradingPolicyTabBtn.addEventListener('click', () => 
            switchTab(gradingPolicyTab, gradingPolicyTabBtn));
    }
};
