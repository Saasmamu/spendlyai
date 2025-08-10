document.addEventListener('DOMContentLoaded', () => {
    const loveForm = document.getElementById('love-form');
    const resultSection = document.getElementById('result-section');
    const restartBtn = document.getElementById('restart-btn');
    const name1Input = document.getElementById('name1');
    const name2Input = document.getElementById('name2');

    loveForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name1 = name1Input.value.trim();
        const name2 = name2Input.value.trim();

        if (name1 && name2) {
            const score = calculateCompatibility(name1, name2);
            displayResult(score);
            loveForm.classList.add('hidden');
            resultSection.classList.remove('hidden');
        }
    });

    restartBtn.addEventListener('click', () => {
        resultSection.classList.add('hidden');
        loveForm.classList.remove('hidden');
        name1Input.value = '';
        name2Input.value = '';
    });

    function calculateCompatibility(name1, name2) {
        const combinedNames = name1.toLowerCase() + name2.toLowerCase();
        let charCodeSum = 0;
        for (let i = 0; i < combinedNames.length; i++) {
            charCodeSum += combinedNames.charCodeAt(i);
        }
        // Using a prime number like 101 helps distribute the results a bit more
        return charCodeSum % 101;
    }

    function getResultMessage(score) {
        if (score > 80) return "&#10084;&#65039; A match made in heaven! Start planning the wedding.";
        if (score > 60) return "&#128149; Looking good! With a little effort, this could be amazing.";
        if (score > 40) return "&#128155; There’s potential, but you might need some date nights.";
        return "&#128148; Opposites attract… but maybe not this time.";
    }

    function displayResult(score) {
        const percentageEl = document.getElementById('result-percentage');
        const messageEl = document.getElementById('result-message');

        // Animate score
        let currentScore = 0;
        percentageEl.textContent = '0%';
        const scoreAnimation = setInterval(() => {
            currentScore++;
            percentageEl.textContent = `${currentScore}%`;
            if (currentScore >= score) {
                clearInterval(scoreAnimation);
                percentageEl.textContent = `${score}%`;
            }
        }, 20);

        messageEl.innerHTML = getResultMessage(score);
    }

    // Create animated hearts continuously
    const heartsBg = document.getElementById('hearts-bg');
    if (heartsBg) {
        setInterval(() => {
            const heart = document.createElement('div');
            heart.classList.add('heart');
            heart.innerHTML = '&#10084;&#65039;';
            heart.style.left = `${Math.random() * 100}vw`;
            heart.style.animationDuration = `${Math.random() * 2 + 8}s`; // 8-10s duration
            heart.style.opacity = Math.random();
            heart.style.fontSize = `${Math.random() * 1.5 + 0.5}rem`; // 0.5-2rem size
            heartsBg.appendChild(heart);

            setTimeout(() => {
                heart.remove();
            }, 10000);
        }, 500);
    }
});
