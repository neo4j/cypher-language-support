import type { CompletionItem as VSCodeCompletionItem } from 'vscode-languageserver-types';

export type ReturnDescription = {
  name: string;
  description: string;
  type: string;
  isDeprecated: boolean;
};

export const allCypherVersions = ['CYPHER 5', 'CYPHER 25'];
export const cypherVersionNumbers: string[] = ['5', '25'];
export type CypherVersion = (typeof allCypherVersions)[number];

export type ArgumentDescription = ReturnDescription & { default?: string };

export type ProcedureMode = 'READ' | 'DBMS' | 'SCHEMA' | 'WRITE' | 'DEFAULT';

export type Neo4jProcedure = {
  name: string;
  description: string;
  mode: ProcedureMode;
  // If it can run on the system database
  worksOnSystem: boolean;
  argumentDescription: ArgumentDescription[];
  returnDescription: ReturnDescription[];
  signature: string;
  admin: boolean;
  // Flexbible field, most hold if procedure is deprecated or not
  option: { deprecated: boolean } & Record<string, unknown>;
  deprecatedBy?: string;
};

export type Neo4jFunction = {
  name: string;
  category: string;
  description: string;
  isBuiltIn: boolean;
  argumentDescription: ArgumentDescription[];
  returnDescription: string;
  signature: string;
  aggregating: boolean;
  isDeprecated: boolean;
  deprecatedBy?: string;
  deterministic?: boolean;
};

export type CompletionItem = VSCodeCompletionItem & {
  signature?: string;
};

export type SymbolTable = Symbol[];

export type Symbol = {
  variable: string;
  // Where the variable is initially defined
  definitionPosition: number;
  // A variable could have more than an inferred type (for example union types)
  types: string[];
  // Offsets of each one of the references to that variable
  references: number[];

  labels: LabelOrCondition;
};

export type LabelOrCondition = LabelLeaf | ConditionNode;

export const isCondition = (condition: string): condition is Condition => {
  return (CONDITIONS as readonly string[]).includes(condition);
};

//We've decided to use the name "Label" for relationship types too, since these are the labels of relationships
//This is how the naming works in GQL as well
export type LabelLeaf = {
  value: string;
};
export function isLabelLeaf(
  labelOrCondition: LabelOrCondition | undefined,
): labelOrCondition is LabelLeaf {
  return Boolean(labelOrCondition && 'value' in labelOrCondition);
}

export const CONDITIONS = ['and', 'or', 'not', 'any'] as const;
export type Condition = (typeof CONDITIONS)[number];

export type ConditionNode = {
  condition: Condition;
  children: LabelOrCondition[];
};

export type SymbolsInfo = {
  query: string;
  symbolTables: SymbolTable[];
};

export type Constraint = {
  type: string;
  labelsOrTypes: string[];
  properties: string[];
  enforcedLabel: string;
  propertyType: string;
};
