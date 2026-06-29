def passo(tab, mov):
	return {'tabuleiro': tab, 'movimento': mov, 'tempo': 0}

def montar(no_final, tempo, expandidos, gerados):
	caminho = []
	ptr = no_final
	while ptr:
		caminho.append(passo(ptr.tabuleiro, ptr.acao))
		ptr = ptr.pai
	caminho.reverse()
	return {
		'lista_passos': caminho,
		'metricas': {
			'tempo_total_segundos': tempo,
			'nos_expandidos': expandidos,
			'nos_gerados': gerados,
			'total_movimentos': len(caminho) - 1
		}
	}