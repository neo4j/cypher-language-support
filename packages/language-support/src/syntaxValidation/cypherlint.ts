#!/usr/bin/env node
// oxlint-disable no-console

import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import type { SyntaxDiagnostic } from './syntaxValidation.js';
import { lintCypherQuery } from './syntaxValidation.js';
import { DiagnosticSeverity } from 'vscode-languageserver-types';

const CYPHER_FILE_EXTENSIONS = ['.cy', '.cyp', '.cypher', '.cql'];

interface ParsedArgs {
  inputPath?: string;
}

const ANSI_RESET = '\u001b[0m';

enum ANSI_COLOR {
  black = '\u001b[0;30m',
  red = '\u001b[0;31m',
  green = '\u001b[0;32m',
  yellow = '\u001b[0;33m',
  blue = '\u001b[0;34m',
  purple = '\u001b[0;35m',
  cyan = '\u001b[0;36m',
  white = '\u001b[0;37m',
}

function main() {
  const { inputPath } = parseArgs(process.argv.slice(2));

  try {
    if (inputPath) {
      const stats = statSync(inputPath);
      if (stats.isDirectory()) {
        const success = processDirectory(inputPath);
        if (!success) {
          process.exit(1);
        }
      } else {
        const success = processFile(inputPath);
        if (!success) {
          process.exit(1);
        }
      }
    } else {
      // No file or directory provided, read from stdin.
      const input = readFileSync(0, 'utf8');
      const { diagnostics } = lintCypherQuery(input, {});
      printDiagnostics(input, diagnostics);
      const success = diagnostics.length === 0;
      if (!success) {
        process.exit(1);
      }
    }
  } catch (error) {
    console.error(
      'Error:',
      error instanceof Error ? error.message : JSON.stringify(error),
    );
    process.exit(1);
  }
}

main();

function colorAnsi(str: string, color: ANSI_COLOR) {
  return `${color}${str}${ANSI_RESET}`;
}

function formatSeverity(severity: DiagnosticSeverity | undefined): string {
  switch (severity) {
    case DiagnosticSeverity.Error:
      return colorAnsi('Error: ', ANSI_COLOR.red);
    case DiagnosticSeverity.Warning:
      return colorAnsi('Warning: ', ANSI_COLOR.yellow);
    case DiagnosticSeverity.Information:
      return colorAnsi('Information: ', ANSI_COLOR.blue);
    case DiagnosticSeverity.Hint:
      return 'Hint: ';
    default:
      return '';
  }
}

function printDiagnostics(
  input: string,
  diagnostics: SyntaxDiagnostic[],
): void {
  for (const diagnostic of diagnostics) {
    const inputByLines = input.split('\n');
    console.log('\n');
    for (let i = 0; i < inputByLines.length; i++) {
      const line = inputByLines[i];
      if (line) {
        if (diagnostic.range.start.line === i) {
          const lineStr = `${i} | `;
          console.log(`${lineStr}${line}`);
          console.log(
            ' '.repeat(diagnostic.range.start.character - 1 + lineStr.length),
            '^',
          );
        }
      }
    }
    console.log(`${formatSeverity(diagnostic.severity)}${diagnostic.message}`);
  }
}

function processFile(filePath: string): boolean {
  const input = readFileSync(filePath, 'utf8');
  const { diagnostics } = lintCypherQuery(input, {});
  printDiagnostics(input, diagnostics);
  return diagnostics.length === 0;
}

function processDirectory(dirPath: string): boolean {
  let allFilesFormatted = true;

  const entries = readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = join(dirPath, entry.name);

    if (entry.isDirectory()) {
      const subDirResult = processDirectory(fullPath);
      allFilesFormatted = allFilesFormatted && subDirResult;
    } else if (
      entry.isFile() &&
      CYPHER_FILE_EXTENSIONS.some((ext) => entry.name.endsWith(ext))
    ) {
      const fileResult = processFile(fullPath);
      allFilesFormatted = allFilesFormatted && fileResult;
    }
  }

  return allFilesFormatted;
}

function parseArgs(args: string[]): ParsedArgs {
  let inputPath: string | undefined;

  for (const arg of args) {
    if (arg === '-h' || arg === '--help') {
      printUsage();
    } else if (!arg.startsWith('-')) {
      if (inputPath) {
        console.error('Error: Multiple input paths provided');
        printUsage();
      }
      inputPath = arg;
    } else {
      console.error(`Unknown option: ${arg}`);
      printUsage();
    }
  }

  return { inputPath };
}

function printUsage() {
  console.error(`Usage: cypherfmt [options] [file|directory]

Options:
  -h, --help        Show this help message

If no file is provided, reads from stdin.
If a directory is provided, it will be processed recursively, and format all .cy, .cyp, .cypher and .cql files in place (unless --check is used).
`);
  process.exit(1);
}
