window.UIU = window.UIU || {};

UIU.creditCalculator = {
    init() {
        const { showNotification } = UIU.utils;
        // --- Credit Calculator Logic --- //
        const 
            calculateCreditBtn = document.getElementById('calculate-credit-btn');
        const 
            completedCreditInput = document.getElementById('completed-credit-input');
        const 
            trimesterCompletedInput = document.getElementById('trimester-completed-input');
        
        const 
            validateCreditTab = () => {
            const 
                completedCreditErrorEl = document.getElementById('completed-credit-error');
            const
                completedCredits = parseFloat(completedCreditInput.value);
            let 
                isInvalid = false;
            if (!isNaN(completedCredits) && completedCredits > 138) {
                isInvalid = true;
            }
        
            if (isInvalid) {
                completedCreditErrorEl.textContent = "Aeh! 🙂";
                completedCreditErrorEl.classList.add('visible');
            } else {
                completedCreditErrorEl.textContent = "";
                completedCreditErrorEl.classList.remove('visible');
            }
        
            calculateCreditBtn.disabled = isInvalid;
            if (isInvalid) {
                calculateCreditBtn.classList.add('opacity-50', 'cursor-not-allowed');
            } else {
                calculateCreditBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            }
            return !isInvalid;
        };
        
        completedCreditInput.addEventListener('input', validateCreditTab);
        
        calculateCreditBtn.addEventListener('click', () => {
            if (!validateCreditTab()) {
                return;
            }
            const 
                creditResultSection = document.getElementById('credit-result-section');
            const 
                creditResultMessage = document.getElementById('credit-result-message');
        
            const
                completedCredits = parseFloat(completedCreditInput.value);
            const 
                trimesterCompleted = parseInt(trimesterCompletedInput.value);
        
            if (isNaN(completedCredits) || completedCredits < 0 || isNaN(trimesterCompleted) || trimesterCompleted < 0) {
                showNotification("Please enter valid positive numbers for credits and trimesters.", "error");
                return;
            }
        
            const 
                creditSchedule = [9, 10, 11, 11, 13, 11, 11, 12, 13, 12, 14, 11];
            creditResultSection.style.display = 'block';
        
            // Check if completed credits equal 138 (graduated)
            if (completedCredits === 138) {
                creditResultMessage.textContent = "Congratulations! You have graduated! 🎓";
                creditResultMessage.className = 'text-lg font-semibold text-green-500';
                return;
            }
        
            if (trimesterCompleted <= 12) {
                let 
                    expectedCredits = 0;
                for (let i = 0; i < trimesterCompleted; i++) {
                    expectedCredits += creditSchedule[i];
                }
                const 
                    difference = completedCredits - expectedCredits;
        
                if (difference > 0) {
                    creditResultMessage.textContent = `You are ${difference.toFixed(2)} credits ahead of schedule.`;
                    creditResultMessage.className = 'text-lg font-semibold text-green-500';
                } else if (difference < 0) {
                    creditResultMessage.textContent = `You are ${Math.abs(difference).toFixed(2)} credits behind schedule.`;
                    creditResultMessage.className = 'text-lg font-semibold text-red-500';
                } else {
                    creditResultMessage.textContent = "You are right on schedule.";
                    creditResultMessage.className = 'text-lg font-semibold text-primary-color';
                }
            } else {
                const 
                    totalDegreeCredits = creditSchedule.reduce((a, b) => a + b, 0); // 138
                const 
                    remainingCredits = totalDegreeCredits - completedCredits;
        
                if (remainingCredits <= 0) {
                    creditResultMessage.textContent = "Congratulations! You have completed all required credits.";
                    creditResultMessage.className = 'text-lg font-semibold text-green-500';
                } else {
                    const 
                        averageCreditsPerTrimester = totalDegreeCredits / 12; // 11.5
                    const 
                        trimestersNeeded = Math.ceil(remainingCredits / averageCreditsPerTrimester);
                    creditResultMessage.textContent = `You need approximately ${trimestersNeeded} more trimester(s) to complete your degree.`;
                    creditResultMessage.className = 'text-lg font-semibold text-blue-500';
                }
            }
        });
    }
};
