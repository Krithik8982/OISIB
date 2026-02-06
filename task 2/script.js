
document.addEventListener('DOMContentLoaded', () => {
    const expressionEl = document.getElementById('expression');
    const resultEl = document.getElementById('result');
    const buttons = document.querySelectorAll('.btn');

    let currentInput = '0';
    let expression = '';
    let lastAnswer = 0;
    let shouldResetInput = false;

    // Map keyboard keys to calculator keys
    const keyMap = {
        'Enter': 'enter',
        '=': 'enter',
        'Backspace': 'del',
        'Delete': 'clear',
        'Escape': 'clear',
        '+': '+',
        '-': '-',
        '*': '*',
        '/': '/',
        '%': '%',
        '.': '.',
        '(': '(',
        ')': ')',
        's': 'sqrt', // Shortcut for sort/root
        'r': 'sqrt'  // Shortcut for root
    };

    // Add click listeners
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const key = btn.dataset.key;
            handleInput(key);
            animateButton(btn);
        });
    });

    // Add keyboard listeners
    document.addEventListener('keydown', (e) => {
        const key = e.key;
        
        // Handle numbers
        if (/[0-9]/.test(key)) {
            handleInput(key);
            highlightButton(key);
            return;
        }

        // Handle mapped keys
        if (keyMap[key]) {
            handleInput(keyMap[key]);
            highlightButton(keyMap[key], true); // true indicates looking up via data-key matching logic
        }
    });

    function handleInput(key) {
        if (shouldResetInput && /[0-9.]/.test(key)) {
            currentInput = '';
            shouldResetInput = false;
        }

        if (/[0-9]/.test(key)) {
            if (currentInput === '0') currentInput = key;
            else currentInput += key;
        } else if (key === '.') {
            if (!currentInput.includes('.')) currentInput += '.';
        } else if (['+', '-', '*', '/', '%'].includes(key)) {
            if (currentInput === '' && expression === '') return; // Prevent start with op
            
            // If we just calculated, allow chaining
            if (shouldResetInput) {
                expression = currentInput + ' ' + key;
                shouldResetInput = false;
                currentInput = '0';
            } else {
                expression += ' ' + currentInput + ' ' + key;
                currentInput = '0';
            }
        } else if (key === 'enter') {
            calculate();
        } else if (key === 'clear') {
            currentInput = '0';
            expression = '';
        } else if (key === 'del') {
            if (currentInput.length > 1) {
                currentInput = currentInput.slice(0, -1);
            } else {
                currentInput = '0';
            }
        } else if (key === 'ans') {
            currentInput = lastAnswer.toString();
            shouldResetInput = true;
        } else if (key === 'pm') {
            if (currentInput !== '0') {
                if (currentInput.startsWith('-')) currentInput = currentInput.substring(1);
                else currentInput = '-' + currentInput;
            }
        } else if (key === 'sqrt') {
            currentInput = `sqrt(${currentInput})`;
        } else if (key === '(' || key === ')') {
            if (currentInput === '0') currentInput = key;
            else currentInput += key;
        }

        updateDisplay();
    }

    function calculate() {
        try {
            // Prepare expression string for evaluation
            let fullExpr = expression + ' ' + currentInput;
            
            // Replace visual operators with JS operators
            // Handle sqrt
            let evalExpr = fullExpr
                .replace(/sqrt\(([^)]+)\)/g, 'Math.sqrt($1)')
                .replace(/%/g, '/100'); // Simple percentage logic
            
            // Security: In a real app we'd use a parser. For this demo, valid characters only.
            // But for simplicity in this constrained environment, we'll execute it carefully.
            
            // Evaluate
            // using Function constructor is slightly safer than eval in strict mode scopes, but basically same here.
            
            // Cleaning up the expression for display first
            const displayCopy = fullExpr; 
            
            const result = new Function('return ' + evalExpr)();
            
            // Formatting result
            let formattedResult = parseFloat(result.toFixed(8)); // avoid 0.1+0.2 float errors
            
            lastAnswer = formattedResult;
            currentInput = formattedResult.toString();
            expression = displayCopy + ' =';
            shouldResetInput = true;
            
        } catch (error) {
            currentInput = 'Error';
            shouldResetInput = true;
        }
        updateDisplay();
    }

    function updateDisplay() {
        // Replace * with x and / with ÷ for display
        let displayExpr = expression
            .replace(/\*/g, 'x')
            .replace(/\//g, '÷');
            
        expressionEl.textContent = displayExpr;
        resultEl.textContent = currentInput;
    }

    function animateButton(btn) {
        // Remove class to reset animation if clicked rapidly
        btn.classList.remove('pressed');
        void btn.offsetWidth; // Trigger reflow
        btn.classList.add('pressed');
        setTimeout(() => btn.classList.remove('pressed'), 150);
    }

    function highlightButton(key, isMapped = false) {
        let btn;
        if (isMapped) {
            btn = document.querySelector(`.btn[data-key="${key}"]`);
        } else {
            // For numbers
            btn = document.querySelector(`.btn[data-key="${key}"]`);
        }
        
        if (btn) animateButton(btn);
    }
});
