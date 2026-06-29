import random

MATRIZ_FINAL = ((1,2,3),(4,5,6),(7,8,0))

FACEIS = [
	{'tabuleiro': ((1,2,3),(4,0,6),(7,5,8)), 'pos_0': (1,1)},
	{'tabuleiro': ((1,2,3),(0,4,6),(7,5,8)), 'pos_0': (1,0)},
	{'tabuleiro': ((1,2,3),(4,5,6),(7,0,8)), 'pos_0': (2,1)},
	{'tabuleiro': ((1,2,3),(4,5,0),(7,8,6)), 'pos_0': (1,2)},
	{'tabuleiro': ((1,0,3),(4,2,6),(7,5,8)), 'pos_0': (0,1)}
]

MEDIAS = [
	{'tabuleiro': ((1,5,2),(4,0,3),(7,8,6)), 'pos_0': (1,1)},
	{'tabuleiro': ((4,1,3),(0,2,6),(7,5,8)), 'pos_0': (1,0)},
	{'tabuleiro': ((1,2,3),(7,4,5),(0,8,6)), 'pos_0': (2,0)},
	{'tabuleiro': ((1,2,3),(4,8,5),(7,0,6)), 'pos_0': (2,1)},
	{'tabuleiro': ((1,3,6),(4,2,0),(7,5,8)), 'pos_0': (1,2)}
]

DIFICEIS = [
	{'tabuleiro': ((0,5,2),(1,8,3),(4,7,6)), 'pos_0': (0,0)},
	{'tabuleiro': ((5,1,2),(4,0,3),(8,7,6)), 'pos_0': (1,1)},
	{'tabuleiro': ((4,5,2),(1,7,3),(0,8,6)), 'pos_0': (2,0)},
	{'tabuleiro': ((1,3,5),(4,2,6),(0,7,8)), 'pos_0': (2,0)},
	{'tabuleiro': ((5,2,3),(4,0,6),(7,8,1)), 'pos_0': (1,1)}
]

def sortear_dificuldade():
	return random.choices(['F','M','D'], weights=[10,40,50])[0]

def buscar_matriz(dif):
	letra = dif.strip().upper()
	if letra == 'F': return random.choice(FACEIS)
	if letra == 'D': return random.choice(DIFICEIS)
	return random.choice(MEDIAS)