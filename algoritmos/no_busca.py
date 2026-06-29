class No:
	def __init__(self, tab, pai=None, acao=None, g=0, h=0):
		self.tabuleiro = tab
		self.pai = pai
		self.acao = acao
		self.g = g
		self.h = h
		self.f = g + h