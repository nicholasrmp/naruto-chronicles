// node --test tools/testes/sons.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { Save } from '../../src/meta/Save.js';
import { tocarSom, somJutsu, somAtaque, somAcerto, sonsDoGolpe, grito } from '../../src/core/Sons.js';

const pacote = JSON.parse(readFileSync(new URL('../../data/audio/sons.json', import.meta.url)));

function cena() {
  const chamadas = [];
  return {
    chamadas, events: new EventEmitter(), time: { now: 1000 },
    cameras: { main: { scrollX: 0, width: 640 } },
    cache: { json: { get: () => pacote }, audio: { exists: (key) => !!pacote.audios[key] } },
    sound: { play: (key, config) => { chamadas.push({ key, config }); return true; } },
  };
}

test('todos os grupos e perfis apontam para arquivos presentes', () => {
  for (const arquivo of Object.values(pacote.audios)) assert.ok(existsSync(new URL('../../' + arquivo, import.meta.url)), arquivo);
  for (const lista of Object.values(pacote.grupos)) for (const nome of lista) assert.ok(pacote.audios['som:' + nome], nome);
  for (const perfil of Object.values(pacote.perfisGolpes)) {
    for (const som of Object.values(perfil).filter(Boolean)) assert.ok(pacote.grupos[typeof som === 'string' ? som : som.grupo]);
  }
  for (const [padrao, perfil] of pacote.regrasGolpes) {
    assert.ok(!/[\x00-\x1f]/.test(padrao), padrao);
    assert.ok(pacote.perfisGolpes[perfil], perfil);
  }
});

test('tecnicas reconhecidas e alcance raio nao confundido com eletricidade', () => {
  const s = cena();
  for (const [nome, perfil] of [
    ['Rasengan', 'rasengan_especifico'], ['Chidori', 'chidori'], ['Raikiri', 'chidori'], ['Katon: Gōkakyū', 'fogo'],
    ['Suiton: Suiryūdan', 'agua'], ['Kage Bunshin', 'shadowclone'], ['Sabaku Sōsō', 'areia'],
    ['Vibração Subterrânea', 'sonoro'], ['Senbons Sonoros', 'sinos'], ['Ilusão de Pétalas', 'genjutsu'],
    ['Joelhada', 'fisico'], ['SHANNARŌ!', 'fisico'], ['Kunais em leque', 'arremesso'], ['Prisão Sonora', 'sinos'],
  ]) assert.equal(sonsDoGolpe(s, { nome, raio: 300 }), pacote.perfisGolpes[perfil], nome);
  assert.equal(sonsDoGolpe(s, { nome: 'Soco', raio: 100, anim: 'agarrar_golpe' }), pacote.perfisGolpes.fisico);
});

test('preparo, ataque e contato usam fases distintas', () => {
  const s = cena(), L = { scene: s, x: 100 };
  const g = { dano: 30, sons: pacote.perfisGolpes.rasengan_especifico };
  somJutsu(L, g); somAtaque(L, g); somAcerto(L, g, false, false);
  assert.equal(s.chamadas[0].key, 'som:repo_rasengan_carga');
  assert.equal(s.chamadas[1].key, 'som:repo_rasengan');
  assert.equal(s.chamadas[2].key, 'som:repo_rasengan_hit');
});

test('golpe fisico so toca impacto ao acertar e distingue a defesa', () => {
  const s = cena(), L = { scene: s, x: 100 }, g = { dano: 20, sons: pacote.perfisGolpes.fisico };
  somAtaque(L, g);
  assert.equal(s.chamadas[0].key, 'som:repo_swish');
  somAcerto(L, g, true, false);
  assert.equal(s.chamadas[1].key, 'som:repo_lamina');
  somAcerto(L, g, false, true);
  assert.match(s.chamadas[2].key, /^som:repo_(impacto_forte|pesado)$/);
  somAcerto(L, g, false, false);
  assert.equal(s.chamadas[3].key, 'som:repo_punch');
});

test('sons desligados, status puro e personagens sem voz respeitados', () => {
  const s = cena(), L = { scene: s, x: 100, id: 'boneco_treino' }, g = { sons: false, dano: 50, secretoId: 'teste' };
  somJutsu(L, g); somAtaque(L, g); somAcerto(L, g, true, false); grito(L);
  somAcerto(L, { dano: 0, soStatus: true }, false, false);
  assert.equal(s.chamadas.length, 0);
});

test('volume zero, audio bloqueado e sons fora da camera nao reproduzem', () => {
  const s = cena(), antes = Save.opcoes.volumeEfeitos;
  try {
    Save.opcoes.volumeEfeitos = 0;
    assert.equal(tocarSom(s, 'corte'), false);
    Save.opcoes.volumeEfeitos = 0.5;
    s.sound.locked = true;
    assert.equal(tocarSom(s, 'corte'), false);
    s.sound.locked = false;
    assert.equal(tocarSom(s, 'corte', { x: 2000 }), false);
    assert.equal(tocarSom(s, 'corte', { volume: 0.6 }), true);
    assert.equal(s.chamadas[0].config.volume, 0.3);
  } finally { Save.opcoes.volumeEfeitos = antes; }
});

test('intervalos reiniciam ao trocar a fase e cenas nao bloqueiam umas as outras', () => {
  const s = cena(), outra = cena();
  assert.equal(tocarSom(s, 'corte'), true);
  assert.equal(tocarSom(s, 'corte'), false);
  assert.equal(tocarSom(outra, 'corte'), true);
  s.events.emit('shutdown');
  assert.equal(tocarSom(s, 'corte'), true);
});

test('falha de reproducao nao consome intervalo e ausencia de um arquivo admite variantes', () => {
  const s = cena();
  s.sound.play = () => false;
  assert.equal(tocarSom(s, 'golpe_forte'), false);
  s.sound.play = (key) => { s.chamadas.push(key); return true; };
  s.cache.audio.exists = (key) => key === 'som:repo_pesado';
  assert.equal(tocarSom(s, 'golpe_forte'), true);
  assert.equal(s.chamadas[0], 'som:repo_pesado');
});

test('audio nao consome o RNG da simulacao, inclusive dentro do sound manager', () => {
  const s = cena(), original = Math.random;
  let sorteiosDaLuta = 0;
  Math.random = () => { sorteiosDaLuta++; return 0.5; };
  s.sound.play = () => { Math.random(); return true; };
  try {
    tocarSom(s, 'corte');
    grito({ scene: s, x: 100, id: 'naruto' });
    assert.equal(sorteiosDaLuta, 0);
    Math.random();
    assert.equal(sorteiosDaLuta, 1);
  } finally { Math.random = original; }
});

test('limite de polifonia evita empilhar efeitos em grupos grandes', () => {
  const s = cena();
  s.sound.getAllPlaying = () => Array.from({ length: 16 }, () => ({ key: 'som:corte1' }));
  assert.equal(tocarSom(s, 'corte'), false);
  assert.equal(s.chamadas.length, 0);
});

test('novos ninjas usam o perfil da sua tecnica; vento comum nao vira Rasenshuriken', () => {
  const s = cena();
  for (const [id, nome, perfil] of [
    ['neji','Palmas em Sequência','hyuga'], ['hinata','Jūken: Palma Dupla','hyuga'],
    ['shino','Enxame Kikaichū','insetos'], ['kankuro','Agulhas da Boca','marionete'],
    ['shikamaru','Kagemane no Jutsu','sombra'], ['choji','Nikudan Sensha','akimichi'],
    ['kabuto','Cortes de Bisturi','medico'], ['jiraiya','Katon: Endan','fogo'],
    ['kisame','Suiton: Suikōdan no Jutsu','agua'], ['tsunade','Kuchiyose: Katsuyu','summon'],
    ['jirobo','Doton: Domo','terra'], ['kidomaru','Kumo Shibari','teia'],
    ['sakon','Tarenken','pesado'], ['tayuya','Melodia Demoníaca','flauta'],
    ['kimimaro','Teshi Sendan','ossos'], ['zaku','Zankūha','vento'],
    ['haku','Estocada de senbon','arma'], ['haku','Hyōton: Tsubame Fubuki','gelo'],
  ]) assert.equal(sonsDoGolpe(s,{nome},id),pacote.perfisGolpes[perfil],id+' '+nome);
});

test('vozes respeitam identidade, evento e ausencia de gravacao propria', () => {
  const s = cena(), l = {scene:s,x:100,id:'sakura'};
  grito(l); assert.match(s.chamadas[0].key,/^som:voz_sakura_[01]$/);
  assert.equal(s.chamadas[0].config.detune,0);
  grito(l,1,.4,'dano'); assert.equal(s.chamadas[1].key,'som:voz_sakura_2');
  grito({ ...l, id:'tsunade' }); assert.equal(s.chamadas.length,2);
});

test('todas as regras por personagem e vozes apontam para grupos validos', () => {
  const elenco=JSON.parse(readFileSync(new URL('../../data/roster.json',import.meta.url))).personagens;
  for(const {id} of elenco) assert.ok(pacote.personagens[id],id);
  for(const [id,d] of Object.entries(pacote.personagens)) for(const [r,p] of d.regrasGolpes){
    assert.ok(pacote.perfisGolpes[p],id+' '+p); assert.ok(!/[\x00-\x1f]/.test(r),id); new RegExp(r);
  }
  for(const d of Object.values(pacote.vozes)) for(const g of Object.values(d)) assert.ok(pacote.grupos[g]?.length,g);
});

test('todos os sons ativos tem procedencia, hash correto e cabecalho OGG', () => {
  const fontes=JSON.parse(readFileSync(new URL('../../data/audio/fontes.json',import.meta.url)));
  for(const [key,file] of Object.entries(pacote.audios)){
    const f=fontes.arquivos.find(f=>'som:'+f.key===key);
    assert.ok(f,key); assert.equal(f.local,file);
    const b=readFileSync(new URL('../../'+file,import.meta.url));
    assert.equal(b.subarray(0,4).toString(),'OggS',file);
    assert.equal(createHash('sha256').update(b).digest('hex'),f.sha256,file);
  }
});

test('fases ativas e mapas futuros existentes possuem trilha local valida', () => {
  const ids=JSON.parse(readFileSync(new URL('../../data/stages/index.json',import.meta.url))).fases;
  for(const id of [...ids,'_futuro/tanzaku','_futuro/vale_do_fim']){
    const d=JSON.parse(readFileSync(new URL('../../data/stages/'+id+'.json',import.meta.url)));
    assert.ok(d.musica,id); assert.ok(existsSync(new URL('../../'+d.musica,import.meta.url)),id);
  }
});
