/**
 * NARUTO CLÁSSICO CHRONICLES - BEAT'EM UP 10 FASES
 * Jogo completo em Phaser 3 com 34 personagens jogáveis
 * Suporte a até 4 jogadores locais
 *
 * CONTROLES:
 * P1: WASD + J(frac) + K(forte) + L(jutsu) + U(ultimate) + ESPAÇO(kawarimi)
 * P2: Setas + 1(frac) + 2(forte) + 3(jutsu) + 4(ultimate) + 0(kawarimi)
 * P3: IJKL + ,(frac) + .(forte) + /(jutsu) + ;(ultimate) + '(kawarimi)
 * P4: Numpad 8456 + Num1(frac) + Num2(forte) + Num3(jutsu) + Num4(ultimate) + Num0(kawarimi)
 */

// ============================================================================
// DADOS COMPLETOS DO ELENCO (34 PERSONAGENS)
// ============================================================================

const CHARACTERS_DATA = [
    {
        id: 'naruto_base', nome: 'Naruto Uzumaki', faccao: 'Konoha', cor: 0xff9800,
        fase_primeira_aparicao: 1,
        transformacoes: ['base', 'kyuubi_1_cauda', 'gamabunta', 'rasengan'],
        moveset: {
            ataque_basico: 'Soco e chute combo (3 hits)',
            ataque_forte: 'Uzumaki Naruto Rendan',
            jutsu_padrao: 'Kage Bunshin no Jutsu',
            ultimate: 'Tajuu Kage Bunshin + Rasengan',
            especial: 'Oiroke no Jutsu'
        },
        stats: { vida: 1000, ataque: 75, defesa: 60, velocidade: 80, chakra: 70 },
        sprites_necessarios: ['idle', 'walk', 'run', 'jump', 'attack_3hit', 'special_kage_bunshin', 'hit', 'ko']
    },
    {
        id: 'naruto_kyuubi', nome: 'Naruto (Kyuubi 1 Cauda)', faccao: 'Konoha', cor: 0xff4400,
        fase_primeira_aparicao: 3,
        transformacoes: ['kyuubi_1_cauda'],
        moveset: {
            ataque_basico: 'Garras de chakra (4 hits)',
            ataque_forte: 'Arrancada com garras',
            jutsu_padrao: 'Ondas de chakra vermelho',
            ultimate: 'Explosão de chakra em área',
            especial: 'Regeneração passiva'
        },
        stats: { vida: 1200, ataque: 95, defesa: 50, velocidade: 90, chakra: 100 },
        sprites_necessarios: ['idle_kyuubi', 'run_kyuubi', 'claw_attack', 'chakra_burst', 'roar']
    },
    {
        id: 'naruto_gamabunta', nome: 'Naruto (Gamabunta)', faccao: 'Konoha', cor: 0xcc6600,
        fase_primeira_aparicao: 7,
        transformacoes: ['gamabunta'],
        moveset: {
            ataque_basico: 'Kunai gigante',
            ataque_forte: 'Pulo com impacto',
            jutsu_padrao: 'Suiton: Teppoudan',
            ultimate: 'Kuchiyose combo',
            especial: 'Tanque (-40% dano)'
        },
        stats: { vida: 1500, ataque: 90, defesa: 85, velocidade: 50, chakra: 90 },
        sprites_necessarios: ['idle_gama', 'jump_heavy', 'kunai_slash', 'water_cannon']
    },
    {
        id: 'naruto_rasengan', nome: 'Naruto (Rasengan)', faccao: 'Konoha', cor: 0x0088ff,
        fase_primeira_aparicao: 8,
        transformacoes: ['rasengan'],
        moveset: {
            ataque_basico: 'Combo + finalizador Rasengan',
            ataque_forte: 'Rasengan direto',
            jutsu_padrao: 'Kage Bunshin + Rasengan duplo',
            ultimate: 'Oodama Rasengan',
            especial: 'Carregar Rasengan'
        },
        stats: { vida: 1100, ataque: 100, defesa: 65, velocidade: 75, chakra: 85 },
        sprites_necessarios: ['idle', 'charge_rasengan', 'rasengan_thrust', 'oodama_rasengan']
    },
    {
        id: 'sasuke_base', nome: 'Sasuke Uchiha', faccao: 'Konoha', cor: 0x3f51b5,
        fase_primeira_aparicao: 1,
        transformacoes: ['base', 'sharingan', 'chidori', 'nivel_2'],
        moveset: {
            ataque_basico: 'Combo de chutes (4 hits)',
            ataque_forte: 'Katon: Goukakyuu',
            jutsu_padrao: 'Shuriken no Kage',
            ultimate: 'Combo Uchiha (Katon + Chidori)',
            especial: 'Kawarimi no Jutsu'
        },
        stats: { vida: 900, ataque: 85, defesa: 55, velocidade: 90, chakra: 80 },
        sprites_necessarios: ['idle', 'kick_combo', 'fireball', 'shuriken_throw', 'kawarimi']
    },
    {
        id: 'sasuke_sharingan', nome: 'Sasuke (Sharingan)', faccao: 'Konoha', cor: 0xaa0000,
        fase_primeira_aparicao: 3,
        transformacoes: ['sharingan'],
        moveset: {
            ataque_basico: 'Combo preciso (contra-ataques)',
            ataque_forte: 'Katon: Housenka',
            jutsu_padrao: 'Sharingan Copy',
            ultimate: 'Katon + Genjutsu',
            especial: 'Previsão (esquiva auto)'
        },
        stats: { vida: 950, ataque: 90, defesa: 60, velocidade: 95, chakra: 85 },
        sprites_necessarios: ['idle_sharingan', 'copy_stance', 'housenka', 'genjutsu_pose']
    },
    {
        id: 'sasuke_chidori', nome: 'Sasuke (Chidori)', faccao: 'Konoha', cor: 0x00ffff,
        fase_primeira_aparicao: 5,
        transformacoes: ['chidori'],
        moveset: {
            ataque_basico: 'Combo + estocada elétrica',
            ataque_forte: 'Chidori (dash perfurante)',
            jutsu_padrao: 'Katon: Ryuuka',
            ultimate: 'Chidori Nagashi',
            especial: 'Velocidade relâmpago'
        },
        stats: { vida: 1000, ataque: 110, defesa: 55, velocidade: 100, chakra: 90 },
        sprites_necessarios: ['idle', 'chidori_charge', 'chidori_thrust', 'lightning_aura']
    },
    {
        id: 'sasuke_nivel2', nome: 'Sasuke (Nível 2)', faccao: 'Oto', cor: 0x6600cc,
        fase_primeira_aparicao: 10,
        transformacoes: ['nivel_2'],
        moveset: {
            ataque_basico: 'Garras + asas (combo aéreo)',
            ataque_forte: 'Chidori negro',
            jutsu_padrao: 'Voo + bombardeio',
            ultimate: 'Transformação + Chidori final',
            especial: 'Asas (voo temporário)'
        },
        stats: { vida: 1300, ataque: 120, defesa: 70, velocidade: 95, chakra: 100 },
        sprites_necessarios: ['idle_curse', 'winged_fly', 'dark_chidori', 'transformation']
    },
    {
        id: 'sakura', nome: 'Sakura Haruno', faccao: 'Konoha', cor: 0xe91e63,
        fase_primeira_aparicao: 1,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Socos com chakra (3 hits)',
            ataque_forte: 'Shannarou!',
            jutsu_padrao: 'Kunai com Selo Explosivo',
            ultimate: 'Combo Time 7',
            especial: 'Primeiros Socorros'
        },
        stats: { vida: 800, ataque: 70, defesa: 65, velocidade: 70, chakra: 75 },
        sprites_necessarios: ['idle', 'punch_combo', 'shannarou', 'heal_pose', 'kunai_throw']
    },
    {
        id: 'iruka', nome: 'Iruka Umino', faccao: 'Konoha', cor: 0x795548,
        fase_primeira_aparicao: 1,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Kunai combo (3 hits)',
            ataque_forte: 'Shuriken múltipla',
            jutsu_padrao: 'Katon: Goukakyuu (menor)',
            ultimate: 'Selo de Contenção',
            especial: 'Proteção do Sensei'
        },
        stats: { vida: 850, ataque: 65, defesa: 70, velocidade: 75, chakra: 70 },
        sprites_necessarios: ['idle', 'kunai_attack', 'shuriken_fan', 'seal_jutsu']
    },
    {
        id: 'kakashi', nome: 'Kakashi Hatake', faccao: 'Konoha', cor: 0x607d8b,
        fase_primeira_aparicao: 2,
        transformacoes: ['base', 'sharingan'],
        moveset: {
            ataque_basico: 'Taijutsu preciso (4 hits)',
            ataque_forte: 'Raikiri',
            jutsu_padrao: 'Kuchiyose: Doton: Tsuiga',
            ultimate: 'Kamui',
            especial: 'Sharingan Copy'
        },
        stats: { vida: 1100, ataque: 95, defesa: 75, velocidade: 85, chakra: 90 },
        sprites_necessarios: ['idle', 'raikiri_charge', 'raikiri_dash', 'dog_summon', 'kamui']
    },
    {
        id: 'mizuki', nome: 'Mizuki', faccao: 'Konoha (Renegado)', cor: 0x8d6e63,
        fase_primeira_aparicao: 1,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Fuma Shuriken giratória',
            ataque_forte: 'Arremesso duplo',
            jutsu_padrao: 'Kunai envenenada',
            ultimate: 'Emboscada',
            especial: 'Provocação'
        },
        stats: { vida: 900, ataque: 75, defesa: 60, velocidade: 80, chakra: 65 },
        sprites_necessarios: ['idle', 'fuma_throw', 'poison_kunai', 'vanish']
    },
    {
        id: 'zabuza', nome: 'Zabuza Momochi', faccao: 'Kiri (Renegado)', cor: 0x37474f,
        fase_primeira_aparicao: 2,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Kubikiribouchou (3 hits)',
            ataque_forte: 'Corte giratório 360°',
            jutsu_padrao: 'Kirigakure no Jutsu',
            ultimate: 'Suiton: Suiryuu Dan',
            especial: 'Silent Killing'
        },
        stats: { vida: 1300, ataque: 100, defesa: 80, velocidade: 65, chakra: 85 },
        sprites_necessarios: ['idle', 'sword_slash', 'spin_attack', 'mist_vanish', 'water_dragon']
    },
    {
        id: 'haku', nome: 'Haku', faccao: 'Kiri', cor: 0x88ccff,
        fase_primeira_aparicao: 3,
        transformacoes: ['base', 'mascara'],
        moveset: {
            ataque_basico: 'Senbon rápidas (5 hits)',
            ataque_forte: 'Sensatsu Suishou',
            jutsu_padrao: 'Makyuu Hyoushou',
            ultimate: 'Espelhos + Senbon total',
            especial: 'Hyou (imunidade fogo)'
        },
        stats: { vida: 950, ataque: 80, defesa: 60, velocidade: 100, chakra: 95 },
        sprites_necessarios: ['idle', 'senbon_throw', 'mirror_appear', 'teleport', 'ice_dome']
    },
    {
        id: 'rock_lee', nome: 'Rock Lee', faccao: 'Konoha', cor: 0x00aa00,
        fase_primeira_aparicao: 4,
        transformacoes: ['base', 'pesos', 'bebado'],
        moveset: {
            ataque_basico: 'Konoha Senpuu',
            ataque_forte: 'Omote Renge',
            jutsu_padrao: 'Abrir Portões',
            ultimate: 'Ura Renge (5 Portões)',
            especial: 'Taijutsu puro'
        },
        stats: { vida: 1000, ataque: 90, defesa: 70, velocidade: 95, chakra: 30 },
        sprites_necessarios: ['idle', 'konoha_senpuu', 'omote_renge', 'gate_open', 'ura_renge']
    },
    {
        id: 'rock_lee_bebado', nome: 'Rock Lee (Bêbado)', faccao: 'Konoha', cor: 0xffaa00,
        fase_primeira_aparicao: 10,
        transformacoes: ['bebado'],
        moveset: {
            ataque_basico: 'Kung Fu do Bêbado',
            ataque_forte: 'Garrafa quebrada',
            jutsu_padrao: 'Ziguezague',
            ultimate: 'Drunken Master Fury',
            especial: 'Sorte do bêbado'
        },
        stats: { vida: 1050, ataque: 85, defesa: 65, velocidade: 90, chakra: 30 },
        sprites_necessarios: ['idle_drunk', 'drunken_kick', 'stumble', 'fury_combo']
    },
    {
        id: 'orochimaru', nome: 'Orochimaru', faccao: 'Oto', cor: 0x8800aa,
        fase_primeira_aparicao: 4,
        transformacoes: ['base', 'edo_tensei'],
        moveset: {
            ataque_basico: 'Kusanagi (3 hits)',
            ataque_forte: "Sen'ei Tajashu",
            jutsu_padrao: 'Kuchiyose: Edo Tensei',
            ultimate: 'Futon: Daitoppa + cobras',
            especial: 'Corpo mole (-30% físico)'
        },
        stats: { vida: 1400, ataque: 105, defesa: 80, velocidade: 75, chakra: 100 },
        sprites_necessarios: ['idle', 'kusanagi_slash', 'snake_attack', 'edo_tensei', 'wind_blast']
    },
    {
        id: 'shikamaru', nome: 'Shikamaru Nara', faccao: 'Konoha', cor: 0x556677,
        fase_primeira_aparicao: 5,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Kunai tática (3 hits)',
            ataque_forte: 'Kage Mane no Jutsu',
            jutsu_padrao: 'Kage Nui',
            ultimate: 'Estratégia (buff time)',
            especial: 'Gênio (-20% cooldown)'
        },
        stats: { vida: 850, ataque: 65, defesa: 70, velocidade: 75, chakra: 95 },
        sprites_necessarios: ['idle', 'kunai_tactical', 'shadow_possess', 'shadow_stitch', 'think_pose']
    },
    {
        id: 'neji', nome: 'Neji Hyuuga', faccao: 'Konoha', cor: 0xeeeeee,
        fase_primeira_aparicao: 5,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Juuken (64 golpes)',
            ataque_forte: 'Hakke Kuushou',
            jutsu_padrao: 'Hakke Rokujouyon Shou',
            ultimate: 'Hakke Hyakunijuuhachi Shou',
            especial: 'Byakugan (visão 360°)'
        },
        stats: { vida: 1000, ataque: 90, defesa: 75, velocidade: 85, chakra: 80 },
        sprites_necessarios: ['idle', 'juuken_combo', 'air_palm', 'rotation', 'byakugan_pose']
    },
    {
        id: 'gaara_parcial', nome: 'Gaara (Parcial)', faccao: 'Suna', cor: 0xddaa44,
        fase_primeira_aparicao: 5,
        transformacoes: ['parcial', 'shukaku'],
        moveset: {
            ataque_basico: 'Areia ofensiva (3 hits)',
            ataque_forte: 'Sabaku Kyuu',
            jutsu_padrao: 'Sabaku Sou Sou',
            ultimate: 'Shukaku parcial',
            especial: 'Escudo automático'
        },
        stats: { vida: 1200, ataque: 95, defesa: 90, velocidade: 55, chakra: 90 },
        sprites_necessarios: ['idle', 'sand_hand', 'sand_coffin', 'partial_transform']
    },
    {
        id: 'gaara_shukaku', nome: 'Gaara (Shukaku)', faccao: 'Suna', cor: 0xcc8833,
        fase_primeira_aparicao: 7,
        transformacoes: ['shukaku'],
        moveset: {
            ataque_basico: 'Garras de areia (4 hits)',
            ataque_forte: 'Futon: Daitoppa',
            jutsu_padrao: 'Tempestade de areia',
            ultimate: 'Shukaku completo',
            especial: 'Regeneração de areia'
        },
        stats: { vida: 1800, ataque: 110, defesa: 85, velocidade: 45, chakra: 100 },
        sprites_necessarios: ['idle_shukaku', 'claw_swipe', 'wind_blast', 'full_transform']
    },
    {
        id: 'gaara_aliado', nome: 'Gaara (Aliado)', faccao: 'Suna', cor: 0xbb9944,
        fase_primeira_aparicao: 10,
        transformacoes: ['aliado'],
        moveset: {
            ataque_basico: 'Areia controlada (3 hits)',
            ataque_forte: 'Sabaku Dai Sou Sou',
            jutsu_padrao: 'Escudo de areia',
            ultimate: 'Proteção do Kazekage',
            especial: 'Voo de areia'
        },
        stats: { vida: 1300, ataque: 90, defesa: 95, velocidade: 70, chakra: 95 },
        sprites_necessarios: ['idle_kazekage', 'sand_shield', 'great_funeral', 'sand_flight']
    },
    {
        id: 'might_guy', nome: 'Might Guy', faccao: 'Konoha', cor: 0x006600,
        fase_primeira_aparicao: 6,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Konoha Dai Senpuu',
            ataque_forte: 'Asakujaku (6º Portão)',
            jutsu_padrao: 'Dynamic Entry',
            ultimate: 'Hirudora (7º Portão)',
            especial: 'Nice Guy Pose'
        },
        stats: { vida: 1200, ataque: 110, defesa: 75, velocidade: 90, chakra: 40 },
        sprites_necessarios: ['idle', 'dai_senpuu', 'dynamic_entry', 'asakujaku', 'hirudora']
    },
    {
        id: 'hiruzen', nome: 'Hiruzen Sarutobi', faccao: 'Konoha', cor: 0x8b4513,
        fase_primeira_aparicao: 6,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Bastão extensível (3 hits)',
            ataque_forte: 'Katon: Karyuu Endan',
            jutsu_padrao: 'Kuchiyose: Enma',
            ultimate: 'Shiki Fuujin',
            especial: 'Professor (versátil)'
        },
        stats: { vida: 1100, ataque: 95, defesa: 80, velocidade: 70, chakra: 95 },
        sprites_necessarios: ['idle', 'staff_attack', 'fire_dragon', 'enma_summon', 'death_seal']
    },
    {
        id: 'shino', nome: 'Shino Aburame', faccao: 'Konoha', cor: 0x334433,
        fase_primeira_aparicao: 7,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Insetos drenam chakra',
            ataque_forte: 'Kikaichuu: Nuva',
            jutsu_padrao: 'Mushi Kabe',
            ultimate: 'Kikaichuu: Arashi',
            especial: 'Drenagem passiva'
        },
        stats: { vida: 900, ataque: 75, defesa: 80, velocidade: 65, chakra: 100 },
        sprites_necessarios: ['idle', 'bug_swarm', 'bug_cloud', 'bug_wall', 'bug_storm']
    },
    {
        id: 'kankuro', nome: 'Kankuro', faccao: 'Suna', cor: 0x996633,
        fase_primeira_aparicao: 7,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Marionete Karasu (3 hits)',
            ataque_forte: 'Kugutsu: Kuroari',
            jutsu_padrao: 'Kugutsu no Jutsu',
            ultimate: 'Karasu + Kuroari combo',
            especial: 'Bonecos escondidos'
        },
        stats: { vida: 950, ataque: 80, defesa: 65, velocidade: 70, chakra: 85 },
        sprites_necessarios: ['idle', 'puppet_control', 'crow_attack', 'black_ant', 'swap']
    },
    {
        id: 'temari', nome: 'Temari', faccao: 'Suna', cor: 0xcc9966,
        fase_primeira_aparicao: 7,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Leque fechado',
            ataque_forte: 'Kamaitachi',
            jutsu_padrao: 'Futon: Daitoppa',
            ultimate: 'Kuchiyose: Kirisame',
            especial: 'Leque aberto (+alcance)'
        },
        stats: { vida: 900, ataque: 85, defesa: 60, velocidade: 80, chakra: 80 },
        sprites_necessarios: ['idle', 'fan_closed', 'wind_blade', 'wind_blast', 'summon_weasel']
    },
    {
        id: 'jiraiya', nome: 'Jiraiya', faccao: 'Konoha', cor: 0xff3366,
        fase_primeira_aparicao: 8,
        transformacoes: ['base', 'sage'],
        moveset: {
            ataque_basico: 'Cabelo agulha (3 hits)',
            ataque_forte: 'Rasengan (adulto)',
            jutsu_padrao: 'Kuchiyose: Gamaguchi',
            ultimate: 'Chou Oodama Rasengan',
            especial: 'Sennin Mode'
        },
        stats: { vida: 1300, ataque: 100, defesa: 80, velocidade: 70, chakra: 100 },
        sprites_necessarios: ['idle', 'hair_needles', 'rasengan', 'toad_summon', 'sage_mode']
    },
    {
        id: 'tsunade', nome: 'Tsunade', faccao: 'Konoha', cor: 0xffcc00,
        fase_primeira_aparicao: 8,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Socos de chakra (3 hits)',
            ataque_forte: 'Shannarou! (devastador)',
            jutsu_padrao: 'Kuchiyose: Katsuyu',
            ultimate: 'Soutennou',
            especial: 'Byakugou (regen contínua)'
        },
        stats: { vida: 1400, ataque: 115, defesa: 85, velocidade: 60, chakra: 90 },
        sprites_necessarios: ['idle', 'chakra_punch', 'shannarou', 'katsuyu', 'ground_break']
    },
    {
        id: 'shizune', nome: 'Shizune', faccao: 'Konoha', cor: 0x6699cc,
        fase_primeira_aparicao: 8,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Senbon médicas (4 hits)',
            ataque_forte: 'Doku Giri',
            jutsu_padrao: 'Shikosen',
            ultimate: 'Suporte médico (cura time)',
            especial: 'Antídoto'
        },
        stats: { vida: 800, ataque: 70, defesa: 65, velocidade: 75, chakra: 85 },
        sprites_necessarios: ['idle', 'senbon_throw', 'poison_mist', 'heal_circle']
    },
    {
        id: 'itachi', nome: 'Itachi Uchiha', faccao: 'Akatsuki', cor: 0xcc0000,
        fase_primeira_aparicao: 8,
        transformacoes: ['base', 'mangekyou'],
        moveset: {
            ataque_basico: 'Taijutsu Uchiha (4 hits)',
            ataque_forte: 'Katon: Goukakyuu (perfeita)',
            jutsu_padrao: 'Tsukuyomi',
            ultimate: 'Amaterasu',
            especial: 'Mangekyou Sharingan'
        },
        stats: { vida: 1100, ataque: 105, defesa: 70, velocidade: 95, chakra: 100 },
        sprites_necessarios: ['idle', 'uchiha_combo', 'fireball', 'tsukuyomi', 'amaterasu']
    },
    {
        id: 'kisame', nome: 'Kisame Hoshigaki', faccao: 'Akatsuki', cor: 0x4466aa,
        fase_primeira_aparicao: 8,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Samehada (3 hits, drena)',
            ataque_forte: 'Suiton: Suikoudan',
            jutsu_padrao: 'Suiton: Daibakufu',
            ultimate: 'Suiton: Daikoudan',
            especial: 'Absorção de chakra'
        },
        stats: { vida: 1500, ataque: 100, defesa: 85, velocidade: 65, chakra: 95 },
        sprites_necessarios: ['idle', 'samehada_slash', 'water_shark', 'waterfall', 'giant_shark']
    },
    {
        id: 'kabuto', nome: 'Kabuto Yakushi', faccao: 'Oto', cor: 0x778899,
        fase_primeira_aparicao: 8,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Bisturi de chakra (3 hits)',
            ataque_forte: 'Shikon no Jutsu',
            jutsu_padrao: 'Ninja médico (cura)',
            ultimate: 'Edo Tensei',
            especial: 'Adaptação'
        },
        stats: { vida: 1000, ataque: 85, defesa: 75, velocidade: 80, chakra: 90 },
        sprites_necessarios: ['idle', 'chakra_scalpel', 'dead_soul', 'heal', 'edo_tensei']
    },
    {
        id: 'choji', nome: 'Chouji Akimichi', faccao: 'Konoha', cor: 0xff6633,
        fase_primeira_aparicao: 9,
        transformacoes: ['base', 'borboleta'],
        moveset: {
            ataque_basico: 'Nikudan Sensha',
            ataque_forte: 'Baika no Jutsu',
            jutsu_padrao: 'Choudan Bakugeki',
            ultimate: 'Chouchou no Jutsu',
            especial: 'Pílulas (3 tipos)'
        },
        stats: { vida: 1400, ataque: 95, defesa: 90, velocidade: 50, chakra: 80 },
        sprites_necessarios: ['idle', 'human_bullet', 'expand', 'butterfly_wings', 'giant_fist']
    },
    {
        id: 'kiba', nome: 'Kiba Inuzuka', faccao: 'Konoha', cor: 0x996633,
        fase_primeira_aparicao: 9,
        transformacoes: ['base'],
        moveset: {
            ataque_basico: 'Akamaru + Kiba (4 hits)',
            ataque_forte: 'Tsūga',
            jutsu_padrao: 'Juujin Bunshin',
            ultimate: 'Garouga',
            especial: 'Faro (detecta invisíveis)'
        },
        stats: { vida: 1000, ataque: 90, defesa: 70, velocidade: 90, chakra: 75 },
        sprites_necessarios: ['idle', 'dual_attack', 'drill_spin', 'beast_clone', 'wolf_form']
    },
    {
        id: 'kimimaro', nome: 'Kimimaro Kaguya', faccao: 'Oto', cor: 0xcccccc,
        fase_primeira_aparicao: 10,
        transformacoes: ['base', 'selo_2'],
        moveset: {
            ataque_basico: 'Ossos como armas (3 hits)',
            ataque_forte: 'Tsubaki no Mai',
            jutsu_padrao: 'Karamatsu no Mai',
            ultimate: 'Souton: Sawarabi no Mai',
            especial: 'Esqueleto de aço'
        },
        stats: { vida: 1200, ataque: 100, defesa: 85, velocidade: 80, chakra: 85 },
        sprites_necessarios: ['idle', 'bone_sword', 'camellia_dance', 'bone_forest', 'fern_spike']
    }
];

// ============================================================================
// DADOS DE INIMIGOS E BOSS POR FASE
// ============================================================================

const ENEMIES_DATA = {
    clone_sombra: { nome: 'Clone Mizuki', cor: 0x666666, hp: 200, ataque: 25, defesa: 5, velocidade: 120 },
    ninja_nevoa: { nome: 'Ninja Névoa', cor: 0x455a64, hp: 300, ataque: 35, defesa: 10, velocidade: 140 },
    gozu: { nome: 'Gozu', cor: 0x5d4037, hp: 600, ataque: 50, defesa: 20, velocidade: 100 },
    meizu: { nome: 'Meizu', cor: 0x4e342e, hp: 600, ataque: 50, defesa: 20, velocidade: 100 },
    mizuki: { nome: 'Mizuki', cor: 0x8d6e63, hp: 1100, ataque: 75, defesa: 25, velocidade: 150, boss: true, especial: 'Fuma Shuriken' },
    kakashi: { nome: 'Kakashi', cor: 0x607d8b, hp: 1200, ataque: 80, defesa: 35, velocidade: 200, boss: true, testeGuizos: true },
    zabuza: { nome: 'Zabuza', cor: 0x37474f, hp: 1800, ataque: 85, defesa: 40, velocidade: 160, boss: true },
    haku: { nome: 'Haku', cor: 0x88ccff, hp: 1400, ataque: 70, defesa: 30, velocidade: 220, boss: true },
    orochimaru: { nome: 'Orochimaru', cor: 0x8800aa, hp: 2200, ataque: 95, defesa: 45, velocidade: 170, boss: true },
    gaara: { nome: 'Gaara', cor: 0xddaa44, hp: 2500, ataque: 100, defesa: 50, velocidade: 130, boss: true },
    itachi: { nome: 'Itachi', cor: 0xcc0000, hp: 2000, ataque: 110, defesa: 40, velocidade: 210, boss: true },
    kimimaro: { nome: 'Kimimaro', cor: 0xcccccc, hp: 1800, ataque: 90, defesa: 45, velocidade: 180, boss: true },
    // Inimigos Fase 9 - Quarteto do Som
    ninja_oto: { nome: 'Ninja Oto', cor: 0x556b2f, hp: 350, ataque: 40, defesa: 12, velocidade: 150 },
    ninja_oto_forte: { nome: 'Ninja Oto Elite', cor: 0x6b8e23, hp: 550, ataque: 55, defesa: 18, velocidade: 160 },
    jirobo_nivel2: { nome: 'Jirobo (Nível 2)', cor: 0x8b4513, hp: 2200, ataque: 95, defesa: 50, velocidade: 120, boss: true, marcaMaldicao: true },
    kidomaru_nivel2: { nome: 'Kidomaru (Nível 2)', cor: 0x4a4a4a, hp: 2000, ataque: 88, defesa: 42, velocidade: 190, boss: true, marcaMaldicao: true },
    sakon_ukon_nivel2: { nome: 'Sakon & Ukon (Nível 2)', cor: 0x7b1fa2, hp: 2100, ataque: 92, defesa: 48, velocidade: 170, boss: true, marcaMaldicao: true },
    tayuya_nivel2: { nome: 'Tayuya (Nível 2)', cor: 0xc62828, hp: 1900, ataque: 85, defesa: 40, velocidade: 185, boss: true, marcaMaldicao: true },
    // Inimigos Fase 10 - Campo de Ossos e Vale do Fim
    elite_orochimaru: { nome: 'Elite Orochimaru', cor: 0x5d4037, hp: 600, ataque: 60, defesa: 22, velocidade: 165 },
    guarda_vale: { nome: 'Guarda do Vale', cor: 0x37474f, hp: 700, ataque: 65, defesa: 28, velocidade: 155 },
    sasuke_nivel2: { nome: 'Sasuke (Nível 2)', cor: 0x6600cc, hp: 3000, ataque: 130, defesa: 55, velocidade: 210, boss: true, marcaMaldicao: true, transformacaoBoss: true }
};

const STAGES_DATA = [
    {
        id: 1,
        nome: 'Floresta de Konoha',
        corFundo: 0x1b5e20,
        personagensDisponiveis: ['naruto_base','sasuke_base','sakura','iruka'],
        ondas: [
            // Abertura (Cutscene Iruka)
            { dialogo: { personagem: 'Iruka', texto: 'Prestem atenção! Esta é uma missão real. Mizuki roubou o pergaminho proibido e temos que recuperá-lo!' }, inimigos: [] },
            // Onda 1: 3 Clones de Mizuki
            { dialogo: { personagem: 'Naruto', texto: 'Eles estão por toda parte! Vamos acabar com esses clones!' }, inimigos: [{ tipo: 'clone_sombra', qtd: 3 }] },
            // Onda 2: 2 Ninjas Renegados + 2 Clones
            { dialogo: { personagem: 'Sasuke', texto: 'Não são apenas clones... há ninjas renegados entre eles. Cuidado!' }, inimigos: [{ tipo: 'ninja_nevoa', qtd: 2 }, { tipo: 'clone_sombra', qtd: 2 }] },
            // Sub-boss: Mizuki
            { dialogo: { personagem: 'Mizuki', texto: 'Hahaha! Vocês acham que podem me parar? Eu vou esmagar vocês!' }, boss: true, inimigos: [{ tipo: 'mizuki', qtd: 1 }] },
            // Onda 3: 4 Clones de Mizuki (Cerco)
            { dialogo: { personagem: 'Sakura', texto: 'Ele está tentando nos cercar! Não deixem ninguém passar!' }, inimigos: [{ tipo: 'clone_sombra', qtd: 4 }] },
            // Boss Final: Kakashi (Teste dos Guizos)
            { dialogo: { personagem: 'Kakashi', texto: 'Vocês chegaram até aqui... Mas agora o teste de verdade começa. Venham!' }, boss: true, inimigos: [{ tipo: 'kakashi', qtd: 1 }] }
        ],
        dialogoFinal: { personagem: 'Kakashi', texto: 'Muito bem. Vocês têm potencial... mas ainda têm muito o que aprender.' }
    },
    { id: 2, nome: 'País das Ondas', corFundo: 0x263238, personagensDisponiveis: ['naruto_base','sasuke_base','sakura','iruka','zabuza','haku'],
      ondas: [{ inimigos: [{ tipo: 'clone_sombra', qtd: 3 }] }, { inimigos: [{ tipo: 'clone_sombra', qtd: 5 }] }, { inimigos: [{ tipo: 'mizuki', qtd: 1 }], boss: true }],
      dialogoFinal: { personagem: 'Kakashi', texto: 'Muito bem! Mas agora vem o verdadeiro teste...' } },
    { id: 2, nome: 'Estrada País das Ondas', corFundo: 0x2e7d32, personagensDisponiveis: ['naruto_base','sasuke_base','sakura','kakashi'],
      ondas: [{ inimigos: [{ tipo: 'ninja_nevoa', qtd: 4 }] }, { inimigos: [{ tipo: 'gozu', qtd: 1 }, { tipo: 'meizu', qtd: 1 }] }, { inimigos: [{ tipo: 'zabuza', qtd: 1 }], boss: true }],
      dialogoFinal: { personagem: 'Zabuza', texto: 'Kakashi... você venceu desta vez.' } },
    { id: 3, nome: 'Ponte Grande Narumi', corFundo: 0x1a4a6e, personagensDisponiveis: ['naruto_base','naruto_kyuubi','sasuke_base','sasuke_sharingan','sakura','kakashi','haku'],
      ondas: [{ inimigos: [{ tipo: 'ninja_nevoa', qtd: 6 }] }, { inimigos: [{ tipo: 'haku', qtd: 1 }], boss: true }],
      dialogoFinal: { personagem: 'Naruto', texto: 'Haku... eu nunca vou te esquecer.' } },
    { id: 4, nome: 'Exame Chunin - Preliminar', corFundo: 0x3e2723, personagensDisponiveis: ['naruto_base','sasuke_base','sakura','rock_lee','orochimaru','shikamaru','neji'],
      ondas: [{ inimigos: [{ tipo: 'clone_sombra', qtd: 4 }, { tipo: 'ninja_nevoa', qtd: 3 }] }, { inimigos: [{ tipo: 'orochimaru', qtd: 1 }], boss: true }],
      dialogoFinal: { personagem: 'Hiruzen', texto: 'O exame continua... preparem-se.' } },
    { id: 5, nome: 'Exame Chunin - Final', corFundo: 0x4a148c, personagensDisponiveis: ['naruto_base','sasuke_base','sasuke_chidori','rock_lee','neji','gaara_parcial','shikamaru','shino','kankuro','temari'],
      ondas: [{ inimigos: [{ tipo: 'ninja_nevoa', qtd: 5 }] }, { inimigos: [{ tipo: 'gaara', qtd: 1 }], boss: true }],
      dialogoFinal: { personagem: 'Gaara', texto: 'Naruto... você mudou minha visão do mundo.' } },
    { id: 6, nome: 'Invasão de Konoha', corFundo: 0xb71c1c, personagensDisponiveis: ['naruto_base','sasuke_base','kakashi','might_guy','hiruzen','jiraiya','tsunade'],
      ondas: [{ inimigos: [{ tipo: 'ninja_nevoa', qtd: 6 }, { tipo: 'gozu', qtd: 2 }] }, { inimigos: [{ tipo: 'orochimaru', qtd: 1 }], boss: true }],
      dialogoFinal: { personagem: 'Jiraiya', texto: 'Konoha está salva... por enquanto.' } },
    { id: 7, nome: 'Busca por Tsunade', corFundo: 0x1565c0, personagensDisponiveis: ['naruto_base','naruto_gamabunta','sasuke_base','jiraiya','tsunade','shizune','itachi','kisame'],
      ondas: [{ inimigos: [{ tipo: 'ninja_nevoa', qtd: 8 }] }, { inimigos: [{ tipo: 'itachi', qtd: 1 }, { tipo: 'kisame', qtd: 1 }], boss: true }],
      dialogoFinal: { personagem: 'Tsunade', texto: 'Eu serei a Quinta Hokage!' } },
    { id: 8, nome: 'Missão de Recuperação', corFundo: 0x263238, personagensDisponiveis: ['naruto_base','naruto_rasengan','sasuke_base','sasuke_chidori','shikamaru','neji','choji','kiba','kabuto'],
      ondas: [{ inimigos: [{ tipo: 'ninja_nevoa', qtd: 6 }] }, { inimigos: [{ tipo: 'kimimaro', qtd: 1 }], boss: true }],
      dialogoFinal: { personagem: 'Sasuke', texto: 'Eu preciso de mais poder...' } },
    // ========================================================================
    // FASE 9 - RESGATE DE SASUKE: QUARTETO DO SOM
    // ========================================================================
    {
        id: 9,
        nome: 'Resgate de Sasuke - Quarteto do Som',
        corFundo: 0x1a3a1a,
        personagensDisponiveis: ['choji','neji','kiba','shikamaru','naruto_base','sasuke_base','kakashi'],
        ondas: [
            // Abertura: Floresta Fronteira Seção 1
            { dialogo: { personagem: 'Shikamaru', texto: 'O rastro leva para a floresta da fronteira. O Quarteto do Som está levando o Sasuke para Orochimaru. Vamos nos separar e interceptar cada um deles!' }, inimigos: [] },
            // Onda 1: Ninjas Otogakure (emboscada inicial)
            { dialogo: { personagem: 'Kiba', texto: 'Akamaru sentiu o cheiro! Tem ninjas de Oto na frente! Vamos abrir caminho!' }, inimigos: [{ tipo: 'ninja_oto', qtd: 4 }, { tipo: 'ninja_oto_forte', qtd: 2 }] },
            // Sub-boss 1: Jirobo (Marca Maldição Nível 2) - Duelo Choji
            { dialogo: { personagem: 'Jirobo', texto: 'Vocês são patéticos... Orochimaru-sama nos deu poder verdadeiro! Marca Maldição, nível dois!' }, boss: true, inimigos: [{ tipo: 'jirobo_nivel2', qtd: 1 }] },
            // Transição Seção 2
            { dialogo: { personagem: 'Choji', texto: 'Eu cuido dele! Vão em frente! Pílula vermelha... eu estou pronto.' }, inimigos: [] },
            // Onda 2: Mais ninjas Otogakure + armadilhas
            { dialogo: { personagem: 'Neji', texto: 'Há mais emboscadas adiante. Meu Byakugan detecta chakra hostil em todas as direções.' }, inimigos: [{ tipo: 'ninja_oto', qtd: 5 }, { tipo: 'ninja_oto_forte', qtd: 3 }] },
            // Sub-boss 2: Kidomaru (Marca Maldição Nível 2) - Duelo Neji
            { dialogo: { personagem: 'Kidomaru', texto: 'Seus olhos brancos não podem ver tudo, Hyuuga! Minha teia é perfeita! Nível dois!' }, boss: true, inimigos: [{ tipo: 'kidomaru_nivel2', qtd: 1 }] },
            // Transição Seção 3
            { dialogo: { personagem: 'Neji', texto: 'Meu destino... não é ser derrotado aqui. Vão! Eu seguro ele!' }, inimigos: [] },
            // Onda 3: Elite Oto
            { dialogo: { personagem: 'Kiba', texto: 'Estamos chegando perto! Akamaru, vamos juntos! Tsuuga!' }, inimigos: [{ tipo: 'ninja_oto_forte', qtd: 4 }, { tipo: 'ninja_oto', qtd: 3 }] },
            // Sub-boss 3: Sakon & Ukon (Marca Maldição Nível 2) - Duelo Kiba
            { dialogo: { personagem: 'Sakon', texto: 'Dois contra um? Não... somos quatro braços, duas mentes! Nível dois ativado!' }, boss: true, inimigos: [{ tipo: 'sakon_ukon_nivel2', qtd: 1 }] },
            // Transição Seção 4
            { dialogo: { personagem: 'Kiba', texto: 'Akamaru e eu... não vamos perder! Shikamaru, vai atrás do último!' }, inimigos: [] },
            // Onda 4: Guarda-costas finais
            { dialogo: { personagem: 'Shikamaru', texto: 'Que problemático... mas é minha missão como estrategista. Kage Mane!' }, inimigos: [{ tipo: 'ninja_oto_forte', qtd: 5 }] },
            // Sub-boss 4: Tayuya (Marca Maldição Nível 2) - Duelo Shikamaru
            { dialogo: { personagem: 'Tayuya', texto: 'Minha flauta controla tudo! Os três demônios vão devorar vocês! Nível dois!' }, boss: true, inimigos: [{ tipo: 'tayuya_nivel2', qtd: 1 }] },
            // Final da Fase 9
            { dialogo: { personagem: 'Shikamaru', texto: 'O Quarteto foi derrotado... mas Sasuke já deve estar no Vale do Fim. Naruto... é com você agora.' }, inimigos: [] }
        ],
        dialogoFinal: { personagem: 'Shikamaru', texto: 'Cada um de nós deu tudo de si. Agora depende do Naruto trazer o Sasuke de volta.' }
    },
    // ========================================================================
    // FASE 10 - CAMPO DE OSSOS E VALE DO FIM
    // ========================================================================
    {
        id: 10,
        nome: 'Campo de Ossos e Vale do Fim',
        corFundo: 0x1a1a2e,
        personagensDisponiveis: ['naruto_base','naruto_kyuubi','rock_lee_bebado','gaara_aliado','temari','kankuro','sasuke_nivel2'],
        cutsceneFinal: true,
        ondas: [
            // PARTE 1: Clareira dos Ossos
            { dialogo: { personagem: 'Naruto', texto: 'Sasuke está logo ali! Mas tem alguém bloqueando o caminho... aquele cara dos ossos!' }, inimigos: [] },
            // Onda 1: Horda Elite Orochimaru
            { dialogo: { personagem: 'Gaara', texto: 'Eu e meus irmãos cuidamos dos soldados. Naruto, Rock Lee... avancem!' }, inimigos: [{ tipo: 'elite_orochimaru', qtd: 6 }, { tipo: 'ninja_oto_forte', qtd: 4 }] },
            // Onda 2: Reforços elite
            { dialogo: { personagem: 'Temari', texto: 'Kamaitachi! Kankuro, cobre a retaguarda! Naruto, vá!' }, inimigos: [{ tipo: 'elite_orochimaru', qtd: 5 }, { tipo: 'ninja_oto_forte', qtd: 3 }] },
            // Sub-boss: Kimimaro Kaguya (Clareira dos Ossos)
            { dialogo: { personagem: 'Kimimaro', texto: 'Meus ossos são minhas armas... minha dança é a morte. Souton: Sawarabi no Mai!' }, boss: true, inimigos: [{ tipo: 'kimimaro', qtd: 1 }] },
            // Transição para Parte 2
            { dialogo: { personagem: 'Rock Lee', texto: 'Kimimaro caiu! Naruto, o Vale do Fim está logo adiante! A chuva está começando...' }, inimigos: [] },
            // PARTE 2: Vale do Fim sob Chuva
            { dialogo: { personagem: 'Naruto', texto: 'SASUKE! Eu vim te buscar! Você é meu amigo e eu não vou deixar você ir para Orochimaru!' }, inimigos: [] },
            // Onda 3: Guardas do Vale (chuva reduz visibilidade)
            { dialogo: { personagem: 'Sasuke', texto: 'Amigo? Amigos são fracos. Eu preciso de poder... o poder que só Orochimaru pode me dar!' }, inimigos: [{ tipo: 'guarda_vale', qtd: 4 }, { tipo: 'elite_orochimaru', qtd: 3 }] },
            // BOSS FINAL: Sasuke Nível 2
            { dialogo: { personagem: 'Sasuke', texto: 'Você não entende, Naruto! Este poder... MARCA MALDIÇÃO NÍVEL DOIS! Vou destruir tudo que me prende ao passado!' }, boss: true, inimigos: [{ tipo: 'sasuke_nivel2', qtd: 1 }] },
            // Cutscene final (sem inimigos, trigger especial)
            { dialogo: { personagem: 'Naruto', texto: 'Sasuke...' }, inimigos: [], cutsceneTrigger: true }
        ],
        dialogoFinal: { personagem: 'Naruto', texto: 'Eu prometo... um dia vou te trazer de volta, Sasuke. Essa é a minha promessa ninja!' }
    }
];

// ============================================================================
// ESTADO GLOBAL
// ============================================================================

const GameState = {
    modoJogadores: 1,
    jogadores: [null, null, null, null],
    faseAtual: 0,
    ondaAtual: 0,
    combo: 0,
    comboTimer: null
};

// ============================================================================
// SISTEMA DE TRANSFORMAÇÕES
// ============================================================================

class TransformationState {
    constructor(nome, config, scene, character) {
        this.nome = nome;
        this.config = config;
        this.scene = scene;
        this.character = character;
        this.ativa = true;
        this.tempoInicio = scene.time.now;
        this.duracao = config.duracao || 0;
        this.tempoRestante = this.duracao;
        this.modificadores = config.modificadores || {};
        this.texturaOriginal = character.sprite ? character.sprite.fillColor : character.config.cor;
        this.texturaTransformacao = config.textura || null;
        this.aoEntrar = config.aoEntrar || null;
        this.aoSair = config.aoSair || null;
        this.aoAtualizar = config.aoAtualizar || null;
    }

    enter() {
        if (this.modificadores.vida) {
            this.character.maxHp = Math.floor(this.character.maxHp * this.modificadores.vida);
            this.character.hp = Math.min(this.character.hp + 200, this.character.maxHp);
        }
        if (this.modificadores.ataque) this.character.ataque = Math.floor(this.character.ataque * this.modificadores.ataque);
        if (this.modificadores.defesa) this.character.defesa = Math.floor(this.character.defesa * this.modificadores.defesa);
        if (this.modificadores.velocidade) this.character.velocidade = Math.floor(this.character.velocidade * this.modificadores.velocidade);
        if (this.modificadores.chakra) this.character.maxChakra = Math.floor(this.character.maxChakra * this.modificadores.chakra);

        if (this.texturaTransformacao && this.character.sprite) {
            this.character.sprite.setFillStyle(this.texturaTransformacao);
        }

        if (this.aoEntrar) this.aoEntrar(this.character, this);

        // Flash visual
        this.scene.cameras.main.flash(300, 255, 200, 100);
    }

    update(delta) {
        if (!this.ativa) return;
        if (this.duracao > 0) {
            this.tempoRestante -= delta;
            if (this.tempoRestante <= 0) { this.exit(); return; }
        }
        if (this.aoAtualizar) this.aoAtualizar(this.character, this, delta);
    }

    exit() {
        if (!this.ativa) return;
        this.ativa = false;
        this.character.maxHp = this.character.config.stats.vida;
        this.character.ataque = this.character.config.stats.ataque;
        this.character.defesa = this.character.config.stats.defesa;
        this.character.velocidade = this.character.config.stats.velocidade;
        this.character.maxChakra = this.character.config.stats.chakra;
        this.character.hp = Math.min(this.character.hp, this.character.maxHp);

        if (this.character.sprite) this.character.sprite.setFillStyle(this.character.config.cor);
        if (this.aoSair) this.aoSair(this.character, this);
    }
}

const TRANSFORMATION_CATALOG = {
    kyuubi_1_cauda: { duracao: 30000, textura: 0xff4400, modificadores: { vida: 1.2, ataque: 1.3, defesa: 0.8, velocidade: 1.1, chakra: 1.4 } },
    rasengan: { duracao: 0, textura: 0x0088ff, modificadores: { ataque: 1.4 } },
    gamabunta: { duracao: 45000, textura: 0xcc6600, modificadores: { vida: 1.5, ataque: 1.2, defesa: 1.4, velocidade: 0.6 } },
    sharingan: { duracao: 0, textura: 0xaa0000, modificadores: { ataque: 1.1, velocidade: 1.2 } },
    chidori: { duracao: 0, textura: 0x00ffff, modificadores: { ataque: 1.4, velocidade: 1.3 } },
    nivel_2: { duracao: 0, textura: 0x6600cc, modificadores: { vida: 1.4, ataque: 1.5, defesa: 1.3, velocidade: 1.1, chakra: 1.2 } },
    mascara: { duracao: 0, textura: 0xaaddff, modificadores: { defesa: 1.2, velocidade: 1.1 } },
    pesos: { duracao: 20000, textura: 0x00cc00, modificadores: { ataque: 1.5, velocidade: 1.5 } },
    bebado: { duracao: 25000, textura: 0xffaa00, modificadores: { ataque: 1.1, velocidade: 1.1 } },
    parcial: { duracao: 30000, textura: 0xddaa44, modificadores: { vida: 1.3, ataque: 1.4, defesa: 1.2, velocidade: 0.7 } },
    shukaku: { duracao: 40000, textura: 0xcc8833, modificadores: { vida: 2.0, ataque: 1.8, defesa: 1.5, velocidade: 0.5 } },
    aliado: { duracao: 0, textura: 0xbb9944, modificadores: { defesa: 1.3, velocidade: 1.1 } },
    sage: { duracao: 45000, textura: 0xff6633, modificadores: { ataque: 1.3, defesa: 1.2, velocidade: 1.2, chakra: 1.3 } },
    mangekyou: { duracao: 0, textura: 0xff0000, modificadores: { ataque: 1.3, velocidade: 1.2 } },
    borboleta: { duracao: 15000, textura: 0xff00ff, modificadores: { ataque: 2.5, velocidade: 1.3 } },
    selo_2: { duracao: 0, textura: 0x660066, modificadores: { vida: 1.3, ataque: 1.4, defesa: 1.3 } },
    edo_tensei: { duracao: 60000, textura: 0x8800aa, modificadores: { chakra: 1.5 } }
};

class TransformationManager {
    constructor(scene) {
        this.scene = scene;
        this.transformacoesAtivas = new Map();
    }

    apply(character, name) {
        const config = TRANSFORMATION_CATALOG[name];
        if (!config) return null;
        const charId = character.config.id;
        if (!this.transformacoesAtivas.has(charId)) this.transformacoesAtivas.set(charId, new Map());
        const map = this.transformacoesAtivas.get(charId);
        if (map.has(name)) { const ex = map.get(name); if (ex.duracao > 0) ex.tempoRestante = ex.duracao; return ex; }
        // Remove conflitantes
        [['sharingan','nivel_2'],['kyuubi_1_cauda','rasengan','gamabunta'],['parcial','shukaku']].forEach(g => {
            if (g.includes(name)) g.forEach(t => { if (t !== name && map.has(t)) { map.get(t).exit(); map.delete(t); } });
        });
        const state = new TransformationState(name, config, this.scene, character);
        map.set(name, state);
        state.enter();
        return state;
    }

    remove(character, name) {
        const map = this.transformacoesAtivas.get(character.config.id);
        if (map && map.has(name)) { map.get(name).exit(); map.delete(name); }
    }

    update(delta) {
        this.transformacoesAtivas.forEach((map) => {
            const toRemove = [];
            map.forEach((state, name) => { state.update(delta); if (!state.ativa) toRemove.push(name); });
            toRemove.forEach(n => map.delete(n));
        });
    }

    has(character, name) {
        const map = this.transformacoesAtivas.get(character.config.id);
        return map ? map.has(name) && map.get(name).ativa : false;
    }
}

// ============================================================================
// CLASSE FIGHTER BASE
// ============================================================================

class Fighter extends Phaser.GameObjects.Container {
    constructor(scene, x, y, config, isPlayer = false) {
        super(scene, x, y);
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.config = config;
        this.isPlayer = isPlayer;
        this.hp = config.stats ? config.stats.vida : config.hp;
        this.maxHp = this.hp;
        this.chakra = config.stats ? config.stats.chakra : (config.chakra || 100);
        this.maxChakra = this.chakra;
        this.ataque = config.stats ? config.stats.ataque : (config.ataque || 30);
        this.defesa = config.stats ? config.stats.defesa : (config.defesa || 10);
        this.velocidade = config.stats ? config.stats.velocidade : (config.velocidade || 150);
        this.facingRight = true;
        this.estado = 'IDLE';
        this.kawarimiCooldown = 0;
        this.kawarimiMaxCooldown = 5000;
        this.invincible = false;
        this.comboCount = 0;
        this.comboTimer = 0;
        this.comboWindow = 800;
        this.transformationManager = scene.transformationManager;

        const cor = config.cor || 0xffffff;
        // Tenta carregar sprite real do Naruto Clássico; fallback para retângulo colorido
        if (config.id === 'naruto_base' && scene.textures.exists('naruto_classic_idle')) {
            this.sprite = scene.add.image(0, -40, 'naruto_classic_idle');
            this.sprite.setScale(0.12); // Ajusta escala: imagem original ~667px → ~80px no jogo
            this.sprite.setOrigin(0.5, 1);
        } else {
            this.sprite = scene.add.rectangle(0, -40, 40, 80, cor);
            this.sprite.setStrokeStyle(2, 0xffffff);
        }
        this.add(this.sprite);

        this.nameText = scene.add.text(0, -90, (config.nome || '???').split(' ')[0], {
            fontSize: '11px', fontFamily: 'Courier New', color: '#ffffff',
            stroke: '#000000', strokeThickness: 3
        }).setOrigin(0.5);
        this.add(this.nameText);

        this.attackHitbox = scene.add.rectangle(30, -40, 50, 60, 0xff0000, 0);
        scene.physics.add.existing(this.attackHitbox);
        this.attackHitbox.body.setAllowGravity(false);
        this.add(this.attackHitbox);

        this.body.setSize(40, 80);
        this.body.setOffset(-20, -80);
        this.body.setCollideWorldBounds(true);
        this.body.setGravityY(0);
        this.minY = 400;
        this.maxY = 650;
    }

    update(time, delta) {
        if (this.estado === 'DEAD') return;
        if (this.kawarimiCooldown > 0) this.kawarimiCooldown -= delta;
        if (this.y < this.minY) this.y = this.minY;
        if (this.y > this.maxY) this.y = this.maxY;
        this.setDepth(this.y);
        const dir = this.facingRight ? 1 : -1;
        this.attackHitbox.x = 30 * dir;
        if (this.comboTimer > 0) { this.comboTimer -= delta; if (this.comboTimer <= 0) this.comboCount = 0; }

        // Animação de respiração no IDLE (efeito visual para sprites estáticos)
        if (this.estado === 'IDLE' && this.sprite) {
            const breathCycle = Math.sin(time / 400) * 0.02; // oscilação sutil
            this.sprite.setScale(1, 1 + breathCycle);
            this.sprite.y = -40 + breathCycle * 5; // leve bob vertical
        } else if (this.sprite) {
            this.sprite.setScale(1, 1);
            this.sprite.y = -40;
        }
    }

    mover(dx, dy) {
        if (this.estado !== 'IDLE' && this.estado !== 'WALK') return;
        const vx = dx * this.velocidade;
        const vy = dy * this.velocidade * 0.6;
        this.body.setVelocity(vx, vy);
        if (dx !== 0) { this.facingRight = dx > 0; this.sprite.flipX = !this.facingRight; }
        if (vx !== 0 || vy !== 0) { this.estado = 'WALK'; this.sprite.alpha = 0.9 + Math.sin(Date.now() / 100) * 0.1; }
        else { this.estado = 'IDLE'; this.sprite.alpha = 1; }
    }

    atacar(tipo) {
        if (this.estado === 'ATTACK' || this.estado === 'HIT' || this.estado === 'DEAD') return;
        let dano = this.ataque;
        let custo = 0;
        let effectColor = 0xffffff;
        let effectSize = 30;

        if (tipo === 'fraco') {
            this.comboCount = (this.comboTimer > 0) ? Math.min(this.comboCount + 1, 3) : 1;
            this.comboTimer = this.comboWindow;
            dano = this.ataque * (1 + (this.comboCount - 1) * 0.15);
        } else if (tipo === 'forte') {
            dano = this.ataque * 1.8;
            effectSize = 45;
        } else if (tipo === 'jutsu') {
            custo = 40;
            if (this.chakra < custo) return;
            this.chakra -= custo;
            dano = this.ataque * 3;
            effectColor = 0xffff00;
            effectSize = 60;
            this.scene.events.emit('chakraChanged', this);
        } else if (tipo === 'ultimate') {
            custo = this.maxChakra;
            if (this.chakra < custo) return;
            this.chakra = 0;
            dano = this.ataque * 6;
            effectColor = 0xff00ff;
            effectSize = 100;
            this.scene.cameras.main.shake(500, 0.01);
            this.scene.events.emit('chakraChanged', this);
        }

        this.estado = 'ATTACK';
        const dir = this.facingRight ? 1 : -1;
        const effect = this.scene.add.rectangle(this.x + 40 * dir, this.y - 40, effectSize, effectSize, effectColor, 0.7);
        effect.setDepth(this.depth + 1);
        this.attackHitbox.body.enable = true;
        this.attackHitbox.setData('dano', dano);
        this.attackHitbox.setData('owner', this);
        this.attackHitbox.setData('tipo', tipo);

        this.scene.time.delayedCall(200, () => {
            effect.destroy();
            this.attackHitbox.body.enable = false;
            this.estado = 'IDLE';
        });

        if (this.isPlayer && tipo !== 'jutsu' && tipo !== 'ultimate') {
            this.chakra = Math.min(this.maxChakra, this.chakra + 5);
            this.scene.events.emit('chakraChanged', this);
        }
    }

    kawarimi() {
        if (this.kawarimiCooldown > 0 || this.estado === 'DEAD') return false;
        const dir = this.facingRight ? -1 : 1;
        this.x += 80 * dir;
        this.invincible = true;
        this.kawarimiCooldown = this.kawarimiMaxCooldown;
        const smoke = this.scene.add.circle(this.x, this.y - 40, 30, 0xcccccc, 0.6);
        smoke.setDepth(this.depth + 1);
        this.scene.tweens.add({ targets: smoke, alpha: 0, scale: 2, duration: 300, onComplete: () => smoke.destroy() });
        this.scene.time.delayedCall(300, () => { this.invincible = false; });
        this.scene.events.emit('kawarimiUsed', this);
        return true;
    }

    receberDano(dano, knockbackX, knockbackY) {
        if (this.invincible || this.estado === 'DEAD') return;
        const danoReal = Math.max(1, dano - this.defesa);
        this.hp -= danoReal;
        this.sprite.setFillStyle(0xff0000);
        this.scene.time.delayedCall(100, () => { if (this.sprite) this.sprite.setFillStyle(this.config.cor); });
        this.body.setVelocity(knockbackX, knockbackY || -100);
        this.estado = 'HIT';
        const dmgText = this.scene.add.text(this.x, this.y - 100, `-${danoReal}`, {
            fontSize: '24px', fontFamily: 'Courier New', color: '#ff0000', stroke: '#000000', strokeThickness: 3
        }).setOrigin(0.5);
        this.scene.tweens.add({ targets: dmgText, y: this.y - 150, alpha: 0, duration: 800, onComplete: () => dmgText.destroy() });
        if (this.hp <= 0) this.morrer();
        else this.scene.time.delayedCall(300, () => { if (this.hp > 0) this.estado = 'IDLE'; });
        this.scene.events.emit('damageDealt', { target: this, damage: danoReal });
    }

    curar(valor) {
        this.hp = Math.min(this.maxHp, this.hp + valor);
        const healEffect = this.scene.add.circle(this.x, this.y - 40, 40, 0x00ff00, 0.4);
        healEffect.setDepth(this.depth + 1);
        this.scene.tweens.add({ targets: healEffect, alpha: 0, scale: 1.5, duration: 500, onComplete: () => healEffect.destroy() });
    }

    morrer() {
        this.estado = 'DEAD';
        this.hp = 0;
        this.sprite.setFillStyle(0x333333);
        this.sprite.alpha = 0.5;
        this.body.setVelocity(0, 0);
        this.body.enable = false;
        this.scene.tweens.add({ targets: this, alpha: 0, duration: 1000, onComplete: () => this.destroy() });
    }

    transformar(nome) {
        if (this.transformationManager) this.transformationManager.apply(this, nome);
    }
}

// ============================================================================
// PLAYER (até 4 jogadores)
// ============================================================================

class Player extends Fighter {
    constructor(scene, x, y, charConfig, playerIndex) {
        super(scene, x, y, charConfig, true);
        this.playerIndex = playerIndex;
        this.setupInput();
    }

    setupInput() {
        const keySets = [
            { up:'W', down:'S', left:'A', right:'D', weak:'J', strong:'K', jutsu:'L', ultimate:'U', kawarimi:'SPACE' },
            { up:'UP', down:'DOWN', left:'LEFT', right:'RIGHT', weak:'ONE', strong:'TWO', jutsu:'THREE', ultimate:'FOUR', kawarimi:'ZERO' },
            { up:'I', down:'K', left:'J', right:'L', weak:'COMMA', strong:'PERIOD', jutsu:'SLASH', ultimate:'SEMICOLON', kawarimi:'QUOTE' },
            { up:'NUM_EIGHT', down:'NUM_FIVE', left:'NUM_FOUR', right:'NUM_SIX', weak:'NUM_ONE', strong:'NUM_TWO', jutsu:'NUM_THREE', ultimate:'NUM_FOUR', kawarimi:'NUM_ZERO' }
        ];
        const ks = keySets[this.playerIndex] || keySets[0];
        this.keys = {};
        Object.keys(ks).forEach(k => { this.keys[k] = this.scene.input.keyboard.addKey(ks[k]); });
    }

    update(time, delta) {
        super.update(time, delta);
        if (this.estado === 'DEAD') return;
        let dx = 0, dy = 0;
        if (this.keys.left.isDown) dx -= 1;
        if (this.keys.right.isDown) dx += 1;
        if (this.keys.up.isDown) dy -= 1;
        if (this.keys.down.isDown) dy += 1;
        if (dx !== 0 && dy !== 0) { dx *= 0.707; dy *= 0.707; }
        this.mover(dx, dy);
        if (Phaser.Input.Keyboard.JustDown(this.keys.weak)) this.atacar('fraco');
        if (Phaser.Input.Keyboard.JustDown(this.keys.strong)) this.atacar('forte');
        if (Phaser.Input.Keyboard.JustDown(this.keys.jutsu)) this.atacar('jutsu');
        if (Phaser.Input.Keyboard.JustDown(this.keys.ultimate)) this.atacar('ultimate');
        if (Phaser.Input.Keyboard.JustDown(this.keys.kawarimi)) this.kawarimi();
    }
}

// ============================================================================
// ENEMY AI
// ============================================================================

class Enemy extends Fighter {
    constructor(scene, x, y, enemyConfig) {
        super(scene, x, y, enemyConfig, false);
        this.target = null;
        this.aiState = 'CHASE';
        this.aiTimer = 0;
        this.attackRange = 60;
        this.attackCooldown = 0;
    }

    update(time, delta) {
        super.update(time, delta);
        if (this.estado === 'DEAD' || !this.target) return;
        this.aiTimer += delta;
        if (this.attackCooldown > 0) this.attackCooldown -= delta;
        const dist = Phaser.Math.Distance.Between(this.x, this.y, this.target.x, this.target.y);
        switch (this.aiState) {
            case 'CHASE':
                const angle = Phaser.Math.Angle.Between(this.x, this.y, this.target.x, this.target.y);
                this.mover(Math.cos(angle), Math.sin(angle));
                if (dist < this.attackRange && this.attackCooldown <= 0) this.aiState = 'ATTACK';
                break;
            case 'ATTACK':
                this.mover(0, 0);
                this.atacar(Math.random() < 0.3 ? 'forte' : 'fraco');
                this.attackCooldown = 1500 + Math.random() * 1000;
                this.aiState = 'COOLDOWN';
                this.aiTimer = 0;
                break;
            case 'COOLDOWN':
                this.mover(0, 0);
                if (this.aiTimer > 800) { this.aiState = Math.random() < 0.3 ? 'RETREAT' : 'CHASE'; this.aiTimer = 0; }
                break;
            case 'RETREAT':
                const ra = Phaser.Math.Angle.Between(this.target.x, this.target.y, this.x, this.y);
                this.mover(Math.cos(ra), Math.sin(ra));
                if (this.aiTimer > 1000) this.aiState = 'CHASE';
                break;
        }
    }
}

// ============================================================================
// FUNÇÕES AUXILIARES
// ============================================================================

function getCharacterById(id) {
    return CHARACTERS_DATA.find(c => c.id === id);
}

function getAvailableCharacters(stageIndex) {
    const stage = STAGES_DATA[stageIndex];
    if (!stage) return CHARACTERS_DATA.slice(0, 4);
    return CHARACTERS_DATA.filter(c => stage.personagensDisponiveis.includes(c.id));
}

function createCharacter(scene, characterId, x, y, playerIndex) {
    const config = getCharacterById(characterId);
    if (!config) return null;
    return new Player(scene, x, y, config, playerIndex);
}

// ============================================================================
// BOOT SCENE
// ============================================================================

class BootScene extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }); }

    preload() {
        // Carrega sprites externos estilo NTSD
        this.load.image('naruto_classic_idle', 'assets/sprites/naruto_classic/idle.webp');
    }

    create() {
        document.getElementById('btn-1p').onclick = () => { GameState.modoJogadores = 1; this.showScreen('select-screen'); this.buildSelectGrid(1); };
        document.getElementById('btn-2p').onclick = () => { GameState.modoJogadores = 2; this.showScreen('select-screen'); this.buildSelectGrid(2); };
        document.getElementById('btn-controls').onclick = () => this.showScreen('controls-screen');
        document.getElementById('btn-close-controls').onclick = () => this.showScreen('menu-screen');
        document.getElementById('btn-back-menu').onclick = () => this.showScreen('menu-screen');
        document.getElementById('btn-start').onclick = () => {
            if (GameState.jogadores[0]) { this.showScreen(null); this.scene.start('BattleScene'); }
        };
        document.getElementById('btn-next').onclick = () => {
            GameState.faseAtual++;
            GameState.ondaAtual = 0;
            if (GameState.faseAtual >= STAGES_DATA.length) GameState.faseAtual = 0;
            this.showScreen(null);
            this.scene.start('BattleScene');
        };
        document.getElementById('btn-retry').onclick = () => { GameState.ondaAtual = 0; this.showScreen(null); this.scene.start('BattleScene'); };
        document.getElementById('btn-menu').onclick = () => { GameState.faseAtual = 0; GameState.ondaAtual = 0; GameState.jogadores = [null,null,null,null]; this.showScreen('menu-screen'); };
        this.showScreen('menu-screen');
    }

    showScreen(id) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        if (id) document.getElementById(id).classList.add('active');
    }

    buildSelectGrid(numPlayers) {
        const available = getAvailableCharacters(GameState.faseAtual);
        for (let p = 0; p < numPlayers; p++) {
            const gridId = p === 0 ? 'p1-grid' : 'p2-grid';
            const grid = document.getElementById(gridId);
            grid.innerHTML = '';
            available.forEach(char => {
                const el = document.createElement('div');
                el.className = 'char-option';
                el.dataset.char = char.id;
                el.innerHTML = `<div class="char-portrait" style="background:#${char.cor.toString(16).padStart(6,'0')}"></div><span>${char.nome.split('(')[0].trim().toUpperCase()}</span>`;
                el.onclick = () => {
                    grid.querySelectorAll('.char-option').forEach(e => e.classList.remove('selected'));
                    el.classList.add('selected');
                    GameState.jogadores[p] = char.id;
                    this.checkReady(numPlayers);
                };
                grid.appendChild(el);
            });
        }
        // Esconde grids extras
        for (let p = numPlayers; p < 4; p++) {
            const gid = p === 0 ? 'p1-grid' : 'p2-grid';
            const el = document.getElementById(gid);
            if (el) el.innerHTML = '';
        }
        const p2 = document.getElementById('p2-select');
        if (p2) p2.style.display = numPlayers >= 2 ? 'block' : 'none';
    }

    checkReady(numPlayers) {
        const btn = document.getElementById('btn-start');
        let ready = true;
        for (let i = 0; i < numPlayers; i++) { if (!GameState.jogadores[i]) ready = false; }
        btn.disabled = !ready;
    }
}

// ============================================================================
// BATTLE SCENE
// ============================================================================

class BattleScene extends Phaser.Scene {
    constructor() { super({ key: 'BattleScene' }); }

    create() {
        const fase = STAGES_DATA[GameState.faseAtual];
        this.fase = fase;
        this.players = [];
        this.enemies = [];
        this.combo = 0;
        this.comboTimer = null;
        this.waveTransitioning = false;
        this.cinematicCutscene = new CinematicCutscene(this);
        this.narutoTransformed = false;

        // Transformation Manager
        this.transformationManager = new TransformationManager(this);

        this.cameras.main.setBackgroundColor(fase.corFundo);
        this.add.rectangle(640, 525, 1280, 350, 0x1a3a1a).setDepth(0);
        this.add.rectangle(640, 400, 1280, 2, 0x333333).setDepth(0);
        this.add.text(640, 50, `FASE ${fase.id}: ${fase.nome.toUpperCase()}`, {
            fontSize: '16px', fontFamily: 'Courier New', color: '#ffeb3b', stroke: '#000000', strokeThickness: 3
        }).setOrigin(0.5).setDepth(100);

        // Phase 10 Part 2: Rain effect for Vale do Fim
        if (fase.id === 10) {
            this.cinematicCutscene.startRainEffect();
        }

        // Criar jogadores
        const spawnPositions = [[300,500],[400,520],[250,540],[350,560]];
        for (let i = 0; i < GameState.modoJogadores; i++) {
            const charId = GameState.jogadores[i];
            if (charId) {
                const pos = spawnPositions[i];
                const player = createCharacter(this, charId, pos[0], pos[1], i);
                if (player) this.players.push(player);
            }
        }

        this.events.on('damageDealt', (data) => { if (data.target instanceof Enemy) this.incrementCombo(); });
        this.events.on('chakraChanged', () => this.updateHUD());
        this.events.on('kawarimiUsed', () => this.updateHUD());

        document.getElementById('hud').classList.add('active');
        this.updateHUD();

        this.showDialog('Naruto', `Vamos lá! Fase ${fase.id}: ${fase.nome}!`, () => { this.startWave(0); });
    }

    update(time, delta) {
        this.transformationManager.update(delta);
        this.players.forEach(p => p.update(time, delta));
        this.enemies.forEach(e => {
            const alive = this.players.filter(p => p.estado !== 'DEAD');
            if (alive.length > 0) {
                e.target = alive.reduce((c, p) => {
                    const d = Phaser.Math.Distance.Between(e.x, e.y, p.x, p.y);
                    return d < c.dist ? { player: p, dist: d } : c;
                }, { player: alive[0], dist: Infinity }).player;
            }
            e.update(time, delta);
        });

        // Colisões jogador → inimigo
        this.players.forEach(player => {
            if (player.attackHitbox.body && player.attackHitbox.body.enable) {
                this.enemies.forEach(enemy => {
                    if (enemy.estado !== 'DEAD' && enemy.body && enemy.body.enable) {
                        if (Phaser.Geom.Rectangle.Overlaps(player.attackHitbox.getBounds(), enemy.getBounds())) {
                            const dano = player.attackHitbox.getData('dano') || 30;
                            const dir = player.facingRight ? 1 : -1;
                            enemy.receberDano(dano, dir * 200, -80);
                            player.attackHitbox.body.enable = false;
                        }
                    }
                });
            }
        });

        // Colisões inimigo → jogador
        this.enemies.forEach(enemy => {
            if (enemy.attackHitbox.body && enemy.attackHitbox.body.enable) {
                this.players.forEach(player => {
                    if (player.estado !== 'DEAD' && !player.invincible && player.body && player.body.enable) {
                        if (Phaser.Geom.Rectangle.Overlaps(enemy.attackHitbox.getBounds(), player.getBounds())) {
                            const dano = enemy.ataque || 30;
                            const dir = enemy.facingRight ? 1 : -1;
                            player.receberDano(dano, dir * 150, -60);
                            enemy.attackHitbox.body.enable = false;
                        }
                    }
                });
            }
        });

        const aliveEnemies = this.enemies.filter(e => e.estado !== 'DEAD');
        if (aliveEnemies.length === 0 && this.enemies.length > 0 && !this.waveTransitioning) {
            this.waveTransitioning = true;
            this.time.delayedCall(1000, () => this.nextWave());
        }

        // Phase 10: Naruto Kyuubi transformation trigger during Sasuke Nivel 2 boss fight
        if (this.fase.id === 10 && !this.narutoTransformed) {
            const currentWave = this.fase.ondas[GameState.ondaAtual];
            if (currentWave && currentWave.boss && currentWave.inimigos && currentWave.inimigos.some(e => e.tipo === 'sasuke_nivel2')) {
                const narutoPlayer = this.players.find(p => p.config.id === 'naruto_base' || p.config.id === 'naruto_kyuubi');
                if (narutoPlayer && narutoPlayer.estado !== 'DEAD' && narutoPlayer.hp < narutoPlayer.maxHp * 0.3) {
                    this.narutoTransformed = true;
                    this.cameras.main.shake(500, 0.02);
                    this.cameras.main.flash(800, 255, 68, 0);
                    this.showDialog('Naruto', 'SASUKE! Eu não vou te perder! KYUUBI... ME DÊ FORÇA!', () => {
                        narutoPlayer.transformar('kyuubi_1_cauda');
                        narutoPlayer.curar(Math.floor(narutoPlayer.maxHp * 0.5));
                    });
                }
            }
        }

        const alivePlayers = this.players.filter(p => p.estado !== 'DEAD');
        if (alivePlayers.length === 0 && this.players.length > 0) {
            // Regra especial do Teste dos Guizos: derrota contra Kakashi na Fase 1 avança a história
            const isKakashiTest = this.fase.id === 1 &&
                                  GameState.ondaAtual === this.fase.ondas.length - 1 &&
                                  this.fase.ondas[GameState.ondaAtual].boss;

            this.time.delayedCall(1500, () => {
                if (isKakashiTest) {
                    this.showDialog('Kakashi', 'Vocês falharam no teste... mas mostraram trabalho em equipe. Estão aprovados.', () => {
                        this.showResult(true);
                    });
                } else {
                    this.showResult(false);
                }
            });
        }

        this.updateHUD();
    }

    startWave(waveIndex) {
        this.waveTransitioning = false;
        GameState.ondaAtual = waveIndex;

        if (waveIndex >= this.fase.ondas.length) {
            // Phase 10: cinematic cutscene instead of normal result
            if (this.fase.cutsceneFinal && this.cinematicCutscene) {
                this.cinematicCutscene.playFinalCutscene();
                return;
            }
            this.showDialog(this.fase.dialogoFinal.personagem, this.fase.dialogoFinal.texto, () => { this.showResult(true); });
            return;
        }

        const wave = this.fase.ondas[waveIndex];

        // Check for cutscene trigger (Phase 10 final wave)
        if (wave.cutsceneTrigger && this.cinematicCutscene) {
            this.showDialog(wave.dialogo.personagem, wave.dialogo.texto, () => {
                this.cinematicCutscene.playFinalCutscene();
            });
            return;
        }

        // Handle Dialogues
        if (wave.dialogo) {
            this.showDialog(wave.dialogo.personagem, wave.dialogo.texto, () => {
                this.spawnWaveEnemies(wave);
            });
        } else {
            this.spawnWaveEnemies(wave);
        }
    }

    spawnWaveEnemies(wave) {
        this.enemies = [];

        // If wave has no enemies (e.g., opening cutscene), auto-advance
        if (!wave.inimigos || wave.inimigos.length === 0) {
            this.time.delayedCall(1000, () => this.nextWave());
            return;
        }

        let spawnX = 900;
        wave.inimigos.forEach(group => {
            for (let i = 0; i < group.qtd; i++) {
                const config = ENEMIES_DATA[group.tipo];
                if (config) {
                    const enemy = new Enemy(this, spawnX + i * 60, 480 + Math.random() * 100, config);
                    this.enemies.push(enemy);
                }
            }
            spawnX += group.qtd * 80;
        });
    }

    nextWave() { GameState.ondaAtual++; this.startWave(GameState.ondaAtual); }

    incrementCombo() {
        this.combo++;
        if (this.comboTimer) this.comboTimer.remove();
        this.comboTimer = this.time.delayedCall(2000, () => { this.combo = 0; });
        const el = document.getElementById('combo-counter');
        if (this.combo > 1) { el.textContent = `${this.combo} COMBO!`; el.style.opacity = '1'; }
        else el.style.opacity = '0';
    }

    showDialog(personagem, texto, callback) {
        const screen = document.getElementById('dialog-screen');
        document.getElementById('dialog-speaker').textContent = personagem;
        document.getElementById('dialog-text').textContent = texto;
        const charData = CHARACTERS_DATA.find(p => p.nome.includes(personagem));
        const enemyData = Object.values(ENEMIES_DATA).find(i => i.nome.includes(personagem));
        const cor = charData ? charData.cor : (enemyData ? enemyData.cor : 0x666666);
        document.getElementById('dialog-portrait').style.background = `#${cor.toString(16).padStart(6, '0')}`;
        screen.classList.add('active');
        const close = () => { screen.classList.remove('active'); this.input.off('pointerdown', close); if (callback) callback(); };
        this.time.delayedCall(300, () => { this.input.on('pointerdown', close); });
    }

    showResult(vitoria) {
        document.getElementById('hud').classList.remove('active');
        const screen = document.getElementById('result-screen');
        const content = screen.querySelector('.result-content');
        document.getElementById('result-title').textContent = vitoria ? 'VITÓRIA!' : 'DERROTA';
        document.getElementById('result-message').textContent = vitoria
            ? (GameState.faseAtual < STAGES_DATA.length - 1 ? 'Fase concluída! Prepare-se para a próxima.' : 'Parabéns! Você completou todas as 10 fases!')
            : 'Seus ninjas caíram em batalha. Tente novamente!';
        document.getElementById('btn-next').style.display = vitoria && GameState.faseAtual < STAGES_DATA.length - 1 ? 'inline-block' : 'none';
        screen.classList.add('active');
        content.className = 'result-content ' + (vitoria ? 'victory' : 'defeat');
    }

    updateHUD() {
        for (let i = 0; i < Math.min(this.players.length, 2); i++) {
            const p = this.players[i];
            const prefix = i === 0 ? 'p1' : 'p2';
            const hpPct = Math.max(0, (p.hp / p.maxHp) * 100);
            const ckPct = Math.max(0, (p.chakra / p.maxChakra) * 100);
            document.getElementById(`${prefix}-health`).style.width = `${hpPct}%`;
            document.getElementById(`${prefix}-chakra`).style.width = `${ckPct}%`;
            document.getElementById(`${prefix}-name`).textContent = p.config.nome.split(' ')[0].toUpperCase();
        }
        if (this.players[0]) {
            const kwPct = Math.max(0, 100 - (this.players[0].kawarimiCooldown / this.players[0].kawarimiMaxCooldown) * 100);
            document.getElementById('kawarimi-fill').style.width = `${kwPct}%`;
        }
        const waveInfo = document.getElementById('wave-info');
        if (this.fase) {
            const isBoss = this.fase.ondas[GameState.ondaAtual]?.boss;
            waveInfo.textContent = isBoss
                ? `⚠ BOSS: ${(ENEMIES_DATA[this.fase.ondas[GameState.ondaAtual].inimigos[0].tipo] || {}).nome || 'BOSS'}`
                : `FASE ${this.fase.id} - ONDA ${GameState.ondaAtual + 1}/${this.fase.ondas.length}`;
        }
    }
}

// ============================================================================
// SISTEMA DE CUTSCENE CINEMATOGRÁFICA (FASE 10)
// ============================================================================

class CinematicCutscene {
    constructor(scene) {
        this.scene = scene;
        this.active = false;
        this.rainParticles = null;
        this.overlay = null;
    }

    startRainEffect() {
        // Rain overlay for Vale do Fim atmosphere
        this.overlay = this.scene.add.rectangle(640, 360, 1280, 720, 0x1a1a3e, 0.3).setDepth(50);

        // Create rain particles
        const rainGraphics = this.scene.add.graphics().setDepth(51);
        this.rainDrops = [];
        for (let i = 0; i < 200; i++) {
            this.rainDrops.push({
                x: Math.random() * 1280,
                y: Math.random() * 720,
                speed: 8 + Math.random() * 6,
                length: 10 + Math.random() * 15
            });
        }
        this.rainGraphics = rainGraphics;
        this.rainActive = true;

        // Update rain in scene update loop
        this.scene.events.on('update', () => this.updateRain());
    }

    updateRain() {
        if (!this.rainActive || !this.rainGraphics) return;
        this.rainGraphics.clear();
        this.rainGraphics.lineStyle(1, 0x8899bb, 0.6);
        this.rainDrops.forEach(drop => {
            drop.y += drop.speed;
            if (drop.y > 720) { drop.y = -20; drop.x = Math.random() * 1280; }
            this.rainGraphics.moveTo(drop.x, drop.y);
            this.rainGraphics.lineTo(drop.x - 1, drop.y + drop.length);
        });
        this.rainGraphics.strokePath();
    }

    stopRain() {
        this.rainActive = false;
        if (this.rainGraphics) { this.rainGraphics.destroy(); this.rainGraphics = null; }
        if (this.overlay) { this.overlay.destroy(); this.overlay = null; }
        this.scene.events.off('update');
    }

    playFinalCutscene(callback) {
        this.active = true;
        const cam = this.scene.cameras.main;

        // Fade to black
        cam.fadeOut(2000, 0, 0, 0);

        this.scene.time.delayedCall(2500, () => {
            // Create cinematic overlay
            const bg = this.scene.add.rectangle(640, 360, 1280, 720, 0x000000).setDepth(200);

            // Cutscene frames sequence
            const frames = [
                { speaker: 'Naruto', text: 'Sasuke... por que você fez isso?', color: 0xff9800, duration: 3000 },
                { speaker: 'Sasuke', text: 'Eu preciso cortar os laços... para obter poder verdadeiro.', color: 0x6600cc, duration: 3500 },
                { speaker: 'Naruto', text: 'Laços não são fraqueza! Eles são o que nos faz fortes!', color: 0xff9800, duration: 3000 },
                { speaker: '', text: 'O chakra vermelho de Naruto explode... a Kyuubi desperta!', color: 0xff4400, duration: 2500, flash: true },
                { speaker: 'Naruto', text: 'EU VOU TE TRAZER DE VOLTA! ESSA É MINHA PROMESSA NINJA!', color: 0xff4400, duration: 3500 },
                { speaker: '', text: 'Rasengan vs Chidori... o destino de dois amigos se decide.', color: 0xffffff, duration: 3000 },
                { speaker: '', text: '...', color: 0x000000, duration: 2000 },
                { speaker: 'Naruto', text: 'Um dia... eu vou te trazer de volta, Sasuke.', color: 0xff9800, duration: 4000 },
                { speaker: '', text: 'NARUTO CLÁSSICO CHRONICLES', color: 0xffeb3b, duration: 3000, title: true },
                { speaker: '', text: 'Arco Clássico Completo', color: 0xcccccc, duration: 2500, subtitle: true },
                { speaker: '', text: 'Obrigado por jogar!', color: 0x888888, duration: 3000, credits: true }
            ];

            let frameIndex = 0;
            const showFrame = () => {
                if (frameIndex >= frames.length) {
                    // End cutscene - return to title
                    cam.fadeIn(1500, 0, 0, 0);
                    this.scene.time.delayedCall(2000, () => {
                        this.stopRain();
                        document.getElementById('result-screen').classList.remove('active');
                        document.getElementById('menu-screen').style.display = 'flex';
                        document.getElementById('hud').classList.remove('active');
                        GameState.faseAtual = 0;
                        this.scene.scene.start('BootScene');
                    });
                    return;
                }

                const frame = frames[frameIndex];

                // Clear previous elements
                this.scene.children.list.filter(c => c.getData && c.getData('cutscene')).forEach(c => c.destroy());

                if (frame.flash) {
                    cam.flash(500, 255, 100, 50);
                    cam.shake(300, 0.02);
                }

                if (frame.title) {
                    const titleText = this.scene.add.text(640, 280, frame.text, {
                        fontSize: '48px', fontFamily: 'Courier New', color: '#ffeb3b',
                        stroke: '#000000', strokeThickness: 6, fontStyle: 'bold'
                    }).setOrigin(0.5).setDepth(210).setData('cutscene', true);

                    this.scene.tweens.add({ targets: titleText, alpha: { from: 0, to: 1 }, duration: 1000, ease: 'Power2' });
                } else if (frame.subtitle) {
                    const subText = this.scene.add.text(640, 360, frame.text, {
                        fontSize: '24px', fontFamily: 'Courier New', color: '#cccccc',
                        stroke: '#000000', strokeThickness: 3
                    }).setOrigin(0.5).setDepth(210).setData('cutscene', true);

                    this.scene.tweens.add({ targets: subText, alpha: { from: 0, to: 1 }, duration: 800, ease: 'Power2' });
                } else if (frame.credits) {
                    const credText = this.scene.add.text(640, 440, frame.text, {
                        fontSize: '18px', fontFamily: 'Courier New', color: '#888888',
                        stroke: '#000000', strokeThickness: 2
                    }).setOrigin(0.5).setDepth(210).setData('cutscene', true);

                    this.scene.tweens.add({ targets: credText, alpha: { from: 0, to: 1 }, duration: 1000, ease: 'Power2' });
                } else if (frame.speaker) {
                    // Character portrait placeholder
                    const portrait = this.scene.add.rectangle(200, 360, 120, 120, frame.color).setDepth(210).setData('cutscene', true);
                    portrait.setStrokeStyle(3, 0xffffff);

                    // Speaker name
                    const nameText = this.scene.add.text(200, 280, frame.speaker.toUpperCase(), {
                        fontSize: '20px', fontFamily: 'Courier New', color: '#ffffff',
                        stroke: '#000000', strokeThickness: 4, fontStyle: 'bold'
                    }).setOrigin(0.5).setDepth(210).setData('cutscene', true);

                    // Dialog box
                    const dialogBg = this.scene.add.rectangle(740, 360, 800, 150, 0x111111, 0.9).setDepth(210).setData('cutscene', true);
                    dialogBg.setStrokeStyle(2, frame.color);

                    const dialogText = this.scene.add.text(740, 360, frame.text, {
                        fontSize: '18px', fontFamily: 'Courier New', color: '#ffffff',
                        stroke: '#000000', strokeThickness: 2, wordWrap: { width: 750 }, align: 'center'
                    }).setOrigin(0.5).setDepth(210).setData('cutscene', true);

                    // Typewriter effect
                    dialogText.setText('');
                    let charIdx = 0;
                    const typeInterval = this.scene.time.addEvent({
                        delay: 30,
                        repeat: frame.text.length - 1,
                        callback: () => {
                            charIdx++;
                            dialogText.setText(frame.text.substring(0, charIdx));
                        }
                    });
                    typeInterval.setData('cutscene', true);
                } else {
                    // Narration only
                    const narrText = this.scene.add.text(640, 360, frame.text, {
                        fontSize: '22px', fontFamily: 'Courier New', color: '#ffffff',
                        stroke: '#000000', strokeThickness: 3, fontStyle: 'italic', align: 'center'
                    }).setOrigin(0.5).setDepth(210).setData('cutscene', true);

                    this.scene.tweens.add({ targets: narrText, alpha: { from: 0, to: 1 }, duration: 800, ease: 'Power2' });
                }

                frameIndex++;
                this.scene.time.delayedCall(frame.duration, showFrame);
            };

            cam.fadeIn(1000, 0, 0, 0);
            this.scene.time.delayedCall(1200, showFrame);
        });
    }
}

// ============================================================================
// CONFIGURAÇÃO PHASER
// ============================================================================

const config = {
    type: Phaser.WEBGL,
    width: 1280,
    height: 720,
    parent: 'game-canvas',
    backgroundColor: '#1a1a2e',
    physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [BootScene, BattleScene]
};

window.onload = () => {
    const game = new Phaser.Game(config);
    console.log('Naruto Clássico Chronicles iniciado! 34 personagens, 10 fases, até 4 jogadores.');
    console.log('P1: WASD+JKL+U+Espaço | P2: Setas+1234+0 | P3: IJKL+,./;\' | P4: Numpad');
};