const paisos = [
  "united-kingdom", "uganda", "turkey", "switzerland", "spain",
  "south-korea", "south-africa", "sardinia", "republic-of-macedonia", "palestine",
  "norway", "nigeria"
];

const comencaboto = document.getElementById('comencaboto');
const nivells = document.getElementById('nivells');
const temps = document.getElementById('temps-restant');
const jocmemoria = document.querySelector('.jocmemoria');

let paisosDuplicats = [];
let cartesParelles = 0;

let cartaGirada = false;
let bloquearTauler = false;
let primeraCarta = null;
let segonaCarta = null;

let tempsInterval = null;
let comencaJoc = false;
let tempsRestant = 0;


// ------------TAULER I FUNCIONS---------------
function duplicatsBarrejats() {
  paisosDuplicats = [...paisos, ...paisos];
  for (let i = paisosDuplicats.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [paisosDuplicats[i], paisosDuplicats[j]] = [paisosDuplicats[j], paisosDuplicats[i]];
  }
}

function construirTauler() {
  jocmemoria.innerHTML = '';

  paisosDuplicats.forEach(pais => {
    const carta = document.createElement('div');
    carta.className = 'cartes';
    carta.dataset.framework = pais;
    carta.innerHTML = `
      <img class="davant" src="img/${pais}.png" alt="${pais}">
      <img class="darrera" src="img/flipcard.png" alt="flipcard">
    `;
    jocmemoria.appendChild(carta);
  });
}

function afegirEscoltadorDeCartes() {
  const cartes = document.querySelectorAll('.cartes');
  cartes.forEach(carta => {
    carta.addEventListener('click', girarCarta);
    carta.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') carta.click();
    });
  });
}

function reiniciarJoc() {
  [cartaGirada, bloquearTauler] = [false, false];
  [primeraCarta, segonaCarta] = [null, null];
}


// ---------FUNCIONALITATS DEL JOC----------
function girarCarta() {
  if (!comencaJoc) 
    return;
  if (bloquearTauler) 
    return;
  if (this === primeraCarta) 
    return;

  this.classList.add('girar');

  if (!cartaGirada) {
    cartaGirada = true;
    primeraCarta = this;
    return;
  }

  segonaCarta = this;
  bloquearTauler = true;
  comprovarParelles();
}

function comprovarParelles() {
  const sonParelles = primeraCarta.dataset.framework === segonaCarta.dataset.framework;

  if (sonParelles) {
    primeraCarta.classList.add('parelles');
    segonaCarta.classList.add('parelles');

    primeraCarta.removeEventListener('click', girarCarta);
    segonaCarta.removeEventListener('click', girarCarta);

    cartesParelles++;
    if (cartesParelles === paisos.length) {
      acabarPartida(true);
    }

    setTimeout(() => reiniciarJoc(), 300);
  } else {
    setTimeout(() => {
      primeraCarta.classList.remove('girar');
      segonaCarta.classList.remove('girar');
      reiniciarJoc();
    }, 1000);
  }
}


// -----------TEMPORITZADOR I CONTROL DE PARTIDA------------
function comencaTemporitzador(segons) {
  clearInterval(tempsInterval);
  tempsRestant = segons;
  actualitzarTemporitzador();

  tempsInterval = setInterval(() => {
    tempsRestant--;
    actualitzarTemporitzador();
    if (tempsRestant <= 0) {
      clearInterval(tempsInterval);
      acabarPartida(false);
    }
  }, 1000);
}

function actualitzarTemporitzador() {
  const m = Math.floor(tempsRestant / 60).toString().padStart(2, '0');
  const s = (tempsRestant % 60).toString().padStart(2, '0');
  temps.textContent = `Temps restant: ${m}:${s}`;
}

function iniciarJoc() {
  if (comencaJoc) {
    const ok = confirm('Ja hi ha una partida en curs. Vols reiniciar-la?');
    if (!ok) return;
  }

  duplicatsBarrejats();
  construirTauler();
  afegirEscoltadorDeCartes();

  cartesParelles = 0;
  reiniciarJoc();

  const segons = parseInt(nivells.value, 10) || 180;
  comencaTemporitzador(segons);

  comencaJoc = true;
}

function acabarPartida(guanyat) {
  comencaJoc = false;
  clearInterval(tempsInterval);
  bloquearTauler = true;

  const missatgeFinal = document.getElementById('missatge-final');
  missatgeFinal.className = ''; // netegem classes antigues

  if (guanyat) {
    missatgeFinal.textContent = '🎉 Enhorabona! Has guanyat!';
    missatgeFinal.classList.add('mostrar', 'guanyat');
  } else {
    document.querySelectorAll('.cartes').forEach(carta => carta.classList.add('girar'));
    missatgeFinal.textContent = '⏰ Temps esgotat — Has perdut!';
    missatgeFinal.classList.add('mostrar', 'perdut');
  }

  // Ocultar el missatge després de 3 segons
  setTimeout(() => {
    missatgeFinal.classList.remove('mostrar', 'guanyat', 'perdut');
  }, 3000);
}

// -----------INICIALITZACIÓ------------
comencaboto.addEventListener('click', iniciarJoc);

duplicatsBarrejats();
construirTauler();
afegirEscoltadorDeCartes();
actualitzarTemporitzador();
