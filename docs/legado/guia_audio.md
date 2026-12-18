# Guia de Efeitos Sonoros e Trilha Sonora - Naruto Clássico Chronicles

## Visão Geral
Este documento organiza os assets de áudio necessários para o jogo, separados por categoria. Todos os sons devem ser livres de direitos ou gerados via IA para evitar problemas de copyright.

---

## 1. Efeitos Sonoros (SFX)

### Combate Básico
| Arquivo | Descrição | Personagens | Prioridade |
|---------|-----------|-------------|------------|
| `hit_light.wav` | Soco/chute leve | Todos | Alta |
| `hit_heavy.wav` | Golpe forte/lançador | Todos | Alta |
| `block.wav` | Bloqueio/defesa | Todos | Média |
| `dodge.wav` | Esquiva/Kawarimi | Todos | Alta |
| `combo_hit.wav` | Hit de combo (3-4 hits) | Todos | Alta |
| `knockback.wav` | Empurrão/knockback | Todos | Média |
| `critical.wav` | Golpe crítico | Todos | Baixa |

### Jutsus e Técnicas
| Arquivo | Descrição | Personagens | Prioridade |
|---------|-----------|-------------|------------|
| `rasengan_charge.wav` | Carregamento Rasengan | Naruto | Alta |
| `rasengan_impact.wav` | Impacto Rasengan | Naruto | Alta |
| `chidori_charge.wav` | Carregamento Chidori | Sasuke, Kakashi | Alta |
| `chidori_thrust.wav` | Estocada Chidori | Sasuke, Kakashi | Alta |
| `katon_bola_fogo.wav` | Katon: Goukakyuu | Sasuke, Kakashi | Alta |
| `suiton_dragao_agua.wav` | Suiton: Suiryudan | Zabuza | Média |
| `kage_bunshin.wav` | Criação de clones | Naruto | Alta |
| `sharingan_activate.wav` | Ativação Sharingan | Sasuke, Kakashi | Média |
| `kyuubi_roar.wav` | Rugido da Kyuubi | Naruto (Kyuubi) | Alta |
| `gamabunta_summon.wav` | Invocação Gamabunta | Naruto | Média |
| `kawarimi_poof.wav` | Substituição tronco | Todos | Alta |
| `senbon_throw.wav` | Agulhas Haku | Haku | Média |
| `espelhos_gelo.wav` | Espelhos demoníacos | Haku | Média |
| `raikiri.wav` | Raikiri/Kamui | Kakashi | Alta |
| `byakugan.wav` | Ativação Byakugan | Neji | Média |
| `portoes_internos.wav` | Abertura portões | Rock Lee | Alta |
| `shukaku_transform.wav` | Transformação Shukaku | Gaara | Alta |
| `marionete_kankuro.wav` | Marionetes | Kankuro | Média |
| `vento_temari.wav` | Leque de vento | Temari | Média |
| `ossos_kimimaro.wav` | Ossos como armas | Kimimaro | Média |
| `samehada_absorb.wav` | Absorção Samehada | Kisame | Média |
| `tsukuyomi.wav` | Tsukuyomi | Itachi | Alta |
| `edo_tensei.wav` | Edo Tensei | Orochimaru | Alta |
| `selo_amaldicao.wav` | Selo amaldiçoado | Sasuke, Quarteto | Alta |

### Transformações
| Arquivo | Descrição | Personagens | Prioridade |
|---------|-----------|-------------|------------|
| `transform_kyuubi.wav` | Manto Kyuubi | Naruto | Alta |
| `transform_sharingan.wav` | Sharingan 3 tomoe | Sasuke | Média |
| `transform_nivel2.wav` | Selo Nível 2 | Sasuke, Quarteto | Alta |
| `transform_sage.wav` | Modo Sage | Naruto, Jiraiya | Média |
| `transform_shukaku.wav` | Shukaku completo | Gaara | Alta |
| `transform_borboleta.wav` | Asas borboleta | Chouji | Média |
| `transform_portoes.wav` | Portões internos | Rock Lee | Alta |

### Ambiente e UI
| Arquivo | Descrição | Uso | Prioridade |
|---------|-----------|-----|------------|
| `menu_select.wav` | Seleção menu | UI | Alta |
| `menu_confirm.wav` | Confirmação | UI | Alta |
| `menu_cancel.wav` | Cancelar/voltar | UI | Alta |
| `phase_start.wav` | Início de fase | Transição | Média |
| `boss_appear.wav` | Aparição boss | Boss | Alta |
| `victory.wav` | Vitória fase | Fim fase | Alta |
| `defeat.wav` | Derrota | Game over | Alta |
| `item_pickup.wav` | Coleta item (ramen, pílula) | Gameplay | Média |
| `hp_restore.wav` | Recuperação HP | Cura | Média |
| `chakra_restore.wav` | Recuperação chakra | Pílula soldado | Média |
| `dialogue_advance.wav` | Avançar diálogo | Cutscenes | Baixa |
| `footstep_dirt.wav` | Passos terra/floresta | Movimento | Baixa |
| `footstep_stone.wav` | Passos pedra/ponte | Movimento | Baixa |
| `footstep_water.wav` | Passos água/raso | Movimento | Baixa |
| `ambient_forest.wav` | Ambiente floresta | Loop | Média |
| `ambient_village.wav` | Ambiente vila | Loop | Média |
| `ambient_bridge.wav` | Ambiente ponte (vento) | Loop | Média |
| `ambient_rain.wav` | Chuva (Vale do Fim) | Loop fase 10 | Alta |
| `ambient_mist.wav` | Névoa (País das Ondas) | Loop fases 2-3 | Média |

---

## 2. Trilha Sonora (BGM)

### Por Fase
| Fase | Tema Sugerido | Estilo | Duração | Notas |
|------|---------------|--------|---------|-------|
| 1 | "Believe" (instrumental) | J-rock épico | 3-4 min | Tutorial/prólogo |
| 2 | "Sadness and Sorrow" (remix) | Melancólico + tensão | 4-5 min | País das Ondas |
| 3 | "Strong and Strike" | Batalha intensa | 3-4 min | Ponte, Haku/Zabuza |
| 4 | "Forest of Death" | Suspense/mistério | 4-5 min | Exame Chunin |
| 5 | "Rock Lee Theme" | Taijutsu energético | 3-4 min | Arena, duelos |
| 6 | "Konoha Collapse" | Caótico/épico | 4-5 min | Invasão |
| 7 | "Gaara Theme" | Sombrio + emocional | 4-5 min | Perseguição/Shukaku |
| 8 | "Sannin Battle" | Épico/orquestral | 4-5 min | Busca Tsunade |
| 9 | "Sound Four Theme" | Tenso/rápido | 4-5 min | Resgate Sasuke |
| 10 | "Valley of the End" | Dramático/climático | 5-6 min | Final, Naruto vs Sasuke |

### Temas Especiais
| Tema | Uso | Estilo | Notas |
|------|-----|--------|-------|
| "Title Screen" | Menu principal | Calmo/nostálgico | Loop infinito |
| "Character Select" | Seleção personagem | Energético/curto | 30-60s loop |
| "Boss Battle Generic" | Bosses menores | Intenso/genérico | Fallback |
| "Credits" | Tela final | Emocional/resolução | Pós-fase 10 |
| "Game Over" | Tela derrota | Triste/lento | Retry prompt |

---

## 3. Fontes Recomendadas (Livres de Direitos)

### Música
- **Kevin MacLeod** (incompetech.com): CC-BY, vasta biblioteca
- **Free Music Archive**: CC licenses variadas
- **OpenGameArt.org**: Seção música jogos
- **IA Generativa**: Suno AI, Udio (verificar termos de uso comercial)

### Efeitos Sonoros
- **Freesound.org**: CC licenses, buscar "anime fight", "sword slash", "magic spell"
- **OpenGameArt.org**: Seção SFX
- **ZapSplat**: Pacotes gratuitos de SFX jogos
- **IA Generativa**: ElevenLabs Sound Effects, Stable Audio

### Vozes (Opcional)
- **ElevenLabs**: Clonagem de voz para cutscenes (uso pessoal/fã ok)
- **Coqui TTS**: Open-source, offline
- **Nota**: Evitar usar vozes originais do anime (copyright)

---

## 4. Implementação Técnica

### Estrutura de Pastas
```
assets/
├── audio/
│   ├── sfx/
│   │   ├── combat/
│   │   ├── jutsu/
│   │   ├── transform/
│   │   └── ui/
│   ├── bgm/
│   │   ├── phase1.mp3
│   │   ├── phase2.mp3
│   │   └── ...
│   └── ambient/
│       ├── forest_loop.ogg
│       ├── rain_loop.ogg
│       └── ...
```

### Integração Phaser 3
```javascript
// No preload()
this.load.audio('hit_light', 'assets/audio/sfx/combat/hit_light.wav');
this.load.audio('bgm_phase1', 'assets/audio/bgm/phase1.mp3');

// No create()
this.sound.play('hit_light', { volume: 0.7 });
this.bgm = this.sound.add('bgm_phase1', { loop: true, volume: 0.5 });
this.bgm.play();

// Crossfade entre fases
this.tweens.add({
  targets: this.bgm,
  volume: 0,
  duration: 2000,
  onComplete: () => {
    this.bgm.stop();
    this.bgm = this.sound.add('bgm_phase2', { loop: true, volume: 0.5 });
    this.bgm.play();
  }
});
```

### Volume Recomendado
- SFX combate: 0.7-0.9
- SFX UI: 0.5-0.6
- BGM: 0.3-0.5 (não abafar SFX)
- Ambient: 0.2-0.3 (background sutil)
- Voz/cutscene: 0.8-1.0

---

## 5. Checklist de Produção

- [ ] Coletar/gerar todos os SFX de combate básico (7 arquivos)
- [ ] Coletar/gerar SFX de jutsus principais (23 arquivos)
- [ ] Coletar/gerar SFX de transformações (7 arquivos)
- [ ] Coletar/gerar SFX de ambiente/UI (18 arquivos)
- [ ] Selecionar/criar BGM para 10 fases + 5 temas especiais
- [ ] Testar volumes e mixagem em cada fase
- [ ] Implementar crossfade entre BGMs
- [ ] Adicionar opção de volume no menu Opções
- [ ] Verificar licenças de todos os assets usados
- [ ] Creditar autores no README/Créditos do jogo