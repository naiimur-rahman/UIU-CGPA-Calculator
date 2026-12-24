window.UIU = window.UIU || {};

UIU.cgpaCalculator = {
    init() {
        const { getEl, showNotification } = UIU.utils;

        // Calculator Elements
        const 
            currentCgpaInput = getEl('current-cgpa');
        const 
            completedCreditsInput = getEl('completed-credits');
        const 
            completedEarnedCreditsInput = getEl('completed-earned-credits');
        const 
            addCourseForm = getEl('add-course-form');
        const 
            courseCreditEl = getEl('course-credit');
        const
            courseGradeEl = getEl('course-grade');
        const 
            addRetakeForm = getEl('add-retake-form');
        const
            retakeCreditEl = getEl('retake-credit');
        const
            retakeOldGradeEl = getEl('retake-old-grade');
        const
            retakeNewGradeEl = getEl('retake-new-grade');
        const 
            courseListContainer = getEl('course-list-container');
        const 
            calculateBtn = getEl('calculate-cgpa');
        const 
            resetBtn = getEl('reset-all');
        const 
            cgpaErrorEl = getEl('cgpa-error');
        const
            attemptedCreditsErrorEl = getEl('attempted-credits-error');
        const 
            earnedCreditsErrorEl = getEl('earned-credits-error');
        const
            calcErrorEl = getEl('calc-error');
        const
            creditsErrorEl = getEl('credits-error');
        const 
            errorPlaceholders = document.querySelectorAll('.error-placeholder');
        const 
            resultCards = { 
            good: getEl('result-good'), mid: getEl('result-mid'), low: getEl('result-low') 
        };
        const
            allResultCards = document.querySelectorAll('.result-card');
        
        // --- State (Calculator) --- //
        let 
            courses = [];
        let 
            calculationCache = { 
            finalCgpa: 0, totalGpaCredits: 0, currentTotalPoints: 0, totalCompletedCredits: 0 
        };
        
        // --- Calculator-Specific Functions --- //
        const
            saveState = () => {
            const 
                state = {
                courses,
                currentCgpa: currentCgpaInput.value,
                completedCredits: completedCreditsInput.value,
                completedEarnedCredits: completedEarnedCreditsInput.value
            };
            localStorage.setItem('cgpaCalculatorState', JSON.stringify(state));
        };
        
        const 
            loadState = () => {
            const 
                savedState = localStorage.getItem('cgpaCalculatorState');
            if (savedState) {
                const {
                    courses: savedCourses, 
                    currentCgpa, 
                    completedCredits,
                    completedEarnedCredits 
                } = JSON.parse(savedState);
                courses = savedCourses || [];
                currentCgpaInput.value = currentCgpa || '';
                completedCreditsInput.value = completedCredits || '';
                completedEarnedCreditsInput.value = completedEarnedCredits || '';
                renderCourses();
            }
        };
        
        const 
            animateValue = (el, endValue, isFloat = true) => {
            let
                startValue = 0;
            const 
                duration = 1000;
            const 
                startTime = performance.now();
            function 
                step(currentTime) {
                const 
                    elapsedTime = currentTime - startTime;
                const
                    progress = Math.min(elapsedTime / duration, 1);
                const
                    easeOutQuad = 1 - Math.pow(1 - progress, 3);
                let
                    currentValue = startValue + (endValue - startValue) * easeOutQuad;
        
                if (isNaN(currentValue) || !isFinite(currentValue)) {
                    currentValue = endValue; 
                }
                if (progress < 1) {
                    el.textContent = isFloat ? currentValue.toFixed(2) : Math.round(currentValue);
                    requestAnimationFrame(step);
                } else {
                    el.textContent = isFloat ? endValue.toFixed(2) : (endValue % 1 === 0 ? endValue.toFixed(0) : endValue.toFixed(2));
                }
            }
            const 
                existingText = el.textContent.trim();
            if (existingText && !isNaN(parseFloat(existingText))) {
                startValue = parseFloat(existingText); 
            }
            requestAnimationFrame(step);
        };
        
        const 
            triggerConfetti = () => {
            const
                parent = document.querySelector('.card');
            for (let i = 0; i < 50; i++) {
                const
                    confetti = document.createElement('div');
                confetti.className = 'confetti-piece';
                const 
                    colors = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#6366f1'];
                confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.left = `${Math.random() * 100}%`;
                confetti.style.animation = `fall ${1.5 + Math.random() * 2}s ${Math.random() * 1}s linear forwards`;
                parent.appendChild(confetti);
            }
            const 
                keyframes = `@keyframes fall { to { transform: translateY(100vh) rotate(${Math.random() * 720}deg); opacity: 0; } }`;
            const 
                styleSheet = document.createElement("style");
            styleSheet.type = "text/css";
            styleSheet.innerText = keyframes;
            document.head.appendChild(styleSheet);
            setTimeout(() => {
                document.querySelectorAll('.confetti-piece').forEach(e => 
                    e.remove());
                if (styleSheet.parentNode) { 
                    styleSheet.parentNode.removeChild(styleSheet);
                }
            }, 4000);
        };
        
        const 
            gradeMap = {
            "4.00": "A", "3.67": "A-", "3.33": "B+", 
            "3.00": "B", "2.67": "B-", "2.33": "C+", 
            "2.00": "C", "1.67": "C-", "1.33": "D+", 
            "1.00": "D", "0.00": "F"
        };
        
        const 
            getGradeLetter = (grade) => {
            const 
                gradeNum = typeof grade === 'number' ? grade : parseFloat(grade);
            if (isNaN(gradeNum)) 
                return '';
            return gradeMap[gradeNum.toFixed(2)] || '';
        };
        
        const CREDIT_OPTIONS = [
            { value: 3, label: '3 Cr' },
            { value: 2, label: '2 Cr' },
            { value: 1, label: '1 Cr' }
        ];

        const GRADE_OPTIONS = [
            { value: '4.00', label: 'A (4.00)' },
            { value: '3.67', label: 'A- (3.67)' },
            { value: '3.33', label: 'B+ (3.33)' },
            { value: '3.00', label: 'B (3.00)' },
            { value: '2.67', label: 'B- (2.67)' },
            { value: '2.33', label: 'C+ (2.33)' },
            { value: '2.00', label: 'C (2.00)' },
            { value: '1.67', label: 'C- (1.67)' },
            { value: '1.33', label: 'D+ (1.33)' },
            { value: '1.00', label: 'D (1.00)' },
            { value: '0.00', label: 'F (0.00)' }
        ];

        const buildSelectOptions = (options, selectedValue, isFloat = false) => {
            return options.map(opt => {
                const isSelected = isFloat
                    ? Math.abs(parseFloat(opt.value) - parseFloat(selectedValue)) < 0.001
                    : String(opt.value) === String(selectedValue);
                return `<option value="${opt.value}"${isSelected ? ' selected' : ''}>${opt.label}</option>`;
            }).join('');
        };

        const validateRetakeCourse = (credit, oldGrade, newGrade, excludeIndex = -1) => {
            if (oldGrade >= newGrade) {
                showNotification("New grade must be higher than old grade.", 'error');
                return false;
            }

            const initialAttemptedCredits = parseFloat(completedCreditsInput.value) || 0;
            const initialEarnedCredits = parseFloat(completedEarnedCreditsInput.value) || 0;

            if (oldGrade === 0.00) {
                const failedCredits = initialAttemptedCredits - initialEarnedCredits;
                const existingFRetakeCredits = courses
                    .filter((course, idx) => idx !== excludeIndex && course.type === 'retake' && course.oldGrade === 0.00)
                    .reduce((total, course) => total + course.credit, 0);

                if (existingFRetakeCredits + credit > failedCredits) {
                    showNotification(`You can only retake ${failedCredits} credits of F grades. You've already added ${existingFRetakeCredits} credits.`, 'error');
                    return false;
                }
            } else {
                const existingNormalRetakeCredits = courses
                    .filter((course, idx) => idx !== excludeIndex && course.type === 'retake' && course.oldGrade > 0.00)
                    .reduce((total, course) => total + course.credit, 0);

                if (existingNormalRetakeCredits + credit > initialEarnedCredits) {
                    showNotification(`You can only retake ${initialEarnedCredits} credits for grade improvement. You've already added ${existingNormalRetakeCredits} credits.`, 'error');
                    return false;
                }
            }

            return true;
        };

        const escapeHtml = (str) => String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');

        const renderCourses = () => {
            courseListContainer.innerHTML = '';
            if (courses.length === 0) {
                courseListContainer.innerHTML = `<div class="text-center text-secondary-color p-4 course-list-placeholder-bg rounded-lg fade-in"><p>No courses added yet.</p></div>`;
                return;
            }
            courses.forEach((course, index) => {
                const courseEl = document.createElement('div');
                courseEl.style.setProperty('--stagger-delay', `${index * 60}ms`);
                const isNew = course.type === 'new';
                courseEl.className = `course-item-container fade-in-up ${isNew ? 'new-course' : 'retake-course'}`;

                const creditSelect = `<select class="course-inline-select" data-index="${index}" data-field="credit" aria-label="Course credits">${buildSelectOptions(CREDIT_OPTIONS, course.credit)}</select>`;
                const nameInput = `<input type="text" class="course-name-input" data-index="${index}" value="${escapeHtml(course.name)}" placeholder="Course name (optional)" maxlength="40" aria-label="Course name">`;

                let controlsHTML = '';
                if (isNew) {
                    const gradeSelect = `<select class="course-inline-select course-grade-select" data-index="${index}" data-field="grade" aria-label="Course grade">${buildSelectOptions(GRADE_OPTIONS, course.grade, true)}</select>`;
                    controlsHTML = `
                        <div class="course-item-meta">
                            ${creditSelect}
                        </div>
                        ${nameInput}
                        <div class="course-item-grades">
                            ${gradeSelect}
                        </div>
                    `;
                } else {
                    const oldGradeOptions = GRADE_OPTIONS.filter(opt => parseFloat(opt.value) < 4.00);
                    const newGradeOptions = GRADE_OPTIONS.filter(opt => parseFloat(opt.value) > 0.00);
                    const oldGradeSelect = `<select class="course-inline-select course-grade-select" data-index="${index}" data-field="oldGrade" aria-label="Old grade">${buildSelectOptions(oldGradeOptions, course.oldGrade, true)}</select>`;
                    const newGradeSelect = `<select class="course-inline-select course-grade-select" data-index="${index}" data-field="newGrade" aria-label="New grade">${buildSelectOptions(newGradeOptions, course.newGrade, true)}</select>`;
                    controlsHTML = `
                        <div class="course-item-meta">
                            <span class="course-badge course-badge-retake">Retake</span>
                            ${creditSelect}
                        </div>
                        ${nameInput}
                        <div class="course-item-grades">
                            ${oldGradeSelect}
                            <i data-lucide="arrow-right" class="w-3.5 h-3.5 text-secondary-color shrink-0"></i>
                            ${newGradeSelect}
                        </div>
                    `;
                }

                courseEl.innerHTML = `
                    <div class="course-item-fields">${controlsHTML}</div>
                    <button type="button" class="remove-btn text-red-400 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900/50 p-1.5 sm:p-2 rounded-full transition-colors shrink-0" data-index="${index}" aria-label="Remove course"><i data-lucide="trash-2" class="w-4 h-4 sm:w-5 sm:h-5"></i></button>
                `;
                courseListContainer.appendChild(courseEl);
            });
            if (lucide && typeof lucide.createIcons === 'function') {
                lucide.createIcons();
            }
        };
        
        const 
            hideResults = () => {
            allResultCards.forEach(card => {
                card.style.display = 'none'; 
                card.classList.remove('fade-in-up'); 
            });
            errorPlaceholders.forEach(el => {
                el.textContent = '';
                el.classList.remove('visible'); 
            });
            calcErrorEl.textContent = ''; 
            creditsErrorEl.textContent = '';
            calcErrorEl.classList.add('hidden'); 
            creditsErrorEl.classList.add('hidden');
        };
        
        const 
            validateAcademicStanding = () => {
            const
                cgpa = parseFloat(currentCgpaInput.value);
            const 
                attempted = parseFloat(completedCreditsInput.value);
            const 
                earned = parseFloat(completedEarnedCreditsInput.value);
        
            let
                isEarnedInvalid = false;
            if (!isNaN(earned) && !isNaN(attempted) && earned > attempted) {
                isEarnedInvalid = true;
            }
        
            let 
                isCgpaInvalid = false;
            if (!isNaN(cgpa) && !isNaN(attempted) && !isNaN(earned)) {
                if ((cgpa * attempted) > (earned * 4.0)) {
                    isCgpaInvalid = true;
                }
            }
        
            if (isEarnedInvalid) {
                earnedCreditsErrorEl.textContent = "Aeh! 🙂";
                earnedCreditsErrorEl.classList.add('visible');
            } else {
                earnedCreditsErrorEl.textContent = "";
                earnedCreditsErrorEl.classList.remove('visible');
            }
        
            if (isCgpaInvalid) {
                cgpaErrorEl.textContent = "Aeh! 🙂";
                cgpaErrorEl.classList.add('visible');
            } else {
                cgpaErrorEl.textContent = "";
                cgpaErrorEl.classList.remove('visible');
            }
        
            const 
                isInvalid = isEarnedInvalid || isCgpaInvalid;
        
            calculateBtn.disabled = isInvalid;
            if (isInvalid) {
                calculateBtn.classList.add('opacity-50', 'cursor-not-allowed');
            } else {
                calculateBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            }
            return !isInvalid;
        };
        
        const 
            handleCalculation = () => {
            if (!validateAcademicStanding()) {
                return;
            }
            hideResults();
            let 
                hasError = false;
            const 
                currentCgpaVal = currentCgpaInput.value.trim();
            const 
                currentCgpa = parseFloat(currentCgpaVal);
            if (currentCgpaVal && (isNaN(currentCgpa) || currentCgpa > 4.0 || currentCgpa < 0)) {
                cgpaErrorEl.textContent = "Aeh! 🙂"; 
                cgpaErrorEl.classList.add('visible'); 
                hasError = true;
            }
            const 
                initialAttemptedCreditsVal = completedCreditsInput.value.trim();
            const 
                initialEarnedCreditsVal = completedEarnedCreditsInput.value.trim();
            const 
                initialAttemptedCredits = parseFloat(initialAttemptedCreditsVal);
            const 
                initialEarnedCredits = parseFloat(initialEarnedCreditsVal);
            const 
                hasInitialStandingAttempt = currentCgpaVal !== '' || initialAttemptedCreditsVal !== '' || initialEarnedCreditsVal !== '';
            const 
                isInitialStandingComplete = currentCgpaVal !== '' && !
                isNaN(currentCgpa) && currentCgpa >= 0 && currentCgpa <= 4.0 && initialAttemptedCreditsVal !== '' && !
                isNaN(initialAttemptedCredits) && initialAttemptedCredits >= 0 && initialEarnedCreditsVal !== '' && !
                isNaN(initialEarnedCredits) && initialEarnedCredits >= 0;
        
            if (hasInitialStandingAttempt && !isInitialStandingComplete) {
                if (currentCgpaVal === '') {
                    cgpaErrorEl.textContent = "Required."; 
                    cgpaErrorEl.classList.add('visible'); 
                    hasError = true; }
                else if (isNaN(currentCgpa) || currentCgpa < 0 || currentCgpa > 4.0) {
                    cgpaErrorEl.textContent = "Aeh! 🙂"; 
                    cgpaErrorEl.classList.add('visible');
                    hasError = true;
                }
                if (initialAttemptedCreditsVal === '' || isNaN(initialAttemptedCredits) || initialAttemptedCredits < 0) { 
                    if(attemptedCreditsErrorEl){ 
                        attemptedCreditsErrorEl.textContent = "Required & >= 0.";
                        attemptedCreditsErrorEl.classList.add('visible');
                    } 
                    hasError = true; 
                }
                if (initialEarnedCreditsVal === '' || isNaN(initialEarnedCredits) || initialEarnedCredits < 0) { 
                    if(earnedCreditsErrorEl){
                        earnedCreditsErrorEl.textContent = "Required & >= 0.";
                        earnedCreditsErrorEl.classList.add('visible');
                    } 
                    hasError = true;
                }
            } else if (isInitialStandingComplete && initialEarnedCredits > initialAttemptedCredits) {
                creditsErrorEl.textContent = "Earned credits cannot be greater than attempted credits.";
                creditsErrorEl.classList.remove('hidden');
                hasError = true;
            }
        
            if (courses.length === 0) { 
                if (!hasError) { 
                    calcErrorEl.textContent = "Please add at least one course."; 
                    calcErrorEl.classList.remove('hidden');
                } hasError = true;
            }
            const 
                trimesterCredits = courses.reduce((total, course) => total + course.credit, 0);
        
            // --- MODIFIED CODE BLOCK ---
            // This block now shows a warning instead of stopping the calculation.
            if (!hasError && courses.length > 0 && trimesterCredits < 6) {
                showNotification("Trimester has less than 6 credits.", 'warning');
                // We no longer set hasError = true, which allows the calculation to proceed.
            }
            // --- END OF MODIFICATION ---
        
            const 
                hasRetakes = courses.some(c => c.type === 'retake');
            if (!hasError && hasRetakes && !isInitialStandingComplete) {
                calcErrorEl.textContent = hasInitialStandingAttempt ? "Enter complete & valid Current Standing for retakes." : "Enter Current Standing to add retake courses.";
                calcErrorEl.classList.remove('hidden'); hasError = true;
            }
            if(hasError) 
                return;
            const 
                results = calculateResults();
            displayResults(results);
        };
        
        const 
            calculateResults = () => {
            const 
                currentCgpa = parseFloat(currentCgpaInput.value) || 0;
            const 
                initialAttemptedCredits = parseFloat(completedCreditsInput.value) || 0;
            const 
                initialEarnedCredits = parseFloat(completedEarnedCreditsInput.value) || 0;
            const 
                hasInitialStanding = currentCgpaInput.value.trim() !== '' && !
                isNaN(parseFloat(currentCgpaInput.value)) && completedCreditsInput.value.trim() !== '' && !
                isNaN(initialAttemptedCredits) && initialAttemptedCredits >= 0 && completedEarnedCreditsInput.value.trim() !== '' && !
                isNaN(initialEarnedCredits) && initialEarnedCredits >= 0;
            const 
                initialPoints = currentCgpa * initialAttemptedCredits;
            let 
                totalPoints = initialPoints;
            let 
                totalGpaCredits = initialAttemptedCredits;
            let
                totalCompletedCredits = initialEarnedCredits; 
            let 
                trimesterPoints = 0, 
                trimesterGpaCredits = 0, 
                trimesterCompletedCredits = 0;
            courses.forEach(course => {
                const 
                    credit = course.credit;
                trimesterGpaCredits += credit;
                if (course.type === 'new') {
                    const 
                        grade = course.grade;
                    trimesterPoints += credit * grade;
                    totalPoints += credit * grade; 
                    totalGpaCredits += credit;
                    if (grade > 0) {
                        trimesterCompletedCredits += credit; 
                        totalCompletedCredits += credit; 
                    }
                } else { // Retake
                    const 
                        oldGrade = course.oldGrade, 
                        newGrade = course.newGrade;
                    trimesterPoints += credit * newGrade;
        
                    // This logic is for *trimester* completed credits, which only increments if retaking an F
                    if (oldGrade === 0 && newGrade > 0) { 
                        trimesterCompletedCredits += credit;
                    }
        
                    if (hasInitialStanding) {
                        totalPoints = totalPoints - (oldGrade * credit) + (newGrade * credit);
                        if (oldGrade === 0 && newGrade > 0) {
                            totalCompletedCredits += credit; 
                        }
                        else if (oldGrade > 0 && newGrade === 0) {
                            totalCompletedCredits -= credit; 
                        }
                    } 
                    // No 'else' here, because retakes without initial standing are blocked by handleCalculation
                }
            });
            const 
                finalCgpa = totalGpaCredits > 0 ? totalPoints / totalGpaCredits : 0;
            const
                trimesterGpa = trimesterGpaCredits > 0 ? trimesterPoints / trimesterGpaCredits : 0;
            totalCompletedCredits = Math.max(0, totalCompletedCredits);
            calculationCache = { 
                finalCgpa, 
                totalGpaCredits, 
                currentTotalPoints: totalPoints, 
                totalCompletedCredits 
            };
            return { 
                finalCgpa,
                trimesterGpa,
                totalGpaCredits, 
                trimesterGpaCredits, 
                trimesterCompletedCredits, 
                totalCompletedCredits };
        };
        
        const 
            displayResults = ({ 
            finalCgpa, 
            trimesterGpa, 
            totalGpaCredits,
            trimesterGpaCredits,
            trimesterCompletedCredits, 
            totalCompletedCredits }) => {
                finalCgpa = parseFloat(finalCgpa.toFixed(2));
            let 
                card, 
                standing;
            if (finalCgpa >= 3.0) {
                standing = 'good';
                const 
                    titleEl = getEl('good-standing-title');
                if (finalCgpa >= 3.8) 
                    titleEl.textContent = "তুখোড় ইশটুডেন্ট! 🎓";
                else if (finalCgpa >= 3.5) 
                    titleEl.textContent = "ওয়েভারওয়ালা! 💸";
                else if (finalCgpa >= 3.2) 
                    titleEl.textContent = "সেইফ জোনে আছেন 😌";
                else 
                    titleEl.textContent = "সিজি ৩.০০ ধরে রাখেন! 😅";
                if (finalCgpa >= 3.8 && trimesterGpa >= 3.8) 
                    triggerConfetti();
            } else if (finalCgpa >= 2.0) {
                standing = 'mid';
                const 
                    titleEl = getEl('mid-standing-title');
                if (finalCgpa >= 2.6) 
                    titleEl.textContent = "কামব্যাক মাস্ট! 💪";
                else if (finalCgpa >= 2.2) 
                    titleEl.textContent = "রেড জোনে আছেন! 🚨";
                else 
                    titleEl.textContent = "আরেকটু হলেই লেটার ধরিয়ে দেবে! 📉";
            } else {
                standing = 'low';
                const 
                    titleEl = getEl('low-cgpa-title');
                if(finalCgpa < 1.5) 
                    titleEl.textContent = "RIP 💀";
                else 
                    titleEl.textContent = "জঘন্য রকমের পরিশ্রমী হন! 🤯";
            }
            card = resultCards[standing];
            animateValue(getEl(`cgpa-${standing}`), Math.min(finalCgpa, 4.00), true);
            animateValue(getEl(`tgpa-${standing}`), Math.min(trimesterGpa, 4.00), true);
            animateValue(getEl(`total-credits-${standing}`), totalGpaCredits, totalGpaCredits % 1 !== 0);
            animateValue(getEl(`trimester-credits-${standing}`), trimesterGpaCredits, trimesterGpaCredits % 1 !== 0);
            animateValue(getEl(`trimester-earned-credits-${standing}`), trimesterCompletedCredits, trimesterCompletedCredits % 1 !== 0);
            animateValue(getEl(`total-earned-credits-${standing}`), totalCompletedCredits, totalCompletedCredits % 1 !== 0);
            card.style.display = 'block';
            setTimeout(() => 
                card.classList.add('fade-in-up'), 10);
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
        
        const
            handleFutureCgpaCalculation = (gpaInputId, creditsInputId, resultElId) => {
                const gpaInput = document.getElementById(gpaInputId);
                const creditsInput = document.getElementById(creditsInputId);
                const resultEl = document.getElementById(resultElId);
        
                const futureGpa = parseFloat(gpaInput.value);
                const futureCredits = parseFloat(creditsInput.value);
        
                if (isNaN(futureGpa) || futureGpa < 0 || futureGpa > 4.00 || isNaN(futureCredits) || futureCredits <= 0) {
                    resultEl.textContent = '__';
                    return;
                }
        
                const { finalCgpa, totalGpaCredits } = calculationCache;
        
                if (totalGpaCredits === 0 && courses.length === 0) {
                     // If there's no "current" CGPA from the main calculator, we can't project.
                     // Check if academic standing is provided.
                    const currentCgpa = parseFloat(currentCgpaInput.value) || 0;
                    const initialAttemptedCredits = parseFloat(completedCreditsInput.value) || 0;
        
                    if (initialAttemptedCredits > 0) {
                         const totalPoints = (currentCgpa * initialAttemptedCredits) + (futureGpa * futureCredits);
                         const totalCredits = initialAttemptedCredits + futureCredits;
                         const newCgpa = totalCredits > 0 ? totalPoints / totalCredits : 0;
                         resultEl.textContent = newCgpa.toFixed(2);
                    } else {
                        resultEl.textContent = futureGpa.toFixed(2);
                    }
                } else {
                    const totalPoints = (finalCgpa * totalGpaCredits) + (futureGpa * futureCredits);
                    const totalCredits = totalGpaCredits + futureCredits;
                    const newCgpa = totalCredits > 0 ? totalPoints / totalCredits : 0;
                    resultEl.textContent = newCgpa.toFixed(2);
                }
            };
        
        const 
            handleTargetCalculation = (targetCgpaInput, targetCreditsInput, resultEl, gpaEl, errorEl) => {
            const 
                targetCgpa = parseFloat(targetCgpaInput.value);
            const 
                nextCredits = parseFloat(targetCreditsInput.value);
            const
                targetCgpaErrorEl = targetCgpaInput.nextElementSibling;
                errorEl.textContent = ''; 
                errorEl.classList.remove('visible');
            if (targetCgpaErrorEl) { 
                targetCgpaErrorEl.textContent = ''; 
                targetCgpaErrorEl.classList.remove('visible'); 
            }
            let 
                creditsValid = true;
            if (isNaN(nextCredits) || nextCredits <= 0) {
                resultEl.classList.add('hidden');
                if (targetCreditsInput.value.trim() !== '') {
                    errorEl.textContent = 'Credits must be positive.';
                    errorEl.classList.add('visible');
                } 
                creditsValid = false;
            }
            else if (nextCredits < 6) {
                errorEl.textContent = '(Min. 6 credits recommended)'; 
                errorEl.classList.add('visible');
            }
            let 
                cgpaValid = true;
            if (isNaN(targetCgpa) || targetCgpa > 4.00 || targetCgpa < 0.00) {
                resultEl.classList.add('hidden'); 
                if (targetCgpaInput.value.trim() !== '') { 
                    if (targetCgpaErrorEl) { 
                        targetCgpaErrorEl.textContent = 'Aeh! 🙂';
                        targetCgpaErrorEl.classList.add('visible'); 
                    } 
                } 
                cgpaValid = false; 
            }
            if (!creditsValid || !cgpaValid) 
                return;
            const 
                targetTotalPoints = targetCgpa * (calculationCache.totalGpaCredits + nextCredits);
            const 
                requiredNextPoints = targetTotalPoints - calculationCache.currentTotalPoints;
            const 
                requiredGpa = requiredNextPoints / nextCredits;
                resultEl.classList.remove('hidden');
            if (requiredGpa > 4.0) 
                gpaEl.textContent = `Impossible (${requiredGpa.toFixed(2)})`;
            else if (requiredGpa < 0)
                gpaEl.textContent = `0.00 (F) or higher`;
            else 
                gpaEl.textContent = requiredGpa.toFixed(2);
        };
        
        const handleRecoveryCalculation = (nextCreditsInput, resultEl, gpaEl, errorEl) => {
            const nextCredits = parseFloat(nextCreditsInput.value);
            errorEl.textContent = ''; errorEl.classList.remove('visible'); resultEl.classList.add('hidden');
            if (isNaN(nextCredits) || nextCredits <= 0) { 
                if (nextCreditsInput.value.trim() !== '') { 
                    errorEl.textContent = 'Credits must be positive.'; 
                    errorEl.classList.add('visible'); 
                } 
                return; 
            }
            if (nextCredits < 6) { 
                errorEl.textContent = '(Min. 6 credits recommended)'; 
                errorEl.classList.add('visible'); 
            }
            const 
                targetTotalPoints = 2.0 * (calculationCache.totalGpaCredits + nextCredits);
            const 
                requiredNextPoints = targetTotalPoints - calculationCache.currentTotalPoints;
            const 
                requiredGpa = requiredNextPoints / nextCredits;
                resultEl.classList.remove('hidden');
            if (requiredGpa > 4.0) 
                gpaEl.textContent = `Impossible (${requiredGpa.toFixed(2)})`;
            else if (requiredGpa <= 1.0) 
                gpaEl.textContent = 'Min. 1.00 (D)';
            else 
                gpaEl.textContent = requiredGpa.toFixed(2);
        };
        
        [currentCgpaInput, completedCreditsInput, completedEarnedCreditsInput].forEach(el => {
                        el.addEventListener('input', () => {
                            validateAcademicStanding();
                            saveState();
                        });
                    });
                    addCourseForm.addEventListener('submit', (e) => {
                        e.preventDefault(); 
                        const 
                            c = courseCreditEl.value, 
                            g = courseGradeEl.value; 
                        if (!c || !g) {
                            showNotification("Please select both credit and grade.", 'error');
                            return;
                        } 
                        courses.push({ 
                            type: 'new', 
                            credit: parseFloat(c), 
                            grade: parseFloat(g) }); 
                        renderCourses(); 
                        hideResults(); 
                        saveState();
                        showNotification('Course added!'); 
                        courseCreditEl.value = "";
                        courseGradeEl.value = "";
                    });
        
                    // Enhanced Retake Course Validation
        addRetakeForm.addEventListener('submit', (e) => { 
            e.preventDefault(); 
            const 
                c = retakeCreditEl.value,
                oG = retakeOldGradeEl.value, 
                nG = retakeNewGradeEl.value; 
            if (!c || !oG || !nG) { 
                showNotification("Please select all retake fields.", 'error'); 
                return; 
            } 
        
            const 
                credit = parseFloat(c), 
                oldGrade = parseFloat(oG), 
                newGrade = parseFloat(nG);
        
            if (!validateRetakeCourse(credit, oldGrade, newGrade)) {
                return;
            }
        
            // If all validations pass, add the retake course
            courses.push({
                type: 'retake',
                credit,
                oldGrade, 
                newGrade 
            }); 
            renderCourses(); 
            hideResults(); 
            saveState(); 
            showNotification('Retake course added!', 'success');
        
            // Reset form
            retakeCreditEl.value = ""; 
            retakeOldGradeEl.value = ""; 
            retakeNewGradeEl.value = ""; 
        });
        
                    courseListContainer.addEventListener('input', (e) => {
                        const input = e.target.closest('.course-name-input');
                        if (!input) return;
                        const index = parseInt(input.dataset.index, 10);
                        if (!courses[index]) return;
                        courses[index].name = input.value;
                        saveState();
                    });

                    courseListContainer.addEventListener('change', (e) => {
                        const select = e.target.closest('.course-inline-select');
                        if (!select) return;
                        const index = parseInt(select.dataset.index, 10);
                        const field = select.dataset.field;
                        const course = courses[index];
                        if (!course || !field) return;

                        const nextValue = parseFloat(select.value);
                        if (isNaN(nextValue)) return;

                        if (course.type === 'retake') {
                            const nextCredit = field === 'credit' ? nextValue : course.credit;
                            const nextOldGrade = field === 'oldGrade' ? nextValue : course.oldGrade;
                            const nextNewGrade = field === 'newGrade' ? nextValue : course.newGrade;
                            if (!validateRetakeCourse(nextCredit, nextOldGrade, nextNewGrade, index)) {
                                renderCourses();
                                return;
                            }
                        }

                        course[field] = nextValue;
                        saveState();
                        const resultsVisible = Array.from(allResultCards).some(card => card.style.display === 'block');
                        if (resultsVisible) {
                            handleCalculation();
                        }
                    });

                    courseListContainer.addEventListener('click', (e) => {
                        const
                            removeBtn = e.target.closest('.remove-btn');
                        if (removeBtn) { 
                            courses.splice(parseInt(removeBtn.dataset.index), 1);
                            renderCourses(); 
                            saveState();
                            const resultsVisible = Array.from(allResultCards).some(card => card.style.display === 'block');
                            if (resultsVisible && courses.length > 0) {
                                handleCalculation();
                            } else {
                                hideResults();
                            }
                        } 
                    });
                    calculateBtn.addEventListener('click', handleCalculation);
                    resetBtn.addEventListener('click', () => {
                        courses = []; 
                        currentCgpaInput.value = '';
                        completedCreditsInput.value = ''; 
                        completedEarnedCreditsInput.value = '';
                        renderCourses(); 
                        hideResults(); 
                        saveState();
                        showNotification('Calculator has been reset.', 'success'); 
                    });
                    const 
                        nextCreditsInput = getEl('next-credits');
                    nextCreditsInput.addEventListener('input', () =>
                        handleRecoveryCalculation(nextCreditsInput, getEl('recovery-result'), getEl('required-gpa'), getEl('next-credits-error')));
                    ['good', 'mid'].forEach(s => { 
                        const 
                            tc = getEl(`target-cgpa-${s}`),
                            tcr = getEl(`target-credits-${s}`);
                        [tc, tcr].forEach(el => el.addEventListener('input', () => 
                            handleTargetCalculation(tc, tcr, getEl(`target-result-${s}`), getEl(`required-gpa-${s}`), getEl(`target-credits-${s}-error`)))); 
                    });
        
                    // Event listeners for the new future CGPA calculator
                    ['good', 'mid', 'low'].forEach(s => {
                        const gpaInput = getEl(`future-gpa-${s}`);
                        const creditsInput = getEl(`future-credits-${s}`);
                        [gpaInput, creditsInput].forEach(el => {
                            if(el) {
                                el.addEventListener('input', () => handleFutureCgpaCalculation(`future-gpa-${s}`, `future-credits-${s}`, `future-cgpa-${s}`));
                            }
                        });
                    });
        
        loadState();
    }
};
