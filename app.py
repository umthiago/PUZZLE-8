from flask import Flask, render_template, request, jsonify
from dados import matrizes
from algoritmos import a_estrela, melhor_primeiro

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/matriz/inicial')
def get_matriz():
    dif = request.args.get('dificuldade', 'M')
    if dif == 'A':
        dif = matrizes.sortear_dificuldade()
    dados = matrizes.buscar_matriz(dif)
    return jsonify({'tabuleiro': dados['tabuleiro'], 'pos_0': dados['pos_0'], 'dificuldade_real': dif})

@app.route('/api/ia/resolver', methods=['POST'])
def resolver():
    dados = request.json
    tab = tuple(tuple(l) for l in dados['tabuleiro_atual'])
    alg = dados.get('algoritmo', 'astar')
    resultado = a_estrela.resolver(tab) if alg == 'astar' else melhor_primeiro.resolver(tab)
    return jsonify(resultado)

if __name__ == '__main__':
    app.run(debug=True, port=5000)