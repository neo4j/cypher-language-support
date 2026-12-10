// oxlint-disable no-console

import { DiagnosticSeverity } from 'vscode-languageserver-types';
import type { SyntaxDiagnostic } from '../syntaxValidation.js';
import { colorAnsi, ANSI_COLOR } from './color-ansi.js';

export function printDiagnostics(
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
