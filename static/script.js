let estado = [1, 2, 3, 4, 5, 6, 7, 8, 0];

let replay = null;
let passoAtual = 0;
let rodando = false;
let timerReplay = null;
let cy = null;
let timerAnim = null;

let histJog = [];
let difAtual = 'M';
let segundos = 0;
let timerCron = null;

function navegarPara(id) {
    document.querySelectorAll('section').forEach(s => s.classList.add('d-none'));
    document.getElementById(id).classList.remove('d-none');

    pararCron();
    if (timerAnim) { clearInterval(timerAnim); timerAnim = null; }
    document.getElementById('tabuleiro')?.classList.remove('ia-resolvendo');
    document.getElementById('txt-ia-status')?.classList.add('d-none');
    document.getElementById('dados-cientificos-ia')?.classList.add('d-none');

    document.getElementById('bg-desfocado').style.display = id === 'tela-menu' ? 'flex' : 'none';
}

function renderizar(containerId, tab, clicavel) {
    const el = document.getElementById(containerId);
    el.innerHTML = '';
    tab.forEach((v, idx) => {
        const btn = document.createElement('button');
        btn.innerText = v === 0 ? '' : v;
        btn.className = v === 0 ? 'vazio' : 'tile';
        if (clicavel && v !== 0) {
            btn.onclick = () => cliquePeca(idx);
        }
        el.appendChild(btn);
    });
}

function iniciarCron(manter = false) {
    if (!manter) {
        segundos = 0;
        document.getElementById('txt-cronometro').innerText = "00:00";
    }
    pararCron();
    timerCron = setInterval(() => {
        segundos++;
        let m = Math.floor(segundos / 60).toString().padStart(2, '0');
        let s = (segundos % 60).toString().padStart(2, '0');
        document.getElementById('txt-cronometro').innerText = `${m}:${s}`;
    }, 1000);
}

function pararCron() {
    if (timerCron) clearInterval(timerCron);
}

async function iniciarBusca() {
    const alg = document.getElementById('ia-algoritmo').value;
    const dif = document.getElementById('ia-dificuldade').value;

    const r1 = await fetch(`/api/matriz/inicial?dificuldade=${dif}`);
    const dados = await r1.json();
    const dif_real = dados.dificuldade_real;

    estado = dados.tabuleiro.flat();
    renderizar('tabuleiro', estado, false);

    document.getElementById('txt-dificuldade').innerText = dif_real === 'F' ? 'Fácil' : dif_real === 'M' ? 'Média' : 'Difícil';
    document.getElementById('txt-movimentos').innerText = '0';

    navegarPara('tela-jogo');
    document.getElementById('controles-jogo').classList.add('d-none');
    document.getElementById('txt-ia-status').classList.remove('d-none');
    document.getElementById('txt-ia-status').innerText = 'Calculando solução...';
    document.getElementById('tabuleiro').classList.add('ia-resolvendo');

    const espera = new Promise(res => setTimeout(res, 1200));

    const r2 = await fetch('/api/ia/resolver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tabuleiro_atual: dados.tabuleiro, algoritmo: alg })
    });

    const [resultado] = await Promise.all([r2.json(), espera]);

    if (resultado.metricas.total_movimentos === -1) {
        alert('Não foi possível encontrar solução.');
        navegarPara('tela-config-ia');
        return;
    }

    iniciarCron();

    replay = { algoritmo: alg, dificuldade: dif_real, resultado };

    document.getElementById('txt-ia-status').innerText = 'Animando solução...';

    let frame = 0;
    timerAnim = setInterval(() => {
        if (frame >= resultado.lista_passos.length) {
            clearInterval(timerAnim); timerAnim = null;
            pararCron();
            document.getElementById('tabuleiro').classList.remove('ia-resolvendo');
            document.getElementById('txt-ia-status').classList.add('d-none');
            exibirResultados(alg, dif_real, resultado);
            return;
        }
        estado = resultado.lista_passos[frame].tabuleiro.flat();
        renderizar('tabuleiro', estado, false);
        document.getElementById('txt-movimentos').innerText = frame;
        frame++;
    }, 400);
}

function exibirResultados(alg, dif, resultado) {
    document.getElementById('res-ia-algoritmo').innerText = alg === 'astar' ? 'A* (A-Estrela)' : 'Busca Pelo Melhor Primeiro';
    document.getElementById('res-ia-dificuldade').innerText = dif === 'F' ? 'Fácil' : dif === 'M' ? 'Média' : 'Difícil';
    document.getElementById('res-ia-tempo').innerText = `${resultado.metricas.tempo_total_segundos.toFixed(4)} s`;
    document.getElementById('res-ia-movimentos').innerText = resultado.metricas.total_movimentos;
    document.getElementById('res-ia-expandidos').innerText = resultado.metricas.nos_expandidos;
    document.getElementById('res-ia-gerados').innerText = resultado.metricas.nos_gerados;
    navegarPara('tela-resultado-ia');
}

function abrirReplay() {
    if (!replay) return;
    passoAtual = 0;
    rodando = false;
    const total = replay.resultado.lista_passos.length - 1;
    document.getElementById('replay-slider').max = total;
    document.getElementById('replay-slider').value = 0;
    document.getElementById('replay-total').innerText = `Passo ${total}`;
    desenharReplay(0);
    infoReplay();
    navegarPara('tela-replay');
}

function desenharReplay(p) {
    const el = document.getElementById('replay-tabuleiro');
    el.innerHTML = '';
    const tab = replay.resultado.lista_passos[p].tabuleiro;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const v = tab[i][j];
        const d = document.createElement('div');
        d.className = v === 0 ? 'replay-vazio' : 'replay-tile';
        d.innerText = v === 0 ? '' : v;
        el.appendChild(d);
    }
}

function infoReplay() {
    const total = replay.resultado.lista_passos.length - 1;
    document.getElementById('replay-passo-info').innerText = `Passo ${passoAtual} / ${total}`;
}

function mudarPasso(v) {
    passoAtual = parseInt(v);
    desenharReplay(passoAtual);
    infoReplay();
    if (rodando) alternarPlay();
}

function irPrimeiro() { passoAtual = 0; document.getElementById('replay-slider').value = 0; desenharReplay(0); infoReplay(); if (rodando) alternarPlay(); }
function irAnterior() { if (passoAtual > 0) { passoAtual--; document.getElementById('replay-slider').value = passoAtual; desenharReplay(passoAtual); infoReplay(); if (rodando) alternarPlay(); } }
function irProximo() { const t = replay.resultado.lista_passos.length - 1; if (passoAtual < t) { passoAtual++; document.getElementById('replay-slider').value = passoAtual; desenharReplay(passoAtual); infoReplay(); if (rodando) alternarPlay(); } }
function irUltimo() { const t = replay.resultado.lista_passos.length - 1; passoAtual = t; document.getElementById('replay-slider').value = t; desenharReplay(t); infoReplay(); if (rodando) alternarPlay(); }

function alternarPlay() {
    const total = replay.resultado.lista_passos.length - 1;
    const btn = document.getElementById('btn-play-pause-replay');
    if (rodando) {
        clearInterval(timerReplay);
        rodando = false;
        btn.innerText = 'Play';
    } else {
        if (passoAtual >= total) passoAtual = 0;
        rodando = true;
        btn.innerText = 'Pause';
        timerReplay = setInterval(() => {
            if (passoAtual >= total) {
                clearInterval(timerReplay); rodando = false; btn.innerText = 'Play'; return;
            }
            passoAtual++;
            document.getElementById('replay-slider').value = passoAtual;
            desenharReplay(passoAtual);
            infoReplay();
        }, 400);
    }
}

function abrirArvore() {
    if (!replay?.resultado.arvore_busca) return;
    const elems = montarArvore(replay.resultado.arvore_busca);
    navegarPara('tela-arvore-busca');
    if (cy) { cy.destroy(); cy = null; }
    requestAnimationFrame(() => requestAnimationFrame(() => {
        cy = cytoscape({
            container: document.getElementById('cy'),
            elements: elems,
            style: [
                { selector: 'node', style: { 'content': 'data(label)', 'text-valign': 'center', 'text-halign': 'center', 'font-size': '10px', 'font-weight': 'bold', 'width': '120px', 'height': '120px', 'background-color': 'data(cor)', 'border-width': '2px', 'border-color': '#333', 'text-wrap': 'wrap', 'text-max-width': '110px' } },
                { selector: 'node.inicial',   style: { 'background-color': '#0d6efd', 'color': 'white' } },
                { selector: 'node.objetivo',  style: { 'background-color': '#dc3545', 'color': 'white' } },
                { selector: 'node.expandido', style: { 'background-color': '#ffc107', 'color': '#333'  } },
                { selector: 'node.solucao',   style: { 'background-color': '#28a745', 'color': 'white' } },
                { selector: 'node.gerado',    style: { 'background-color': '#6c757d', 'color': 'white' } },
                { selector: 'edge', style: { 'target-arrow-shape': 'triangle', 'line-color': '#999', 'target-arrow-color': '#999', 'width': '2px', 'curve-style': 'bezier' } }
            ]
        });
        cy.on('tap', 'node', e => verNodo(e.target.data()));
        cy.one('layoutstop', () => { cy.resize(); cy.fit(cy.elements(), 50); cy.center(); });
        cy.resize();
        cy.layout({ name: 'dagre', rankDir: 'TB', nodeSep: 80, rankSep: 150, fit: true, padding: 50, nodeDimensionsIncludeLabels: true }).run();
    }));
}

function montarArvore(arvore) {
    const elems = [];
    const vistos = new Set();
    arvore.forEach(n => {
        const chave = JSON.stringify(n.tabuleiro);
        if (vistos.has(chave)) return;
        vistos.add(chave);
        elems.push({
            data: { id: 'n-' + n.id, label: n.tabuleiro[0].join(' ') + '\n' + n.tabuleiro[1].join(' ') + '\n' + n.tabuleiro[2].join(' ') + '\n\nF=' + n.f, tipo: n.tipo, tabuleiro: n.tabuleiro, g: n.g, h: n.h, f: n.f, cor: corNodo(n.tipo) },
            classes: n.tipo
        });
        if (n.pai_id !== null)
            elems.push({ data: { id: 'e-' + n.pai_id + '-' + n.id, source: 'n-' + n.pai_id, target: 'n-' + n.id } });
    });
    return elems;
}

function corNodo(tipo) {
    return ({ inicial: '#0d6efd', objetivo: '#dc3545', expandido: '#ffc107', solucao: '#28a745' })[tipo] || '#6c757d';
}

function verNodo(n) {
    document.getElementById('nodo-info-container').classList.remove('d-none');
    document.getElementById('nodo-tipo').innerText = n.tipo;
    document.getElementById('nodo-id').innerText = n.id;
    document.getElementById('nodo-g').innerText = n.g;
    document.getElementById('nodo-h').innerText = n.h;
    document.getElementById('nodo-f').innerText = n.f;
    const el = document.getElementById('nodo-tabuleiro');
    el.innerHTML = '';
    el.className = 'tabuleiro-pequeno';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const v = n.tabuleiro[i][j];
        const d = document.createElement('div');
        d.className = v === 0 ? 'vazio' : 'tile';
        d.innerText = v === 0 ? '' : v;
        el.appendChild(d);
    }
}

function toggleInfoPanel() {
    document.getElementById('nodo-info-container').classList.toggle('d-none');
}

// ================= MOTOR DO JOGO JOGÁVEL (HUMANO) =================
const MEDIAS_MOVS = { F: 3, M: 20, D: 90 };

async function jogar(dif) {
    navegarPara('tela-jogo');
    document.getElementById('controles-jogo').classList.remove('d-none');
    
    const r = await fetch(`/api/matriz/inicial?dificuldade=${dif}`);
    const d = await r.json();
    difAtual = d.dificuldade_real;
    
    estado = d.tabuleiro.flat();
    histJog = [{ tabuleiro: [...estado], tempo: 0 }];
    
    document.getElementById('txt-dificuldade').innerText = difAtual === 'F' ? 'Fácil' : difAtual === 'M' ? 'Média' : 'Difícil';
    document.getElementById('txt-movimentos').innerText = '0';
    
    renderizar('tabuleiro', estado, true);
    iniciarCron();
}

function cliquePeca(idx) {
    const z = estado.indexOf(0);
    const rPeca = Math.floor(idx / 3), cPeca = idx % 3;
    const rZero = Math.floor(z / 3), cZero = z % 3;
    
    if (Math.abs(rPeca - rZero) + Math.abs(cPeca - cZero) === 1) {
        [estado[z], estado[idx]] = [estado[idx], estado[z]];
        let movs = parseInt(document.getElementById('txt-movimentos').innerText) + 1;
        document.getElementById('txt-movimentos').innerText = movs;
        
        histJog.push({ tabuleiro: [...estado], tempo: segundos });
        renderizar('tabuleiro', estado, true);
        
        // Verificar vitória
        if (estado.every((v, i) => v === ((i + 1) % 9))) {
            pararCron();
            venceuHumano();
        }
    }
}

function venceuHumano() {
    document.getElementById('titulo-resultado').innerText = "PARABÉNS, VOCÊ VENCEU!";
    document.getElementById('titulo-resultado').className = "text-success mb-3";
    
    const movs = parseInt(document.getElementById('txt-movimentos').innerText);
    const tempoTxt = document.getElementById('txt-cronometro').innerText;
    
    document.getElementById('res-tempo').innerHTML = tempoTxt;
    document.getElementById('res-movimentos').innerHTML = movs;
    
    const med = MEDIAS_MOVS[difAtual];
    let diff = movs - med;
    let comp = ""
    document.getElementById('res-comparativo').innerHTML = comp;
    navegarPara('tela-resultado');
}

function replayJogador() {
    let frame = 0;
    const btn = document.getElementById('btn-ver-replay');
    btn.classList.add('disabled');
    
    let timerRep = setInterval(() => {
        if (frame >= histJog.length) {
            clearInterval(timerRep);
            btn.classList.remove('disabled');
            return;
        }
        renderizar('tabuleiro', histJog[frame].tabuleiro, false);
        frame++;
    }, 600);
}

async function assumirIA() {
    pararCron();
    const alg = document.getElementById('select-assumir-alg').value;
    
    document.getElementById('controles-jogo').classList.add('d-none');
    document.getElementById('txt-ia-status').classList.remove('d-none');
    document.getElementById('txt-ia-status').innerText = "IA calculando rota...";
    
    const matriz2D = [
        estado.slice(0, 3),
        estado.slice(3, 6),
        estado.slice(6, 9)
    ];
    
    const r = await fetch('/api/ia/resolver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tabuleiro_atual: matriz2D, algoritmo: alg })
    });
    
    const res = await r.json();
    if (res.metricas.total_movimentos === -1) {
        alert("Não foi possível encontrar solução.");
        document.getElementById('controles-jogo').classList.remove('d-none');
        document.getElementById('txt-ia-status').classList.add('d-none');
        iniciarCron(true);
        return;
    }
    
    document.getElementById('tabuleiro').classList.add('ia-resolvendo');
    document.getElementById('txt-ia-status').innerText = "Movendo peças...";
    
    let frame = 0;
    const movsIni = parseInt(document.getElementById('txt-movimentos').innerText);
    iniciarCron(true);
    
    timerAnim = setInterval(() => {
        if (frame >= res.lista_passos.length) {
            clearInterval(timerAnim); timerAnim = null;
            pararCron();
            document.getElementById('tabuleiro').classList.remove('ia-resolvendo');
            
            document.getElementById('titulo-resultado').innerText = "Solução por Algoritmo!";
            document.getElementById('titulo-resultado').className = "text-info mb-3";
            
            let tHum = document.getElementById('txt-cronometro').innerText;
            let mHum = document.getElementById('txt-movimentos').innerText;
            
            document.getElementById('res-tempo').innerHTML = `${tHum} <span class="texto-ia-add">+${res.metricas.tempo_total_segundos.toFixed(3)}s (Algoritmo)</span>`;
            document.getElementById('res-movimentos').innerHTML = `${mHum} <span class="texto-ia-add">+${res.metricas.total_movimentos} passos (Algoritmo)</span>`;
            
            document.getElementById('dados-cientificos-ia').classList.remove('d-none');
            document.getElementById('res-expandidos').innerText = res.metricas.nos_expandidos;
            document.getElementById('res-gerados').innerText = res.metricas.nos_gerados;
            navegarPara('tela-resultado');
            return;
        }
        estado = res.lista_passos[frame].tabuleiro.flat();
        renderizar('tabuleiro', estado, false);
        document.getElementById('txt-movimentos').innerText = movsIni + frame;
        frame++;
    }, 500);
}

async function compararIA() {
    alert("Simulando A* para o estado inicial da partida...");
    const tabIni = histJog[0].tabuleiro;
    const matriz2D = [
        tabIni.slice(0, 3),
        tabIni.slice(3, 6),
        tabIni.slice(6, 9)
    ];
    
    const r = await fetch('/api/ia/resolver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tabuleiro_atual: matriz2D, algoritmo: 'astar' })
    });
    const res = await r.json();
    
    const mHum = parseInt(document.getElementById('res-movimentos').innerText);
    const mIA = res.metricas.total_movimentos;
    
    alert(`RESULTADO DO CONFRONTO:\n\nVocê resolveu em: ${mHum} movimentos.\nO A* resolveria em: ${mIA} movimentos.\nA IA gastou ${res.metricas.tempo_total_segundos.toFixed(4)}s e gerou ${res.metricas.nos_gerados} nós.`);
}

// fundo animado do menu
let fundo = [1, 2, 3, 4, 5, 6, 7, 8, 0];
setInterval(() => {
    const z = fundo.indexOf(0);
    const viz = { 0:[1,3], 1:[0,2,4], 2:[1,5], 3:[0,4,6], 4:[1,3,5,7], 5:[2,4,8], 6:[3,7], 7:[4,6,8], 8:[5,7] }[z];
    const m = viz[Math.floor(Math.random() * viz.length)];
    [fundo[z], fundo[m]] = [fundo[m], fundo[z]];
    renderizar('tabuleiro-bg', fundo, false);
}, 800);

navegarPara('tela-menu');