import { describe, expect, it } from 'vitest';
import { formatChmod, parseChmod } from '../../src/tools/chmod';

describe('parseChmod', () => {
  it('converts common octal modes to symbolic form', () => {
    expect(parseChmod('755')).toEqual({ octal: '0755', symbolic: 'rwxr-xr-x', special: 'none', command: 'chmod 755 file' });
    expect(parseChmod('644')).toEqual({ octal: '0644', symbolic: 'rw-r--r--', special: 'none', command: 'chmod 644 file' });
    expect(parseChmod('0755')).toMatchObject({ octal: '0755', symbolic: 'rwxr-xr-x' });
    expect(parseChmod('600')).toMatchObject({ symbolic: 'rw-------' });
    expect(parseChmod('777')).toMatchObject({ symbolic: 'rwxrwxrwx' });
    expect(parseChmod('000')).toMatchObject({ octal: '0000', symbolic: '---------' });
  });

  it('handles setuid, setgid and sticky bits', () => {
    expect(parseChmod('4755')).toMatchObject({ octal: '4755', symbolic: 'rwsr-xr-x', special: 'setuid' });
    expect(parseChmod('2755')).toMatchObject({ symbolic: 'rwxr-sr-x', special: 'setgid' });
    expect(parseChmod('1777')).toMatchObject({ symbolic: 'rwxrwxrwt', special: 'sticky' });
    expect(parseChmod('4644')).toMatchObject({ symbolic: 'rwSr--r--', special: 'setuid' });
    expect(parseChmod('2644')).toMatchObject({ symbolic: 'rw-r-Sr--', special: 'setgid' });
    expect(parseChmod('1666')).toMatchObject({ symbolic: 'rw-rw-rwT', special: 'sticky' });
    expect(parseChmod('6755')).toMatchObject({ symbolic: 'rwsr-sr-x', special: 'setuid, setgid' });
  });

  it('converts symbolic modes to octal', () => {
    expect(parseChmod('rwxr-xr-x')).toMatchObject({ octal: '0755', symbolic: 'rwxr-xr-x' });
    expect(parseChmod('-rw-r--r--')).toMatchObject({ octal: '0644' });
    expect(parseChmod('rwsr-xr-x')).toMatchObject({ octal: '4755', special: 'setuid' });
    expect(parseChmod('rwxrwxrwt')).toMatchObject({ octal: '1777', special: 'sticky' });
    expect(parseChmod('rw-r-Sr--')).toMatchObject({ octal: '2644', special: 'setgid' });
    expect(parseChmod('---------')).toMatchObject({ octal: '0000' });
  });

  it('rejects empty and invalid modes', () => {
    expect(() => parseChmod('')).toThrow(/Input is empty/);
    expect(() => parseChmod('888')).toThrow(/Invalid octal mode/);
    expect(() => parseChmod('75')).toThrow(/Invalid octal mode/);
    expect(() => parseChmod('rwxr-xr')).toThrow(/Invalid symbolic mode/);
    expect(() => parseChmod('rwxq-xr-x')).toThrow(/Invalid symbolic mode/);
  });

  it('formats the result for plain text output', () => {
    expect(formatChmod(parseChmod('755'))).toBe('Octal: 0755\nSymbolic: rwxr-xr-x\nSpecial bits: none\nCommand: chmod 755 file');
  });
});
