const CARD_DATA = [
  {
    id: "year-family",
    name: "Year of Family emblem",
    image: "assets/year-family.png",
  },
  {
    id: "sheikh-zayed-mosque",
    name: "Sheikh Zayed Grand Mosque",
    image: "assets/sheikh-zayed-mosque.png",
  },
  {
    id: "majlis",
    name: "Majlis seating",
    image: "assets/majlis.png",
  },
  {
    id: "burj-khalifa",
    name: "Burj Khalifa",
    image: "assets/burj-khalifa.png",
  },
  {
    id: "arabian-oryx",
    name: "Arabian oryx",
    image: "assets/arabian-oryx.png",
  },
  {
    id: "diwali-uae",
    name: "Diwali celebration in the UAE",
    image: "assets/diwali-uae.png",
  },
];

const BEST_KEY = "uae-memory-match-best";
const board = document.querySelector("#board");
const movesEl = document.querySelector("#moves");
const pairsEl = document.querySelector("#pairs");
const bestEl = document.querySelector("#best");
const restartButton = document.querySelector("#restart");
const playAgainButton = document.querySelector("#playAgain");
const progressDots = document.querySelector("#progressDots");
const winPanel = document.querySelector("#winPanel");
const winText = document.querySelector("#winText");
const winTitle = document.querySelector("#winTitle");

let deck = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchedPairs = 0;

function createDeck() {
  return shuffle(
    CARD_DATA.flatMap((card) => [
      { ...card, uid: `${card.id}-a` },
      { ...card, uid: `${card.id}-b` },
    ]),
  );
}

function shuffle(cards) {
  const shuffled = [...cards];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

function renderBoard() {
  board.replaceChildren();

  deck.forEach((card) => {
    const button = document.createElement("button");
    button.className = "card-button";
    button.type = "button";
    button.dataset.cardId = card.id;
    button.dataset.uid = card.uid;
    button.setAttribute("aria-label", "Face-down UAE memory card");
    button.setAttribute("aria-pressed", "false");

    const inner = document.createElement("span");
    inner.className = "card-inner";

    const back = document.createElement("span");
    back.className = "card-face card-back";
    back.setAttribute("aria-hidden", "true");

    const front = document.createElement("span");
    front.className = "card-face card-front";

    const image = document.createElement("img");
    image.src = card.image;
    image.alt = card.name;
    image.loading = "eager";
    image.decoding = "async";

    front.append(image);
    inner.append(back, front);
    button.append(inner);
    button.addEventListener("click", () => flipCard(button));
    board.append(button);
  });
}

function renderProgress() {
  progressDots.replaceChildren();

  CARD_DATA.forEach((_, index) => {
    const dot = document.createElement("span");
    dot.className = "progress-dot";
    if (index < matchedPairs) {
      dot.classList.add("is-complete");
    }
    progressDots.append(dot);
  });
}

function updateStats() {
  movesEl.textContent = String(moves);
  pairsEl.textContent = String(matchedPairs);
  const best = getBest();
  bestEl.textContent = best ? String(best) : "--";
  renderProgress();
}

function flipCard(button) {
  if (lockBoard || button === firstCard || button.classList.contains("is-matched")) {
    return;
  }

  reveal(button);

  if (!firstCard) {
    firstCard = button;
    return;
  }

  secondCard = button;
  moves += 1;
  updateStats();
  evaluateTurn();
}

function reveal(button) {
  const card = deck.find((item) => item.uid === button.dataset.uid);
  button.classList.add("is-flipped");
  button.setAttribute("aria-pressed", "true");
  button.setAttribute("aria-label", card ? card.name : "Revealed UAE memory card");
}

function conceal(button) {
  button.classList.remove("is-flipped");
  button.setAttribute("aria-pressed", "false");
  button.setAttribute("aria-label", "Face-down UAE memory card");
}

function evaluateTurn() {
  if (firstCard.dataset.cardId === secondCard.dataset.cardId) {
    keepPair();
    return;
  }

  lockBoard = true;
  window.setTimeout(() => {
    conceal(firstCard);
    conceal(secondCard);
    resetTurn();
  }, 780);
}

function keepPair() {
  firstCard.classList.add("is-matched");
  secondCard.classList.add("is-matched");
  firstCard.disabled = true;
  secondCard.disabled = true;
  matchedPairs += 1;
  updateStats();

  if (matchedPairs === CARD_DATA.length) {
    finishGame();
  }

  resetTurn();
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

function finishGame() {
  const previousBest = getBest();
  const isNewBest = !previousBest || moves < previousBest;

  if (isNewBest) {
    localStorage.setItem(BEST_KEY, String(moves));
  }

  updateStats();
  winTitle.textContent = isNewBest ? "New best score" : "All pairs found";
  winText.textContent = `Completed in ${moves} moves.`;
  winPanel.hidden = false;
}

function getBest() {
  const saved = Number(localStorage.getItem(BEST_KEY));
  return Number.isFinite(saved) && saved > 0 ? saved : null;
}

function startGame() {
  deck = createDeck();
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  moves = 0;
  matchedPairs = 0;
  winPanel.hidden = true;
  renderBoard();
  updateStats();
}

restartButton.addEventListener("click", startGame);
playAgainButton.addEventListener("click", startGame);
startGame();
