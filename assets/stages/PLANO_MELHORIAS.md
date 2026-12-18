# Plano de melhorias das fases (Frente 2) — proposta de 2026-12-02, aguardando aprovação do usuário

Referências do gênero: Streets of Rage 4, TMNT: Shredder's Revenge, Final Fight, River City Girls, Scott Pilgrim, Castle Crashers,
Little Fighter 2 / NTSD. Só ideias de design (nada de arte/código deles).

## 1. O que os melhores fazem nos mapas
| área | o que fazem | exemplos |
|---|---|---|
| Entrada de inimigos | inimigo sai do cenário: porta, janela, pula de cima, sobe da água, cai do teto | SoR4 (portas de bar, elevador), TMNT (do esgoto, de bueiros) |
| Cenário que reage | inimigo arremessado quebra vidro, placa, mesa; caixas explodem | SoR4, Final Fight |
| Perigos do cenário | buraco, trem, carro, fogo, água, carga que cai — ferem **todos**, dá para usar contra inimigos | SoR (buracos, prensas), TMNT (tráfego) |
| Objetos de luta | pegar e arremessar caixote/barril/pedra; armas que se gastam | Final Fight, LF2/NTSD |
| Eventos de fase | trecho diferente: elevador, veículo, ponte que cai, sobreviver X segundos, escoltar | SoR4 (elevador), TMNT (surf, van) |
| Vida no cenário | figurantes, animais, fumaça, água, luzes piscando; personagens conhecidos ao fundo | TMNT (April, transeuntes), SoR4 (público) |
| Segredos | itens escondidos, caminho alternativo, desafio, objeto que só aparece com ação | SoR4 (fliperamas secretos), Castle Crashers |
| Apresentação | cartão de fase, fala curta entre trechos, câmera aproxima no chefe, "VAI ▶" | todos; NTSD usa painéis de diálogo entre etapas |
| Chefe e arena | arena com mecânica própria do lugar | SoR4 (chefe com o cenário), TMNT |

## 2. Onde estamos
**Já temos:** ondas com trava de câmera e "VAI ▶"; quebráveis com Ryō/ramen/pílula; itens caindo do céu; clima (névoa, chuva, vagalumes, folhas);
missão em partes com corte; marcos e camadas animadas; câmera suave.
**Falta:** inimigo entrando pelo cenário; cenário que reage; perigos; pegar/arremessar; eventos de fase; figurantes; segredos; névoa que muda o jogo;
borda/queda (a Ponte tem mar dos dois lados e isso não importa no jogo hoje); falas entre partes; câmera de chefe.

## 3. Plano (por prioridade)
### Fase A — motor de cenário (Frente 2, sem arte nova obrigatória) — **FEITA em 2026-12-02** (itens 1–6; figurantes animados aguardam arte)
1. **Entradas pelo cenário** (`ondas[].inimigos[].entrada`): `"porta"` (sai de um ponto da parede de fundo), `"cima"` (pula do andaime/telhado, cai do alto),
   `"agua"` (sobe da beira), `"nevoa"` (aparece do nada com fade). Só posição + animação de queda/fade; o resto é o Lutador de sempre.
2. **Perigos do cenário** (`perigos`): carga do guindaste que cai quando acertada (fere quem estiver embaixo, inimigo ou jogador), fogueira (fere ao encostar),
   **borda com queda** (ponte sem parapeito: inimigo arremessado para fora cai no mar = nocaute; jogador perde ~15% de vida e volta).
3. **Névoa que joga** (Kirigakure): nas partes de névoa forte, Ninjas da Névoa ficam semitransparentes longe do jogador e só aparecem perto.
4. **Figurantes** (`figurantes`): gaivotas, pescadores fugindo, operários escondidos, barcos balançando; tudo de fundo, sem colisão (folhas de animação do PixelLab).
5. **Segredos**: objeto escondido (barril atrás de cena, só quebra com golpe forte) com bônus de Ryō; marca no Resultado.
6. **Câmera de chefe**: ao entrar o chefe, a câmera aproxima 1,15× por 1 s e mostra o nome (Frente 3 já tem a barra de chefe).

### Fase B — combate com o cenário (Frente 1; eu entrego objetos e dados)
7. **Pegar e arremessar** caixote/barril/pedra (o caixote vira projétil que quebra e solta o item).
8. **Armas temporárias** do NTSD: kunai, shuriken Fūma, selo explosivo (durabilidade, quebram).
9. **Arremessar inimigo contra o cenário** (quebra objeto, cai da borda).

### Fase C — estrutura e conteúdo
10. **Um "evento" por parte** (abaixo, para a Ponte).
11. **Falas entre partes** (painel curto com retratos, como o NTSD) — Frente 3 desenha o painel; eu escrevo as falas no JSON (`parte.abertura`).
12. **Checkpoint por parte** (continuar da parte em que morreu, com penalidade de rank) — Frente 3 (save/continuar) + eu (já reinicio por parte).
13. **Rank e tempo par por parte** (resumo no fim) — Frente 3.

## 4. Aplicado ao piloto A Grande Ponte
| parte | evento / gancho |
|---|---|
| 1 Vila dos Pescadores | capangas **saem do armazém do Gatō** (portão abre); pescadores fogem ao fundo; gaivotas; barril de peixe secreto |
| 2 Canteiro de Obras | ninjas **descem dos andaimes**; **escoltar o Tazuna** (ele anda atrás; se apanhar demais, a parte reinicia); Irmãos Demônio no fim |
| 3 Guindastes na Névoa | **carga do guindaste** como perigo usável; **Kirigakure** (Ninjas da Névoa invisíveis de longe); fogueira dos operários |
| 4 Trecho Inacabado | **borda sem parapeito**: arremessar inimigo ao mar; o jogador também pode cair; tábuas soltas que quebram (perigo leve) |
| 5 A Ponta | névoa + **Haku**: espelhos de gelo (mecânica da Frente 1) usando a ponta como arena; queda no mar vale para ele também? (decidir) |

## 5. Custos
- Fase A: código + dados (sem gerações), exceto figurantes (~10–15 gerações cada animação curta no PixelLab) e a carga do guindaste (vem com o módulo).
- Fase B: trabalho da Frente 1 (combate).
- Fase C: falas e dados meus; painéis/checkpoint da Frente 3.
