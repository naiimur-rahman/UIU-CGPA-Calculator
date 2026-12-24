window.UIU = window.UIU || {};

UIU.games = {
    init() {
        const { getEl, shuffle, showNotification } = UIU.utils;
        // Game Elements
        const 
            gameModal = getEl('game-modal');
        const 
            openGameModalBtn = getEl('open-game-modal');
        const 
            closeGameModalBtn = getEl('close-game-modal');
        const 
            gameSelection = getEl('game-selection');
        const 
            gameSelectBtns = document.querySelectorAll('.game-select-btn');
        const 
            gameContainers = document.querySelectorAll('.game-container');
        
        // --- Game Logic --- //
        let 
            isSnakeGameActive = false,
            wamGameActive = false, 
            isBreakoutGameActive = false;
        let 
            snakeGameLoop = null,
            wamGameTimer = null, 
            wamMoleTimer = null, 
            breakoutGameLoop = null, 
            paddleMoveInterval = null;
        
        const 
            selectGame = (gameKey) => {
            gameContainers.forEach(container =>
                container.classList.toggle('active', container.id === `game-${gameKey}`));
            if (gameKey !== 'snake' && isSnakeGameActive) 
                stopSnakeGame();
            if (gameKey !== 'whac-a-mole' && wamGameActive) 
                stopWamGame();
            if (gameKey !== 'breakout' && isBreakoutGameActive) 
                stopBreakoutGame();
            if (gameKey === 'snake') 
                startSnakeGame();
            else if (gameKey === 'breakout') 
                startBreakoutGame();
            gameSelectBtns.forEach(btn => {
                btn.classList.toggle(
                    'btn-primary', 
                    btn.dataset.game === gameKey
                );
                btn.classList.toggle(
                    'btn-neutral', 
                    btn.dataset.game !== gameKey
                );
            });
        };
        
        // Tic-Tac-Toe
        const 
            tttBoard = getEl('tic-tac-toe-board'), 
            tttCells = document.querySelectorAll('.ttt-cell'), 
            tttStatus = getEl('ttt-status'), 
            tttResetBtn = getEl('ttt-reset-btn');
        const 
            TTT_PLAYER = 'X',
            TTT_BOT = 'O';
        let 
            currentTTTPlayer, 
            tttBoardState, 
            tttGameActive;
        const
            tttWinningConditions = [ [0,1,2], [3,4,5], [6,7,8], [0,3,6], [1,4,7], [2,5,8], [0,4,8], [2,4,6] ];
        const 
            handleTTTCellClick = (e) => {
            const 
                cell = e.target.closest('.ttt-cell');
                if (!cell || cell.classList.contains('disabled')) 
                    return;
            const
                index = parseInt(cell.dataset.index); 
                if (tttBoardState[index] !== null || !tttGameActive || currentTTTPlayer !== TTT_PLAYER) 
                    return;
            makeTTTMove(index, TTT_PLAYER);
            if (checkTTTWin(TTT_PLAYER)) {
                tttStatus.textContent = `You win! 🎉`; 
                tttGameActive = false; 
                disableTTTBoard(); 
                return;
            }
            else if (isTTTDraw()) {
                tttStatus.textContent = "It's a draw! 🤝";
                tttGameActive = false;
                disableTTTBoard();
                return; 
            }
            switchTTTPlayer(TTT_BOT); 
            setTimeout(botMove, 500);
        };
        const makeTTTMove = (index, player) => { 
            tttBoardState[index] = player; 
            const 
                cell = tttCells[index];
                cell.querySelector('span').textContent = player;
                cell.classList.add('occupied', player, 'disabled');
        };
        const 
            switchTTTPlayer = (nextPlayer) => {
                currentTTTPlayer = nextPlayer; 
                tttStatus.textContent = nextPlayer === TTT_PLAYER ? "Your Turn (X)" : "Bot's Turn (O)"; 
                if (nextPlayer === TTT_BOT) 
                    disableTTTBoard(false); 
                else 
                    enableTTTBoard(); 
            };
        const 
            disableTTTBoard = (all = true) => 
                tttCells.forEach(cell => {
                    if (all || !cell.classList.contains('occupied')) 
                        cell.classList.add('disabled'); 
                });
        const 
            enableTTTBoard = () => 
                tttCells.forEach(cell => {
                    if (!cell.classList.contains('occupied'))
                        cell.classList.remove('disabled'); 
                });
        const 
            botMove = () => { 
                if (!tttGameActive || currentTTTPlayer !== TTT_BOT) 
                    return; 
                let bestMove = findBestMove();
                if (bestMove !== -1) {
                    makeTTTMove(bestMove, TTT_BOT); 
                    if (checkTTTWin(TTT_BOT)) { 
                        tttStatus.textContent = `Bot wins! 🤖`; 
                        tttGameActive = false; 
                        disableTTTBoard();
                        return; 
                    } else if (isTTTDraw()) {
                        tttStatus.textContent = "It's a draw! 🤝";
                        tttGameActive = false; 
                        disableTTTBoard(); 
                        return; 
                    } 
                } 
                switchTTTPlayer(TTT_PLAYER); 
            };
        const 
            findBestMove = () => {
                for (let i = 0; i < 9; i++) 
                    if (tttBoardState[i] === null) {
                        tttBoardState[i] = TTT_BOT; 
                        if (checkTTTWin(TTT_BOT)) { 
                            tttBoardState[i] = null;
                            return i; 
                        } 
                        tttBoardState[i] = null; 
                    } 
                for (let i = 0; i < 9; i++) 
                    if (tttBoardState[i] === null) { 
                        tttBoardState[i] = TTT_PLAYER; 
                        if (checkTTTWin(TTT_PLAYER)) { 
                            tttBoardState[i] = null; 
                            return i; 
                        } 
                        tttBoardState[i] = null;
                    } if (tttBoardState[4] === null) 
                    return 4; 
                const
                    corners = [0, 2, 6, 8],
                    availableCorners = corners.filter(i => tttBoardState[i] === null); 
                if (availableCorners.length > 0)
                    return availableCorners[Math.floor(Math.random() * availableCorners.length)]; 
                const 
                    availableCells = []; 
                for (let i = 0; i < 9; i++) 
                    if (tttBoardState[i] === null)
                        availableCells.push(i); 
                if (availableCells.length > 0) 
                    return availableCells[Math.floor(Math.random() * availableCells.length)]; 
                return -1; 
            };
        const
            checkTTTWin = (player) =>
                tttWinningConditions.some(c => c.every(i => tttBoardState[i] === player));
        const 
            isTTTDraw = () => 
                tttBoardState.every(cell => cell !== null);
        const 
            resetTTTGame = () => { 
                tttBoardState = Array(9).fill(null); 
                tttGameActive = true;
                currentTTTPlayer = TTT_PLAYER;
                tttCells.forEach(cell => {
                    cell.querySelector('span').textContent = 'X';
                    cell.classList.remove('occupied', 'X', 'O', 'disabled');
                });
                tttStatus.textContent = `Your Turn (X)`; 
                enableTTTBoard(); 
            };
        const 
            initializeTTTGame = () => { 
                tttBoard.addEventListener('click', handleTTTCellClick); 
                tttResetBtn.addEventListener('click', resetTTTGame);
                resetTTTGame(); 
            };
        
        // Memory Match
        const
            memoryBoard = getEl('memory-board'), 
            memoryStatus = getEl('memory-status'), 
            memoryResetBtn = getEl('memory-reset-btn'), 
            memoryDifficultySelect = getEl('memory-difficulty-select');
        const 
            memoryAllEmojis = ['🎓', '💻', '📚', '💡', '🧪', '📈', '🚀', '🧠', '🧩', '🏆'];
        const 
            memoryDifficultySettings = { 
                easy: { pairs: 6, cols: 4 },
                medium: { pairs: 8, cols: 4 }, 
                hard: { pairs: 10, cols: 5 } 
            };
        let 
            currentMemoryDifficulty = 'easy',
            memoryCards, 
            flippedCards,
            matchedPairs, 
            memoryMoves, 
            canFlip;
        const 
            startMemoryGame = () => {
                const
                    settings = memoryDifficultySettings[currentMemoryDifficulty]; 
                const 
                    emojis = memoryAllEmojis.slice(0, settings.pairs); 
                    memoryCards = shuffle([...emojis, ...emojis]);
                    flippedCards = []; 
                    matchedPairs = 0; 
                    memoryMoves = 0; 
                    canFlip = true; 
                    memoryStatus.textContent = "Moves: 0"; 
                    memoryBoard.innerHTML = ''; 
                    memoryBoard.style.gridTemplateColumns = `repeat(${settings.cols}, 1fr)`;
                    memoryCards.forEach((emoji, index) => {
                        const 
                            card = document.createElement('div'); 
                            card.className = 'memory-card'; 
                            card.dataset.index = index;
                            card.innerHTML = `<div class="memory-card-face memory-card-front">${emoji}</div><div class="memory-card-face memory-card-back"><i data-lucide="help-circle"></i></div>`;
                            card.addEventListener('click', () => 
                                flipMemoryCard(card, emoji));
                                memoryBoard.appendChild(card); 
                        }); 
                        if (lucide && typeof lucide.createIcons === 'function') {
                            lucide.createIcons(); 
                        } 
            };
        const
            flipMemoryCard = (card, emoji) => { 
                if (!canFlip || card.classList.contains('is-flipped') || card.classList.contains('is-matched')) 
                    return; 
                card.classList.add('is-flipped'); 
                flippedCards.push({
                    card, emoji 
                }); if (flippedCards.length === 2) { 
                    canFlip = false; 
                    memoryMoves++; 
                    memoryStatus.textContent = `Moves: ${memoryMoves}`; 
                    checkForMemoryMatch(); 
                } 
            };
        const 
            checkForMemoryMatch = () => {
                const
                    [first, second] = flippedCards;
                if (first.emoji === second.emoji)
                    disableMemoryCards(first.card, second.card);
                else 
                    unflipMemoryCards(first.card, second.card); 
            };
        const 
            disableMemoryCards = (c1, c2) => {
                c1.classList.add('is-matched');
                c2.classList.add('is-matched');
                matchedPairs++; 
                flippedCards = [];
                canFlip = true;
                if (matchedPairs === memoryDifficultySettings[currentMemoryDifficulty].pairs) setTimeout(() =>
                    memoryStatus.textContent = `You won in ${memoryMoves} moves! 🎉`, 500); 
            };
        const 
            unflipMemoryCards = (c1, c2) =>
                setTimeout(() => {
                    c1.classList.remove('is-flipped'); 
                    c2.classList.remove('is-flipped'); 
                    flippedCards = []; 
                    canFlip = true; 
                }, 1000);
        const 
            initializeMemoryGame = () => { 
                memoryResetBtn.addEventListener('click', startMemoryGame);
                memoryDifficultySelect.addEventListener('click', (e) => {
                    const btn = e.target.closest('button'); 
                    if (!btn || !btn.dataset.difficulty) 
                        return; 
                    currentMemoryDifficulty = btn.dataset.difficulty;
                    memoryDifficultySelect.querySelectorAll('button').forEach(b => { 
                        b.classList.remove('btn-primary');
                        b.classList.add('btn-neutral'); 
                    });
                    btn.classList.add('btn-primary'); 
                    btn.classList.remove('btn-neutral');
                    startMemoryGame(); 
                });
                startMemoryGame();
            };
        
        // Snake Game
        const 
            snakeCanvas = getEl('snake-canvas'), 
            snakeCtx = snakeCanvas.getContext('2d'), 
            snakeStatus = getEl('game-status-snake'), 
            snakeResetBtn = getEl('snake-reset-btn');
        const 
            snakeGridSize = 20; 
        let 
            snake, 
            food, 
            score,
            direction,
            gameSpeed;
        const 
            resetSnakeGame = () => {
                snake = [{ x: 10, y: 10 }]; 
                food = getRandomFoodPos(); 
                score = 0; 
                direction = 'right'; 
                gameSpeed = 150; 
                snakeStatus.textContent = `Score: 0`; 
                if (snakeGameLoop) 
                    clearInterval(snakeGameLoop);
                snakeGameLoop = null;
                isSnakeGameActive = false;
            };
        const 
            startSnakeGame = () => {
                if (isSnakeGameActive && snakeGameLoop) 
                    return;
                resetSnakeGame();
                isSnakeGameActive = true;
                document.addEventListener('keydown', handleSnakeKeyInput); 
                snakeGameLoop = setInterval(snakeGameLoopFunction, gameSpeed); 
            };
        const 
            stopSnakeGame = () => { 
                isSnakeGameActive = false;
                if (snakeGameLoop)
                    clearInterval(snakeGameLoop);
                    snakeGameLoop = null;
                    document.removeEventListener('keydown', handleSnakeKeyInput); 
            };
        const 
            getRandomFoodPos = () => ({
                x: Math.floor(Math.random() * (snakeCanvas.width / snakeGridSize)), 
                y: Math.floor(Math.random() * (snakeCanvas.height / snakeGridSize)) 
            });
        const
            drawSnake = () => {
                if (!isSnakeGameActive) 
                    return; 
                snakeCtx.fillStyle = body.dataset.theme === 'dark' ? 'rgba(26, 26, 26, 0.7)' : '#fdfdff'; 
                snakeCtx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height); 
                snakeCtx.fillStyle = '#e53e3e'; 
                snakeCtx.fillRect(food.x * snakeGridSize, food.y * snakeGridSize, snakeGridSize, snakeGridSize); 
                snake.forEach((segment, index) => { 
                    snakeCtx.fillStyle = index === 0 ? '#4f46e5' : '#6366f1'; 
                    snakeCtx.fillRect(segment.x * snakeGridSize, segment.y * snakeGridSize, snakeGridSize, snakeGridSize); 
                    snakeCtx.strokeStyle = body.dataset.theme === 'dark' ? '#1a1a1a' : '#fff'; 
                    snakeCtx.strokeRect(segment.x * snakeGridSize, segment.y * snakeGridSize, snakeGridSize, snakeGridSize); 
                }); 
            };
        const 
            updateSnake = () => {
                if (!isSnakeGameActive) 
                    return; 
                const 
                    head = { ...snake[0] }; 
                switch (direction) {
                    case 'up': head.y--;
                        break; 
                    case 'down': head.y++; 
                        break; 
                    case 'left': head.x--; 
                        break; 
                    case 'right': head.x++;
                        break; 
                } if (head.x < 0 || head.x >= snakeCanvas.width / snakeGridSize || head.y < 0 || head.y >= snakeCanvas.height / snakeGridSize) {
                    gameOverSnake();
                    return; 
                } for (let i = 1; i < snake.length; i++) 
                    if (head.x === snake[i].x && head.y === snake[i].y) {
                        gameOverSnake(); 
                        return; 
                    } 
                snake.unshift(head); 
                if (head.x === food.x && head.y === food.y) {
                    score++; 
                    snakeStatus.textContent = `Score: ${score}`; 
                    food = getRandomFoodPos(); 
                } else 
                    snake.pop(); 
            };
        const 
            gameOverSnake = () => {
                stopSnakeGame();
                snakeStatus.textContent = `Game Over! Score: ${score}`; 
            };
        const 
            snakeGameLoopFunction = () => {
                if (!isSnakeGameActive) 
                    return;
                updateSnake(); 
                drawSnake(); 
            };
        const 
            handleSnakeKeyInput = (e) => {
                const
                    key = e.key; 
                let
                    changed = false;
                if ((key === 'ArrowUp' || key === 'w') && direction !== 'down') {
                    direction = 'up'; 
                    changed = true; 
                } else if ((key === 'ArrowDown' || key === 's') && direction !== 'up') { 
                    direction = 'down'; 
                    changed = true; 
                } else if ((key === 'ArrowLeft' || key === 'a') && direction !== 'right') { 
                    direction = 'left'; 
                    changed = true; 
                } else if ((key === 'ArrowRight' || key === 'd') && direction !== 'left') { 
                    direction = 'right'; 
                    changed = true; 
                } if (changed) 
                    e.preventDefault(); 
            };
        const
            initializeSnakeGame = () => {
                snakeResetBtn.addEventListener('click', startSnakeGame);
                getEl('snake-up').addEventListener('click', () => {
                    if(direction !== 'down') direction = 'up'; 
                }); 
                getEl('snake-down').addEventListener('click', () => {
                    if(direction !== 'up') direction = 'down';
                });
                getEl('snake-left').addEventListener('click', () => {
                    if(direction !== 'right') direction = 'left'; 
                }); 
                getEl('snake-right').addEventListener('click', () => { 
                    if(direction !== 'left') direction = 'right';
                });
                resetSnakeGame();
            };
        
        // Whac-A-Mole
        const 
            wamBoard = getEl('wam-board'), 
            wamStatus = getEl('game-status-wam'), 
            wamTimer = getEl('game-status-timer-wam'), 
            wamStartBtn = getEl('wam-start-btn');
        let
            wamScore, wamTimeLeft, wamHoles = [];
        const 
            initializeWamGame = () => {
                wamBoard.innerHTML = '';
                wamHoles = []; 
                for (let i = 0; i < 9; i++) {
                    const hole = document.createElement('div');
                    hole.className = 'wam-hole';
                    const mole = document.createElement('div');
                    mole.className = 'wam-mole';
                    mole.textContent = '😵';
                    hole.appendChild(mole);
                    wamBoard.appendChild(hole);
                    wamHoles.push(mole); 
                } 
                wamStartBtn.addEventListener('click', startWamGame); 
                wamBoard.addEventListener('click', whackMole); 
                wamStatus.textContent = '0'; 
                wamTimer.textContent = 'Time: 30s'; 
                wamStartBtn.disabled = false; 
                wamStartBtn.classList.remove('opacity-50', 'cursor-not-allowed'); 
                wamStartBtn.innerHTML = '<i data-lucide="play" class="w-5 h-5"></i>Start Game'; 
                if (lucide && typeof lucide.createIcons === 'function') {
                    lucide.createIcons(); 
                } 
            };
        const 
            startWamGame = () => {
                if (wamGameActive) 
                    return; 
                wamScore = 0; 
                wamTimeLeft = 30;
                wamGameActive = true;
                wamStatus.textContent = wamScore;
                wamTimer.textContent = `Time: ${wamTimeLeft}s`; 
                wamStartBtn.disabled = true; 
                wamStartBtn.classList.add('opacity-50', 'cursor-not-allowed'); 
                wamStartBtn.innerHTML = '<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i>Playing...';
                if (lucide && typeof lucide.createIcons === 'function') {
                    lucide.createIcons(); 
                } 
                wamGameTimer = setInterval(() => {
                    wamTimeLeft--;
                    wamTimer.textContent = `Time: ${wamTimeLeft}s`;
                    if (wamTimeLeft <= 0) 
                        stopWamGame(); 
                }, 1000); 
                popMole(); 
            };
        const
            stopWamGame = () => {
                wamGameActive = false;
                if (wamGameTimer) 
                    clearInterval(wamGameTimer);
                if (wamMoleTimer) 
                    clearTimeout(wamMoleTimer); 
                wamGameTimer = null; 
                wamMoleTimer = null; 
                wamTimer.textContent = `Game Over! Final Score: ${wamScore}`;
                wamStartBtn.disabled = false; 
                wamStartBtn.classList.remove('opacity-50', 'cursor-not-allowed');
                wamStartBtn.innerHTML = '<i data-lucide="play" class="w-5 h-5"></i>Start Game'; 
                if (lucide && typeof lucide.createIcons === 'function') { 
                    lucide.createIcons(); 
                } 
                wamHoles.forEach(mole => mole.classList.remove('up')); 
            };
        const
            popMole = () => {
                if (!wamGameActive)
                    return;
                wamHoles.forEach(mole => mole.classList.remove('up'));
                const randomHole = wamHoles[Math.floor(Math.random() * wamHoles.length)];
                randomHole.classList.add('up'); 
                const upTime = Math.random() * (1000 - 400) + 400; setTimeout(() => {
                    if(wamGameActive) 
                        randomHole.classList.remove('up'); 
                }, upTime); 
                const 
                    nextPopTime = Math.random() * (1000 - 300) + 300;
                    wamMoleTimer = setTimeout(() => {
                        if (wamGameActive) 
                            popMole(); 
                    }, nextPopTime);
            };
        const 
            whackMole = (e) => {
                if (!wamGameActive)
                    return;
                const 
                    hole = e.target.closest('.wam-hole'); 
                if (!hole)
                    return; 
                const
                    mole = hole.querySelector('.wam-mole');
                if (mole && mole.classList.contains('up')) { 
                    wamScore++; 
                    wamStatus.textContent = wamScore;
                    mole.classList.remove('up');
                } 
            };
        
        // Word Guess
        const 
            wgStatus = getEl('wg-status'), 
            wgWordDisplay = getEl('wg-word-display'),
            wgGuessedLettersEl = getEl('wg-guessed-letters'), 
            wgInputArea = getEl('wg-input-area'), 
            wgLetterInput = getEl('wg-letter-input'), 
            wgResetBtn = getEl('wg-reset-btn');
        const
            wgWordList = ['APPLE', 'BANANA', 'ORANGE', 'GRAPE', 'LEMON',
                          'MANGO', 'PEACH', 'BERRY', 'CHERRY', 'PLUM', 
                          'HOUSE', 'TABLE', 'CHAIR', 'LIGHT', 'FLOOR', 
                          'DOOR', 'WINDOW', 'ROOF', 'GARDEN', 'WATER',
                          'CLOUD', 'FLOWER', 'TREE', 'GRASS', 'STONE', 
                          'RIVER', 'OCEAN', 'BEACH', 'MOUNTAIN', 'VALLEY',
                          'SUNNY', 'HAPPY', 'MUSIC', 'DANCE', 'SMILE', 
                          'LAUGH', 'FRIEND', 'FAMILY', 'SCHOOL', 'STUDY',
                          'LEARN', 'TEACH', 'WRITE', 'READ', 'SPEAK',
                          'LISTEN', 'COMPUTER', 'PHONE', 'EMAIL', 'BUTTON'];
        let 
            wgTargetWord, wgWordState, wgGuessedLetters, wgGuessesLeft, wgGameActive;
        const 
            startWordGuessGame = () => {
                wgGameActive = true;
                wgGuessesLeft = 6; 
                wgGuessedLetters = []; 
                wgTargetWord = wgWordList[Math.floor(Math.random() * wgWordList.length)]; 
                wgWordState = Array(wgTargetWord.length).fill('_'); 
                let
                    lettersToReveal = wgTargetWord.length <= 4 ? 1 : wgTargetWord.length <= 7 ? 2 : 3;
                const 
                    indices = Array.from(Array(wgTargetWord.length).keys());
                    shuffle(indices); 
                for (let i = 0; i < lettersToReveal; i++) {
                    const 
                        revealIndex = indices[i];
                        wgWordState[revealIndex] = wgTargetWord[revealIndex]; 
                    if (!wgGuessedLetters.includes(wgTargetWord[revealIndex])) 
                        wgGuessedLetters.push(wgTargetWord[revealIndex]);
                } 
                wgStatus.textContent = `Guesses left: ${wgGuessesLeft}`;
                wgStatus.classList.remove('text-green-500', 'text-red-500'); 
                wgGuessedLettersEl.textContent = `Guessed: ${wgGuessedLetters.join(', ')}`;
                wgInputArea.style.display = 'flex';
                wgLetterInput.value = ''; 
                wgLetterInput.disabled = false;
                updateWordDisplay();
            };
        const 
            updateWordDisplay = () => {
                wgWordDisplay.innerHTML = ''; 
                wgWordState.forEach(letter => { 
                    const
                        letterEl = document.createElement('div'); 
                        letterEl.className = 'wg-letter'; 
                        letterEl.textContent = letter; 
                        wgWordDisplay.appendChild(letterEl); 
                }); 
            };
        const 
            handleWordGuess = (e) => { 
                e.preventDefault(); 
                if (!wgGameActive)
                    return; 
                const 
                    letter = wgLetterInput.value.toUpperCase(); 
                    wgLetterInput.value = ''; 
                if (!letter || letter.length !== 1 || !/[A-Z]/.test(letter)) {
                    showNotification("Please enter a single letter.", "error"); 
                    return; 
                } if (wgGuessedLetters.includes(letter)) {
                    showNotification("You already guessed that letter.", "error");
                    return; 
                }
                wgGuessedLetters.push(letter);
                wgGuessedLettersEl.textContent = `Guessed: ${wgGuessedLetters.join(', ')}`;
                if (wgTargetWord.includes(letter)) {
                    let 
                        correct = false; 
                    for (let i = 0; i < wgTargetWord.length; i++) 
                        if (wgTargetWord[i] === letter) {
                            wgWordState[i] = letter;
                            correct = true; 
                        } if (correct) 
                        updateWordDisplay();
                } else {
                    wgGuessesLeft--; 
                    wgStatus.textContent = `Guesses left: ${wgGuessesLeft}`;
                } 
                checkWordGuessWinLoss(); 
            };
        const 
            checkWordGuessWinLoss = () => {
                if (wgWordState.join('') === wgTargetWord) { 
                    wgStatus.textContent = "You win! 🎉";
                    wgStatus.classList.add('text-green-500');
                    wgGameActive = false; 
                    wgInputArea.style.display = 'none'; 
                    wgLetterInput.disabled = true; 
                } else if (wgGuessesLeft <= 0) { 
                    wgStatus.textContent = `You lose! The word was: ${wgTargetWord}`;
                    wgStatus.classList.add('text-red-500');
                    wgGameActive = false; 
                    wgInputArea.style.display = 'none'; 
                    wgLetterInput.disabled = true;
                }
            };
        const
            initializeWordGuessGame = () => { 
                wgInputArea.addEventListener('submit', handleWordGuess);
                wgResetBtn.addEventListener('click', startWordGuessGame);
                startWordGuessGame();
            };
        
        // Breakout Game
        const
            breakoutCanvas = getEl('breakout-canvas'),
            breakoutCtx = breakoutCanvas.getContext('2d'), 
            breakoutScoreEl = getEl('breakout-score'), 
            breakoutLivesEl = getEl('breakout-lives'), 
            breakoutResetBtn = getEl('breakout-reset-btn'),
            breakoutLeftBtn = getEl('breakout-left'), 
            breakoutRightBtn = getEl('breakout-right');
        let
            ballRadius = 8, 
            ballX, ballY, ballDX, ballDY, paddleHeight = 10, 
            paddleWidth = 75, 
            paddleX, paddleSpeed = 7,
            isMovingLeft = false,
            isMovingRight = false;
        let 
            brickRowCount = 5, 
            brickColumnCount = 7, 
            brickWidth = 55, 
            brickHeight = 15,
            brickPadding = 5,
            brickOffsetTop = 30,
            brickOffsetLeft = 30,
            bricks = [];
        const 
            BONUS_BRICK_COUNT = 3,
            BONUS_POINTS = 5,
            NORMAL_POINTS = 1;
        function 
            initializeBricks() {
                bricks = [];
                let bonusPlaced = 0,
                    totalBricks = brickColumnCount * brickRowCount; 
                for (let c = 0; c < brickColumnCount; c++) {
                    bricks[c] = [];
                    for (let r = 0; r < brickRowCount; r++) { 
                        let isBonus = false;
                        if (bonusPlaced < BONUS_BRICK_COUNT && Math.random() < (BONUS_BRICK_COUNT - bonusPlaced) / (totalBricks - (c * brickRowCount + r))) {
                            isBonus = true; 
                            bonusPlaced++; 
                        } 
                        bricks[c][r] = {
                            x: 0, y: 0, 
                            status: 1, 
                            bonus: isBonus
                        }; 
                    } 
                } 
                while (bonusPlaced < BONUS_BRICK_COUNT) {
                    let
                        c = Math.floor(Math.random() * brickColumnCount), 
                        r = Math.floor(Math.random() * brickRowCount); 
                    if (bricks[c] && bricks[c][r] && !bricks[c][r].bonus) {
                        bricks[c][r].bonus = true; bonusPlaced++; 
                    } 
                } 
            }
        function 
            resetBreakoutGame() {
                breakoutScore = 0; 
                lives = 3;
                ballX = breakoutCanvas.width / 2; 
                ballY = breakoutCanvas.height - 30; 
                ballDX = 2.5; 
                ballDY = -2.5; 
                paddleX = (breakoutCanvas.width - paddleWidth) / 2;
                initializeBricks();
                breakoutScoreEl.textContent = `Score: ${breakoutScore}`; 
                breakoutLivesEl.textContent = `Lives: ${lives}`;
                if (breakoutGameLoop) 
                    cancelAnimationFrame(breakoutGameLoop); 
                breakoutGameLoop = null; 
                isBreakoutGameActive = false; 
                isMovingLeft = false; 
                isMovingRight = false; 
                if (paddleMoveInterval)
                    clearInterval(paddleMoveInterval);
                paddleMoveInterval = null; 
            }
        function 
            startBreakoutGame() {
                if (isBreakoutGameActive && breakoutGameLoop) 
                    return; 
                resetBreakoutGame(); 
                isBreakoutGameActive = true;
                breakoutCanvas.addEventListener('mousemove', handleBreakoutMouseMove);
                breakoutCanvas.addEventListener('touchmove', handleBreakoutTouchMove, {
                    passive: false 
                }); 
                breakoutCanvas.addEventListener('touchstart', handleBreakoutTouchMove, { 
                    passive: false 
                }); 
                breakoutLeftBtn.addEventListener('touchstart', () =>
                    isMovingLeft = true, { passive: true });
                breakoutLeftBtn.addEventListener('touchend', () =>
                    isMovingLeft = false); 
                breakoutRightBtn.addEventListener('touchstart', () => 
                    isMovingRight = true, { passive: true }); 
                breakoutRightBtn.addEventListener('touchend', () =>
                    isMovingRight = false); 
                breakoutLeftBtn.addEventListener('mousedown', () =>
                    isMovingLeft = true);
                breakoutLeftBtn.addEventListener('mouseup', () => 
                    isMovingLeft = false);
                breakoutLeftBtn.addEventListener('mouseleave', () =>
                    isMovingLeft = false); 
                breakoutRightBtn.addEventListener('mousedown', () =>
                    isMovingRight = true); 
                breakoutRightBtn.addEventListener('mouseup', () => 
                    isMovingRight = false); 
                breakoutRightBtn.addEventListener('mouseleave', () => 
                    isMovingRight = false); 
                paddleMoveInterval = setInterval(movePaddleWithButtons, 20);
                breakoutGameLoop = requestAnimationFrame(drawBreakout); 
            }
        function 
            stopBreakoutGame() {
                isBreakoutGameActive = false;
                if (breakoutGameLoop) 
                    cancelAnimationFrame(breakoutGameLoop);
                breakoutGameLoop = null;
                if (paddleMoveInterval) 
                    clearInterval(paddleMoveInterval);
                paddleMoveInterval = null;
                isMovingLeft = false;
                isMovingRight = false; 
                breakoutCanvas.removeEventListener('mousemove', handleBreakoutMouseMove);
                breakoutCanvas.removeEventListener('touchmove', handleBreakoutTouchMove); 
                breakoutCanvas.removeEventListener('touchstart', handleBreakoutTouchMove); 
            }
        function movePaddleWithButtons() {
            if (!isBreakoutGameActive) 
                return; 
            if (isMovingLeft) {
                paddleX -= paddleSpeed; 
                if (paddleX < 0) paddleX = 0;
            } else if (isMovingRight) {
                paddleX += paddleSpeed; 
                if (paddleX + paddleWidth > breakoutCanvas.width) 
                    paddleX = breakoutCanvas.width - paddleWidth;
            } 
        }
        function 
            drawBall() {
                breakoutCtx.beginPath();
                breakoutCtx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2); 
                breakoutCtx.fillStyle = '#4f46e5';
                breakoutCtx.fill(); 
                breakoutCtx.closePath();
            }
        function 
            drawPaddle() {
                breakoutCtx.beginPath();
                breakoutCtx.rect(paddleX, breakoutCanvas.height - paddleHeight, paddleWidth, paddleHeight); 
                breakoutCtx.fillStyle = '#10b981';
                breakoutCtx.fill();
                breakoutCtx.closePath();
            }
        function drawBricks() { 
            const 
                brickColors = ['#ef4444', '#f59e0b', '#84cc16', '#22c55e', '#0ea5e9'],
                bonusColor = '#FFD700'; 
            for (let c = 0; c < brickColumnCount; c++) 
                for (let r = 0; r < brickRowCount; r++) 
                    if (bricks[c][r].status === 1) {
                        let 
                            bX = c * (brickWidth + brickPadding) + brickOffsetLeft, 
                            bY = r * (brickHeight + brickPadding) + brickOffsetTop; 
                        bricks[c][r].x = bX; bricks[c][r].y = bY; 
                        breakoutCtx.beginPath(); 
                        breakoutCtx.rect(bX, bY, brickWidth, brickHeight); 
                        breakoutCtx.fillStyle = bricks[c][r].bonus ? bonusColor : brickColors[r % brickColors.length]; 
                        breakoutCtx.fill(); breakoutCtx.closePath(); 
                    } 
        }
        function 
            collisionDetection() {
                for (let c = 0; c < brickColumnCount; c++) 
                    for (let r = 0; r < brickRowCount; r++) {
                        let b = bricks[c][r]; 
                        if (b.status === 1 && ballX + ballRadius > b.x && ballX - ballRadius < b.x + brickWidth && ballY + ballRadius > b.y && ballY - ballRadius < b.y + brickHeight) { 
                            ballDY = -ballDY; 
                            b.status = 0; 
                            breakoutScore += b.bonus ? BONUS_POINTS : NORMAL_POINTS; 
                            breakoutScoreEl.textContent = `Score: ${breakoutScore}`; 
                            if (b.bonus) 
                                showNotification(`+${BONUS_POINTS} Bonus!`, 'success'); 
                            let 
                                remaining = 0; 
                            for(let col=0; col<brickColumnCount; col++) 
                                for(let row=0; row<brickRowCount; row++) 
                                    if (bricks[col][row].status===1) 
                                        remaining++; 
                            if (remaining === 0) { 
                                breakoutScoreEl.textContent = `YOU WIN! Score: ${breakoutScore}`;
                                stopBreakoutGame(); 
                            } 
                        } 
                    } 
            }
        function 
            drawBreakout() {
                if (!isBreakoutGameActive) 
                    return; 
                breakoutCtx.clearRect(0, 0, breakoutCanvas.width, breakoutCanvas.height); 
                drawBricks(); 
                drawBall(); 
                drawPaddle(); 
                collisionDetection(); 
                if (ballX + ballDX > breakoutCanvas.width - ballRadius || ballX + ballDX < ballRadius) ballDX = -ballDX;
                if (ballY + ballDY < ballRadius) ballDY = -ballDY; 
                else if (ballY + ballDY > breakoutCanvas.height - ballRadius - paddleHeight) 
                    if (ballX > paddleX && ballX < paddleX + paddleWidth) { 
                        let 
                            cP = (ballX - (paddleX + paddleWidth / 2)) / (paddleWidth / 2),
                            angle = cP * (Math.PI / 3); ballDX = 3 * Math.sin(angle); 
                        ballDY = -3 * Math.cos(angle); 
                    } else {
                        lives--;
                        breakoutLivesEl.textContent = `Lives: ${lives}`;
                        if (lives <= 0) { 
                            breakoutScoreEl.textContent = `GAME OVER! Score: ${breakoutScore}`;
                            stopBreakoutGame();
                        } else { 
                            ballX = breakoutCanvas.width / 2; 
                            ballY = breakoutCanvas.height - 30;
                            ballDX = 2.5 * (Math.random() < 0.5 ? 1 : -1); 
                            ballDY = -2.5; paddleX = (breakoutCanvas.width - paddleWidth) / 2; 
                        }
                    } 
                ballX += ballDX; ballY += ballDY; 
                breakoutGameLoop = requestAnimationFrame(drawBreakout); 
            }
        function 
            handleBreakoutMouseMove(e) { 
                let 
                    rX = e.clientX - breakoutCanvas.getBoundingClientRect().left;
                if (rX > paddleWidth / 2 && rX < breakoutCanvas.width - paddleWidth / 2)
                    paddleX = rX - paddleWidth / 2;
                else if (rX <= paddleWidth/2) 
                    paddleX = 0; 
                else
                    paddleX = breakoutCanvas.width - paddleWidth;
            }
        function 
            handleBreakoutTouchMove(e) {
                e.preventDefault();
                let 
                    touch = e.changedTouches[0],
                    rX = touch.clientX - breakoutCanvas.getBoundingClientRect().left; 
                if (rX > paddleWidth / 2 && rX < breakoutCanvas.width - paddleWidth / 2) 
                    paddleX = rX - paddleWidth / 2; 
                else if (rX <= paddleWidth/2) 
                    paddleX = 0; 
                else 
                    paddleX = breakoutCanvas.width - paddleWidth;
            }
        const 
            initializeBreakoutGame = () => {
                breakoutResetBtn.addEventListener('click', startBreakoutGame); 
                resetBreakoutGame(); 
            };
        
        // Game Modal Listeners
        openGameModalBtn.addEventListener('click', () => { 
            gameModal.classList.add('show'); 
            if (window.innerWidth < 1024) 
                showNotification("Enjoy the games! (Best experience on PC)", "info");
            if (lucide && typeof lucide.createIcons === 'function') {
                lucide.createIcons(); 
            } 
        });
        closeGameModalBtn.addEventListener('click', () => {
            gameModal.classList.remove('show'); 
            if (isSnakeGameActive) 
                stopSnakeGame(); 
            if (wamGameActive) 
                stopWamGame(); 
            if (isBreakoutGameActive) 
                stopBreakoutGame(); 
        });
        gameSelection.addEventListener('click', (e) => {
            const 
                btn = e.target.closest('.game-select-btn'); 
            if (btn && btn.dataset.game) 
                selectGame(btn.dataset.game); 
        });
        
        initializeTTTGame();
        initializeMemoryGame();
        initializeSnakeGame();
        initializeWamGame();
        initializeWordGuessGame();
        initializeBreakoutGame();
        selectGame('tic-tac-toe'); // Set default game
    }
};
