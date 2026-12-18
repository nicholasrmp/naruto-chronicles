#!/usr/bin/env python3
"""
Extrator de arquivos WAV embutidos em arquivos .dat do NTSD / Little Fighter 2.

Uso:
    python tools/scripts/extrair_sons_ntsd.py <caminho_dat_ou_pasta> [--saida <pasta>]

O script procura por headers WAV (RIFF....WAVE) dentro de arquivos .dat binarios
e extrai cada WAV encontrado como arquivo separado.

Baseado no formato do engine LF2 onde sons sao embutidos nos .dat de personagem.
"""

import os
import sys
import struct
import argparse
from pathlib import Path


def find_wav_files(data):
    """Encontra todos os WAVs embutidos nos dados binarios."""
    results = []
    search_start = 0
    
    while True:
        riff_pos = data.find(b'RIFF', search_start)
        if riff_pos == -1:
            break
        
        if riff_pos + 12 > len(data):
            break
            
        wave_marker = data[riff_pos + 8:riff_pos + 12]
        if wave_marker != b'WAVE':
            search_start = riff_pos + 4
            continue
        
        riff_size = struct.unpack_from('<I', data, riff_pos + 4)[0]
        wav_total_size = 8 + riff_size
        
        if wav_total_size > len(data) - riff_pos:
            search_start = riff_pos + 4
            continue
        
        if riff_pos + 16 <= len(data):
            fmt_check = data[riff_pos + 12:riff_pos + 16]
            if fmt_check == b'fmt ':
                results.append((riff_pos, wav_total_size))
        
        search_start = riff_pos + wav_total_size
    
    return results


def extract_wavs_from_file(filepath, output_dir, prefix=""):
    """Extrai WAVs de um unico arquivo .dat."""
    try:
        with open(filepath, 'rb') as f:
            data = f.read()
    except Exception as e:
        print(f"  Erro ao ler {filepath}: {e}")
        return 0
    
    wavs = find_wav_files(data)
    if not wavs:
        return 0
    
    basename = Path(filepath).stem
    extracted = 0
    
    for i, (offset, size) in enumerate(wavs):
        wav_data = data[offset:offset + size]
        
        if len(wavs) == 1:
            out_name = f"{prefix}{basename}.wav"
        else:
            out_name = f"{prefix}{basename}_{i:02d}.wav"
        
        out_path = os.path.join(output_dir, out_name)
        
        with open(out_path, 'wb') as f:
            f.write(wav_data)
        
        size_kb = size / 1024
        print(f"  OK {out_name} ({size_kb:.1f} KB, offset {offset})")
        extracted += 1
    
    return extracted


def main():
    parser = argparse.ArgumentParser(
        description='Extrai arquivos WAV embutidos em .dat do NTSD/LF2'
    )
    parser.add_argument('input_path', help='Arquivo .dat ou pasta contendo .dat files')
    parser.add_argument('--saida', '-o', default=None, help='Pasta de saida')
    parser.add_argument('--prefixo', '-p', default='', help='Prefixo para nomes')
    parser.add_argument('--recursivo', '-r', action='store_true', help='Buscar recursivamente')
    
    args = parser.parse_args()
    input_path = Path(args.input_path)
    
    if not input_path.exists():
        print(f"Erro: caminho nao existe: {input_path}")
        sys.exit(1)
    
    if args.saida:
        output_dir = args.saida
    elif input_path.is_file():
        output_dir = str(input_path.parent / "sons_extraidos")
    else:
        output_dir = str(input_path / "sons_extraidos")
    
    os.makedirs(output_dir, exist_ok=True)
    
    dat_files = []
    if input_path.is_file():
        dat_files.append(str(input_path))
    else:
        pattern = '**/*.dat' if args.recursivo else '*.dat'
        dat_files = [str(p) for p in input_path.glob(pattern)]
    
    if not dat_files:
        print("Nenhum arquivo .dat encontrado.")
        sys.exit(0)
    
    print(f"Buscando WAVs em {len(dat_files)} arquivo(s)...")
    print(f"Pasta de saida: {output_dir}")
    print()
    
    total_extracted = 0
    files_with_wavs = 0
    
    for dat_file in sorted(dat_files):
        result = extract_wavs_from_file(dat_file, output_dir, args.prefixo)
        if result > 0:
            total_extracted += result
            files_with_wavs += 1
    
    print()
    print("=== Resultado ===")
    print(f"Arquivos .dat processados: {len(dat_files)}")
    print(f"Arquivos com WAVs: {files_with_wavs}")
    print(f"WAVs extraidos: {total_extracted}")
    print(f"Pasta de saida: {output_dir}")


if __name__ == '__main__':
    main()