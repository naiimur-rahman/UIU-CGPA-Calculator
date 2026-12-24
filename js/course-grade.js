window.UIU = window.UIU || {};

UIU.courseGrade = {
    init() {
        const { showNotification } = UIU.utils;
        // --- Course Grade Calculator Elements --- //
        const 
            addCtScoreBtn = document.getElementById('add-ct-score-btn');
        const 
            ctScoresContainer = document.getElementById('ct-scores-container');
        const 
            calculateCourseGradeBtn = document.getElementById('calculate-course-grade');
        const 
            targetCtResultEl = document.getElementById('target-ct-result');
        const 
            requiredCtMarksEl = document.getElementById('required-ct-marks');
        const 
            courseGradeResultSection = document.getElementById('course-grade-result-section');
        const 
            courseGradeDisplay = document.getElementById('course-grade-display');
        const 
            coursePointsDisplay = document.getElementById('course-points-display');
        const 
            courseMarksDisplay = document.getElementById('course-marks-display');
        
        let 
            ctScores = [];
        
        // --- Course Grade: Input clamping helpers (prevent values over max) --- //
        const 
            clamp = (value, min, max) => {
            const
                n = typeof value === 'number' ? value : parseFloat(value);
            if (isNaN(n)) 
                return min;
            return Math.min(Math.max(n, min), max);
        };
        
        const 
            assignmentInput = document.getElementById('assignment-marks');
        const 
            attendanceInput = document.getElementById('attendance-marks');
        const
            midtermInput = document.getElementById('midterm-marks');
        const 
            finalInput = document.getElementById('final-marks');
        
        const 
            setClampListener = (el, min, max) => {
            if (!el) 
                return;
            el.addEventListener(
                'input', () => {
                const 
                    val = parseFloat(el.value);
                if (isNaN(val)) 
                    return;
                const 
                    clamped = clamp(val, min, max);
                if (clamped !== val) el.value = clamped;
            });
        };
        
        // Clamp as user types
        setClampListener(assignmentInput, 0, 5);
        setClampListener(attendanceInput, 0, 5);
        setClampListener(midtermInput, 0, 30);
        setClampListener(finalInput, 0, 40);
        
        const 
            calculateTargetCt = () => {
            const 
                enteredScores = Array.from(ctScoresContainer.querySelectorAll('input')).map(input => {
                const 
                    val = parseFloat(input.value);
                if (isNaN(val)) 
                    return null;
                const 
                    clampedVal = clamp(val, 0, 20);
                if (clampedVal !== val) 
                    input.value = clampedVal;
                return clampedVal;
            });
            const 
                validScores = enteredScores.filter(s => s !== null);
        
            if (validScores.length < 3) {
                targetCtResultEl.classList.add('hidden');
                return;
            }
        
            const
                sortedScores = [...validScores].sort((a, b) => b - a);
            const 
                bestThree = sortedScores.slice(0, 3);
            const 
                currentCtMarks = bestThree.reduce((a, b) => a + b, 0) / 3;
            const 
                currentCtAvg = Math.min(20, currentCtMarks);
        
            targetCtResultEl.classList.remove('hidden');
            if (validScores.length === 3) {
                 requiredCtMarksEl.textContent = `Current Best 3 Avg: ${currentCtAvg.toFixed(2)} / 20`;
            } else if (validScores.length === 4) {
                 requiredCtMarksEl.textContent = `Final CT Mark (Best 3): ${currentCtAvg.toFixed(2)} / 20`;
            }
        };
        
        addCtScoreBtn.addEventListener('click', () => {
            const 
                ctInputs = ctScoresContainer.getElementsByTagName('input');
            if (ctInputs.length >= 4) {
                showNotification("You can add a maximum of 4 CT scores.", 'error');
                return;
            }
            const 
                newIndex = ctInputs.length;
            const 
                ctInputContainer = document.createElement('div');
            ctInputContainer.className = 'flex items-center gap-2';
            ctInputContainer.innerHTML = `
                <label for="ct-score-${newIndex}" class="block text-sm font-medium text-tertiary-color">CT(${newIndex + 1})</label>
                <input type="number" id="ct-score-${newIndex}" step="0.1" min="0" max="20" class="w-full form-input ct-score-input" placeholder="out of 20">
                <button class="remove-ct-btn text-red-400 hover:text-red-600 p-2 rounded-full transition-colors"><i data-lucide="trash-2" class="w-5 h-5"></i></button>
            `;
            ctScoresContainer.appendChild(ctInputContainer);
            if (lucide && typeof lucide.createIcons === 'function') {
                lucide.createIcons();
            }
        
            const ctInputEl = ctInputContainer.querySelector('.ct-score-input');
            ctInputEl.addEventListener('input', () => {
                const 
                    val = parseFloat(ctInputEl.value);
                if (!isNaN(val)) {
                    const
                        clamped = clamp(val, 0, 20);
                    if (clamped !== val) ctInputEl.value = clamped;
                }
                calculateTargetCt();
            });
             ctInputContainer.querySelector('.remove-ct-btn').addEventListener('click', () => {
                ctInputContainer.remove();
                // Re-label inputs
                const 
                    remainingInputs = ctScoresContainer.querySelectorAll('.flex');
                remainingInputs.forEach((container, index) => {
                    container.querySelector('label').textContent = `CT ${index + 1} (20)`;
                    container.querySelector('label').setAttribute('for', `ct-score-${index}`);
                    container.querySelector('input').setAttribute('id', `ct-score-${index}`);
                });
                calculateTargetCt();
            });
            calculateTargetCt();
        });
        
        calculateCourseGradeBtn.addEventListener('click', () => {
            // Clamp all inputs to their valid ranges before calculating
            const 
                assignmentEl = document.getElementById('assignment-marks');
            const 
                attendanceEl = document.getElementById('attendance-marks');
            const
                midtermEl = document.getElementById('midterm-marks');
            const
                finalEl = document.getElementById('final-marks');
        
            const 
                assignment = clamp(parseFloat(assignmentEl.value) || 0, 0, 5); 
            assignmentEl.value = assignment;
            const 
                attendance = clamp(parseFloat(attendanceEl.value) || 0, 0, 5); 
            attendanceEl.value = attendance;
            const 
                midterm = clamp(parseFloat(midtermEl.value) || 0, 0, 30); 
            midtermEl.value = midterm;
            const 
                final = clamp(parseFloat(finalEl.value) || 0, 0, 40); 
            finalEl.value = final;
        
            const 
                ctInputs = Array.from(ctScoresContainer.querySelectorAll('.ct-score-input'));
            const 
                ctScores = ctInputs.map(input => {
                const
                    raw = parseFloat(input.value) || 0;
                const
                    clamped = clamp(raw, 0, 20);
                if (input.value !== '' && raw !== clamped) input.value = clamped;
                return clamped;
            });
        
            if (ctScores.length < 3) {
                showNotification("Please enter at least 3 CT scores.", "error");
                return;
            }
        
            const
                sortedScores = [...ctScores].sort((a, b) => b - a);
            const
                bestThreeScores = sortedScores.slice(0, 3);
            const 
                avgCtScore = bestThreeScores.reduce((a, b) => a + b, 0) / 3; // already <= 20
        
            const 
                rawTotal = assignment + attendance + midterm + final + avgCtScore;
            const
                totalMarks = Math.min(100, rawTotal);
        
            let
                grade = '', points = 0.00;
        
            if (totalMarks >= 90) {
                grade = 'A'; 
                points = 4.00; 
            }
            else if (totalMarks >= 86) {
                grade = 'A-'; 
                points = 3.67; 
            }
            else if (totalMarks >= 82) {
                grade = 'B+'; 
                points = 3.33; 
            }
            else if (totalMarks >= 78) { 
                grade = 'B'; 
                points = 3.00;
            }
            else if (totalMarks >= 74) {
                grade = 'B-'; 
                points = 2.67; 
            }
            else if (totalMarks >= 70) {
                grade = 'C+';
                points = 2.33; 
            }
            else if (totalMarks >= 66) {
                grade = 'C';
                points = 2.00; 
            }
            else if (totalMarks >= 62) {
                grade = 'C-'; 
                points = 1.67; 
            }
            else if (totalMarks >= 58) {
                grade = 'D+'; 
                points = 1.33; 
            }
            else if (totalMarks >= 55) {
                grade = 'D';
                points = 1.00; 
            }
            else {
                grade = 'F';
                points = 0.00;
            }
        
            courseGradeDisplay.textContent = grade;
            coursePointsDisplay.textContent = `(${points.toFixed(2)} Points)`;
            courseMarksDisplay.textContent = `Total Marks: ${totalMarks.toFixed(2)} / 100`;
            courseGradeResultSection.style.display = 'block';
        });
    }
};
