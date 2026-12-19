#!/usr/bin/env python3
"""Local, non-network continuity assistant. Does not authorize development."""
import argparse
from datetime import datetime, timezone
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
REQUIRED = [
    'AGENTS.md', 'PROJECT_STATE.md', 'HANDOFF.md', 'TASKS.md', 'DECISIONS.md',
    'TEST_RESULTS.md', 'BUGS.md', 'CHECKPOINT.md', '09_AGENT_CONTINUITY_REHBERI.md',
    '10_SESSION_PROMPTLARI.md', '00_TAKIM_PLANI.md', '01_HEMID_DEVELOPER_PROMPT.md',
    '02_SADIHH_QA_PROMPT.md', '03_NURAN_SECURITY_SUPERVISOR_PROMPT.md',
    '04_ALPER_DEVOPS_PROMPT.md', '05_HEMID_ASAMA_PROMPTLARI.md',
    '06_SADIHH_QA_OPERASYON_REHBERI.md', '07_NURAN_SECURITY_SUPERVISOR_OPERASYON_REHBERI.md',
    '08_ALPER_DEVOPS_OPERASYON_REHBERI.md', 'beyza-developer/SKILL.md',
    '.agents/skills/beyza-developer/SKILL.md', '.agents/skills/beyza-continuity/SKILL.md',
    '11_TASARIM_GIRDILERI.md','12_DEMO_AKISI.md',
    '13_ORTAK_SOZLESME.md','14_KOORDINASYON.md','15_URUN_TAMAMLAMA.md',
] + ['beyza-developer/references/' + f for f in [
    'PRODUCT_R9.md', 'DESIGN_R9.md', 'IMPLEMENTATION_R9.md',
    'AI_R9.md', 'ACCEPTANCE_R9.md', 'COMPLETENESS_R9.md','LEARNING_R9.md','RESOURCES_R9.md','MENTOR_R9.md']]

def fields(text, keys):
    result = {}
    for key in keys:
        matches = re.findall(r'^' + re.escape(key) + r':[ \t]*([^\n]+)$', text, re.M)
        if len(matches) != 1 or not matches[0].strip():
            raise ValueError(f'Missing/duplicate field: {key}')
        result[key] = matches[0].strip()
    return result


ROLES = ('Hemid', 'Sadihh', 'Nuran', 'Alper')


def incomplete(value):
    return value.strip().upper() in {'','—','-','NONE','UNKNOWN','TBD','NOT_SET','NOT SET','N/A','TODO','NOT RUN'}


def records(text, prefix):
    rows = {}
    for line in text.splitlines():
        if not re.match(r'^\|\s*'+prefix,line):
            continue
        row = [v.strip() for v in line.strip().strip('|').split('|')]
        if len(row) != 5 or row[0] in rows or not re.fullmatch(prefix+r'[0-9]+',row[0]):
            raise ValueError(f'Bad or duplicate record: {row[0]}')
        rows[row[0]]=row[1:]
    return rows


def product(root, run):
    base = root/'work'/'Hemid'
    def read(name):
        path = base/name
        if not path.is_file() or any(p.is_symlink() for p in (path,base,base.parent)):
            raise ValueError(f'Missing/linked local file: {name}')
        return path.read_text(encoding='utf-8')
    delivery = fields(read('DELIVERY.md'),['Role','Run','Revision'])
    body = read('PRODUCT_CHECKS.md')
    state = fields(body,['Run','Revision','Inventory','Open required'])
    if delivery['Role'] != 'Hemid' or delivery['Run'] != run or state['Run'] != run:
        raise ValueError('Wrong developer or run')
    if incomplete(state['Revision']) or delivery['Revision'] != state['Revision']:
        raise ValueError('Missing or mismatched product revision')
    if state['Inventory'] != 'work/Hemid/INVENTORY.md' or state['Open required'] != '0':
        raise ValueError('Missing inventory reference or unresolved required work')
    ui = records(read('INVENTORY.md'),'UI')
    if not {f'UI{i:02}' for i in range(1,23) if i != 17}.issubset(ui):
        raise ValueError('Incomplete UI inventory')
    for key, row in ui.items():
        if any(incomplete(v) for v in row):
            raise ValueError(f'{key}: missing screen, recovery or evidence')
    cases = records(body,'AT')
    if set(cases) != {f'AT{i}' for i in range(37,85) if i != 69}:
        raise ValueError('Expected developer evidence AT37–AT84 except AT69')
    for key, row in cases.items():
        if row[1] != 'PASS' or any(incomplete(v) for v in row):
            raise ValueError(f'{key}: missing local PASS, observed result or evidence')
    for key, row in records(body,'GAP-').items():
        if row[2] not in ('FIXED','LATER') or any(incomplete(v) for v in row[:2]):
            raise ValueError(f'{key}: open or incomplete finding')
        if row[2] == 'FIXED' and incomplete(row[3]):
            raise ValueError(f'{key}: retest evidence missing')


def check_ready(root, run):
    """Structural check only. Does not open coordination or grant approval."""
    if not re.fullmatch(r'[A-Za-z0-9._-]{3,80}',run) or run in {'NONE','NOT_SET'}:
        raise ValueError('Invalid run ID')
    errors = []
    for role in ROLES:
        path = root / 'work' / role / 'DELIVERY.md'
        try:
            if any(p.is_symlink() for p in (path, path.parent, path.parent.parent)) or not path.is_file():
                raise ValueError('missing or linked delivery')
            body = path.read_text(encoding='utf-8')
            record = fields(body, ['Role','Run','Status','Revision','Evidence'])
            if record['Role'] != role or record['Run'] != run:
                raise ValueError('role or run mismatch')
            if record['Status'] != 'READY':
                raise ValueError('not READY')
            for key in ('Evidence','Revision'):
                if record[key].upper() in {'NONE','TBD','NOT_SET','N/A','—','-','TODO','NOT SET'}:
                    raise ValueError(key + ' missing')
            if role == 'Hemid':
                product(root, run)
            checks = re.findall(r'^- \[([^\]]*)\][ \t]+\S.*$', body, re.M)
            if len(checks) != 4 or any(x.lower() != 'x' for x in checks):
                raise ValueError('four completed tasks required')
        except (ValueError, OSError) as exc:
            errors.append(f'{role}: {exc}')
    if errors:
        raise ValueError('CLOSED | ' + ' | '.join(errors))


def validate(root):
    for path in REQUIRED:
        p = root / path
        if not p.is_file() or p.is_symlink() or not p.stat().st_size:
            raise ValueError(f'Missing/empty/linked file: {path}')
    state = fields((root/'PROJECT_STATE.md').read_text(encoding='utf-8'), [
        'Run','Coordination','Phase','Gate 0','Checkpoint','Active owner','Active task','Next task',
        'Writer state','Feature freeze','Last accepted build','Updated UTC'])
    hand = fields((root/'HANDOFF.md').read_text(encoding='utf-8'), ['Phase','Next task','Outgoing owner','Handoff status'])
    if state['Coordination'] not in {'OPEN','CLOSED'}:
        raise ValueError('Invalid coordination state')
    if state['Coordination'] == 'OPEN':
        check_ready(root, state['Run'])
        if state['Gate 0'] != 'VERIFIED' or state['Phase'] not in {'FREEZE','RELEASED'}:
            raise ValueError('OPEN requires verified gate and FREEZE/RELEASED')
    if state['Phase'] not in {'PLANNING','DEVELOPMENT','FREEZE','RELEASED','PAUSED'}:
        raise ValueError('Invalid Phase')
    if state['Gate 0'] not in {'NOT_VERIFIED','VERIFIED','DENIED'}:
        raise ValueError('Invalid Gate 0')
    if state['Phase'] in {'DEVELOPMENT','FREEZE','RELEASED'} and state['Gate 0'] != 'VERIFIED':
        raise ValueError('Development/freeze/release requires recorded Gate 0 verification')
    if state['Phase'] != hand['Phase'] or state['Next task'] != hand['Next task']:
        raise ValueError('PROJECT_STATE / HANDOFF phase or next task mismatch')
    if state['Active owner'] not in {'NONE','Hemid','Alper','Sadihh','Nuran'}:
        raise ValueError('Invalid Active owner')
    if state['Writer state'] not in {'IDLE','ACTIVE','HANDOFF_PENDING'}:
        raise ValueError('Invalid Writer state')
    if state['Writer state'] == 'ACTIVE' and state['Active owner'] == 'NONE':
        raise ValueError('Active writer must have an owner')
    text = (root/'TEST_RESULTS.md').read_text(encoding='utf-8')
    found = {}
    for line in text.splitlines():
        if not re.match(r'^\|\s*AT\d+\s*\|',line):
            continue
        cols = [x.strip() for x in line.strip().strip('|').split('|')]
        if len(cols) != 5 or cols[0] in found:
            raise ValueError('Duplicate/malformed AT row')
        ident, status, build, actor, evidence = cols
        if status not in {'PASS','FAIL','NOT RUN','N/A'}:
            raise ValueError(f'Invalid test status: {ident}')
        if status in {'PASS','FAIL'} and any(x in {'','—','-','NONE','NOT SET'} for x in (build,actor,evidence)):
            raise ValueError(f'{ident}: actual build, actor and evidence required')
        if status == 'N/A' and evidence in {'','—','-','NONE','NOT SET'}:
            raise ValueError(f'{ident}: N/A requires scope justification and approval')
        found[ident] = status
    if set(found) != {f'AT{i:02}' for i in range(1,85)}:
        raise ValueError('AT01–AT84 table incomplete or unexpected IDs')
    definitions = (root/'beyza-developer/references/ACCEPTANCE_R9.md').read_text(encoding='utf-8')
    ids = re.findall(r'^\|\s*(AT[0-9]+)\s*\|',definitions,re.M)
    if sorted(ids) != sorted(found):
        raise ValueError('R9 acceptance definitions do not match the results table')
    return state


def git(root, *args, allow_fail=False):
    try:
        p = subprocess.run(['git','--no-optional-locks','-C',str(root),*args], capture_output=True, text=True, encoding='utf-8',errors='replace',timeout=15,check=False)
    except (OSError, subprocess.TimeoutExpired) as e:
        raise ValueError('Git unavailable or timed out') from e
    if p.returncode:
        if allow_fail:
            return None
        raise ValueError(f'Git {args[0]} failed; inspect local repo')
    return p.stdout.rstrip('\n')


def snapshot(root):
    top = git(root,'rev-parse','--show-toplevel')
    if Path(top).resolve() != root.resolve():
        raise ValueError('Package must be placed at Git repository root')
    branch = git(root,'symbolic-ref','--quiet','--short','HEAD',allow_fail=True) or 'DETACHED'
    head = git(root,'rev-parse','--verify','HEAD',allow_fail=True) or 'UNBORN'
    changes = git(root,'status','--porcelain=v1','--untracked-files=all') or '(clean)'
    recent = git(root,'log','-5','--format=%h',allow_fail=True) or '(none)'
    # Output status and hashes only, not remote URLs, commit messages or file contents.
    return ('# CHECKPOINT — mechanical Git snapshot\n\n'
            f'UTC: {datetime.now(timezone.utc).isoformat(timespec="seconds")}\n'
            f'Branch: {branch}\nBase HEAD (before checkpoint commit): {head}\n'
            'This snapshot is not approval, test evidence or transfer proof.\n'
            'Review filenames for sensitive data before committing.\n\n'
            '## Working tree / index (before snapshot write)\n```text\n'+changes+'\n```\n\n'
            '## Recent commit hashes\n```text\n'+recent+'\n```\n')


def write_snapshot(root, content):
    dest = root/'CHECKPOINT.md'
    if dest.is_symlink():
        raise ValueError('CHECKPOINT.md must not be a symlink')
    tmp = None
    try:
        with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', newline='\n', dir=root, prefix='.checkpoint-', delete=False) as f:
            tmp = Path(f.name)
            f.write(content)
        os.replace(tmp,dest)
    finally:
        if tmp is not None and tmp.exists():
            tmp.unlink()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command',required=True)
    sub.add_parser('check')
    sub.add_parser('status')
    sub.add_parser('product',help='Read-only developer evidence check, not application testing.')
    sub.add_parser('ready',help='Check four completed local deliveries. Read-only.')
    snap = sub.add_parser('snapshot')
    snap.add_argument('--write',action='store_true',help='Update CHECKPOINT.md only; requires OPEN, verified gate and FREEZE')
    args = parser.parse_args()
    try:
        if args.command == 'product':
            run = fields((ROOT/'PROJECT_STATE.md').read_text(encoding='utf-8'),['Run'])['Run']
            product(ROOT, run)
            print('Product evidence format OK. No product tests executed or QA approval granted.')
        elif args.command == 'ready':
            state = validate(ROOT)
            check_ready(ROOT, state['Run'])
            print('4/4 | Records complete. Nuran must verify actual outputs. No automatic opening or release.')
        elif args.command == 'check':
            state = validate(ROOT)
            print(f"OK: required files, state/handoff and AT table format. Phase={state['Phase']}; Gate 0={state['Gate 0']}. Not authorization or acceptance evidence.")
        else:
            if args.command == 'snapshot' and args.write:
                state = validate(ROOT)
                if state['Coordination'] != 'OPEN' or state['Phase'] != 'FREEZE' or state['Gate 0'] != 'VERIFIED':
                    raise ValueError('Snapshot write blocked: OPEN, verified Gate 0 and FREEZE required. Actual human permission still mandatory.')
                content = snapshot(ROOT)
                write_snapshot(ROOT,content)
                print('CHECKPOINT.md updated; nothing staged, committed or pushed.')
            else:
                print(snapshot(ROOT),end='')
        return 0
    except (ValueError,OSError,UnicodeError) as e:
        print(f'ERROR: {e}',file=sys.stderr)
        return 1

if __name__ == '__main__':
    sys.exit(main())

