class RomanticPuzzleGame {
    constructor() {
        this.currentPuzzle = null;
        this.puzzleData = {
            1: {
                title: "Nuestro Atardecer",
                image: "images.jpeg",
                message: "Mi amor, cada atardecer contigo es un regalo del cielo. Eres la luz que ilumina mis días y la estrella que guía mis noches. Te amo más que a todas las puestas de sol juntas. 🌅💕"
            },
            2: {
                title: "Cena Romántica",
                image: "/placeholder.svg?height=400&width=400&text=Cena+Romántica",
                message: "Cada cena contigo es una celebración de nuestro amor. No importa si es en un restaurante elegante o en casa, lo que importa es que estamos juntos. Eres mi compañía perfecta para toda la vida. 🕯️❤️"
            },
            3: {
                title: "Globos de Amor",
                image: "/placeholder.svg?height=400&width=400&text=Globos+de+Amor",
                message: "Como estos globos que vuelan alto en el cielo, mi amor por ti no tiene límites. Cada día que pasa, mi corazón se eleva más y más. Eres mi razón para sonreír y mi motivo para ser feliz. 🎈💖"
            }
        };
        
        this.completedPuzzles = JSON.parse(localStorage.getItem('completedPuzzles')) || [];
        this.moves = 0;
        this.puzzleState = [];
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateCardStatus();
        this.showUnlockedCards();
    }

    bindEvents() {
        // Eventos de selección de rompecabezas
        document.querySelectorAll('.puzzle-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const puzzleId = card.dataset.puzzle;
                this.startPuzzle(puzzleId);
            });
        });

        // Eventos de navegación
        document.getElementById('backBtn').addEventListener('click', () => {
            this.showScreen('homeScreen');
        });

        // Eventos de control del juego
        document.getElementById('shuffleBtn').addEventListener('click', () => {
            this.shufflePuzzle();
        });

        document.getElementById('hintBtn').addEventListener('click', () => {
            this.showHint();
        });

        // Eventos de modales
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });

        document.getElementById('claimCardBtn').addEventListener('click', () => {
            this.claimCard();
        });

        // Cerrar modales al hacer click fuera
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }

    startPuzzle(puzzleId) {
        this.currentPuzzle = puzzleId;
        const puzzle = this.puzzleData[puzzleId];
        
        document.getElementById('puzzleTitle').textContent = puzzle.title;
        this.moves = 0;
        this.updateMovesCounter();
        
        this.createPuzzle(puzzle.image);
        this.showScreen('gameScreen');
    }

    createPuzzle(imageSrc) {
        const board = document.getElementById('puzzleBoard');
        board.innerHTML = '';
        
        // Crear estado inicial del rompecabezas (resuelto)
        this.puzzleState = [1, 2, 3, 4, 5, 6, 7, 8, 0]; // 0 representa el espacio vacío
        
        // Crear las piezas
        for (let i = 0; i < 9; i++) {
            const piece = document.createElement('div');
            piece.className = 'puzzle-piece';
            piece.dataset.position = i;
            
            if (this.puzzleState[i] === 0) {
                piece.classList.add('empty');
            } else {
                const pieceNumber = this.puzzleState[i];
                const row = Math.floor((pieceNumber - 1) / 3);
                const col = (pieceNumber - 1) % 3;
                
                piece.style.backgroundImage = `url(${imageSrc})`;
                piece.style.backgroundPosition = `-${col * 133.33}px -${row * 133.33}px`;
                
                piece.addEventListener('click', () => this.movePiece(i));
            }
            
            board.appendChild(piece);
        }
        
        // Mezclar el rompecabezas
        setTimeout(() => this.shufflePuzzle(), 500);
    }

    shufflePuzzle() {
        // Realizar movimientos aleatorios para mezclar
        for (let i = 0; i < 100; i++) {
            const emptyIndex = this.puzzleState.indexOf(0);
            const possibleMoves = this.getPossibleMoves(emptyIndex);
            const randomMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
            this.swapPieces(emptyIndex, randomMove, false);
        }
        this.updateBoard();
        this.moves = 0;
        this.updateMovesCounter();
    }

    getPossibleMoves(emptyIndex) {
        const moves = [];
        const row = Math.floor(emptyIndex / 3);
        const col = emptyIndex % 3;
        
        // Arriba
        if (row > 0) moves.push(emptyIndex - 3);
        // Abajo
        if (row < 2) moves.push(emptyIndex + 3);
        // Izquierda
        if (col > 0) moves.push(emptyIndex - 1);
        // Derecha
        if (col < 2) moves.push(emptyIndex + 1);
        
        return moves;
    }

    movePiece(clickedIndex) {
        const emptyIndex = this.puzzleState.indexOf(0);
        const possibleMoves = this.getPossibleMoves(emptyIndex);
        
        if (possibleMoves.includes(clickedIndex)) {
            this.swapPieces(emptyIndex, clickedIndex, true);
            this.updateBoard();
            
            if (this.isPuzzleComplete()) {
                setTimeout(() => this.puzzleCompleted(), 500);
            }
        }
    }

    swapPieces(index1, index2, countMove = true) {
        [this.puzzleState[index1], this.puzzleState[index2]] = 
        [this.puzzleState[index2], this.puzzleState[index1]];
        
        if (countMove) {
            this.moves++;
            this.updateMovesCounter();
        }
    }

    updateBoard() {
        const pieces = document.querySelectorAll('.puzzle-piece');
        const puzzle = this.puzzleData[this.currentPuzzle];
        
        pieces.forEach((piece, index) => {
            piece.className = 'puzzle-piece';
            
            if (this.puzzleState[index] === 0) {
                piece.classList.add('empty');
                piece.style.backgroundImage = '';
                piece.onclick = null;
            } else {
                const pieceNumber = this.puzzleState[index];
                const row = Math.floor((pieceNumber - 1) / 3);
                const col = (pieceNumber - 1) % 3;
                
                piece.style.backgroundImage = `url(${puzzle.image})`;
                piece.style.backgroundPosition = `-${col * 133.33}px -${row * 133.33}px`;
                piece.onclick = () => this.movePiece(index);
            }
        });
    }

    isPuzzleComplete() {
        const correctState = [1, 2, 3, 4, 5, 6, 7, 8, 0];
        return this.puzzleState.every((piece, index) => piece === correctState[index]);
    }

    puzzleCompleted() {
        // Agregar a puzzles completados
        if (!this.completedPuzzles.includes(this.currentPuzzle)) {
            this.completedPuzzles.push(this.currentPuzzle);
            localStorage.setItem('completedPuzzles', JSON.stringify(this.completedPuzzles));
        }
        
        // Mostrar modal de victoria
        document.getElementById('victoryModal').style.display = 'block';
        
        // Actualizar estado de las cartas
        this.updateCardStatus();
        
        // Efectos de celebración
        this.createConfetti();
    }

    claimCard() {
        document.getElementById('victoryModal').style.display = 'none';
        this.showCardMessage(this.currentPuzzle);
        this.showUnlockedCards();
        this.showScreen('homeScreen');
    }

    showCardMessage(puzzleId) {
        const puzzle = this.puzzleData[puzzleId];
        document.getElementById('cardTitle').textContent = `Carta: ${puzzle.title}`;
        document.getElementById('cardMessage').textContent = puzzle.message;
        document.getElementById('cardModal').style.display = 'block';
    }

    updateCardStatus() {
        this.completedPuzzles.forEach(puzzleId => {
            const cardStatus = document.getElementById(`card${puzzleId}`);
            cardStatus.classList.add('unlocked');
            cardStatus.innerHTML = `
                <div class="card-icon unlocked">💌</div>
                <span>Carta Disponible</span>
            `;
            
            cardStatus.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showCardMessage(puzzleId);
            });
        });
    }

    showUnlockedCards() {
        const container = document.getElementById('unlockedCards');
        container.innerHTML = '';
        
        this.completedPuzzles.forEach(puzzleId => {
            const puzzle = this.puzzleData[puzzleId];
            const card = document.createElement('div');
            card.className = 'love-card';
            card.innerHTML = `
                <h4>${puzzle.title}</h4>
                <p>💌 Carta de Amor</p>
            `;
            
            card.addEventListener('click', () => {
                this.showCardMessage(puzzleId);
            });
            
            container.appendChild(card);
        });
    }

    updateMovesCounter() {
        document.getElementById('movesCount').textContent = this.moves;
    }

    showHint() {
        // Resaltar brevemente las piezas que se pueden mover
        const emptyIndex = this.puzzleState.indexOf(0);
        const possibleMoves = this.getPossibleMoves(emptyIndex);
        const pieces = document.querySelectorAll('.puzzle-piece');
        
        possibleMoves.forEach(index => {
            pieces[index].style.border = '3px solid #ff6b6b';
            pieces[index].style.boxShadow = '0 0 15px rgba(255, 107, 107, 0.5)';
            
            setTimeout(() => {
                pieces[index].style.border = '2px solid transparent';
                pieces[index].style.boxShadow = 'none';
            }, 1500);
        });
    }

    createConfetti() {
        // Crear efecto de confeti simple
        const colors = ['#ff6b6b', '#feca57', '#ff9ff3', '#54a0ff'];
        
        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.style.position = 'fixed';
                confetti.style.left = Math.random() * 100 + 'vw';
                confetti.style.top = '-10px';
                confetti.style.width = '10px';
                confetti.style.height = '10px';
                confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.borderRadius = '50%';
                confetti.style.pointerEvents = 'none';
                confetti.style.zIndex = '9999';
                confetti.style.animation = 'fall 3s linear forwards';
                
                document.body.appendChild(confetti);
                
                setTimeout(() => {
                    confetti.remove();
                }, 3000);
            }, i * 50);
        }
        
        // Agregar animación de caída
        if (!document.getElementById('confetti-style')) {
            const style = document.createElement('style');
            style.id = 'confetti-style';
            style.textContent = `
                @keyframes fall {
                    to {
                        transform: translateY(100vh) rotate(360deg);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }
}

// Inicializar el juego cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    new RomanticPuzzleGame();
});