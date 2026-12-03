import { CypherLanguageService } from '../../../cypherLanguageService/cypherLanguageService.js';
import type { HoverInfo } from '../../../hoverInformation/hover.js';

import { testData } from '../testData.js';

const dbSchema = testData.mockSchema;
const languageService = new CypherLanguageService();

const awaitIndexHoverInfo: HoverInfo = {
  kind: 'procedure',
  signature:
    'db.awaitIndex(indexName :: STRING, timeOutSeconds = 300 :: INTEGER)',
  description:
    'Wait for an index to come online (for example: CALL db.awaitIndex("MyIndex", 300)).',
  isDeprecated: false,
  parameters: [
    { name: 'indexName', description: 'The name of the awaited index.' },
    {
      name: 'timeOutSeconds',
      description: 'The maximum time to wait in seconds.',
    },
  ],
  returnValues: [],
};

const labelsHoverInfo: HoverInfo = {
  kind: 'procedure',
  signature: 'db.labels() :: (label :: STRING)',
  description:
    "List all labels attached to nodes within a database according to the user's access rights. The procedure returns empty results if the user is not authorized to view those labels.",
  isDeprecated: false,
  parameters: [],
  returnValues: [
    { name: 'label', description: 'A label within the database.' },
  ],
};

describe('Procedure hover', () => {
  test('provides hover info for procedures', () => {
    const query = 'CALL db.labels()';

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: query.indexOf('db.labels') + 1,
      dbSchema,
    });
    expect(hoverInfo).toEqual(labelsHoverInfo);
  });

  test('provides hover info on the first and last character of the procedure name', () => {
    const query = 'CALL db.labels()';
    const name = 'db.labels';

    [query.indexOf(name), query.indexOf(name) + name.length - 1].forEach(
      (caretPosition) => {
        expect(
          languageService.hoverInfo(query, { caretPosition, dbSchema }),
        ).toEqual(labelsHoverInfo);
      },
    );
  });

  test('provides hover info for procedures with arguments', () => {
    const query = 'CALL db.awaitIndex("MyIndex", 300)';

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: query.indexOf('db.awaitIndex') + 1,
      dbSchema,
    });
    expect(hoverInfo).toEqual(awaitIndexHoverInfo);
  });

  test('provides hover info for incomplete procedure parameters', () => {
    const query = 'CALL db.awaitIndex(';

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: query.indexOf('db.awaitIndex') + 1,
      dbSchema,
    });

    expect(hoverInfo).toStrictEqual(awaitIndexHoverInfo);
  });

  test('provides hover info for procedures with a YIELD clause', () => {
    const query = 'CALL db.labels() YIELD label RETURN label';

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: query.indexOf('db.labels') + 1,
      dbSchema,
    });

    expect(hoverInfo).toStrictEqual(labelsHoverInfo);
  });

  test('provides hover info for procedures wrapping functions', () => {
    const query = 'CALL db.awaitIndex(toString(1), 300)';

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: query.indexOf('db.awaitIndex') + 1,
      dbSchema,
    });

    const innerHoverInfo = languageService.hoverInfo(query, {
      caretPosition: query.indexOf('toString') + 1,
      dbSchema,
    });

    expect(hoverInfo).toStrictEqual(awaitIndexHoverInfo);

    expect(innerHoverInfo).toEqual({
      kind: 'function',
      signature: 'toString(input :: ANY) :: STRING',
      description:
        'Converts an `INTEGER`, `FLOAT`, `BOOLEAN`, `POINT` or temporal type (i.e. `DATE`, `ZONED TIME`, `LOCAL TIME`, `ZONED DATETIME`, `LOCAL DATETIME` or `DURATION`) value to a `STRING`.',
      isDeprecated: false,
      parameters: [
        {
          name: 'input',
          description: 'A value to be converted into a string.',
        },
      ],
      returnType: 'STRING',
    });
  });

  test('marks deprecated procedures as deprecated', () => {
    const query = 'CYPHER 5 CALL db.create.setVectorProperty(n, "prop", [1.0])';

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: query.indexOf('db.create.setVectorProperty') + 1,
      dbSchema,
    });

    expect(hoverInfo).toEqual({
      kind: 'procedure',
      signature:
        'db.create.setVectorProperty(node :: NODE, key :: STRING, vector :: ANY) :: (node :: NODE)',
      description:
        "Set a vector property on a given node in a more space efficient representation than Cypher's SET.",
      isDeprecated: true,
      parameters: [
        {
          name: 'node',
          description: 'The node on which the new property will be stored.',
        },
        { name: 'key', description: 'The name of the new property.' },
        { name: 'vector', description: 'The object containing the embedding.' },
      ],
      returnValues: [
        {
          name: 'node',
          description: 'The node on which the vector property was set.',
        },
      ],
    });
  });

  test('does not escape *s that could be interpreted as emphasis in markdown', () => {
    const query = 'CALL dbms.queryJmx("*:*")';

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: query.indexOf('dbms.queryJmx') + 1,
      dbSchema,
    });

    expect(hoverInfo).toMatchObject({
      description:
        'Query JMX management data by domain and name. For instance, use `*:*` to find all JMX beans.',
      parameters: [
        {
          name: 'query',
          description:
            "A query for MBeans on this MBeanServer (e.g. '*:*,name=*neo4j*' for all metrics in neo4j database).",
        },
      ],
    });
  });

  test('provides no hover info for a procedure missing in the Cypher version', () => {
    // db.create.setVectorProperty only exists in Cypher 5
    const query =
      'CYPHER 25 CALL db.create.setVectorProperty(n, "prop", [1.0])';

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: query.indexOf('db.create.setVectorProperty') + 1,
      dbSchema,
    });

    expect(hoverInfo).toBeUndefined();
  });

  test('provides no hover info for unknown procedures', () => {
    const query = 'CALL db.notARealProcedure()';

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: query.indexOf('db.notARealProcedure') + 1,
      dbSchema,
    });

    expect(hoverInfo).toBeUndefined();
  });

  test('provides no hover info for unknown procedures named like inherited object properties', () => {
    const query = 'CALL constructor()';

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: query.indexOf('constructor') + 1,
      dbSchema,
    });

    expect(hoverInfo).toBeUndefined();
  });
});
