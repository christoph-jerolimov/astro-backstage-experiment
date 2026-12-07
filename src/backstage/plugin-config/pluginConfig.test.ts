import { ConfigReader } from '@backstage/config';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import declaration from './config.d.ts?raw';
import { checkConfig, frontendPart, type SchemaNode, type Visibility } from './configSchema';
import { browserConfig, extensionsOf, files } from './PluginConfigApp';
import { DEFAULT_REFRESH_SECONDS, readStatusSettings } from './statusConfig';
import { statusSchema } from './statusSchema';

const file = (label: string) => files.find((candidate) => candidate.label === label)!.file;
const read = (label: string, hasSchema = true) =>
  readStatusSettings(new ConfigReader(browserConfig(file(label), hasSchema), 'app-config.yaml'));

/**
 * Makes a schema out of the `Config` interface of a `config.d.ts`, with the rules of the
 * Backstage CLI: the type of a key, the question mark, and the two tags for the visibility.
 */
function schemaOfDeclaration(text: string): SchemaNode {
  const source = ts.createSourceFile('config.d.ts', text, ts.ScriptTarget.Latest, true);
  const config = source.statements.find(
    (statement): statement is ts.InterfaceDeclaration =>
      ts.isInterfaceDeclaration(statement) && statement.name.text === 'Config',
  )!;

  const ofMembers = (members: ts.NodeArray<ts.TypeElement>): SchemaNode => {
    const properties: Record<string, SchemaNode> = {};
    const required: string[] = [];
    for (const member of members) {
      if (!ts.isPropertySignature(member) || !member.type) continue;
      const name = member.name.getText(source);
      const node = ofType(member.type);
      for (const tag of ts.getJSDocTags(member)) {
        const value = String(tag.comment) as Visibility;
        if (tag.tagName.text === 'visibility') node.visibility = value;
        if (tag.tagName.text === 'deepVisibility') node.deepVisibility = value;
      }
      properties[name] = node;
      if (!member.questionToken) required.push(name);
    }
    return { type: 'object', ...(required.length > 0 && { required }), properties };
  };

  const ofType = (type: ts.TypeNode): SchemaNode => {
    if (ts.isTypeLiteralNode(type)) return ofMembers(type.members);
    if (ts.isArrayTypeNode(type)) return { type: 'array', items: ofType(type.elementType) };
    if (ts.isTypeReferenceNode(type) && type.typeName.getText(source) === 'Array') {
      return { type: 'array', items: ofType(type.typeArguments![0]) };
    }
    return { type: type.getText(source) as 'string' | 'number' | 'boolean' };
  };

  return ofMembers(config.members);
}

/** The same schema with sorted keys, to compare two of them. */
const sorted = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(sorted)
    : typeof value === 'object' && value !== null
      ? Object.fromEntries(
          Object.entries(value)
            .sort(([one], [other]) => one.localeCompare(other))
            .map(([key, inner]) => [key, sorted(inner)]),
        )
      : value;

describe('the schema of the status plugin', () => {
  it('is the config.d.ts of the plugin as a JSON schema', () => {
    expect(sorted(schemaOfDeclaration(declaration))).toEqual(sorted(statusSchema));
  });
});

describe('the part of a config for the browser', () => {
  it('has the keys with the visibility "frontend"', () => {
    expect(frontendPart(file('All keys'), statusSchema)).toEqual({
      status: {
        provider: { url: 'https://status.example.com' },
        refreshSeconds: 30,
        services: [
          { name: 'shop-api', title: 'Shop API' },
          { name: 'payments', title: 'Payments' },
          { name: 'invoice-worker' },
        ],
      },
    });
  });

  it('never has a secret', () => {
    for (const { file: data } of files) {
      expect(JSON.stringify(frontendPart(data, statusSchema))).not.toContain('STATUS_API_TOKEN');
    }
  });

  it('has no key that the schema does not know', () => {
    const data = { status: { provider: { url: 'https://example.com', color: 'red' } }, other: 1 };

    expect(frontendPart(data, statusSchema)).toEqual({
      status: { provider: { url: 'https://example.com' } },
    });
  });

  it('has no key without a visibility', () => {
    const schema: SchemaNode = {
      type: 'object',
      properties: { status: { type: 'object', properties: { url: { type: 'string' } } } },
    };

    expect(frontendPart({ status: { url: 'https://example.com' } }, schema)).toEqual({});
  });

  it('is empty without a schema', () => {
    expect(frontendPart(file('All keys'), undefined)).toEqual({});
  });

  it('keeps the entries of app.extensions with and without the schema', () => {
    const extensions = extensionsOf(file('Config of the page'));

    expect(extensions).toHaveLength(1);
    expect(browserConfig(file('Config of the page'), true).app).toEqual({ extensions });
    expect(browserConfig(file('Config of the page'), false)).toEqual({ app: { extensions } });
  });
});

describe('the check of a config', () => {
  it('accepts the files with correct values, and a file without the key', () => {
    for (const label of ['All keys', 'Only the required key', 'No key of the plugin']) {
      expect(checkConfig(file(label), statusSchema), label).toEqual([]);
    }
  });

  it('finds a wrong type', () => {
    expect(checkConfig(file('A wrong type'), statusSchema)).toEqual([
      'Config must be number { type=number } at /status/refreshSeconds',
    ]);
  });

  it('finds a missing key', () => {
    expect(checkConfig(file('A missing key'), statusSchema)).toEqual([
      "Config must have required property 'url' { missingProperty=url } at /status/provider",
    ]);
  });

  it('checks the elements of a list', () => {
    const data = {
      status: { provider: { url: 'x' }, services: [{ name: 'a' }, { title: 'B' }, 3] },
    };

    expect(checkConfig(data, statusSchema)).toEqual([
      "Config must have required property 'name' { missingProperty=name } at /status/services/1",
      'Config must be object { type=object } at /status/services/2',
    ]);
  });

  it('ignores the keys of other packages', () => {
    expect(checkConfig({ catalog: { locations: 'none' } }, statusSchema)).toEqual([]);
  });
});

describe('the settings that the plugin reads', () => {
  it('has all values of a complete config', () => {
    expect(read('All keys')).toEqual({
      url: 'https://status.example.com',
      refreshSeconds: 30,
      services: [
        { name: 'shop-api', title: 'Shop API' },
        { name: 'payments', title: 'Payments' },
        { name: 'invoice-worker', title: 'invoice-worker' },
      ],
    });
  });

  it('has defaults for the optional keys', () => {
    expect(read('Only the required key')).toEqual({
      url: 'https://status.example.com',
      refreshSeconds: DEFAULT_REFRESH_SECONDS,
      services: [],
    });
  });

  it('is undefined for an app without the key of the plugin', () => {
    expect(read('No key of the plugin')).toBeUndefined();
  });

  it('is undefined when no schema gives the keys to the browser', () => {
    expect(read('All keys', false)).toBeUndefined();
  });

  it('throws for a word where a number has to be', () => {
    expect(() => read('A wrong type')).toThrow(
      "Unable to convert config value for key 'status.refreshSeconds' in 'app-config.yaml' to a number",
    );
  });

  it('throws for a missing required key, with the key in the message', () => {
    expect(() => read('A missing key')).toThrow(
      "Missing required config value at 'status.provider.url' in 'app-config.yaml'",
    );
  });

  it('takes a number that is a text, as a variable of the environment gives it', () => {
    const config = new ConfigReader({ status: { provider: { url: 'x' }, refreshSeconds: '45' } });

    expect(readStatusSettings(config)?.refreshSeconds).toBe(45);
  });
});
