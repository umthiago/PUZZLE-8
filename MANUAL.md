# Manual de Utilização — 8-Puzzle IA

Este manual descreve as instruções para instalação, execução e utilização da aplicação web interativa que resolve o clássico quebra-cabeça do 8-puzzle utilizando os algoritmos de busca **A\*** (A-Estrela) e **BPM** (Busca Pelo Melhor Primeiro / Greedy Best-First Search).

---

## 💻 1. Pré-requisitos

Para executar a aplicação localmente, certifique-se de possuir em seu sistema:
1. **Python 3.8** ou superior instalado ([Download oficial](https://www.python.org/downloads/)).
2. Gerenciador de pacotes **pip** atualizado.
3. Um navegador moderno (Chrome, Edge, Firefox ou Safari).

---

## 📦 2. Instalação e Configuração

Siga os passos a seguir no seu terminal (PowerShell, Prompt de Comando ou Bash):

1. **Acesse o diretório do projeto:**
   ```bash
   cd c:\Users\thiag\Documents\ProjetoIA\8PuzzleGame-AlgoritmosDeBusca-
   ```

2. **Instale as dependências requeridas:**
   Instale a biblioteca micro-framework Flask utilizada no backend.
   ```bash
   pip install -r requirements.txt
   ```

3. **Inicie o servidor local Flask:**
   ```bash
   python app.py
   ```
   Você deverá ver uma saída similar a esta no terminal:
   ```
    * Serving Flask app 'app'
    * Debug mode: on
    * Running on http://127.0.0.1:5000
   ```

---

## 🚀 3. Guia de Uso do Aplicativo

### Passo 1: Acessar a Interface
Abra o seu navegador de preferência e digite o endereço local:
[http://localhost:5000](http://localhost:5000)

Você será recebido pela tela inicial do **8-Puzzle**, que possui um botão central de ação: **"Rodar Algoritmo"**.

---

### Passo 2: Configurar a Execução
Ao clicar em **"Rodar Algoritmo"**, o sistema apresentará a tela de configuração contendo duas opções:
1. **Algoritmo:** Escolha entre **A\* (A-Estrela)** e **Busca Pelo Melhor Primeiro**.
2. **Dificuldade:** Escolha a complexidade do estado inicial do puzzle:
   * **Fácil:** Resolvido em pouquíssimos movimentos.
   * **Média:** Exige caminhos intermediários.
   * **Difícil:** Exige dezenas de movimentos.
   * **Aleatória:** O sistema sorteia dinamicamente uma das dificuldades acima.

Após definir a sua escolha, clique no botão **"Iniciar Busca"**.

---

### Passo 3: Visualizar a Animação Gráfica
O aplicativo carregará um tabuleiro na tela com o estado inicial embaralhado. Após um breve período de processamento (onde o algoritmo é executado no servidor backend), a IA iniciará a renderização animada no tabuleiro, movendo a peça vazia até atingir a ordenação objetivo:
`1 2 3`  
`4 5 6`  
`7 8 0` (onde 0 representa o espaço vazio).

O cabeçalho exibirá em tempo real o algoritmo selecionado, a dificuldade real e a contagem de movimentos (passos).

---

### Passo 4: Analisar os Resultados Científicos
Finalizada a animação, a aplicação redirecionará você automaticamente para a tela **"Resultado"**, que resume as métricas de performance da busca executada:
* **Tempo:** O tempo total gasto pelo algoritmo no backend (medido com precisão de microsegundos).
* **Movimentos:** A quantidade total de passos na solução ideal encontrada.
* **Nós Expandidos:** Quantos nós foram retirados da fila de prioridade e investigados.
* **Nós Gerados:** O total de estados criados e inseridos na memória durante a busca.

Nesta tela, você terá dois botões de exploração visual e um para retornar ao menu:

#### A. Ver Replay da Solução
* Abre uma interface onde você pode analisar a solução passo a passo de forma interativa.
* Utilize o **Slider** para navegar instantaneamente para qualquer passo da solução.
* Utilize os controles de botão para navegar:
  * `Primeiro` / `Último`: Vai direto ao início ou fim.
  * `Anterior` / `Próximo`: Avança ou retrocede um único quadro.
  * `Play / Pause`: Inicia uma reprodução automática da rota a cada 400ms.

#### B. Ver Árvore de Busca
* Abre um painel interativo em tela cheia que visualiza o grafo da árvore de busca.
* Cada nó representa um estado do tabuleiro em formato 3x3 acompanhado do seu custo total projetado ($F$).
* Os nós são coloridos para fácil identificação:
  * **Azul:** Estado Inicial.
  * **Vermelho:** Estado Objetivo.
  * **Amarelo:** Nós Expandidos (avaliados).
  * **Verde:** O caminho exato da solução ideal encontrada.
  * **Cinza:** Nós apenas Gerados (que ficaram na borda/Open List).
* **Interação:** Clique em qualquer nó da árvore para abrir um painel lateral detalhado exibindo seu tipo, ID único, custos $G$, $H$ e $F$, além da visualização ampliada do arranjo do tabuleiro correspondente.
* Use o mouse/touchpad para arrastar os nós, fazer zoom in/out e explorar a ramificação da árvore de forma dinâmica.

---

## 🛠️ 5. Solução de Problemas Comuns

* **Porta ocupada (Erro de Address already in use):**
  Se a porta 5000 já estiver sendo utilizada por outra aplicação em seu computador, você pode alterar a porta padrão modificando a última linha de `app.py`:
  ```python
  app.run(debug=True, port=5001)  # altere para 5001 ou outra de sua escolha
  ```
* **Árvore de Busca não carrega os nós:**
  Certifique-se de estar conectado à internet na primeira execução para que as dependências do framework Cytoscape.js sejam carregadas através dos links CDN no cabeçalho do HTML.
