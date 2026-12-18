/**
 * Gerador de Sprites Placeholder - Naruto Clássico Chronicles
 * Estilo: Pixel Art MUGEN/Street Fighter (96x96 por frame)
 *
 * Uso: Abra este arquivo em um navegador ou execute com Node.js + canvas
 * Para Node: npm install canvas && node generate_sprites.js
 */

// ============================================================================
// CONFIGURAÇÃO DOS PERSONAGENS
// ============================================================================

const SPRITE_SIZE = 96;
const CHARACTERS = {
    naruto_base: {
        nome: 'Naruto Uzumaki',
        cores: {
            pele: '#FFCC99',
            cabelo: '#FFD700',      // Loiro
            roupa_principal: '#FF6600', // Laranja
            roupa_secundaria: '#003399', // Azul
            sapatos: '#333333',
            bandana: '#4169E1',
            olhos: '#2196F3'
        },
        acoes: [
            { nome: 'idle', frames: 4, tipo: 'parado' },
            { nome: 'walk', frames: 6, tipo: 'andar' },
            { nome: 'run', frames: 6, tipo: 'correr' },
            { nome: 'jump', frames: 4, tipo: 'pulo' },
            { nome: 'attack_3hit', frames: 9, tipo: 'ataque_combo' },
            { nome: 'special_kage_bunshin', frames: 6, tipo: 'especial' },
            { nome: 'hit', frames: 3, tipo: 'dano' },
            { nome: 'ko', frames: 4, tipo: 'derrota' }
        ]
    },
    sasuke_base: {
        nome: 'Sasuke Uchiha',
        cores: {
            pele: '#FFE0BD',
            cabelo: '#1A1A2E',      // Preto azulado
            roupa_principal: '#1A237E', // Azul escuro
            roupa_secundaria: '#FFFFFF', // Branco (gola)
            sapatos: '#2C2C2C',
            bandana: '#4169E1',
            olhos: '#1A1A1A'
        },
        acoes: [
            { nome: 'idle', frames: 4, tipo: 'parado' },
            { nome: 'kick_combo', frames: 8, tipo: 'ataque_combo' },
            { nome: 'fireball', frames: 6, tipo: 'jutsu' },
            { nome: 'shuriken_throw', frames: 5, tipo: 'arremesso' },
            { nome: 'kawarimi', frames: 4, tipo: 'especial' }
        ]
    },
    sakura: {
        nome: 'Sakura Haruno',
        cores: {
            pele: '#FFE4C4',
            cabelo: '#FFB6C1',      // Rosa claro
            roupa_principal: '#E91E63', // Rosa forte
            roupa_secundaria: '#FFFFFF', // Branco
            sapatos: '#333333',
            bandana: '#E91E63',
            olhos: '#4CAF50'
        },
        acoes: [
            { nome: 'idle', frames: 4, tipo: 'parado' },
            { nome: 'punch_combo', frames: 9, tipo: 'ataque_combo' },
            { nome: 'shannarou', frames: 5, tipo: 'ataque_forte' },
            { nome: 'heal_pose', frames: 4, tipo: 'cura' },
            { nome: 'kunai_throw', frames: 5, tipo: 'arremesso' }
        ]
    },
    iruka: {
        nome: 'Iruka Umino',
        cores: {
            pele: '#DEB887',
            cabelo: '#3E2723',      // Castanho escuro
            roupa_principal: '#5D4037', // Marrom
            roupa_secundaria: '#795548', // Marrom claro
            sapatos: '#2C2C2C',
            bandana: '#4169E1',
            olhos: '#3E2723',
            cicatriz: '#CC6666'
        },
        acoes: [
            { nome: 'idle', frames: 4, tipo: 'parado' },
            { nome: 'kunai_attack', frames: 6, tipo: 'ataque_combo' },
            { nome: 'shuriken_fan', frames: 5, tipo: 'arremesso' },
            { nome: 'seal_jutsu', frames: 6, tipo: 'jutsu' }
        ]
    },
    kakashi: {
        nome: 'Kakashi Hatake',
        cores: {
            pele: '#FFE0BD',
            cabelo: '#C0C0C0',      // Prateado
            roupa_principal: '#37474F', // Cinza escuro
            roupa_secundaria: '#263238', // Quase preto
            sapatos: '#1A1A1A',
            bandana: '#4169E1',     // Cobrindo olho esquerdo
            mascara: '#263238',
            olhos: '#1A1A1A',
            sharingan: '#FF0000'
        },
        acoes: [
            { nome: 'idle', frames: 4, tipo: 'parado' },
            { nome: 'raikiri_charge', frames: 6, tipo: 'carregar' },
            { nome: 'raikiri_dash', frames: 8, tipo: 'dash' },
            { nome: 'dog_summon', frames: 5, tipo: 'invocacao' },
            { nome: 'kamui', frames: 6, tipo: 'especial' }
        ]
    },
    mizuki: {
        nome: 'Mizuki',
        cores: {
            pele: '#D2B48C',
            cabelo: '#C0C0C0',      // Prateado
            roupa_principal: '#4E342E', // Marrom escuro
            roupa_secundaria: '#3E2723',
            sapatos: '#1A1A1A',
            bandana: '#4169E1',
            olhos: '#4A148C',       // Roxo (olhos malignos)
            fuma_shuriken: '#808080'
        },
        acoes: [
            { nome: 'idle', frames: 4, tipo: 'parado' },
            { nome: 'fuma_throw', frames: 6, tipo: 'arremesso' },
            { nome: 'poison_kunai', frames: 5, tipo: 'ataque_combo' },
            { nome: 'vanish', frames: 4, tipo: 'especial' }
        ]
    },
    zabuza: {
        nome: 'Zabuza Momochi',
        cores: {
            pele: '#C8A882',
            cabelo: '#1A1A1A',      // Preto
            roupa_principal: '#37474F', // Cinza escuro
            roupa_secundaria: '#263238',
            sapatos: '#1A1A1A',
            bandana: '#4169E1',     // Na testa, estilo Kiri
            mascara: '#E0E0E0',     // Máscara de Kiri
            olhos: '#1A1A1A',
            espada: '#B0BEC5'       // Kubikiribouchou
        },
        acoes: [
            { nome: 'idle', frames: 4, tipo: 'parado' },
            { nome: 'sword_slash', frames: 6, tipo: 'ataque_combo' },
            { nome: 'spin_attack', frames: 8, tipo: 'ataque_giratorio' },
            { nome: 'mist_vanish', frames: 5, tipo: 'especial' },
            { nome: 'water_dragon', frames: 8, tipo: 'jutsu' }
        ]
    }
};

// ============================================================================
// FUNÇÕES DE DESENHO PIXEL ART
// ============================================================================

/**
 * Desenha um pixel "grosso" (bloco de pixels para efeito retro)
 */
function drawPixel(ctx, x, y, color, size = 4) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), size, size);
}

/**
 * Desenha o corpo base de um personagem ninja
 */
function drawNinjaBody(ctx, x, y, cores, pose = 'idle', frameIndex = 0) {
    const s = 4; // Tamanho do pixel

    // Animação de respiração para idle
    let breathOffset = 0;
    if (pose === 'parado') {
        breathOffset = Math.sin(frameIndex * 0.5) * 2;
    }

    // Offset para animações de movimento
    let legOffset = 0;
    let armOffset = 0;
    if (pose === 'andar' || pose === 'correr') {
        legOffset = Math.sin(frameIndex * 1.2) * 8;
        armOffset = Math.cos(frameIndex * 1.2) * 6;
    }

    // Cabeça
    const headY = y + 8 + breathOffset;
    // Cabelo
    for (let i = -3; i <= 3; i++) {
        drawPixel(ctx, x + i * s, headY - s * 2, cores.cabelo, s);
        drawPixel(ctx, x + i * s, headY - s, cores.cabelo, s);
    }
    // Rosto
    for (let i = -2; i <= 2; i++) {
        for (let j = 0; j < 3; j++) {
            drawPixel(ctx, x + i * s, headY + j * s, cores.pele, s);
        }
    }
    // Olhos
    drawPixel(ctx, x - s, headY + s, cores.olhos, s);
    drawPixel(ctx, x + s, headY + s, cores.olhos, s);

    // Bandana (se tiver)
    if (cores.bandana) {
        for (let i = -3; i <= 3; i++) {
            drawPixel(ctx, x + i * s, headY - s, cores.bandana, s);
        }
        // Placa da bandana
        drawPixel(ctx, x, headY - s, '#C0C0C0', s);
    }

    // Tronco
    const torsoY = headY + s * 3;
    for (let i = -2; i <= 2; i++) {
        for (let j = 0; j < 4; j++) {
            drawPixel(ctx, x + i * s, torsoY + j * s, cores.roupa_principal, s);
        }
    }
    // Detalhe da roupa
    drawPixel(ctx, x, torsoY, cores.roupa_secundaria, s);
    drawPixel(ctx, x, torsoY + s, cores.roupa_secundaria, s);

    // Braços
    const armY = torsoY + s;
    // Braço esquerdo
    drawPixel(ctx, x - s * 3, armY + armOffset, cores.pele, s);
    drawPixel(ctx, x - s * 4, armY + s + armOffset, cores.pele, s);
    // Braço direito
    drawPixel(ctx, x + s * 3, armY - armOffset, cores.pele, s);
    drawPixel(ctx, x + s * 4, armY + s - armOffset, cores.pele, s);

    // Pernas
    const legY = torsoY + s * 4;
    // Perna esquerda
    drawPixel(ctx, x - s, legY, cores.roupa_secundaria, s);
    drawPixel(ctx, x - s, legY + s, cores.roupa_secundaria, s);
    drawPixel(ctx, x - s - legOffset/2, legY + s * 2, cores.sapatos, s);
    // Perna direita
    drawPixel(ctx, x + s, legY, cores.roupa_secundaria, s);
    drawPixel(ctx, x + s, legY + s, cores.roupa_secundaria, s);
    drawPixel(ctx, x + s + legOffset/2, legY + s * 2, cores.sapatos, s);
}

/**
 * Desenha efeitos específicos por tipo de ação
 */
function drawActionEffect(ctx, x, y, tipo, frameIndex, cores) {
    const s = 4;

    switch (tipo) {
        case 'ataque_combo':
            // Efeito de golpe - linhas de velocidade
            if (frameIndex >= 3 && frameIndex <= 6) {
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(x + s * 5, y + s * 4);
                ctx.lineTo(x + s * 10, y + s * 4);
                ctx.stroke();
                ctx.moveTo(x + s * 5, y + s * 6);
                ctx.lineTo(x + s * 9, y + s * 6);
                ctx.stroke();
            }
            break;

        case 'jutsu':
            // Efeito de chakra/fogo
            if (frameIndex >= 2) {
                const gradient = ctx.createRadialGradient(
                    x + s * 8, y + s * 5, 0,
                    x + s * 8, y + s * 5, s * 4
                );
                gradient.addColorStop(0, '#FFFF00');
                gradient.addColorStop(0.5, '#FF6600');
                gradient.addColorStop(1, 'rgba(255,0,0,0)');
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(x + s * 8, y + s * 5, s * 3 + frameIndex, 0, Math.PI * 2);
                ctx.fill();
            }
            break;

        case 'especial':
            // Efeito de teleporte/fumaça
            ctx.fillStyle = `rgba(200, 200, 200, ${0.8 - frameIndex * 0.15})`;
            ctx.beginPath();
            ctx.arc(x, y + s * 5, s * 5 + frameIndex * 2, 0, Math.PI * 2);
            ctx.fill();
            break;

        case 'dano':
            // Flash branco e recuo
            if (frameIndex === 1) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
                ctx.fillRect(x - s * 5, y, s * 10, s * 12);
            }
            break;

        case 'derrota':
            // Personagem caindo/deitado nos últimos frames
            if (frameIndex >= 2) {
                ctx.save();
                ctx.translate(x, y + s * 8);
                ctx.rotate(Math.PI / 2 * (frameIndex - 1));
                ctx.translate(-x, -(y + s * 8));
                ctx.restore();
            }
            break;

        case 'arremesso':
            // Projétil voando
            if (frameIndex >= 2) {
                ctx.fillStyle = '#808080';
                const projX = x + s * 5 + (frameIndex - 2) * s * 3;
                // Shuriken/Kunai shape
                ctx.beginPath();
                ctx.moveTo(projX, y + s * 4);
                ctx.lineTo(projX + s, y + s * 3);
                ctx.lineTo(projX + s * 2, y + s * 4);
                ctx.lineTo(projX + s, y + s * 5);
                ctx.closePath();
                ctx.fill();
            }
            break;

        case 'carregar':
            // Aura de chakra crescendo
            const auraSize = frameIndex * s;
            ctx.strokeStyle = cores.sharingan || '#00BFFF';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x, y + s * 5, s * 3 + auraSize, 0, Math.PI * 2);
            ctx.stroke();
            // Partículas
            for (let i = 0; i < frameIndex; i++) {
                const angle = (i / frameIndex) * Math.PI * 2;
                const px = x + Math.cos(angle) * (s * 4 + auraSize);
                const py = y + s * 5 + Math.sin(angle) * (s * 4 + auraSize);
                drawPixel(ctx, px, py, '#00FFFF', 2);
            }
            break;

        case 'dash':
            // Rastro de velocidade
            for (let i = 0; i < 3; i++) {
                ctx.fillStyle = `rgba(100, 200, 255, ${0.3 - i * 0.1})`;
                ctx.fillRect(x - s * (3 + i * 2), y + s * 2, s * 2, s * 8);
            }
            break;

        case 'invocacao':
            // Selo no chão
            ctx.strokeStyle = '#8B4513';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(x, y + s * 10, s * 6, s * 2, 0, 0, Math.PI * 2);
            ctx.stroke();
            // Fumaça subindo
            if (frameIndex >= 3) {
                ctx.fillStyle = 'rgba(200, 200, 200, 0.6)';
                ctx.beginPath();
                ctx.arc(x, y + s * 8 - (frameIndex - 3) * s * 2, s * 3, 0, Math.PI * 2);
                ctx.fill();
            }
            break;

        case 'ataque_giratorio':
            // Linhas circulares de ataque
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(x, y + s * 5, s * 6,
                frameIndex * 0.5,
                frameIndex * 0.5 + Math.PI);
            ctx.stroke();
            break;

        case 'cura':
            // Chakra verde de cura
            ctx.fillStyle = `rgba(0, 255, 100, ${0.3 + frameIndex * 0.1})`;
            ctx.beginPath();
            ctx.arc(x, y + s * 5, s * 4, 0, Math.PI * 2);
            ctx.fill();
            // Cruz de cura
            ctx.fillStyle = '#00FF00';
            ctx.fillRect(x - s/2, y + s * 3, s, s * 4);
            ctx.fillRect(x - s * 1.5, y + s * 4.5, s * 3, s);
            break;

        case 'ataque_forte':
            // Impacto grande
            if (frameIndex >= 2 && frameIndex <= 4) {
                ctx.strokeStyle = '#FF69B4';
                ctx.lineWidth = 3;
                const impactSize = (frameIndex - 1) * s * 2;
                ctx.beginPath();
                ctx.moveTo(x + s * 4, y + s * 4);
                ctx.lineTo(x + s * 4 + impactSize, y + s * 4 - impactSize/2);
                ctx.moveTo(x + s * 4, y + s * 4);
                ctx.lineTo(x + s * 4 + impactSize, y + s * 4 + impactSize/2);
                ctx.moveTo(x + s * 4, y + s * 4);
                ctx.lineTo(x + s * 4 + impactSize, y + s * 4);
                ctx.stroke();
            }
            break;
    }
}

/**
 * Desenha detalhes específicos do personagem
 */
function drawCharacterDetails(ctx, x, y, charId, cores, frameIndex) {
    const s = 4;

    switch (charId) {
        case 'naruto_base':
            // Bigode de raposa
            drawPixel(ctx, x - s, y + s * 3, '#333333', 2);
            drawPixel(ctx, x + s, y + s * 3, '#333333', 2);
            drawPixel(ctx, x - s * 1.5, y + s * 3.5, '#333333', 2);
            drawPixel(ctx, x + s * 1.5, y + s * 3.5, '#333333', 2);
            break;

        case 'kakashi':
            // Máscara cobrindo boca
            for (let i = -2; i <= 2; i++) {
                drawPixel(ctx, x + i * s, y + s * 3, cores.mascara, s);
                drawPixel(ctx, x + i * s, y + s * 4, cores.mascara, s);
            }
            // Bandana cobrindo olho esquerdo
            drawPixel(ctx, x - s, y + s * 1, cores.bandana, s);
            break;

        case 'zabuza':
            // Máscara de Kiri (faixa horizontal)
            for (let i = -3; i <= 3; i++) {
                drawPixel(ctx, x + i * s, y + s * 2, cores.mascara, s);
            }
            // Espada nas costas (quando idle)
            drawPixel(ctx, x + s * 3, y, cores.espada, s);
            drawPixel(ctx, x + s * 3, y + s, cores.espada, s);
            drawPixel(ctx, x + s * 3, y + s * 2, cores.espada, s);
            drawPixel(ctx, x + s * 3, y + s * 3, cores.espada, s);
            break;

        case 'iruka':
            // Cicatriz no nariz
            drawPixel(ctx, x, y + s * 2, cores.cicatriz, 2);
            break;

        case 'mizuki':
            // Fuma Shuriken nas costas
            ctx.fillStyle = cores.fuma_shuriken;
            ctx.beginPath();
            ctx.arc(x + s * 3, y + s * 2, s * 1.5, 0, Math.PI * 2);
            ctx.fill();
            break;

        case 'sakura':
            // Protetor de testa rosa
            for (let i = -2; i <= 2; i++) {
                drawPixel(ctx, x + i * s, y - s, cores.bandana, s);
            }
            break;
    }
}

// ============================================================================
// GERAÇÃO DAS SPRITESHEETS
// ============================================================================

/**
 * Gera uma spritesheet completa para um personagem
 */
function generateCharacterSpritesheet(charId, charData) {
    // Calcular tamanho total da spritesheet
    let totalFrames = 0;
    let maxFramesInAction = 0;
    charData.acoes.forEach(acao => {
        totalFrames += acao.frames;
        maxFramesInAction = Math.max(maxFramesInAction, acao.frames);
    });

    // Layout: cada ação em uma linha, frames lado a lado
    const numActions = charData.acoes.length;
    const sheetWidth = maxFramesInAction * SPRITE_SIZE;
    const sheetHeight = numActions * SPRITE_SIZE;

    // Criar canvas (Node.js usa 'canvas' package, browser usa nativo)
    let canvas, ctx;
    if (typeof document !== 'undefined') {
        // Browser
        canvas = document.createElement('canvas');
    } else {
        // Node.js
        const { createCanvas } = require('canvas');
        canvas = createCanvas(sheetWidth, sheetHeight);
    }
    canvas.width = sheetWidth;
    canvas.height = sheetHeight;
    ctx = canvas.getContext('2d');

    // Limpar com transparência
    ctx.clearRect(0, 0, sheetWidth, sheetHeight);

    // Desenhar cada ação
    charData.acoes.forEach((acao, actionIndex) => {
        const rowY = actionIndex * SPRITE_SIZE;

        for (let frame = 0; frame < acao.frames; frame++) {
            const frameX = frame * SPRITE_SIZE;

            // Centro do sprite dentro do frame
            const centerX = frameX + SPRITE_SIZE / 2;
            const centerY = rowY + SPRITE_SIZE / 2;

            // Desenhar personagem base
            drawNinjaBody(ctx, centerX, centerY - 10, charData.cores, acao.tipo, frame);

            // Detalhes específicos do personagem
            drawCharacterDetails(ctx, centerX, centerY - 10, charId, charData.cores, frame);

            // Efeitos da ação
            drawActionEffect(ctx, centerX, centerY - 10, acao.tipo, frame, charData.cores);

            // Debug: número do frame (opcional, comentar para produção)
            // ctx.fillStyle = 'white';
            // ctx.font = '10px monospace';
            // ctx.fillText(`${actionIndex}-${frame}`, frameX + 2, rowY + 12);
        }
    });

    return { canvas, width: sheetWidth, height: sheetHeight, acoes: charData.acoes };
}

/**
 * Salva a spritesheet (funciona em Node.js e Browser)
 */
async function saveSpritesheet(canvas, filename) {
    if (typeof document !== 'undefined') {
        // Browser: download automático
        const link = document.createElement('a');
        link.download = filename;
        link.href = canvas.toDataURL('image/png');
        link.click();
        console.log(`[Browser] Download iniciado: ${filename}`);
    } else {
        // Node.js: salvar arquivo
        const fs = require('fs');
        const buffer = canvas.toBuffer('image/png');
        fs.writeFileSync(filename, buffer);
        console.log(`[Node] Salvo: ${filename}`);
    }
}

/**
 * Gera o código JavaScript para atualizar o CHARACTERS_DATA
 */
function generateCharactersDataUpdate() {
    let code = '\n// ============================================================================\n';
    code += '// CAMINHOS DOS SPRITES GERADOS (adicione ao CHARACTERS_DATA)\n';
    code += '// ============================================================================\n\n';
    code += 'const SPRITE_PATHS = {\n';

    Object.entries(CHARACTERS).forEach(([charId, charData]) => {
        code += `    '${charId}': {\n`;
        code += `        spritesheet: 'assets/sprites/${charId}.png',\n`;
        code += `        frameSize: ${SPRITE_SIZE},\n`;
        code += `        acoes: {\n`;

        let frameOffset = 0;
        charData.acoes.forEach(acao => {
            code += `            '${acao.nome}': { startFrame: ${frameOffset}, frames: ${acao.frames} },\n`;
            frameOffset += acao.frames;
        });

        code += `        }\n`;
        code += `    },\n`;
    });

    code += '};\n\n';
    code += '// Para integrar ao CHARACTERS_DATA, adicione:\n';
    code += '// character.spritePath = SPRITE_PATHS[character.id].spritesheet;\n';
    code += '// character.animations = SPRITE_PATHS[character.id].acoes;\n';

    return code;
}

// ============================================================================
// FUNÇÃO PRINCIPAL
// ============================================================================

async function main() {
    console.log('=== Gerador de Sprites Placeholder - Naruto Clássico Chronicles ===\n');
    console.log(`Tamanho do sprite: ${SPRITE_SIZE}x${SPRITE_SIZE}px`);
    console.log(`Personagens: ${Object.keys(CHARACTERS).length}\n`);

    // Criar pasta de saída se não existir
    if (typeof document === 'undefined') {
        const fs = require('fs');
        const path = require('path');
        const outputDir = path.join(__dirname, 'assets', 'sprites');
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
            console.log(`Pasta criada: ${outputDir}\n`);
        }
    }

    // Gerar spritesheet para cada personagem
    for (const [charId, charData] of Object.entries(CHARACTERS)) {
        console.log(`Gerando: ${charData.nome} (${charId})`);

        const result = generateCharacterSpritesheet(charId, charData);
        const filename = typeof document !== 'undefined'
            ? `${charId}.png`
            : require('path').join(__dirname, 'assets', 'sprites', `${charId}.png`);

        await saveSpritesheet(result.canvas, filename);

        console.log(`  -> ${result.width}x${result.height}px, ${result.acoes.length} ações`);
    }

    // Gerar código de integração
    const integrationCode = generateCharactersDataUpdate();

    if (typeof document !== 'undefined') {
        // Browser: mostrar no console e criar blob para download
        console.log('\n=== CÓDIGO DE INTEGRAÇÃO ===');
        console.log(integrationCode);

        const blob = new Blob([integrationCode], { type: 'text/javascript' });
        const link = document.createElement('a');
        link.download = 'sprite_paths.js';
        link.href = URL.createObjectURL(blob);
        link.click();
    } else {
        // Node.js: salvar arquivo
        const fs = require('fs');
        const path = require('path');
        const outputPath = path.join(__dirname, 'assets', 'sprites', 'sprite_paths.js');
        fs.writeFileSync(outputPath, integrationCode);
        console.log(`\nCódigo de integração salvo: ${outputPath}`);
    }

    console.log('\n=== Concluído! ===');
    console.log('Os sprites são placeholders em pixel art estilo MUGEN.');
    console.log('Substitua pelas artes finais quando disponíveis.');
}

// Executar
main().catch(console.error);

// Exportar para uso em módulo
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CHARACTERS, generateCharacterSpritesheet, SPRITE_SIZE };
}