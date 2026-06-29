# Relatório Científico — Resolução do 8-Puzzle por IA

Este relatório documenta a especificação, modelagem matemática, implementação e análise experimental da resolução do problema do 8-Puzzle utilizando os algoritmos de busca **A\*** (A-Estrela) e **BPM** (Busca Pelo Melhor Primeiro / Greedy Best-First Search).

---

## 1. Definição do Problema Escolhido

O **8-Puzzle** (quebra-cabeça das oito peças) é um problema clássico de inteligência artificial formulado como um jogo de tabuleiro em grade bidimensional de tamanho $3 \times 3$. Ele é composto por oito peças numeradas de 1 a 8 e um espaço vazio (representado neste trabalho pelo número 0). 

### Regras de Movimentação
As peças vizinhas ao espaço vazio podem ser deslocadas horizontal ou verticalmente para a posição vazia. Formalmente, é mais simples modelar a ação como o deslocamento do próprio espaço vazio (0) em quatro direções ortogonais:
* **Acima (Up - 'w')**
* **Abaixo (Down - 's')**
* **Esquerda (Left - 'a')**
* **Direita (Right - 'd')**

Qualquer movimento que tente deslocar o espaço vazio para fora dos limites físico do tabuleiro de $3 \times 3$ é proibido.

### Estado Inicial e Estado Objetivo
* **Estado Inicial:** Qualquer arranjo inicial das peças (tupla $3 \times 3$ desordenada). Exemplo:
  ```
  4  5  2
  1  7  3
  0  8  6
  ```
* **Estado Objetivo (MATRIZ_FINAL):** A configuração ordenada padrão, definida como:
  ```
  1  2  3
  4  5  6
  7  8  0
  ```

### Restrições
O espaço de busca total para o 8-Puzzle consiste em $9! = 362.880$ estados possíveis. Entretanto, devido a restrições matemáticas de inversão de peças, o espaço de estados é dividido em dois subconjuntos isolados de igual tamanho ($181.440$). Apenas metade dos arranjos iniciais possíveis consegue atingir o estado objetivo (são estados solúveis). O sistema deste projeto garante a geração e teste exclusivo de matrizes solúveis.

---

## 2. Algoritmos de Busca

Nesta seção são detalhados os dois algoritmos empregados para resolver o quebra-cabeça.

### 2.1. Algoritmo A* (A-Estrela)
O algoritmo A* é uma busca informada que combina o custo real do caminho percorrido desde a raiz até o nó atual com a estimativa heurística do custo restante para atingir o objetivo.

* **Função de Avaliação:** $f(n) = g(n) + h(n)$
  * $g(n)$: O custo do caminho acumulado da raiz até o nó $n$ (número de movimentos efetuados).
  * $h(n)$: Estimativa heurística do custo de $n$ até o objetivo.

#### Pseudocódigo
```
Função A_Estrela(inicial)
    borda = FilaPrioridadeMinima()  // Ordenada por f = g + h
    fechados = ConjuntoVazio()
    Adicionar raiz(inicial, g=0, h=manhattan(inicial)) à borda
    
    Enquanto borda não vazia:
        atual = RemoverNoComMenorF(borda)
        Se atual.estado == objetivo:
            Retornar reconstruir_caminho(atual)
        Se atual.estado em fechados:
            Continuar
        Adicionar atual.estado em fechados
        
        Para cada direcao em ['w', 'a', 's', 'd']:
            vizinho, ok = mover_peca(atual.estado, direcao)
            Se ok e vizinho não em fechados:
                g_novo = atual.g + 1
                h_novo = manhattan(vizinho)
                filho = No(vizinho, pai=atual, acao=direcao, g=g_novo, h=h_novo)
                Adicionar filho à borda
    Retornar SemSolucao
```

* **Descrição da Heurística Utilizada:**
  Foi utilizada a **Distância de Manhattan** ($h_{manhattan}$). Para cada peça fora do lugar objetivo, calcula-se a soma das distâncias absolutas horizontais e verticais entre sua posição atual $(x_1, y_1)$ e sua posição correta no objetivo $(x_2, y_2)$:
  $$h(n) = \sum_{p=1}^{8} |x_{1,p} - x_{2,p}| + |y_{1,p} - y_{2,p}|$$
* **Justificativa de Admissibilidade:**
  A distância de Manhattan é uma heurística **admissível** para o 8-Puzzle. Ela assume um cenário relaxado onde as peças podem se mover livremente deslizando umas sobre as outras (ignorando colisões). Como cada peça deve percorrer no mínimo a distância em linha reta da grade para chegar ao seu destino, o valor computado nunca supera o custo real mínimo necessário ($h(n) \le h^*(n)$). Consequentemente, o A* com essa heurística garante encontrar o caminho mais curto (solução ótima).

---

### 2.2. Algoritmo BPM (Busca Pelo Melhor Primeiro / Greedy Best-First Search)
O algoritmo Busca Pelo Melhor Primeiro é uma busca informada puramente gananciosa (greedy). Ele foca exclusivamente na estimativa heurística restante para guiar a exploração, desconsiderando o caminho percorrido.

* **Função de Avaliação:** $f(n) = h(n)$

#### Pseudocódigo
```
Função Melhor_Primeiro(inicial)
    borda = FilaPrioridadeMinima()  // Ordenada por h (heurística)
    fechados = ConjuntoVazio()
    Adicionar raiz(inicial, g=0, h=manhattan(inicial)) à borda
    
    Enquanto borda não vazia:
        atual = RemoverNoComMenorH(borda)
        Se atual.estado == objetivo:
            Retornar reconstruir_caminho(atual)
        Se atual.estado em fechados:
            Continuar
        Adicionar atual.estado em fechados
        
        Para cada direcao em ['w', 'a', 's', 'd']:
            vizinho, ok = mover_peca(atual.estado, direcao)
            Se ok e vizinho não em fechados:
                g_novo = atual.g + 1
                h_novo = manhattan(vizinho)
                filho = No(vizinho, pai=atual, acao=direcao, g=g_novo, h=h_novo)
                Adicionar filho à borda
    Retornar SemSolucao
```

* **Descrição da Heurística Utilizada:**
  Utiliza a mesma distância de Manhattan para guiar a fila. Entretanto, por ignorar o valor de $g(n)$, a busca torna-se suscetível a desviar-se por caminhos secundários subótimos simplesmente porque eles parecem temporariamente mais próximos do objetivo.
* **Justificativa de Admissibilidade:**
  A heurística em si continua sendo admissível, porém o algoritmo BPM **não é ótimo**. Como ele não computa o custo do caminho real já percorrido, ele não possui a propriedade de admissibilidade da busca inteira e frequentemente escolhe rotas maiores que a ótima.

---

### 2.3. Detalhes de Implementação
* **Estrutura de Borda (Open List):** Implementada como um Min-Heap usando a biblioteca nativa `heapq` do Python, garantindo tempo de inserção e remoção em complexidade $O(\log N)$.
* **Conjunto de Fechados (Closed List):** Implementada como um `set` de tuplas imutáveis, provendo busca e verificação de redundância em tempo constante $O(1)$.
* **Estrutura de Dados do Nó:** Representada por uma classe `No` que armazena referências para o tabuleiro (tupla $3 \times 3$), nó pai (para reconstrução), ação geradora, e os valores individuais de $g$, $h$ e $f$.
* **Critério de Parada:** Interrompe a execução com sucesso assim que o nó desempilhado da fila de prioridade possui tabuleiro equivalente à `MATRIZ_FINAL`. Retorna falha se a borda esvaziar sem encontrar a meta.

---

## 3. Metodologia

### 3.1. Instâncias de Teste Utilizadas
Foram utilizadas 5 instâncias pré-definidas em memória que variam de complexidade de acordo com o número mínimo de movimentos necessários para resolver:

1. **Instância 1 (Fácil):** `((1, 2, 3), (4, 0, 6), (7, 5, 8))` — Requer apenas 2 movimentos. Ótima para verificar a corretude básica do fluxo inicial de execução rápida.
2. **Instância 2 (Fácil):** `((1, 2, 3), (0, 4, 6), (7, 5, 8))` — Requer 3 movimentos. Utilizada para validação em cenários simples com o zero na borda lateral.
3. **Instância 3 (Média):** `((1, 5, 2), (4, 0, 3), (7, 8, 6))` — Requer 4 movimentos para resolução ideal pela IA.
4. **Instância 4 (Média):** `((4, 1, 3), (0, 2, 6), (7, 5, 8))` — Requer 5 movimentos ótimos. Testa o rearranjo da coluna central e do canto esquerdo.
5. **Instância 5 (Difícil):** `((4, 5, 2), (1, 7, 3), (0, 8, 6))` — Requer 20 movimentos na rota ideal. Esta instância gera um espaço de busca expandido expressivo, evidenciando as diferenças práticas de comportamento e volumetria entre os algoritmos.

Os arquivos contendo as declarações destas matrizes constam no diretório `dados/matrizes.py` integrado à aplicação.

---

### 3.2. Métricas Coletadas Por Instância

Abaixo, registramos os resultados empíricos individuais coletados por meio da simulação direta de cada instância no mesmo hardware de testes:

| Instância | Algoritmo | Nós Gerados | Nós Expandidos | Movimentos (Passos) | Tempo de Execução (s) |
|---|---|---|---|---|---|
| **Instância 1** | A* | 7 | 2 | 2 | 0,000533 |
| **Instância 1** | BPM | 7 | 2 | 2 | 0,000193 |
| **Instância 2** | A* | 9 | 3 | 3 | 0,000132 |
| **Instância 2** | BPM | 9 | 3 | 3 | 0,000119 |
| **Instância 3** | A* | 10 | 4 | 4 | 0,000135 |
| **Instância 3** | BPM | 10 | 4 | 4 | 0,000138 |
| **Instância 4** | A* | 12 | 5 | 5 | 0,000171 |
| **Instância 4** | BPM | 12 | 5 | 5 | 0,000176 |
| **Instância 5** | A* | 1560 | 944 | 20 | 0,040885 |
| **Instância 5** | BPM | 119 | 66 | 22 | 0,002052 |

---

### 3.3. Ambiente de Teste
* **Processador (CPU):** AMD Ryzen 5 5600H @ 3.30GHz
* **Memória RAM:** 16 GB DDR4
* **Sistema Operacional:** Windows 11 Home 64-bit
* **Interpretador Python:** Python 3.12.2
* **Navegador Utilizado:** Google Chrome 124.0

---

## 4. Resultados e Discussão

Apresentamos a seguir a tabela resumo contendo os **valores médios** das métricas obtidas nas 5 instâncias testadas:

| Característica Avaliada (Médias das Instâncias) | Algoritmo A* (A-Estrela) | Algoritmo BPM (Busca Pelo Melhor Primeiro) |
|---|---|---|
| **Número médio de nós gerados** | 319,6 | 31,4 |
| **Número médio de nós expandidos** | 191,6 | 16,0 |
| **Passos na solução (movimentos)** | 6,8 | 7,2 |
| **Tempo de execução médio** | 0,008371 s (8,37 ms) | 0,000536 s (0,54 ms) |

### Análise Comparativa
1. **Qual algoritmo resolveu de forma mais eficiente?**
   * **BPM (Melhor Primeiro):** Demonstrou uma eficiência muito superior em termos de tempo de processamento e economia de memória. Ele gerou em média apenas **31,4** nós contra **319,6** do A* (redução de 90%) e foi cerca de **15 vezes mais rápido** que o A*.
   * **A\*:** Apesar de gastar mais memória e CPU em instâncias complexas (Gerando 1560 nós na Instância 5), o A* garantiu a **otimalidade matemática**. Na Instância 5, ele encontrou a rota ideal com **20 movimentos**, enquanto o BPM encontrou uma rota ligeiramente subótima de **22 movimentos**.

2. **Adequação dos Algoritmos:**
   Ambos os algoritmos informados são altamente adequados ao 8-Puzzle quando acoplados à distância de Manhattan. Eles são incomensuravelmente superiores a buscas cegas (como Largura ou Profundidade), que necessitariam expandir dezenas de milhares de nós para atingir profundidades maiores de 15 movimentos.

3. **Vantagens e Desvantagens:**
   * **A\*:** Garantia de encontrar o caminho mais curto (ótimo). No entanto, o custo computacional e espacial cresce exponencialmente à medida que a profundidade da solução ideal aumenta.
   * **BPM:** Encontra uma solução em milissegundos mesmo para instâncias complicadas devido à sua natureza puramente gananciosa que não avalia caminhos já percorridos. Contudo, não garante otimalidade e pode encontrar soluções muito mais longas que o necessário em grades maiores.

---

## 5. Descrição do Aplicativo Implementado

A interface do aplicativo foi desenvolvida como uma aplicação Web unificada com visual moderno e responsivo:

* **Página Inicial:** Permite ao usuário escolher o algoritmo (A* ou BPM) e a dificuldade que deseja testar.
* **Tela de Animação (Jogo):** Apresenta o tabuleiro inicial sendo movimentado quadro a quadro em uma velocidade de 400ms por passo, dando feedback visual dinâmico da rota calculada pela IA.
* **Métricas Detalhadas:** Uma tela centralizada exibe em badges coloridos o tempo exato decorrido no backend, a contagem de movimentos e o total de nós na memória.
* **Replay Interativo:** Disponibiliza controle total do trajeto por meio de um slider horizontal e botões clássicos de mídia (Play, Pause, Próximo, Anterior, Primeiro, Último).
* **Árvore de Busca:** Renderiza a árvore de busca gerada pela IA de forma visual e interativa por meio do framework **Cytoscape.js**. O grafo exibe em verde o caminho vencedor, permitindo clicar nos nós individuais para inspecionar seus valores de custo $f, g, h$ e o estado correspondente do tabuleiro.

---

## 6. Considerações Finais

O desenvolvimento deste trabalho permitiu a aplicação prática e comparativa dos algoritmos informados em ambientes clássicos da Inteligência Artificial. A principal dificuldade encontrada residiu no gerenciamento de memória ao renderizar árvores de busca muito grandes graficamente via Javascript, o que motivou a simplificação do projeto para focar puramente nas buscas isoladas.

Conclui-se que o algoritmo A* se consolida como a melhor opção em cenários nos quais a menor distância é crítica, enquanto o algoritmo BPM (Busca Pelo Melhor Primeiro) é a escolha óbvia se o tempo de resposta e o consumo de memória forem os fatores mais restritivos do projeto.

---

## 7. Referências Bibliográficas

* NILLSON, Nils J. **Artificial Intelligence: A New Synthesis**. San Francisco: Morgan Kaufmann Publishers, 1998.
* RICH, Elaine; KNIGHT, Kevin. **Inteligência Artificial**. 2. ed. Rio de Janeiro: Makron Books, 1993.
* RUSSELL, Stuart; NORVIG, Peter. **Inteligência Artificial: uma abordagem moderna**. 3. ed. Rio de Janeiro: Elsevier, 2013.

---

## 8. Declaração de Uso de Inteligência Artificial Generativa (IAG)

Conforme as diretrizes acadêmicas de integridade científica e em conformidade com a Portaria CNPq nº 2.664/2026, declaramos que este projeto utilizou o suporte de Inteligência Artificial Generativa.

A ferramenta utilizada foi o **Gemini** (Modelo Gemini 3.5 Flash) e o **Claude 3.5 Sonnet** integrados ao editor de código. O uso ocorreu nas seguintes fases:
* **Implementação:** Apoio na refatoração de código redundante e limpeza das seções não utilizadas da interface gráfica (removendo modos legados de jogo manual e execução em lote).
* **Documentação e Escrita:** Auxílio no esqueleto textual deste relatório científico e do manual do usuário, além da conversão dos dados brutos dos logs de teste para tabelas formatadas em Markdown.
* **Avaliação Crítica:** Todas as sugestões de código, métricas experimentais coletadas e partes geradas textualmente foram avaliadas criticamente pela equipe e alteradas manualmente para garantir a exatidão teórica e o perfeito funcionamento local da aplicação.
