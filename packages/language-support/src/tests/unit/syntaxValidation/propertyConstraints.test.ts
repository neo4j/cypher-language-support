import type { DbSchema } from '../../../dbSchema.js';
import { getDiagnosticsForQuery } from './helpers.js';

describe('Property constraint types', () => {
  const testSchema: DbSchema = {
    labels: ['Person'],
    propertyKeys: ['name'],
    constraintInfo: {
      fieldNames: [],
      constraints: [
        {
          type: 'NODE_PROPERTY_TYPE',
          labelsOrTypes: ['Person'],
          properties: ['name'],
          enforcedLabel: '',
          propertyType: 'STRING',
        },
      ],
    },
  };

  test.each([
    ['42', 'STRING', 'INTEGER'],
    ['-42', 'STRING', 'INTEGER'],
    ['1.5', 'STRING', 'FLOAT'],
    ['true', 'STRING', 'BOOLEAN'],
    ["'Alice'", 'INTEGER', 'STRING'],
  ])('warns for %s assigned to %s', (rhs, expectedPropertyType, actual) => {
    const query = `MATCH (n:Person) SET n.name = ${rhs}`;
    const diagnostics = getDiagnosticsForQuery({
      query,
      dbSchema: {
        labels: ['Person'],
        propertyKeys: ['name'],
        constraintInfo: {
          fieldNames: [],
          constraints: [
            {
              type: 'NODE_PROPERTY_TYPE',
              labelsOrTypes: ['Person'],
              properties: ['name'],
              enforcedLabel: '',
              propertyType: expectedPropertyType,
            },
          ],
        },
      },
    });

    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]).toMatchObject({
      message: `Type mismatch for property name: expected ${expectedPropertyType} but was ${actual}`,
      severity: 2,
      offsets: { start: query.indexOf('name'), end: query.indexOf('name') + 4 },
    });
  });

  test.each(["'Alice'", 'null', '$value', 'toString(42)'])(
    'does not warn for setting a STRING property to %s',
    (rhs) => {
      const diagnostics = getDiagnosticsForQuery({
        query: `MATCH (n:Person) SET n.name = ${rhs}`,
        dbSchema: { ...testSchema, parameters: { value: 'Alice' } },
      });
      expect(diagnostics).toEqual([]);
    },
  );

  test('warns on incorrect variable references', () => {
    const diagnostics = getDiagnosticsForQuery({
      query:
        'RETURN 1; MATCH (n:Person) WITH n, 42 AS value SET n.name = value',
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test('warns on incorrect LET variable references', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: 'CYPHER 25 LET x = 50 MATCH (n:Person) SET n.name = x',
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test('accepts matching inferred variable types', () => {
    expect(
      getDiagnosticsForQuery({
        query: "MATCH (n:Person) WITH n, 'Alice' AS value SET n.name = value",
        dbSchema: testSchema,
      }),
    ).toEqual([]);
  });

  test('does not warn on unknown inferred variable types', () => {
    expect(
      getDiagnosticsForQuery({
        query:
          'MATCH (n:Person)-->(m) WITH n, m.name AS value SET n.name = value',
        dbSchema: testSchema,
      }),
    ).toEqual([]);
  });

  test('resolves shadowed variables type by reference', () => {
    expect(
      getDiagnosticsForQuery({
        query: `MATCH (n:Person) WITH n, 42 AS value
        CALL (n) { WITH n, 'Alice' AS value SET n.name = value }
        RETURN n`,
        dbSchema: testSchema,
      }).filter(
        (diagnostic) =>
          diagnostic.message.startsWith('Type mismatch for property'), // Filter out shadowed warning
      ),
    ).toEqual([]);
  });

  test('resolves shadowed variables by reference in warning', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `MATCH (n:Person) WITH n, 42 AS value
        CALL (n) { WITH n, 'Alice' AS value SET n.name = value }
        SET n.name = value`,
      dbSchema: testSchema,
    }).filter((diagnostic) =>
      diagnostic.message.startsWith('Type mismatch for property'),
    );
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  const friendNameSchema: DbSchema = {
    labels: ['Person', 'Friend'],
    propertyKeys: ['name'],
    constraintInfo: {
      fieldNames: [],
      constraints: [
        {
          type: 'NODE_PROPERTY_TYPE',
          labelsOrTypes: ['Friend'],
          properties: ['name'],
          enforcedLabel: '',
          propertyType: 'STRING',
        },
      ],
    },
  };

  test('resolves labels of a shadowed node inside a subquery', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `MATCH (n:Person)
        CALL () { MATCH (n:Friend) SET n.name = 42 }
        RETURN n`,
      dbSchema: friendNameSchema,
    }).filter((diagnostic) =>
      diagnostic.message.startsWith('Type mismatch for property'),
    );
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test('resolves labels of a shadowed node outside a subquery', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `MATCH (n:Person)
        CALL () { MATCH (n:Friend) RETURN 1 AS one }
        SET n.name = 42`,
      dbSchema: friendNameSchema,
    }).filter((diagnostic) =>
      diagnostic.message.startsWith('Type mismatch for property'),
    );
    expect(diagnostics).toEqual([]);
  });

  test.fails('warns for property type in WHERE', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: 'MATCH (n:Person) WHERE n.name = 42 RETURN n.name',
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test.fails('warns for property type in MATCH', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `MATCH (n:Person {name: 42}) RETURN n`,
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test.fails('warns for anonymous node in MERGE', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: 'MERGE (:Person {name: 42})',
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test('does not warn without a matching constraint', () => {
    expect(
      getDiagnosticsForQuery({
        query: 'MATCH (n:Person) SET n.name = 42',
        dbSchema: {},
      }),
    ).toEqual([]);
  });

  test('handles assignment for multiple ANDed labels', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `MATCH (n:Person & Friend)
        SET n.name = 42`,
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test('Handles multiple type conflict on a single node', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `MATCH (n:Person)
        SET n.name = 50
        SET n.age = "Joe"`,
      dbSchema: {
        ...testSchema,
        constraintInfo: {
          fieldNames: [],
          constraints: [
            {
              type: 'NODE_PROPERTY_TYPE',
              labelsOrTypes: ['Person'],
              properties: ['name'],
              enforcedLabel: '',
              propertyType: 'STRING',
            },
            {
              type: 'NODE_PROPERTY_TYPE',
              labelsOrTypes: ['Person'],
              properties: ['age'],
              enforcedLabel: '',
              propertyType: 'INTEGER',
            },
          ],
        },
      },
    });
    expect(diagnostics).toHaveLength(2);
  });

  test('handles ORed case that actually translates to AND of constrained label', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `MATCH (n:(Person & Friend) | ((Colleague & Person) | (Neighbor & Person)))
        SET n.name = 42`,
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test('does not warn if constrained label is optional', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `MATCH (n:(Koala & Friend) | (Colleague & Person))
        SET n.name = 42`,
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(0);
  });

  test.fails('warns for a type outside an ORed constraint type', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `MATCH (n:Person)
      SET n.name = FALSE`,
      dbSchema: {
        ...testSchema,
        constraintInfo: {
          fieldNames: [],
          constraints: [
            {
              type: 'NODE_PROPERTY_TYPE',
              labelsOrTypes: ['Person'],
              properties: ['name'],
              enforcedLabel: '',
              propertyType: 'STRING | INTEGER',
            },
          ],
        },
      },
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING | INTEGER but was BOOLEAN',
    );
  });

  test('warns when setting properties from a map', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `MATCH (n:Person)
      SET n = {name: 500}`,
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test('warns when adding properties from a map', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `MATCH (n:Person)
      SET n += {name: 500}`,
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test('checks each map key against its own value', () => {
    const query = `MATCH (n:Person) SET n = {other: 'Alice', name: 42}`;
    const diagnostics = getDiagnosticsForQuery({
      query,
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]).toMatchObject({
      message:
        'Type mismatch for property name: expected STRING but was INTEGER',
      offsets: { start: query.indexOf('name'), end: query.indexOf('name') + 4 },
    });
  });

  test('accepts matching types when setting properties from a map', () => {
    expect(
      getDiagnosticsForQuery({
        query: `MATCH (n:Person) SET n = {name: 'Alice'}`,
        dbSchema: testSchema,
      }),
    ).toEqual([]);
  });

  test('does not check keys of a nested map against the node constraints', () => {
    expect(
      getDiagnosticsForQuery({
        query: `MATCH (n:Person) SET n = {other: {name: 42}}`,
        dbSchema: testSchema,
      }),
    ).toEqual([]);
  });

  test.fails('warns for property assignment in CREATE', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `CREATE (n:Person {name: 42})`,
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test.fails('warns for anonymous node in CREATE', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: 'CREATE (:Person {name: 42})',
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test.fails('warns when assigning to a dynamic key', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `CYPHER 25 MATCH (n:Person)
        LET x = "name"
        SET n[x] = 50`,
      dbSchema: testSchema,
    });
    // Would require digging out the value of x
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test.fails('warns when assigning a property whose type is known by constraint', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `MATCH (n:Person)
        SET n.name = n.age`,
      dbSchema: {
        ...testSchema,
        propertyKeys: ['name', 'age'],
        constraintInfo: {
          fieldNames: [],
          constraints: [
            {
              type: 'NODE_PROPERTY_TYPE',
              labelsOrTypes: ['Person'],
              properties: ['name'],
              enforcedLabel: '',
              propertyType: 'STRING',
            },
            {
              type: 'NODE_PROPERTY_TYPE',
              labelsOrTypes: ['Person'],
              properties: ['age'],
              enforcedLabel: '',
              propertyType: 'INTEGER',
            },
          ],
        },
      },
    });
    // We could reason from info we have that:
    // n is Person (symbol table) => n.age is Integer (constraint) => n.name gets assignment conflicting with constraint
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test.fails('warns when assigning a value accessed by dynamic key', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `CYPHER 25 MATCH (n:Person)
        LET x = "age"
        SET n.name = n[x]`,
      dbSchema: {
        ...testSchema,
        constraintInfo: {
          fieldNames: [],
          constraints: [
            {
              type: 'NODE_PROPERTY_TYPE',
              labelsOrTypes: ['Person'],
              properties: ['name'],
              enforcedLabel: '',
              propertyType: 'STRING',
            },
            {
              type: 'NODE_PROPERTY_TYPE',
              labelsOrTypes: ['Person'],
              properties: ['age'],
              enforcedLabel: '',
              propertyType: 'INTEGER',
            },
          ],
        },
      },
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });

  test.fails('warns for the type of a complex assignment', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `MATCH (n:Person)
        SET n.name = 50+50
        SET n.age = "J" + "O" + "E"`,
      dbSchema: {
        ...testSchema,
        constraintInfo: {
          fieldNames: [],
          constraints: [
            {
              type: 'NODE_PROPERTY_TYPE',
              labelsOrTypes: ['Person'],
              properties: ['name'],
              enforcedLabel: '',
              propertyType: 'STRING',
            },
            {
              type: 'NODE_PROPERTY_TYPE',
              labelsOrTypes: ['Person'],
              properties: ['age'],
              enforcedLabel: '',
              propertyType: 'INTEGER',
            },
          ],
        },
      },
    });

    expect(diagnostics.map((diagnostic) => diagnostic.message)).toEqual([
      'Type mismatch for property name: expected STRING but was INTEGER',
      'Type mismatch for property age: expected INTEGER but was STRING',
    ]);
  });

  test.fails('warns for ORed labels when the constraint is the same for both', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: `MATCH (n:Person|Friend)
        SET n.name = 50`,
      dbSchema: {
        ...testSchema,
        constraintInfo: {
          fieldNames: [],
          constraints: [
            {
              type: 'NODE_PROPERTY_TYPE',
              labelsOrTypes: ['Person'],
              properties: ['name'],
              enforcedLabel: '',
              propertyType: 'STRING',
            },
            {
              type: 'NODE_PROPERTY_TYPE',
              labelsOrTypes: ['Friend'],
              properties: ['name'],
              enforcedLabel: '',
              propertyType: 'STRING',
            },
          ],
        },
      },
    });

    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property name: expected STRING but was INTEGER',
    );
  });
});

describe('Relationship property constraint types', () => {
  const testSchema: DbSchema = {
    labels: ['Person'],
    relationshipTypes: ['KNOWS'],
    propertyKeys: ['since'],
    constraintInfo: {
      fieldNames: [],
      constraints: [
        {
          type: 'RELATIONSHIP_PROPERTY_TYPE',
          labelsOrTypes: ['KNOWS'],
          properties: ['since'],
          enforcedLabel: '',
          propertyType: 'INTEGER',
        },
      ],
    },
  };

  test('does not warn for a matching type', () => {
    expect(
      getDiagnosticsForQuery({
        query: 'MATCH (:Person)-[r:KNOWS]->(:Person) SET r.since = 2020',
        dbSchema: testSchema,
      }),
    ).toEqual([]);
  });

  test.fails('warns for a mismatching type in SET', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: "MATCH (:Person)-[r:KNOWS]->(:Person) SET r.since = 'yesterday'",
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property since: expected INTEGER but was STRING',
    );
  });

  test.fails('warns for a mismatching type in CREATE', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: "CREATE (:Person)-[r:KNOWS {since: 'yesterday'}]->(:Person)",
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property since: expected INTEGER but was STRING',
    );
  });

  test.fails('warns for anonymous relationship in CREATE', () => {
    const diagnostics = getDiagnosticsForQuery({
      query: "CREATE (:Person)-[:KNOWS {since: 'yesterday'}]->(:Person)",
      dbSchema: testSchema,
    });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]?.message).toBe(
      'Type mismatch for property since: expected INTEGER but was STRING',
    );
  });

  test('does not apply node constraints to a relationship type with the same name', () => {
    expect(
      getDiagnosticsForQuery({
        query: "MATCH (:Person)-[r:KNOWS]->(:Person) SET r.since = 'yesterday'",
        dbSchema: {
          ...testSchema,
          constraintInfo: {
            fieldNames: [],
            constraints: [
              {
                type: 'NODE_PROPERTY_TYPE',
                labelsOrTypes: ['KNOWS'],
                properties: ['since'],
                enforcedLabel: '',
                propertyType: 'INTEGER',
              },
            ],
          },
        },
      }),
    ).toEqual([]);
  });
});
