import { describe, expect, it } from 'vitest';
import { renderTemplate } from './renderTemplate';

const context = {
  parameters: { name: 'shop-orders', replicas: 3 },
  user: { ref: 'user:default/mia' },
};

describe('renderTemplate', () => {
  it('replaces expressions in a string', () => {
    expect(renderTemplate('https://example.com/${{ parameters.name }}', context)).toBe(
      'https://example.com/shop-orders',
    );
    expect(renderTemplate('${{parameters.name}} by ${{ user.ref }}', context)).toBe(
      'shop-orders by user:default/mia',
    );
  });

  it('keeps the type of a value when the string is one expression', () => {
    expect(renderTemplate('${{ parameters.replicas }}', context)).toBe(3);
    expect(renderTemplate('${{ parameters }}', context)).toEqual(context.parameters);
  });

  it('renders a missing value as an empty string', () => {
    expect(renderTemplate('${{ parameters.missing }}', context)).toBe('');
    expect(renderTemplate('a${{ secrets.token }}b', context)).toBe('ab');
    expect(renderTemplate('${{ parameters.name.length }}', context)).toBe('');
  });

  it('writes a value as JSON with the filter dump', () => {
    const values = { values: { text: 'Exports: "orders"', on: true } };
    expect(renderTemplate('description: ${{ values.text | dump }}', values)).toBe(
      'description: "Exports: \\"orders\\""',
    );
    expect(renderTemplate('${{ values.on|dump }}', values)).toBe('true');
    expect(renderTemplate('${{ values.missing | dump }}', values)).toBe('""');
    expect(() => renderTemplate('${{ values.text | upper }}', values)).toThrow(
      'There is no filter upper',
    );
  });

  it('renders the strings in objects and lists, and leaves other values alone', () => {
    expect(
      renderTemplate(
        { links: [{ title: 'Repository', url: '${{ parameters.name }}' }], count: 1, on: true },
        context,
      ),
    ).toEqual({ links: [{ title: 'Repository', url: 'shop-orders' }], count: 1, on: true });
    expect(renderTemplate(null, context)).toBeNull();
  });
});
