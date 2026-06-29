import time
import heapq
from dados import matrizes
from funcionamento import logica, historico
from algoritmos.no_busca import No

ALVO = {
	1:(0,0), 2:(0,1), 3:(0,2),
	4:(1,0), 5:(1,1), 6:(1,2),
	7:(2,0), 8:(2,1)
}

def manhattan(tab):
	d = 0
	for i in range(3):
		for j in range(3):
			p = tab[i][j]
			if p in ALVO:
				li, ci = ALVO[p]
				d += abs(i - li) + abs(j - ci)
	return d

def resolver(inicio):
	t0 = time.perf_counter()
	expandidos = gerados = 0
	nodos = {}
	fechados = set()

	h0 = manhattan(inicio)
	raiz = No(inicio, g=0, h=h0)
	gerados += 1

	uid = 0
	nodos[inicio] = {'id': uid, 'pai_id': None, 'tabuleiro': inicio, 'tipo': 'inicial', 'g': 0, 'h': h0, 'f': h0}
	uid += 1

	abertos = []
	seq = 0
	heapq.heappush(abertos, (raiz.h, seq, raiz))  # ordena só por h, não f

	while abertos:
		_, _, atual = heapq.heappop(abertos)
		if atual.tabuleiro in fechados:
			continue

		if atual.tabuleiro == matrizes.MATRIZ_FINAL:
			tempo = time.perf_counter() - t0
			nodos[atual.tabuleiro]['tipo'] = 'objetivo'

			caminho = []
			ptr = atual
			while ptr:
				caminho.append(ptr.tabuleiro)
				ptr = ptr.pai
			caminho.reverse()
			for t in caminho:
				nodos[t]['tipo'] = 'solucao'

			r = historico.montar(atual, tempo, expandidos, gerados)
			r['arvore_busca'] = list(nodos.values())
			return r

		fechados.add(atual.tabuleiro)
		expandidos += 1
		nodos[atual.tabuleiro]['tipo'] = 'expandido'

		pos0 = logica.achar_zero(atual.tabuleiro)
		for d in ['w','a','s','d']:
			prox, _, ok, acao = logica.mover(atual.tabuleiro, pos0, d)
			if not ok or prox in fechados:
				continue
			g2 = atual.g + 1
			h2 = manhattan(prox)
			filho = No(prox, pai=atual, acao=acao, g=g2, h=h2)
			if prox not in nodos:
				nodos[prox] = {'id': uid, 'pai_id': nodos[atual.tabuleiro]['id'], 'tabuleiro': prox, 'tipo': 'gerado', 'g': g2, 'h': h2, 'f': g2+h2}
				uid += 1
			seq += 1
			heapq.heappush(abertos, (filho.h, seq, filho))  # melhor primeiro: só h
			gerados += 1

	tempo = time.perf_counter() - t0
	return {'lista_passos': [], 'metricas': {'tempo_total_segundos': tempo, 'nos_expandidos': expandidos, 'nos_gerados': gerados, 'total_movimentos': -1}, 'arvore_busca': []}
