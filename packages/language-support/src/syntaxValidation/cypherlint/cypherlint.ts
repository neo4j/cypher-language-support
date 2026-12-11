#!/usr/bin/env node

import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { lintCypherQuery } from '../syntaxValidation.js';
import { printDiagnostics } from './print-diagnostic.js';

const CYPHER_FILE_EXTENSIONS = ['.cy', '.cyp', '.cypher', '.cql'];

interface ParsedArgs {
  inputPath?: string;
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
