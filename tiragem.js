// Tiragem do dia: das 78 cartas, 10 vão para a mesa viradas para baixo. A visitante escolhe uma,
// e essa fica sendo a carta dela até o dia seguinte (guardada só no aparelho dela).
(() => {
  const baralho = window.CARTAS_DO_DIA;
  const sec = document.querySelector('.tiragem');
  if (!sec || !baralho) return;
  const NA_MESA = 10;
  const CHAVE = 'samara-carta-do-dia';

  const escolha = sec.querySelector('.tiragem__escolha');
  const mesa = sec.querySelector('.tiragem__mesa');
  const embaralhar = sec.querySelector('.tiragem__embaralhar');
  const resultado = sec.querySelector('.tiragem__resultado');
  const giro = resultado.querySelector('.tiragem__giro');
  const imagem = resultado.querySelector('.tiragem__frente');
  const nome = resultado.querySelector('.tiragem__nome');
  const mensagem = resultado.querySelector('.tiragem__mensagem');
  const botao = resultado.querySelector('.botao');
  const linkBase = botao.getAttribute('href');

  const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)); } catch { return null; } };
  const guardar = (id) => { try { localStorage.setItem(CHAVE, JSON.stringify({ dia: hoje(), id })); } catch { /* navegação privada: só não lembra */ } };

  const sortear = () => {
    const monte = [...baralho];
    for (let i = monte.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [monte[i], monte[j]] = [monte[j], monte[i]];
    }
    return monte.slice(0, NA_MESA);
  };

  const mostrar = (carta, animar) => {
    const [id, titulo, texto] = carta;
    nome.textContent = titulo;
    mensagem.textContent = texto;
    imagem.alt = `Carta ${titulo}, do tarô Rider-Waite-Smith`;
    // com o número no link, a conversa já chega dizendo qual carta saiu
    if (linkBase.includes('?text=')) {
      const msg = `Oi, Samara! No seu site, a minha carta do dia foi ${titulo}. Queria uma leitura para olhar melhor o meu momento.`;
      botao.href = `${linkBase.split('?')[0]}?text=${encodeURIComponent(msg)}`;
    }
    giro.classList.remove('virada');
    escolha.hidden = true;
    resultado.hidden = false;
    const virar = () => {
      requestAnimationFrame(() => requestAnimationFrame(() => giro.classList.add('virada')));
      dispatchEvent(new Event('resize')); // ajusta o botão que estava escondido
    };
    imagem.onload = virar;
    imagem.onerror = virar;
    imagem.src = `cartas/dia/${id}.webp`;
    if (animar) {
      resultado.focus({ preventScroll: true });
      resultado.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };

  const montar = () => {
    mesa.replaceChildren(...sortear().map((carta, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tiragem__carta';
      b.style.setProperty('--i', i);
      b.setAttribute('aria-label', `Escolher a carta ${i + 1} de ${NA_MESA}, virada para baixo`);
      b.addEventListener('click', () => { guardar(carta[0]); mostrar(carta, true); });
      return b;
    }));
  };

  sec.hidden = false;
  const salva = ler();
  const anterior = salva && salva.dia === hoje() && baralho.find((c) => c[0] === salva.id);
  if (anterior) mostrar(anterior, false);
  else montar();

  embaralhar.addEventListener('click', montar);
})();
