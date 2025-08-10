document.addEventListener('DOMContentLoaded', () => {
    // --- CONSTANTS ---
    const STORAGE_KEY = 'loveCalc';

    // --- DOM Elements ---
    const loveForm = document.getElementById('love-form');
    const resultSection = document.getElementById('result-section');
    const restartBtn = document.getElementById('restart-btn');
    const progressContainer = document.getElementById('progress-container');

    const steps = Array.from(document.querySelectorAll('.step-section'));
    const stepperSteps = Array.from(document.querySelectorAll('.step'));
    const progressBar = document.getElementById('progress-bar');
    const nextBtn = document.getElementById('next-btn');
    const backBtn = document.getElementById('back-btn');
    const calculateBtn = document.getElementById('calculate-btn');
    const navButtons = document.querySelector('.navigation-buttons');

    const name1Input = document.getElementById('name1');
    const name2Input = document.getElementById('name2');
    const age1Input = document.getElementById('age1');
    const age2Input = document.getElementById('age2');
    const color1Input = document.getElementById('color1');
    const color2Input = document.getElementById('color2');
    const food1Input = document.getElementById('food1');
    const food2Input = document.getElementById('food2');

    // --- State ---
    let currentStep = 1;
    const TOTAL_STEPS = steps.length;
    let loveData = {};

    // --- Functions ---

    const saveData = () => {
        // Only update lastValidStep if the current step is greater than the last saved one
        const lastValidStep = Math.max(loveData.lastValidStep || 1, currentStep);

        loveData = {
            name1: name1Input.value, name2: name2Input.value,
            age1: age1Input.value, age2: age2Input.value,
            color1: color1Input.value, color2: color2Input.value,
            food1: food1Input.value, food2: food2Input.value,
            lastValidStep: lastValidStep
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(loveData));
    };

    const loadData = () => {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            loveData = JSON.parse(data);
            name1Input.value = loveData.name1 || '';
            name2Input.value = loveData.name2 || '';
            age1Input.value = loveData.age1 || '';
            age2Input.value = loveData.age2 || '';
            color1Input.value = loveData.color1 || '#ff6b6b';
            color2Input.value = loveData.color2 || '#ff9a9e';
            food1Input.value = loveData.food1 || '';
            food2Input.value = loveData.food2 || '';

            // Resume at the last valid step the user was on
            currentStep = loveData.lastValidStep || 1;
        }
    };

    const updateUIForStep = (stepNumber) => {
        steps.forEach((step, index) => {
            step.classList.toggle('hidden', (index + 1) !== stepNumber);
        });

        const lastValidStep = loveData.lastValidStep || 0;
        stepperSteps.forEach((stepEl, index) => {
            const step = index + 1;
            if (step < stepNumber || (step <= lastValidStep && stepNumber > 1)) {
                stepEl.classList.add('completed');
                stepEl.classList.remove('active');
            } else if (step === stepNumber) {
                stepEl.classList.add('active');
                stepEl.classList.remove('completed');
            } else {
                stepEl.classList.remove('active', 'completed');
            }
        });

        const progress = ((stepNumber - 1) / (TOTAL_STEPS - 1)) * 100;
        const progressBarWidth = (progress / 100) * (stepperSteps[stepperSteps.length - 1].offsetLeft - stepperSteps[0].offsetLeft);
        progressBar.style.width = `${progressBarWidth}px`;

        backBtn.classList.toggle('hidden', stepNumber === 1);
        nextBtn.classList.toggle('hidden', stepNumber === TOTAL_STEPS);
        calculateBtn.classList.toggle('hidden', stepNumber !== TOTAL_STEPS);
    };

    const validateStep = (stepNumber) => {
        const currentInputs = steps[stepNumber - 1].querySelectorAll('input[required]');
        for (const input of currentInputs) {
            if (!input.value.trim()) {
                alert('Please fill out all required fields before proceeding.');
                input.focus();
                return false;
            }
            if (input.type === 'number' && (parseInt(input.value) < 1 || parseInt(input.value) > 150)) {
                alert('Please enter a valid age between 1 and 150.');
                input.focus();
                return false;
            }
        }
        return true;
    };

    const handleNext = () => {
        if (validateStep(currentStep)) {
            saveData();
            if (currentStep < TOTAL_STEPS) {
                currentStep++;
                updateUIForStep(currentStep);
            }
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            currentStep--;
            updateUIForStep(currentStep);
        }
    };

    const handleStepClick = (e) => {
        const targetStepEl = e.currentTarget;
        const targetStep = parseInt(targetStepEl.dataset.step, 10);

        if (targetStepEl.classList.contains('completed')) {
            currentStep = targetStep;
            updateUIForStep(currentStep);
        }
    };

    // --- Calculation Engine ---

    const calculateNameScore = (name1, name2) => {
        const combinedNames = (name1 + name2).toLowerCase();
        let charCodeSum = 0;
        for (let i = 0; i < combinedNames.length; i++) {
            charCodeSum += combinedNames.charCodeAt(i);
        }
        const base = charCodeSum % 100;
        return base * 0.5;
    };

    const calculateAgeScore = (age1, age2) => {
        const diff = Math.abs(parseInt(age1) - parseInt(age2));
        return Math.max(0, 20 - 2 * diff);
    };

    const hexToHsl = (hex) => {
        let r = 0, g = 0, b = 0;
        if (hex.length === 4) {
            r = parseInt(hex[1] + hex[1], 16);
            g = parseInt(hex[2] + hex[2], 16);
            b = parseInt(hex[3] + hex[3], 16);
        } else if (hex.length === 7) {
            r = parseInt(hex.substring(1, 3), 16);
            g = parseInt(hex.substring(3, 5), 16);
            b = parseInt(hex.substring(5, 7), 16);
        }
        r /= 255; g /= 255; b /= 255;
        const cmin = Math.min(r, g, b), cmax = Math.max(r, g, b), delta = cmax - cmin;
        let h = 0;
        if (delta === 0) h = 0;
        else if (cmax === r) h = ((g - b) / delta) % 6;
        else if (cmax === g) h = (b - r) / delta + 2;
        else h = (r - g) / delta + 4;
        h = Math.round(h * 60);
        if (h < 0) h += 360;
        return [h, 0, 0]; // We only need hue for this calculation
    };

    const calculateColorScore = (color1, color2) => {
        if (color1 === color2) return 10;
        const [h1] = hexToHsl(color1);
        const [h2] = hexToHsl(color2);
        const diff = Math.abs(h1 - h2);
        // Account for the circular nature of hue (e.g. 358deg is close to 2deg)
        const hueDiff = Math.min(diff, 360 - diff);

        if (hueDiff <= 10) return 10; // Same/Very similar
        if (Math.abs(hueDiff - 180) <= 15) return 6; // Complementary
        if (hueDiff <= 40) return 3; // Analogous/Similar

        return 0;
    };

    const calculateFoodScore = (food1, food2) => {
        const f1 = food1.trim().toLowerCase();
        const f2 = food2.trim().toLowerCase();
        if (f1 === f2) return 20;

        const foodCategories = {
            'pizza': ['pizza', 'slice'],
            'sushi': ['sushi', 'maki', 'nigiri', 'sashimi'],
            'pasta': ['pasta', 'spaghetti', 'macaroni', 'lasagna', 'fettuccine'],
            'burger': ['burger', 'cheeseburger', 'fries'],
            'tacos': ['taco', 'tacos', 'burrito', 'quesadilla'],
            'ice cream': ['ice cream', 'gelato', 'sorbet'],
            'salad': ['salad', 'caesar', 'cobb']
        };

        let category1 = null, category2 = null;
        for (const category in foodCategories) {
            if (foodCategories[category].some(item => f1.includes(item))) category1 = category;
            if (foodCategories[category].some(item => f2.includes(item))) category2 = category;
        }
        if (category1 && category1 === category2) return 10;
        return 0;
    };

    const calculateFinalScore = (data) => {
        const scores = {
            name: calculateNameScore(data.name1, data.name2),
            age: calculateAgeScore(data.age1, data.age2),
            color: calculateColorScore(data.color1, data.color2),
            food: calculateFoodScore(data.food1, data.food2)
        };
        const totalScore = scores.name + scores.age + scores.color + scores.food;
        const finalScore = Math.min(100, Math.round(totalScore));
        return { finalScore, scores };
    };

    const getResultMessage = (score) => {
        if (score >= 80) return '❤️ "A match made in heaven! Sparks are flying — go plan something cute."';
        if (score >= 60) return '💕 "Looking good! With a little effort this could be amazing."';
        if (score >= 40) return '💛 "There’s potential — give it a few memorable dates."';
        return '💔 "Opposites attract... but maybe not this time. Keep it friendly!"';
    };

    const displayResult = (finalScore, scores, data) => {
        const percentageEl = document.getElementById('result-percentage');
        const messageEl = document.getElementById('result-message');
        const breakdownEl = document.getElementById('result-breakdown');
        const summaryEl = document.getElementById('input-summary');

        // Animate score
        let currentScore = 0;
        percentageEl.textContent = '0%';
        const scoreAnimation = setInterval(() => {
            if (currentScore >= finalScore) {
                clearInterval(scoreAnimation);
                percentageEl.textContent = `${finalScore}%`;
                // Add pulse animation once score is final
                percentageEl.parentElement.classList.add('pulse');
            } else {
                currentScore++;
                percentageEl.textContent = `${currentScore}%`;
            }
        }, 25);

        // Set Message
        messageEl.innerHTML = getResultMessage(finalScore);

        // Populate Breakdown
        breakdownEl.innerHTML = `
            <h3>Score Breakdown</h3>
            <p>Names: <span>${Math.round(scores.name)} / 50</span></p>
            <p>Ages: <span>${scores.age} / 20</span></p>
            <p>Color: <span>${scores.color} / 10</span></p>
            <p>Food: <span>${scores.food} / 20</span></p>
        `;

        // Populate Summary
        summaryEl.innerHTML = `
            <h3>Your Inputs</h3>
            <p>Names: <span>${data.name1} & ${data.name2}</span></p>
            <p>Ages: <span>${data.age1} & ${data.age2}</span></p>
            <p>Colors:
                <span style="display: inline-block; width: 16px; height: 16px; background-color: ${data.color1}; border: 1px solid #ccc; border-radius: 4px; vertical-align: middle;"></span>
                &
                <span style="display: inline-block; width: 16px; height: 16px; background-color: ${data.color2}; border: 1px solid #ccc; border-radius: 4px; vertical-align: middle;"></span>
            </p>
            <p>Foods: <span>${data.food1} & ${data.food2}</span></p>
        `;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validateStep(currentStep)) {
            const finalLoveData = {
                name1: name1Input.value, name2: name2Input.value,
                age1: age1Input.value, age2: age2Input.value,
                color1: color1Input.value, color2: color2Input.value,
                food1: food1Input.value, food2: food2Input.value,
            };

            const { finalScore, scores } = calculateFinalScore(finalLoveData);

            loveForm.classList.add('hidden');
            navButtons.classList.add('hidden');
            progressContainer.classList.add('hidden');
            resultSection.classList.remove('hidden');

            displayResult(finalScore, scores, finalLoveData);

            // Clear storage after showing result, so a refresh starts over
            localStorage.removeItem(STORAGE_KEY);
            loveData = {};
        }
    };

    const handleRestart = () => {
        localStorage.removeItem(STORAGE_KEY);
        loveData = {};
        loveForm.reset();
        color1Input.value = '#ff6b6b';
        color2Input.value = '#ff9a9e';

        currentStep = 1;
        updateUIForStep(currentStep);

        resultSection.classList.add('hidden');
        loveForm.classList.remove('hidden');
        navButtons.classList.remove('hidden');
        progressContainer.classList.remove('hidden');
    };

    // --- Event Listeners ---
    nextBtn.addEventListener('click', handleNext);
    backBtn.addEventListener('click', handleBack);
    stepperSteps.forEach(stepEl => stepEl.addEventListener('click', handleStepClick));
    loveForm.addEventListener('submit', handleSubmit);
    restartBtn.addEventListener('click', handleRestart);

    // --- Initialization ---
    loadData();
    updateUIForStep(currentStep);
});
