# Eude

Fase furtiva de **A Última Jornada**: *A Fuga de Ir Hevel*. Eude precisa sair da cidade de madrugada sem ser visto pelos guardas e chegar à carroça de Kohelet no portão leste.

Jogo em HTML, CSS, JavaScript e Canvas 2D, sem dependências e sem etapa de build.

## Controles

- **Mover:** setas, WASD, cruz na tela ou direcional do controle
- **Agachar (segurar):** B · teclas X, K, Shift, Q ou L
- **Esconder / entrar na carroça:** A · teclas Z, J ou Espaço
- **Pausar:** Esc, Start ou ☰

## Arquivos

- `index.html`: página da fase (laço do jogo, teclado, toque, controle, pausa, botão Voltar e tela de fim)
- `jogar/furtivo-v1.js`: lógica completa da fase (mapa, guardas, arqueiros, luz, vapor, esconderijos, pontos seguros e cena final com Kohelet)
- `guer/guer-furtivo-v1.png`, `beatemup/guardas-1a-v1.png`: sprites
- `brand/bet-chai-retrato-guer-v1.webp`: retrato do herói no topo da tela
- `src/game-audio.js` e `audio/`: efeitos sonoros

## Rodar no computador

Sirva a pasta com um servidor local (por exemplo `python -m http.server`) e abra `http://localhost:8000/`. Abrir o `index.html` com duplo clique não carrega as imagens.

## Publicação

Projeto estático na Vercel, ligado a este repositório: cada push na `main` publica.

Origem: câmara 1A do repositório FGileade/Sokoban5v (A Última Jornada).
