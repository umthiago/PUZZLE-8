def achar_zero(tab):
	for i in range(len(tab)):
		if 0 in tab[i]:
			return (i, tab[i].index(0))

def mover(tab, pos, dir):
	l, c = pos
	nova = None

	match dir.lower():
		case 'w' if l > 0: nova = (l-1, c)
		case 's' if l < 2: nova = (l+1, c)
		case 'a' if c > 0: nova = (l, c-1)
		case 'd' if c < 2: nova = (l, c+1)

	if nova is None:
		return tab, pos, False, None

	m = [list(r) for r in tab]
	nl, nc = nova
	m[l][c], m[nl][nc] = m[nl][nc], m[l][c]
	return tuple(tuple(r) for r in m), nova, True, dir.lower()