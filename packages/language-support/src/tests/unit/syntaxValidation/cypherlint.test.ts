import { spawn } from 'child_process';
import { join } from 'path';

const cliPath = join(
  __dirname,
  '../../../../dist/esm/syntaxValidation/cypherlint.mjs',
);

interface CliResult {
  stdout: string;
  stderr: string;
  code: number;
}

async function runCli(args: string[] = [], input?: string): Promise<CliResult> {
  return new Promise<CliResult>((resolve) => {
    const process = spawn('node', [cliPath, ...args]);
    let stdout = '';
    let stderr = '';

    process.stdout.on('data', (data: Buffer) => {
      stdout += data.toString('utf8');
    });

    process.stderr.on('data', (data: Buffer) => {
      stderr += data.toString('utf8');
    });

    if (input) {
      process.stdin.write(input);
      process.stdin.end();
    }

    process.on('close', (code) => {
      resolve({ stdout, stderr, code: code ?? 0 });
    });
  });
}

describe('CLI lint', () => {
  const testFilesDir = join(__dirname, 'cypherlint-test-files');

  test('should run on correct cypher in stdin', async () => {
    const result = await runCli([], 'MATCH(m) RETURN m');
    expect(result.code).toBe(0);
    expect(result.stdout).toBe('');
  });

  test('should run on incorrect cypher in stdin', async () => {
    const result = await runCli([], 'MATCH(m) RETURN n');
    expect(result.code).toBe(1);
    expect(result.stdout).toMatchInlineSnapshot(`
      "

      0 | MATCH(m) RETURN n
                          ^
      [0;31mError: [0mVariable \`n\` not defined
      "
    `);
  });

  test('should run on correct file', async () => {
    const filePath = join(testFilesDir, 'correct.cy');
    const result = await runCli([filePath]);
    expect(result.code).toBe(0);
    expect(result.stdout).toBe('');
  });

  test('should run on incorrect file', async () => {
    const filePath = join(testFilesDir, 'invalid.cy');
    const result = await runCli([filePath]);
    expect(result.code).toBe(1);
    expect(result.stdout).toMatchInlineSnapshot(`
      "

      0 | MATCH (n:Movie {title: invalidVar})
                                 ^
      [0;31mError: [0mVariable \`invalidVar\` not defined


      1 | CALL {
          ^
      [0;33mWarning: [0mCALL subquery without a variable scope clause is deprecated. Use CALL () { ... }


      4 | RETURN m, anotherInvalid;
                 ^
      [0;31mError: [0mVariable \`m\` not defined


      4 | RETURN m, anotherInvalid;
                    ^
      [0;31mError: [0mVariable \`anotherInvalid\` not defined
      "
    `);
  });

  test('should run on directory', async () => {
    const filePath = join(testFilesDir, 'nested');
    const result = await runCli([filePath]);
    expect(result.code).toBe(1);
    expect(result.stdout).toMatchInlineSnapshot(`
      "

      1 | RETURN n
                 ^
      [0;31mError: [0mVariable \`n\` not defined
      "
    `);
  });
});
