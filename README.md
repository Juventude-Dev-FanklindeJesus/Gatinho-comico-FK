# Gatinho Cósmico 🐱✨

Um mini game 2D de corrida infinita feito com **HTML, CSS e JavaScript puro**. O gatinho corre pelo espaço, pula meteoritos e coleta estrelas.

## Como jogar

- **Computador:** pressione `ESPAÇO`, `↑` ou `W` para pular.
- **Celular/tablet:** toque no cenário ou no botão **PULAR**.
- Desvie dos meteoritos e colete estrelas para ganhar pontos.
- O recorde é salvo no navegador usando `localStorage`.

## Organização das pastas

Mantenha esta estrutura ao enviar o projeto para o GitHub:

```text
gatinho-cosmico/
├── index.html
├── style.css
├── script.js
├── README.md
└── arquivos/
    └── imagens/
        ├── gatinho.png
        └── estrela.png
```

A pasta `arquivos/imagens/` guarda as imagens locais usadas pelo jogo e pela apresentação do portfólio. O JavaScript carrega as imagens por caminhos relativos (`arquivos/imagens/...`), portanto elas não dependem de um site externo para funcionar. Os meteoritos e o cenário são desenhados pelo próprio JavaScript no Canvas.

## Como executar

1. Baixe ou clone este repositório.
2. Mantenha todos os arquivos e pastas nos mesmos lugares.
3. Abra `index.html` no navegador.

Não precisa instalar programas, bibliotecas ou dependências.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub.
2. Envie os arquivos `index.html`, `style.css`, `script.js`, `README.md` **e a pasta `arquivos` inteira**.
3. No repositório, entre em **Settings → Pages**.
4. Em **Build and deployment**, selecione **Deploy from a branch**.
5. Escolha a branch `main` e a pasta `/ (root)`, depois salve.
6. Aguarde o GitHub mostrar o endereço publicado na seção Pages.

> Importante: não envie somente os quatro arquivos principais. A pasta `arquivos/imagens/` também precisa estar no GitHub para que o gatinho e as estrelas apareçam.

## Tecnologias

- **HTML5:** estrutura da página e do jogo.
- **CSS3:** layout responsivo e visual.
- **JavaScript:** movimento, pulo, colisões, pontuação e recorde.
- **Canvas 2D:** desenho do cenário e dos meteoritos.
- **PNG:** imagens locais do personagem e da estrela.
