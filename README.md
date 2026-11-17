# Mestre Solo

Um mestre de jogo virtual para jogar RPG sozinho, inspirado nas ideias do *Mythic Game Master Emulator* e do *Mythic Adventure Crafter*, juntos na mesma ferramenta. Roda direto no navegador: HTML, CSS e JavaScript puros, sem instalação, sem build e sem dependências.

## Funcionalidades

- **Oráculo de sim ou não** com 9 níveis de probabilidade e **Fator de Caos** (1 a 9). Respostas excepcionais e eventos aleatórios quando o d100 sai com dígitos repetidos (11, 22… 99) e o dígito é menor ou igual ao Caos.
- **Cenas:** teste da cena esperada com d10 contra o Caos (como esperada, alterada ou interrompida) e ajuste do Caos ao fim de cada cena.
- **Eventos aleatórios:** foco do evento + Ação + Tema, puxando fios e personagens das suas listas.
- **Tabelas de inspiração:** Ação, Tema, descritores, local, objeto, personagem rápido, reação de personagem (2d6), clima, tesouro, obstáculo e nomes, com as faixas de cada resultado para quem rola dados físicos.
- **Criador de aventura:** você ordena cinco temas (Ação, Tensão, Mistério, Social, Pessoal) por prioridade e gera **pontos de virada**: cada um pega uma trama e sorteia até cinco pontos de trama, com os personagens envolvidos. Inclui **criador de personagem** (papel, jeito, aparência, traço especial, motivação, relação com você) e a lista de pontos de virada da aventura.
- **Tramas e personagens com peso:** as listas da lateral são compartilhadas pelo oráculo, pelos eventos e pelo Criador. Cada item tem peso de 1 a 3 (●●○); quanto maior, mais chance de ser sorteado. Quem aparece num ponto de virada pode ganhar peso automaticamente. Itens podem ser renomeados (✎).
- **Rolador de dados:** d4 a d100 e expressões como `2d6+3`, `d20-1`, `4d6kh3`, `2d20kl1`.
- **Aventura rápida** (fantasia, horror, ficção científica) com roteiro em cinco cenas e botão para levar a aventura ao Criador.
- **Gerador de monstros** com aparência, poderes, fraqueza, comportamento e ficha genérica por nível de ameaça.
- **Histórico da sessão** (aba própria e botão no topo): tudo agrupado por cena, com filtros por tipo, busca, contadores, cópia em texto e **exportar/importar em JSON**.
- **Dois modos de dados:** o site rola, ou você rola seus dados físicos e digita o resultado.
- Tema claro e escuro automático.

## Estrutura

```
mestre-solo/
├── index.html                  # estrutura da página
├── css/
│   └── style.css               # visual (cores, tipografia, layout, tema escuro)
├── js/
│   ├── util.js                 # funções auxiliares ($, esc, datas, copiar)
│   ├── tabelas.js              # TODAS as tabelas: edite aqui para criar as suas
│   ├── estado.js               # estado da sessão, salvamento e formato JSON
│   ├── dados.js                # rolagens, modo "Eu rolo", sorteio em tabelas, expressões
│   ├── historico.js            # aba Histórico, diário lateral, exportar/importar JSON
│   ├── criador.js              # Criador de aventura: temas, pontos de virada, personagens
│   └── app.js                  # oráculo, cenas, geradores, listas e inicialização
├── exemplos/
│   └── sessao-exemplo.json     # exemplo do formato do arquivo de sessão
└── README.md
```

Os scripts são carregados em ordem pelo `index.html` como scripts comuns (não módulos), então o site funciona também ao abrir o `index.html` direto do computador, sem servidor.

## Como o oráculo e o Criador trabalham juntos

1. Ordene os temas na aba **Criador de aventura**.
2. Gere o primeiro **ponto de virada**, ou crie uma **Aventura rápida** e clique em “Levar para o Criador”.
3. Jogue as cenas na aba **Cenas** e use o **Oráculo** para os detalhes.
4. Quando a história pedir uma mudança, gere o próximo ponto de virada (no Criador ou direto na aba Cenas).
5. Se sair **Conclusão**, a trama termina naquele ponto de virada e pode ser tirada da lista com um clique.

Regras do ponto de virada:
- **Trama:** escolha uma da lista, peça uma nova, ou sorteie no d10 (1–2 nova trama feita com Ação + Tema, 3–10 sorteio na lista pelo peso).
- **Tema de cada ponto:** d10 — 1–4 o 1º tema, 5–7 o 2º, 8–9 o 3º, 10 rola d2 entre o 4º e o 5º.
- **Ponto de trama:** d100 na tabela do tema (25 resultados, 4 números cada). “Conclusão” encerra a trama; “Sem ponto” deixa o ponto de virada mais curto.
- **Personagens:** cada ponto pede de 0 a 2. Para cada um, d10: 1–3 personagem novo (criado na hora e adicionado à lista), 4–10 sorteio na lista pelo peso.

## Onde ficam os eventos e o histórico

Durante o jogo, a sessão é salva automaticamente no navegador (`localStorage`). Para guardar de verdade, levar para outro aparelho ou versionar no GitHub, use a aba **Histórico**:

- **Baixar JSON**: salva um arquivo `mestre-solo-sessao-AAAA-MM-DD-HHMM.json`.
- **Copiar JSON**: copia o mesmo conteúdo para colar onde quiser.
- **Carregar JSON**: abre um arquivo salvo e substitui a sessão atual (pede confirmação).

### Formato do arquivo

```json
{
  "formato": "mestre-solo/sessao",
  "versao": 2,
  "exportadoEm": "2026-11-12T21:21:15.532Z",
  "estado": {
    "caos": 5, "cena": 1, "modoDados": "site", "genero": "fantasia",
    "probabilidade": 4, "nivelMonstro": 0, "cenaEsperada": "",
    "temas": ["acao", "tensao", "misterio", "social", "pessoal"], "reforcarPeso": true,
    "fios": [{ "texto": "Descobrir quem incendiou o moinho", "peso": 2 }],
    "personagens": [{ "texto": "Bento, o moleiro", "peso": 1 }]
  },
  "eventos": [
    { "id": "…", "quando": "ISO 8601", "cena": 1, "origem": "oraculo | cena | manual",
      "foco": "Um personagem age", "explicacao": "…", "personagem": "…", "fio": "…",
      "acao": "Esconder", "tema": "Segredo", "rolagemFoco": 22 }
  ],
  "viradas": [
    { "id": "…", "quando": "ISO 8601", "cena": 1, "numero": 1,
      "trama": "Descobrir quem incendiou o moinho", "tramaNova": false,
      "pontos": [ { "n": 1, "tema": "misterio", "nome": "Testemunha",
                    "descricao": "Alguém viu alguma coisa.", "personagens": ["Bento, o moleiro"] } ] }
  ],
  "historico": [
    { "id": "…", "quando": "ISO 8601", "cena": 1, "tipo": "oraculo",
      "titulo": "Oráculo",
      "itens": [ { "rotulo": "Resposta", "valor": "SIM", "dado": 100, "resultado": 22 } ],
      "nota": "só em anotações", "eventoId": "só em eventos", "viradaId": "só em pontos de virada" }
  ]
}
```

- `estado.fios` são as tramas e `estado.personagens` os personagens, cada um com `texto` e `peso` (1 a 3). `estado.temas` é a ordem de prioridade dos temas.
- `viradas` guarda cada ponto de virada com a trama e os pontos de trama (`especial` vale `conclusao` ou `nada` nos resultados especiais).
- `eventos` guarda cada evento aleatório de forma estruturada (foco, ação, tema, personagem, fio).
- `historico` guarda tudo em ordem cronológica. Tipos possíveis: `oraculo`, `evento`, `cena`, `inspiracao`, `dado`, `aventura`, `monstro`, `virada`, `personagem`, `lista`, `nota`. Registros de evento e de ponto de virada apontam para eles pelo `eventoId` e pelo `viradaId`.
- Arquivos da versão 1 (listas como texto simples) continuam abrindo normalmente.
- `itens` traz o rótulo, o valor e, quando houve rolagem, o dado (`dado`, `resultado`) ou um texto (`dados`, como `"2d6 · 8"`).

Veja um arquivo completo em `exemplos/sessao-exemplo.json`.

## Como usar localmente

Abra o `index.html` no navegador.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub (por exemplo, `mestre-solo`).
2. Envie os arquivos para a branch `main`:
   ```bash
   git init
   git add .
   git commit -m "Mestre Solo"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/mestre-solo.git
   git push -u origin main
   ```
3. No repositório, vá em **Settings → Pages**, escolha **Deploy from a branch**, selecione `main` e a pasta `/ (root)`, e salve.
4. Em um ou dois minutos o site estará em `https://SEU-USUARIO.github.io/mestre-solo/`.

## Personalizar tabelas

Abra `js/tabelas.js`. As tabelas gerais ficam em `T`, as que mudam por gênero em `G`, e as do Criador em `PONTOS` (pontos de trama por tema), `TRACO_ESPECIAL` e `RELACAO`. Listas com 2, 3, 4, 6, 8, 10, 12, 20 ou 100 itens usam o dado correspondente; outros tamanhos (até 100) são mapeados em faixas de d100, mostradas na aba Tabelas. Para uma tabela nova aparecer na aba Tabelas, acrescente-a também em `TABLE_INFO`.

## Créditos

Inspirado nos conceitos do *Mythic Game Master Emulator* e do *Mythic Adventure Crafter*, de Tana Pigeon (Word Mill Games). Todas as tabelas e textos deste projeto são originais e não reproduzem o conteúdo dos livros.
