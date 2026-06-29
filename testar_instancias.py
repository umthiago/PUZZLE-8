import time
from dados import matrizes
from algoritmos import a_estrela
from algoritmos import melhor_primeiro

# Instâncias descritas na seção de Metodologia do relatório
instancias = [
    {"nome": "Instância 1 (Fácil 1)", "tabuleiro": ((1, 2, 3), (4, 0, 6), (7, 5, 8))},
    {"nome": "Instância 2 (Fácil 2)", "tabuleiro": ((1, 2, 3), (0, 4, 6), (7, 5, 8))},
    {"nome": "Instância 3 (Média 1)", "tabuleiro": ((1, 5, 2), (4, 0, 3), (7, 8, 6))},
    {"nome": "Instância 4 (Média 2)", "tabuleiro": ((4, 1, 3), (0, 2, 6), (7, 5, 8))},
    {"nome": "Instância 5 (Difícil 1)", "tabuleiro": ((4, 5, 2), (1, 7, 3), (0, 8, 6))}
]

print("=" * 80)
print(f"{'Instância':<25} | {'Algoritmo':<10} | {'Passos':<8} | {'Expandidos':<10} | {'Gerados':<10} | {'Tempo (s)':<10}")
print("=" * 80)

for inst in instancias:
    tab = inst["tabuleiro"]
    
    # Executa o A*
    r_astar = a_estrela.resolver(tab)
    m_astar = r_astar["metricas"]
    print(f"{inst['nome']:<25} | {'A*':<10} | {m_astar['total_movimentos']:<8} | {m_astar['nos_expandidos']:<10} | {m_astar['nos_gerados']:<10} | {m_astar['tempo_total_segundos']:.6f}")
    
    # Executa a Busca pelo Melhor Primeiro (BPM)
    r_bpm = melhor_primeiro.resolver(tab)
    m_bpm = r_bpm["metricas"]
    print(f"{inst['nome']:<25} | {'BPM':<10} | {m_bpm['total_movimentos']:<8} | {m_bpm['nos_expandidos']:<10} | {m_bpm['nos_gerados']:<10} | {m_bpm['tempo_total_segundos']:.6f}")
    print("-" * 80)
