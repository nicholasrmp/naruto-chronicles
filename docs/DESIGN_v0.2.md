# AGENTS.md — Naruto Beat 'em Up
Versão 0.2 | 04/12/2026 | Português BR

## 0. Instruções de leitura e autoridade
Leia este arquivo integralmente quando a tarefa envolver design ou arquitetura; para tarefas locais consulte as seções pertinentes. Se o cliente truncar instruções por tamanho, abra o arquivo diretamente no disco. Não presuma que o carregamento automático foi integral. Este documento consolida o design discutido, não certifica implementação. **D** = decisão do diretor; **P** = proposta de design a validar; **V** = verificar no código. O pedido atual do diretor prevalece sobre propostas anteriores. Não confunda adaptação com técnica canônica. Não invente requisitos faltantes. Não sobrescreva AGENTS.md preexistente: integre preservando regras compatíveis. Não execute mudanças sem escopo autorizado.

## 1. Identidade e limites (D)
Beat 'em up 2D com profundidade, inspirado principalmente em Naruto: The Setting Dawn (NTSD) e Little Fighter 2 (LF2). Combate contínuo contra grupos, combos, projéteis, física de objetos, interação com cenário, chefes e cooperação. Naruto clássico como base, técnicas selecionadas de Shippuden permitidas. Complexidade nos combos, não em medidores ou minijogos. Amplificação mantém moveset; transformação pode substituí-lo. Secretos opcionais, múltiplos por personagem, comandos distintos dentro de cada forma. Não implementar vegetação inflamável, propagação de incêndio ou simulação de fogo ambiental. Temari, Guy e Anko adiados; Ino e Tenten fora do elenco atual. Sakura clássica sem secreto. Sasuke selo 1 mantém exatamente moveset e secreto normal. Kakashi é versão Shippuden. Gozu/Meizu e Kiba/Akamaru são duplas controladas por um jogador.

## 2. Organização multiagente (P: política operacional proposta)
O coordenador é responsável pelo resultado; o diretor humano tem autoridade final. Use subagentes reais se disponíveis; caso contrário execute papéis em passes separados e declare que não houve independência real. Não alegue que um modelo foi usado sem confirmação. Este Markdown não instala agentes nem configura modelos automaticamente. Verifique seletor e configuração local do Codex antes de delegar. Não use API paga ou credenciais sem autorização.

| Papel | Modelo preferido, se disponível no Codex | Esforço | Entrega e permissão |
|---|---|---|---|
| Coordenador/arquitetura | GPT-6.2 ou modelo Codex mais capaz disponível | high | diagnóstico, plano, dependências, integração; escrita só autorizada |
| Game designer | GPT-6.2 | high | especificação, critérios, conflitos; leitura |
| Implementador de combate/IA | GPT-5.3-Codex ou sucessor de programação disponível | high | patch limitado e testes |
| Implementador de fases/assets | GPT-5.3-Codex ou sucessor | medium/high | integração de conteúdo e ferramentas |
| Explorador/inventário | modelo mini de programação disponível; fallback modelo padrão | low/medium | mapa de arquivos e evidências; leitura |
| Revisor técnico | GPT-6.2 ou modelo forte distinto do implementador | high | bugs, regressões, segurança, desempenho; leitura |
| Revisor de game design/arte | GPT-6.2 | high | conformidade com NTSD/LF2, comandos, sprites e ritmo; leitura |
| QA | GPT-5.3-Codex ou sucessor | medium/high | reproduções, testes, logs; escrita apenas em testes autorizados |
| Juiz independente | modelo mais capaz disponível, preferencialmente GPT-6.2 | high/xhigh se suportado | veredito fundamentado; leitura, nunca corrige seu próprio julgamento |
| Documentador | modelo padrão ou mini disponível | medium | changelog, decisões e status; escrita documental autorizada |

Nomes acima são preferências, não IDs garantidos do cliente. Se indisponíveis, use o modelo mais próximo habilitado e informe o fallback. Evite gastar modelo forte com inventários mecânicos. Não confunda configuração da API Agents com configuração do Codex local. Referência oficial: https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex ; https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide .

### Pipeline obrigatório por tarefa
1. Preflight somente leitura: localizar AGENTS locais, git status, motor, linguagem, dependências, comandos de build/teste, arquitetura, assets, implementação atual. Não assumir Godot/Unity/LF2 original. Registrar divergências e mudanças não relacionadas do usuário.
2. Designer e arquiteto: definir escopo, não objetivos, arquivos prováveis, riscos, testes e critérios. Pedir aprovação para alterações significativas; tarefa pequena explicitamente autorizada não precisa de nova aprovação redundante.
3. Implementador: patch mínimo, reutilizar sistemas existentes, não reescrever projeto, não apagar assets, não alterar dependências ou arquitetura sem aprovação. Um escritor por arquivo; paralelizar somente módulos independentes. Usar worktrees apenas se suportadas e autorizadas.
4. QA: executar testes reais e registrar comando, resultado e ambiente. Se não houver testes, propor teste mínimo e roteiro manual. Nunca inventar execução ou afirmar que jogou sem evidência.
5. Revisores independentes: receber escopo, diff, critérios e logs; revisar antes de ler justificativa do implementador quando possível. Reportar severidade, arquivo/linha, reprodução, impacto e correção sugerida. Não editar patch.
6. Juiz: comparar evidências com critérios; veredito APROVADO / REPROVADO / BLOQUEADO. Não aceitar autoavaliação como evidência. Reprovar bug crítico/alto, regressão, requisito violado, teste obrigatório ausente ou mudança fora do escopo. Bloquear quando ambiente/asset impede validação. Pontuar funcionalidade 30, conformidade design 25, qualidade 20, testes 15, desempenho 10; aprovação proposta >=85/100 e nenhum bloqueador. Pontuação não substitui evidência.
7. Se reprovado, devolver achados ao implementador; repetir testes e revisão. Após duas tentativas sem resolução, escalar ao diretor. Não fazer loops infinitos.
8. Coordenador entrega resumo, arquivos alterados, testes, riscos, decisões, modelos efetivamente usados e pendências. Atualizar status/changelog autorizado. Commit, push, publicação, compras, downloads de dependências e operações destrutivas exigem autorização específica. Não iniciar próxima fase automaticamente.

### Contrato de tarefa e relatório
Cada tarefa deve ter ID, objetivo, escopo, não objetivos, fontes, critérios de aceite, dependências, proprietário de arquivos, testes e estado. Revisão: achado, severidade, evidência, impacto, reprodução. Juiz: critérios atendidos/não atendidos, pontuação, bloqueadores, veredito. Estados: proposta, aprovada para implementar, em execução, em revisão, bloqueada, validada. Nunca marcar validada só porque existe código.

## 3. Controles e combate
D: J ataque, K pulo, I defesa, U especial, O recuperação de chakra, L jutsu. Sete slots: L; I+Frente+J; I+Cima+J; I+Baixo+J; I+Frente+K; I+Cima+K; I+Baixo+K. Frente/trás relativos à orientação. I+O e sequências para amplificações, formas e secretos. O não deve ganhar medidor separado para Lee. P: parser com janela configurável, prioridade para sequência mais longa, sem ativar amplificação intermediária antes de resolver comando; validar contra controles existentes. Movimento horizontal e profundidade, salto com altura separada, hitbox/hurtbox, knockback, lançamento, queda, recuperação, invulnerabilidade breve, defesa perfeita, quebra de guarda, superarmadura, cancelamentos e combos aéreos. Não adicionar comando de interação sem auditar o existente. P: ataques básicos 0,2–0,4s, combos 0,8–1,5s, jutsus 0,4–3s, secretos diretos 3–6s, estados 10–15s, formas 30–60s. Valores de HP, dano, chakra, cooldown e buffs são iniciais e configuráveis, não validados. Chefes resistem a stun/agarre/instakill; alternativas de dano e stagger. Co-op não deve congelar aliados durante cinematics. Não exigir personagem específico para concluir fase.

## 4. Catálogo de personagens
25 slots e 35 movesets planejados, incluindo 10 formas adicionais com moveset próprio. Sasuke nível 1 NÃO conta como novo moveset. Use catálogo, não contagem antiga, como fonte de verdade. Cada bloco usa ordem fixa U / L / Frente J / Cima J / Baixo J / Frente K / Cima K / Baixo K. O recupera chakra em todos salvo restrições explícitas. Os detalhes são propostas discutidas, não confirmação de implementação. 

### 4.1 Naruto Uzumaki — clássico
- U Uzumaki Naruto Rendan: quatro clones lançam adversários; original finaliza com chute descendente em área; chefe recebe versão frontal.
- L Kage Bunshin: dois clones autônomos por 8s, seguem quando ociosos, atacam próximos, somem com um golpe; máximo dois persistentes, clones de outras técnicas não contam.
- Frente J Fūma Shuriken: projétil horizontal perfurante, quebra frágeis.
- Cima J Clone subterrâneo: surge sob alvo próximo com uppercut.
- Baixo J Oiroke: fumaça/corações, distração 2s, +15% dano recebido, sem dano próprio, chefes resistentes.
- Frente K Arremesso de clone: lança clone pelo braço, atravessa grupo, chute voador e fumaça.
- Cima K Invocação de sapo médio: salto e aterrissagem em área, direção ajustável, desaparece.
- Baixo K Rasengan: clone auxilia carga ~1s, avanço direcional, multihit e knockback; carga interrompível.
- I+O chakra Kyūbi: 30s, 15 chakra, +20% dano físico/jutsu, +15% velocidade e resistência; aura vermelha.
- I+O → baixo → baixo: uma cauda, HP <=30%, 60s; substitui amplificação.
- Secreto I+O → baixo → cima → L Gamabunta: 10s, Naruto livre, sapo no fundo; chegada 0–2s, corte 2–4, água 4–6, corte 6–8, salto final 8–10. Custo 50, cooldown 90s.
- Custos U/L/FJ/CJ/BJ/FK/CK/BK: 12/10/8/8/6/10/18/25; cooldowns 5/4/3/3/6/3/7/7s. Amplificação cooldown 45s.
#### Uma cauda
U Rugido da Raposa (área); L Braço da Raposa (mão de chakra estendida); FJ Fúria das Garras (3 cortes); CJ Garra Subterrânea; BJ Varredura da Cauda (frente/trás); FK Investida Bestial (quadrúpede, cabeçada explosiva, desliza se errar); CK Ascensão da Raposa (lança e esmaga); BK Rasengan Carmesim. Secreto I+O → cima → baixo → L Fúria da Kyūbi: silhueta, garras, braços gigantes agarram/esmagam, Rasengan final; encerra forma. P: +40% físico, +30% movimento, +20% ataque, +25% resistência, +35% alcance.

### 4.2 Sasuke Uchiha
U Shishi Rendan (lança, combo aéreo, chute descendente); L Katon Gōkakyū (bola de fogo); FJ Hōsenka (5 bolas, algumas com shuriken); CJ lançamento de shurikens (salto diagonal ajustável); BJ fios de aço (prendem, sinergia Ryūka); FK Investida Relâmpago (2 socos e chute giratório); CK Katon Ryūka (linha de fogo percorre fios); BK Chidori (carga, avanço, paralisia).
I+O Sharingan 20s, contra-ataque por defesa precisa. I+O → baixo selo 1 (HP <=60%, 20 chakra, 45s); mesmo moveset e secreto, marcas/aura violeta, +20% físico/+25% jutsu/+15% movimento e ataque/+10% resistência. I+O → baixo → baixo selo 2 (HP <=30%, 40 chakra, 60s). Sharingan ativo nos selos.
Secreto normal e selo 1: I+O → frente → cima → L Predição Absoluta: 10s, inimigos 50% mais lentos, Sasuke normal com ataque acelerado, esquiva/contra certos físicos, jutsus livres.
#### Selo 2
U Esmagamento das Asas (solo); L Grande Chama Amaldiçoada (fogo violeta perfurante); FJ Combo da Maldição (soco, asa, chute, asa, esmagamento); CJ chuva de 8 kunais explosivas em voo; BJ Prisão das Asas (agarra, esmaga, lança; chefe recebe dois golpes); FK Investida Alada; CK Ascensão Amaldiçoada (lança, sobe, mergulha); BK Chidori Negro (propulsão, descarga). Secreto I+O → cima → cima → L Eclipse da Maldição: voo controlado 10s, J lâminas, K dash, L fogo, I asas, U ou timeout Chidori do Eclipse e encerra forma; O indisponível. P: +30% físico/+45% jutsu/+40% movimento/+25% ataque/+15% resistência/+80% salto; planar segurando K e pulo duplo a validar.

### 4.3 Sakura clássica
U SHANNARŌ! (soco, Inner Sakura apenas visual); L 3 kunais em leque; FJ Combo da Determinação (soco/cotovelo/chute); CJ Chute Ascendente; BJ Armadilha Explosiva (fio/tag, máximo 3); FK Investida de Precisão (esquiva/palma); CK Ilusão de Pétalas (adaptação, desorienta); BK Kai (remove efeitos próprios e aliados, interrompe concentração). I+O Controle Perfeito 30s, -30% custo, +40% recuperação. Sem secreto, transformação, força ou medicina avançada.

### 4.4 Iruka
U Determinação do Professor (kunai/chute, superarmadura); L Substituição (contra, tronco, reaparece atrás); FJ Combo Chūnin (soco/joelho/2 cortes/chute); CJ chuva de 6 shurikens; BJ formação de 3 kunais explosivas sequenciais; FK investida com kunai e chute; CK contenção (selo imobiliza, chefe lento); BK barreira estacionária 5s reduz dano e bloqueia alguns projéteis. Sem amp/forma/secreto. Passiva Instinto de Professor quando aliado <=30% HP (solo próprio): +25% resistência/+15% movimento/+30% defesa/+20% resistência a interrupção.

### 4.5 Mizuki
U Corte Brutal (giro shuriken gigante); L Fūma Shuriken lenta perfurante; FJ Combo Impiedoso (soco/cotovelo/joelho/chute/corte); CJ Shuriken Giratória lança; BJ makibishi lentidão 8s; FK Investida Selvagem (ombro/corte); CK dupla Fūma (horizontal e diagonal); BK Emboscada Mortal (substituição atrás e corte). I+O → baixo → baixo Forma Bestial, filler, frasco, HP <=30%, 40 chakra, 60s, uma vez/fase. Sem secreto.
#### Tigre
U Rugido (stun e 5s superarmadura); L Garras cruzadas (sangramento); FJ Massacre (garras/cabeçada/socos/esmagamento); CJ Garra Ascendente; BJ Terremoto (punhos no solo); FK Salto do Predador (3 cortes); CK Esmagamento Aéreo ajustável; BK Agarrão Selvagem (slam/giro/arremesso; chefe 3 socos). Passiva predatória em ambas formas: alvo HP 50–31% +10% dano, 30–16% +20%, <=15% +30%, forma 1,5x bônus. Forma +60% físico/+40% resistência/+15% movimento/+30% alcance/+50% resistência interrupção/+40% salto/-10% ataque.

### 4.6 Kakashi Shippuden
U Raijū Tsuiga (lobo elétrico busca alvo); L Gōkakyū; FJ Suiryūdan (dragão de água, molhado 5s +25% dano elétrico); CJ Raiden (clone e cabo elétrico varrem); BJ Shinjū Zanshu (enterra 4s, chefe golpe ascendente); FK Raiton Kage Bunshin (clone explode, Kakashi recua); CK Ninken (até 4 alvos 5s, chefe lento); BK Raikiri (carga/dash/descarga). I+O Sharingan 10 chakra +1/s max45s; I+O → baixo Mangekyō 20 +2/s max30s. Mesmos golpes. Secreto I+O → trás → frente → L Kamui requer Mangekyō: vórtice direcional automático, puxa e causa dano, comuns derrotados somem, chefes sem instakill, absorve projéteis/frágeis, encerra Mangekyō. Passiva copiar ninjutsu compatível com defesa perfeita durante Sharingan; I+L usa último uma vez custo original +20%; não copia kekkei genkai, secretos, clã, formas ou invocações. Buffs Sharingan/Mangekyō: jutsu +15/25%, ataque +20/30%, movimento +10/15%, janela defesa +50/75%, precisão +20/40%. Raikiri Duplo apenas sugestão futura.

### 4.7 Zabuza
U Guilhotina Demoníaca (giro 360); L Mizubunshin (clone 3 cortes, surge atrás na névoa); FJ Combo Espadachim (corte/cabo/ascendente/giro/vertical); CJ Corte Ascendente e queda; BJ Suirō (prisão 5s, imóvel, J finaliza, K cancela, dano interrompe, chefe stagger); FK Investida Demônio (espada arrasta, corte); CK Suiryūdan (molhado); BK Daibakufu (corrente ampla). I+O Kirigakure 30s 20 chakra, detecção -60%, dano costas +35%, movimento +15%, crítico +20pp; não cegar aliados. Secreto I+O → baixo → cima → L Assassinato Silencioso requer névoa: 10s stealth controlado, J dash/cortes, U ou timeout final próximo, O/L bloqueados; chefe dano sem morte automática. Sem forma ou durabilidade de espada.

### 4.8 Haku
U Pontos Vitais (rush senbon, ignora parte defesa, paralisia 2s); L 5 senbons; FJ Dança das Agulhas (6 golpes, final atrás); CJ chuva diagonal ajustável; BJ Armadilha Congelante (10s, prende 3s, max2); FK Deslocamento pelo Espelho (teleporte, senbons no trajeto); CK Sensatsu Suishō (agulhas de água convergem); BK Lanças de Gelo (espinhos sequenciais, lançamento). Secreto I+O → cima → baixo → L Makyō Hyōshō: 12 espelhos, 15s, direções mudam espelho, J rajada, K dash, L ataques simultâneos, I proteção, U/timeout final e estilhaços; O bloqueado, destruir todos encerra. Passiva senbons acumulam até 5: 2/3 stacks -10/-20% movimento, 4 -20% ataque, 5 paralisia 2s e consome, imunidade 5s, chefe lento. Sem amp/forma. Máscara e sem máscara skins.

### 4.9 Gozu e Meizu
Dupla sempre presente, líder controlado, segundo segue com offset, HP/chakra compartilhados, corrente dinâmica com âncoras, colisão ofensiva apenas em ataques, AoE não duplica dano recebido. U Guilhotina (cercam e puxam corrente); L Corrente Demoníaca (puxa alvo, parceiro corta; pesado aproxima dupla); FJ combo 6 alternados e arremesso; CJ Corrente Ascendente (Meizu aéreo); BJ Prisão de Correntes 4s, J aperta, chefe lento; FK Investida Dupla (corrente esticada varre); CK Turbilhão (Meizu circula Gozu); BK Emboscada da Poça (5s, auto/J dispara, K cancela, crítico/veneno). Passiva veneno 1–5 stacks, 1% HP máximo/s por stack, 5s, cap chefes. Sem amp/forma/secreto ou barra de sincronia.

### 4.10 Shikamaru
U Contra-ataque Estratégico (2s, substitui atrás, sombra/chute); L Kagemane (imobiliza 5s); FJ Combo Tático (soco/chute/kunai/sombra/chute); CJ 3 kunais explosivas, 2s; BJ armadilha sombra 15s, prende 3s, max3; FK substituição com tronco explosivo 1s; CK ramificação 5 alvos 4s; BK Kage Kubi Shibari (dano contínuo, queda, +30% se preso). I+O Concentração 30s 15 chakra, +40% alcance sombra/+30% duração/-20% custo/-15% cooldown. Secreto I+O → frente → trás → L Xeque-Mate (amp ativa, 6s, sombras conduzem alvos a explosões, sem tabuleiro). Sombras ambientais pré-definidas opcionais, não iluminação dinâmica obrigatória.

### 4.11 Chōji
U Esmagamento Akimichi; L Nikudan Sensha (rolagem controlável 3s, K cancela); FJ Combo Akimichi (2 socos/ombro/barriga/punho); CJ punho expandido lança; BJ salto e esmagamento corporal; FK Nikudan Hari Sensha (espinhos); CK braços expandidos varrem; BK Baika (gigante, 2 golpes e pisão). I+O pílula verde 30s 10 chakra +20% físico/+10% resistência; I+O → baixo amarela HP <=60%, 45s 20 chakra +40% físico/+20% resistência/+10% movimento; I+O → baixo → baixo vermelha HP <=30%, 60s 40 chakra. Sequenciais, uma vez/fase, não acumulam. Sem secreto.
#### Borboleta
U Explosão de Chakra; L Punho da Borboleta; FJ 5 socos e explosão; CJ Punho Ascendente; BJ Esmagamento de Chakra; FK Investida; CK braços de chakra expandidos; BK Chōdan Bakugeki (soco explosivo). +80% físico/+15% resistência/+35% movimento, 5s exaustão final, sem morte automática.

### 4.12 Kiba e Akamaru
Akamaru companheiro automático, HP compartilhado. U Ataque Selvagem Duplo cruzado; L Akamaru morde e retorna, Kiba livre; FJ Combo Presas; CJ Garra Ascendente dupla; BJ Dynamic Marking (marca 10s +20% dano giros); FK Tsūga; CK Ataque Aéreo Duplo; BK Gatsūga (2 tornados controláveis). I+O Shikyaku 30s 15 chakra +15% físico/+25% movimento/+20% ataque; I+O → baixo Jūjin Bunshin 45s 25 chakra +30% físico/+25% movimento/+30% ataque, Akamaru vira clone, mesmo moveset; I+O → baixo → baixo Sōtōrō requer Jūjin e HP <=30%, 40 chakra 60s. Sem secreto confirmado.
#### Lobo duas cabeças
U Rugido stun; L Mordida Dupla; FJ Massacre das Presas; CJ Garras Ascendentes; BJ Esmagamento das Patas; FK Investida; CK Salto Predatório; BK Garōga (tornado controlável 3s). Garōga Supremo apenas sugestão futura.

### 4.13 Shino
U Explosão Insetos; L Enxame Kikaichū busca alvo, dano contínuo; FJ Combo Aburame; CJ Coluna de Insetos; BJ armadilha 10s lenta/DoT; FK Mushi Bunshin (clone explode ao hit/2s); CK Nuvem de Insetos móvel; BK Mushi Dama (esfera multihit). Secreto I+O → trás → baixo → L Infestação Total 8s, enxames automáticos drenam chakra, Shino livre, retorno recupera parte. Passiva inimigo infestado derrotado +3 chakra. Sem barra de insetos/amp/forma.

### 4.14 Hinata
U Palma Dupla área; L Jūken Palma Dupla interrompe; FJ 6 golpes Punho Gentil; CJ Palma Ascendente; BJ Bloqueio Tenketsu 3s sem especial (chefes apenas interrupção possível); FK Investida com esquiva; CK Defesa Circular repele projéteis; BK Shugo Hakke Rokujūyon Shō (filler, esfera 3s). I+O Byakugan 30s 15 chakra +20% Jūken/+15% ataque/+30% duração bloqueio e janela defesa. Finalizador básico reduz velocidade ataque. Sem secreto/forma; leões gêmeos reservados Shippuden.

### 4.15 Neji
U Kaiten (giro, repele projéteis); L 4 palmas; FJ 16 palmas avançando; CJ Palma Celestial Ascendente; BJ Ruptura Chakra 4s; FK Investida Oito Trigramas; CK Hakke Kūshō (palma de vácuo Shippuden); BK 64 Palmas 2,5s. I+O Byakugan 30s 15 chakra +25% Jūken/+20% ataque/+10% alcance/+30% bloqueio chakra. Secreto I+O → frente → frente → L 128 Palmas (Byakugan ativo, campo, rush automático entre inimigos 5s, final explosão, chefe concentrado). Finalizador ignora 20% defesa. Sem forma.

### 4.16 Rock Lee
U Konoha Daisenpū; L Konoha Senpū (2 chutes); FJ Combo Juventude; CJ Konoha Shōfū; BJ Rasteira 360; FK Investida Relâmpago chute; CK Kage Buyō (lança e combo aéreo); BK Omote Renge (bandagens, giro, slam; alternativa chefe). I+O remove pesos permanente/fase +30% movimento/+25% ataque/+20% salto/+10% físico; I+O → cima Primeiro Portão 30s 20 energia +25% físico/+40% movimento/+35% ataque; I+O → cima → cima Quinto Portão requer pesos removidos, primeiro ativo, HP <=30%, 40 energia 60s. Bônus não acumulam.
#### Quinto Portão
U Explosão Portões; L Redemoinho Extremo; FJ Combo Velocidade Absoluta; CJ Chute Ascendente Extremo; BJ Impacto solo; FK Deslocamento Instantâneo; CK Combo Aéreo; BK Ura Renge. Secreto I+O → baixo → frente → L Juventude Sem Limites (forma ativa, 10s +50% movimento/ataque, +30% alcance, -50% custo, resistência interrupção; U/timeout combo final, encerra forma, 5s exaustão). Forma +60% físico/+70% movimento/+65% ataque/+50% salto. Sem 6º–8º portões no clássico; Suiken sugestão futura.

### 4.17 Gaara
U Defesa Absoluta (areia protege e explode); L Rajada Areia; FJ Braço Areia 3 golpes; CJ Pilar; BJ Sabaku Kyū (até 3 alvos 3s); FK Investida Areia; CK Sabaku Sōsō (prioriza presos, funciona sozinho); BK Ryūsa Bakuryū (avalanche). I+O Armadura 30s 15 chakra +40% resistência/+15% jutsu/+30% resistência interrupção/-10% movimento. Passiva bloqueia um hit normal a cada 8s. I+O → baixo → baixo parcial HP <=30%, 40 chakra 60s. Secreto normal I+O → frente → baixo → L Sabaku Taisō (funeral em área).
#### Parcial
U Rugido; L Garra Shukaku; FJ Massacre Areia; CJ Garra Ascendente; BJ Esmagamento Bestial; FK Investida; CK Varredura Cauda; BK Fūton Mugen Sajin Daitoppa. Visual braço gigante, meia face, cauda.
#### Shukaku total — secreto
I+O → cima → baixo → L requer parcial, 50 chakra, 30s, uma vez/fase, volta humano. U Rugido; L Fūton Renkūdan (ar comprimido); FJ Combo Bijū (2 garras/cauda/braço); CJ Garra Colossal; BJ Esmagamento Deserto; FK Investida Colossal; CK Tempestade Areia 3s; BK Sabaku Taisō (duplicidade com secreto normal a validar, não alterar sozinho). +100% físico/+80% jutsu/+75% resistência/+150% alcance/-40% movimento/-25% ataque. Células sugeridas parcial128, total320; colisão menor que visual.

### 4.18 Kankurō
Karasu segue, J controlado por fios, Kuroari surge em técnicas, sem HP separado. U Ataque Cruzado; L 5 agulhas venenosas; FJ Combo Karasu lâminas; CJ Lâminas Ascendentes; BJ Nuvem Venenosa 4s; FK Investida Marionete; CK Captura Kuroari 3s; BK Desmembramento Karasu (partes atacam e retornam). Secreto I+O → baixo → frente → L Kurohigi Kiki Ippatsu (captura, lâminas entram, área final, chefe ataque direto, 4s). Veneno compartilhado com sistema Gozu/Meizu. Sem amp/forma.

### 4.19 Orochimaru
U Erupção Serpentes; L Sen'eijashu (mangas); FJ Combo Kusanagi; CJ Extensão Pescoço (morde e lança); BJ Prisão Serpentes; FK Deslocamento Serpentino e espada; CK Invocação Serpente Gigante (ataca e some); BK Sen'ei Tajashu (onda). I+O Regeneração troca pele, cura15%, limpa efeitos, +20% resistência 20s,30 chakra uma vez/fase. Secreto I+O → trás → cima → L Edo Tensei (Hashirama raízes, Tobirama água, 10s autônomos). Manda segundo secreto apenas sugestão. Sem forma Yamata no Orochi nesta versão.

### 4.20 Kabuto
U Corte Cirúrgico cruzado reduz defesa; L 2 cortes bisturi; FJ Combo Cirúrgico; CJ Corte Ascendente; BJ Ruptura Muscular 5s lenta; FK Deslocamento Médico; CK Shōsen cura própria e aliados próximos; BK Nehan Shōja (penas, sono 3s, primeiro hit acorda com bônus, chefe lento). I+O Bisturi 30s15 chakra +25% básico/+20% cortes/+15% penetração/+15% ataque. Passiva recupera fração limitada de dano recente se não atingido por alguns segundos; valor pendente. Sem forma/secreto.

### 4.21 Itachi
U Contra-ataque Corvos (reaparece atrás); L Gōkakyū; FJ Combo Uchiha; CJ Chuva Shurikens; BJ Genjutsu Corvos; FK Karasu Bunshin (dash, clone explode em corvos); CK Hōsenka; BK Amaterasu (Mangekyō obrigatório, alvo direcional automático, DoT em inimigos próximos, não incendeia cenário). I+O Sharingan 40s10 chakra +20% ataque/+15% jutsu/+40% janela defesa; I+O → baixo Mangekyō 25s20 chakra e dreno a definir +30% ataque/jutsu/+60% janela. Secreto I+O → cima → trás → L Tsukuyomi (Mangekyō, ilusão vermelho/preto/branco, ataques múltiplos 4s, co-op livre).
#### Susanoo — secreto
I+O → baixo → baixo → L Mangekyō ativo, 50 chakra, 30s uma vez/fase. Humanoide blindado laranja/vermelho, não perfeito, overlay segue Itachi. U Expansão; L Espada Totsuka horizontal; FJ combo 2 cortes/escudo/vertical; CJ Corte Ascendente; BJ punho solo; FK Investida Yata; CK Yasaka Magatama (3 projéteis); BK Selamento Totsuka (comuns HP baixo, chefes dano sem instakill); I escudo Yata. +80% físico/+50% jutsu/+70% resistência/+100% alcance/-30% movimento/-15% ataque. Célula overlay256 sugerida.

### 4.22 Jiraiya
U Hari Jizō (cabelo espinhos); L Katon Endan; FJ Combo Sannin; CJ Ranjishigami (cabelo agarra/esmagamento); BJ Yomi Numa (pântano lento/DoT); FK Teppōdama Óleo (sinergia fogo em inimigos 6s, não vegetação); CK Gamaken (varre e some); BK Rasengan uma mão. Sem amp comum. Secreto I+O → frente → cima → L Gamayu Endan (Gamabunta óleo, Jiraiya fogo, onda 5s).
#### Modo Sábio — secreto
I+O → cima → cima → L qualquer HP, 50 chakra, 60s uma vez/fase, Fukasaku/Shima nos ombros, face imperfeita. U Kawazu Kumite (alcance invisível); L Senpō Endan; FJ Combo Sábio; CJ Kebari Senbon; BJ Gamakumite (proposta conflita com U; validar antes de implementar); FK Investida Sábio; CK Senpō Goemon (óleo/vento/fogo); BK Chō Ōdama Rasengan (salto/slam). Secreto exclusivo I+O → baixo → cima → L Magen Gamarinshō (canto dos sapos, genjutsu; duração pendente). +50% físico/+60% jutsu/+35% resistência/+25% movimento/+20% ataque/+25% alcance. Célula96 sugerida.

### 4.23 Dosu Kinuta
Curto/médio, quebra guarda, vibração. U Ressonância Sonora (onda circular, interrompe e afasta); L Kyōmeisen (soco braço direito, onda alcança sem contato); FJ Combo Ressonância (soco esquerdo, joelho, cotovelo, amplificador, explosão); CJ Impacto Ascendente (launcher); BJ Vibração Subterrânea (solo, derruba); FK Investida Sonora (atravessa defesa convencional); CK Onda Frequência (3 ondas crescem, perdem força); BK Ruptura Auditiva (curto alcance, desorienta 3s). Secreto I+O → frente → baixo → L Ressonância Máxima, 45 chakra, 4s: carga, quebra guarda, desorientação, dano contínuo, arremesso. Passiva finalizadores reduzem velocidade ataque brevemente. Sem amp/forma. Custos U/L/FJ/CJ/BJ/FK/CK/BK 10/5/8/8/10/12/15/22.

### 4.24 Zaku Abumi
Médio/longo, pressão de ar, mobilidade. U Explosão Pressão (braços opostos); L Zankūha (uma palma, atravessa alinhados); FJ Combo Pressão (2 socos/joelho/2 rajadas); CJ Propulsão Ascendente; BJ Rajada Rasteira (derruba, desloca objetos); FK Impulso Ar (dash e rajada); CK Bombardeio Aéreo (3 diagonais, ajustável); BK Zankūkyokuha (duas palmas, atravessa grupo, quebra frágeis e lança leves). Secreto I+O → frente → frente → L Pressão Absoluta, 45 chakra, 4s, corrente ajustável, arrasta inimigos, desvia projéteis comuns, lança objetos, explosão final. Kunais, pedras, troncos e caixas podem virar projéteis físicos conforme massa. Sem amp/forma. Custos 10/5/8/8/8/10/15/25.

### 4.25 Kin Tsuchi
Médio/longo, senbons/fios/sinos. U Ilusão Sinos (desorienta, imagens); L 3 senbons em leque; FJ Dança Agulhas (cortes/chutes/lançamento); CJ Chuva Senbons diagonal; BJ Armadilha Fios (primeiro alvo cai, max3); FK Deslocamento Silencioso (esquiva, imagem, senbons); CK Senbons Sonoros (sinos no chão 5s, pulsos interrompem); BK Prisão Sonora (agulhas cercam, desorientam, segunda rajada). Secreto I+O → trás → cima → L Sinfonia Ilusão, 40 chakra, 8s: imagens sem colisão/HP, disparos automáticos, Kin livre, pulso final. Sem amp/forma. Custos 8/4/6/8/8/8/12/20. 

## 5. Campanha e level design
D: fases existentes relatadas até a Grande Ponte Naruto; verificar implementação. Academia/prólogo, País das Ondas, Ponte, Exame Chūnin Parte I (Floresta da Morte), Parte II exatamente quatro segmentos: arena da Floresta da Morte, arena de Konoha, invasão do Som, floresta final. P: retorno Itachi/Kisame, busca Tsunade, três Sannin, resgate Sasuke, Kimimaro, Vale do Fim são futuro, não escopo imediato.

### 5.1 Floresta da Morte — Parte I
Objetivo proposto: obter pergaminhos Céu/Terra e chegar à torre. Coleta automática, sem inventário complexo. Rotas com progressão lateral e profundidade. Cenários: portão 44/cerca; mata densa com raízes/cipós; mata úmida com musgo e névoa; clareira de raízes para chefes; exterior da torre. Layout de seis trechos proposto mais recente: portão/genins, mata/animais, território serpentes/colossal, Orochimaru, clareira/Equipe Som, caminho torre/Oboro-Kagari-Mubi. Não impor ondas rígidas se eventos dinâmicos já resolvem encontro. Garantir progressão se inimigos morrerem entre si ou fugirem. Duração, número de ondas e posições devem ser prototipados.

Inimigos propostos (HP apenas referência): Chuva combatente100 kunai, artilheiro80 guarda-chuva/senbon, ilusionista90 dois clones inofensivos; Grama emboscador110 substituição, armadilheiro85 tags; Som combatente130 onda curta, artilheiro100 pressão. Animais: serpente220, centopeia140, sanguessuga40, tigre180, aranha120 (fauna adicional adaptada). Elites Chuva250, Grama280, Som300; serpente colossal500. Minichefe trio Chuva Oboro400/Kagari350/Mubi350, clones diminuem conforme derrotados. Orochimaru2500: disfarce Shiore até70%, revela, serpentes/pescoço/espada/solo/dash; aos30% serpente gigante ao fundo com mordida/varredura/slam sinalizados; termina em retirada, não morte. Equipe Som Dosu850, Zaku700, Kin550, barras independentes, Dosu pressiona, Zaku mantém distância, Kin flanqueia e arma armadilhas. No máximo dois ataques maiores simultâneos (P). Ataques coletivos exclusivos IA: Ressonância de Pressão (Dosu desorienta/Zaku rajada), Tempestade Agulhas (Kin/Zaku impulsiona), Cerco Sonoro (Kin sinos/Dosu avança). Sobreviventes mudam prioridades. Recompensas/desbloqueios pendentes.

### 5.2 Mapa vivo — sistema reutilizável
D: itens interativos, eventos dinâmicos, mapa vivo, SEM mapa inflamável. P: facções rivais lutam entre si, patrulhas, predadores atacam ambos, emboscadas em galhos/arbustos/raízes, ninjas fogem quando em desvantagem, disputam pergaminhos, armadilhas acionáveis por qualquer combatente. Pássaros, insetos, folhas, pequenos animais, vegetação balançando e sons distantes como ambientação sem dano. Chuva/poças opcionais; água/eletricidade apenas em áreas explicitamente marcadas, sem simulação complexa. Fogo de jutsu pode causar dano/efeito em combatentes, nunca propagar incêndio na vegetação.

| Objeto | Comportamento proposto |
|---|---|
| Tronco | pegar/arremessar/rolar, colisão por massa |
| Pedra pequena | pegar/arremessar, impulso por Zaku |
| Caixa | quebrar, deslizar, liberar suprimento |
| Colmeia | impacto libera enxame temporário contra próximos |
| Arbusto | esconder inimigo/item, revelar ao atingir |
| Kunai/arma caída | reutilizar se sistema permitir |
| Mochila | suprimentos, pílulas, pergaminhos |
| Ninho/ovos | pode atrair criatura |
| Galho | queda sinalizada, impacto |
| Fio/tag | armadilha acionável por combatentes |
| Poça | interação contextual, opcional |

P: cada evento tem gatilho, condições, cooldown, orçamento de entidades, aviso visual/sonoro, duração, limpeza, condição de progresso. Usar seed para reproduzir testes se motor permitir. Não gerar predadores infinitos nem bloquear saída por evento opcional. Definir facção, alvo, agressão, reação a dano e prioridades; distinguir aliado, inimigo, neutro e fauna. Limitar física de objetos ativos, evitar dano repetido por frame, respeitar co-op e câmera. Protótipo mínimo: duas patrulhas rivais, serpente, colmeia, arbusto, tronco, caixa, pedra, armadilha; validar combate e progressão sem fogo ambiental. Só expandir após teste.

### 5.3 Exame Chūnin Parte II (D: ordem; P: detalhes)
1. Arena da Floresta da Morte: torre central, piso pedra, estátua mãos gigantes, balcões. Duelo/pequenos grupos, adversários possíveis Yoroi Akadō, Zaku, Misumi Tsurugi, Kin, Kiba/Akamaru, Neji, Gaara, Dosu. Yoroi/Misumi exclusivos campanha por enquanto. Adaptar confrontos ao personagem selecionado; não impor ordem canônica falsa.
2. Arena Konoha: aberta, arquibancadas, muros, árvores, dia. Neji/Gaara, chegada Sasuke, genjutsu coletivo Kabuto, transição invasão. Eventos narrativos não devem obrigar jogador a usar Naruto/Sasuke.
3. Invasão do Som: ruas/telhados, ninjas Som melee/artilheiro/pesado/assassino, Areia melee/marionetista/artilheiro, serpentes gigantes. Aliados Konoha lutam, civis fogem, ninjas ao fundo/telhados, escombros sinalizados, reforços, objetos interativos. Sem propagação de fogo. Retorno ao beat 'em up com ondas e progressão.
4. Floresta final/perseguição Gaara: mata mais clara, troncos/galhos/clareiras; Gaara humano, parcial, Shukaku colossal. Gamabunta opcional se Naruto; qualquer personagem pode vencer. Chefes com telegraph, janelas de vulnerabilidade e colisão adequada à área jogável.

## 6. IA e arquitetura de sistemas (P)
Arquétipos reutilizáveis: melee, artilheiro, assassino/flanqueador, tanque, defensor, invocador, armadilheiro, suporte, animal, elite, chefe. Estados sugeridos: idle/patrulha, detectar, aproximar/alinha profundidade, preparar, atacar, recuperar, defender, stagger, fugir, derrotado. IA não lê input futuro; respeita cooldown, alcance e telegraph. Coordenador de encontros limita ataques simultâneos, não torna todos inimigos passivos. Dados de golpes devem separar animação, hitboxes por frame, dano, custo, cooldown, deslocamento, efeitos, interrupção, regras de alvo, colisão de objeto, cancelamento e fallback chefe. Reutilizar componentes existentes antes de criar novos. Efeitos: veneno, paralisia, lentidão, congelamento, sono, molhado, queimadura em combatentes, bloqueio chakra; duração e imunidade configuráveis. Evitar stun infinito, duplicação de hit por parceiro/clone, vazamento de entidades ao trocar fase. Invocações, clones, marionetes e duplas devem ter ownership e limpeza definidos. Não adicionar barras de inseto, sincronia, frequência ou secreto. Testar determinismo quando possível, colisões X/profundidade/altura, hitstop sem congelar co-op, câmera, input e reset de estado.

## 7. Art bible e produção
D: pixel art retrô 16-bit, pixels nítidos, paleta limitada, contorno escuro, sem blur/AA/gradientes; fidelidade visual Naruto clássico salvo variantes definidas. Referências de turnaround em anime cel-shaded, quatro vistas frente/direita/costas/esquerda, mesma altura e linha de chão, sem texto, sem sobreposição, magenta puro #FF00FF fora do personagem, nunca dentro. Não confundir referência anime com sprite final. Sprite gameplay Naruto NTSD: células 96x96, perfil direita, fundo transparente na exportação; magenta em folhas de produção conforme pedido. Idle 4/8 frames, walk 4/8, run 8, combos 8 como referências, não obrigar todos golpes a mesma contagem. Manter proporções, âncora de pé e escala; sem redimensionamento suave. Células maiores para gigantes/overlays conforme seção personagens. Rock Lee quinto portão pele vermelha, aura verde rente, cabelo tigela preto brilho fino, bandagens soltas; não usar oito portões completos no clássico apesar de referência visual anterior chamada Eight Gates.

Cenários: 1536x1024 como referência de geração, vista lateral, linha inferior parede de fundo ~58% altura, piso livre ~42%; não assumir resolução runtime. Céu/copa/distância no topo, parallax se suportado. Floresta dia: verdes, luz topo esquerda; noite: azul/verde escuro, lua, luz topo direita; estrada costeira: contorno marrom escuro, névoa, mar; ponte: cinza creme, ferrugem, mar cinza-verde, contorno #281b17. Props em elevação lateral, magenta externo, gaps amplos, linha chão consistente. VFX: impacto leve/pesado, guarda/quebra, poeira, velocidade, chakra, fogo/raio/água, fumaça substituição/invocação, explosão tag, senbon, ondas sonoras, pressão de ar, sinos/fios. Assets anteriores incluem ponte, casas pescadores, oficina, caixas/barris/jarras, guindaste, vergalhões, buracos ponte, água/espuma, estrada portão/carrinho/barraca, floresta dia/noite, alvos/postes/rios/ponte pequena, animais e professor ferido. Inventariar arquivos reais antes de pedir novas imagens. Não afirmar que estão no repositório. Imagens anteriores não estão incorporadas neste Markdown; usar assets locais verificados e registrar caminhos reais, sem inventar links. Não substituir arte aprovada. Referências de terceiros e distribuição pública exigem verificar direitos/licenças.

## 8. Roadmap e critérios de aceite
P0 diagnóstico read-only do repositório e matriz design vs implementação; P1 consolidar combate e comandos/estados/objetos; P2 protótipo mapa vivo; P3 Dosu/Zaku/Kin, VFX, IA coletiva; P4 Floresta da Morte completa e Orochimaru; P5 Exame Chūnin Parte II quatro segmentos; P6 balanceamento/co-op/performance; P7 expansão futura. Não iniciar automaticamente. Testes mínimos: cada slot executa comando correto; amp não troca moveset; transformação troca e restaura; secreto não dispara forma intermediária; custo insuficiente não ativa; timeout/morte/transição limpam efeitos; chefes não travam por stun; duplas recebem um dano por evento; objetos não causam hit infinito; eventos rivais não bloqueiam progresso; ausência de vegetação inflamável; cada chefe vencível por personagem diferente; regressão nas fases existentes. Testar sprites, orientação, âncora, VFX e profundidade. Métricas de FPS, plataforma, resolução, limites entidades, save, networking e motor ainda V.

## 9. Primeira tarefa para Codex (copiar como prompt)
Leia AGENTS.md integralmente e as instruções locais aplicáveis. Não altere código nesta etapa. Faça diagnóstico do repositório, inventário de personagens, formas, comandos, fases, sprites, VFX, IA, objetos e testes. Compare cada requisito deste documento com evidência arquivo/linha ou execução. Classifique implementado, parcial, ausente, divergente, não verificável. Identifique modelos e subagentes realmente disponíveis, proponha configuração multiagente compatível sem instalar nada. Apresente plano incremental priorizando Floresta da Morte e Equipe Som, com critérios de aceite e riscos. Aguarde aprovação antes de escrever. Não reescreva o projeto.

## 10. Pendências e rastreabilidade
Este documento é uma consolidação das conversas disponíveis, não transcrição integral de todas as sessões nem auditoria do código. Valores de balanceamento e mecânicas adaptadas permanecem P. Contagem corrigida por enumeração: 25 slots + 10 formas próprias = 35 movesets (245 slots convencionais, alguns condicionais); 34/238 anteriores eram inconsistentes. Formas: Naruto1, Sasuke2 (somente nível2), Mizuki tigre, Chōji borboleta, Kiba lobo, Lee quinto, Gaara parcial/total, Itachi Susanoo, Jiraiya sábio. Resolver duplicidade de Gamakumite no sábio, Sabaku Taisō em formas diferentes, requisitos de comandos sobrepostos, custos/drenos faltantes, controles de objetos, progressão/desbloqueios, dificuldade e assets ausentes. Secretos adicionais Tajū Kage Bunshin, Raikiri Duplo, Garōga Supremo, Suiken e Manda são sugestões não aprovadas; não implementar sem autorização. Não tratar GDD Word anterior como mais recente que correções do diretor. Revisar este arquivo quando houver novas decisões, mantendo registro de mudanças.
