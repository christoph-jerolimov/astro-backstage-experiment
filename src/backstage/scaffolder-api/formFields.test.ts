import { describe, expect, it } from 'vitest';
import { formFields } from './formFields';

describe('formFields', () => {
  it('returns the text fields of all steps', () => {
    const fields = formFields({
      title: 'New service',
      steps: [
        {
          title: 'About',
          schema: {
            required: ['name'],
            properties: {
              name: { title: 'Name', type: 'string', default: 'shop-orders' },
              replicas: { type: 'number' },
            },
          },
        },
        { title: 'Team', schema: { properties: { owner: { type: 'string' } } } },
        { title: 'Empty', schema: {} },
      ],
    });

    expect(fields).toEqual([
      { name: 'name', title: 'Name', step: 'About', required: true, defaultValue: 'shop-orders' },
      { name: 'owner', title: 'owner', step: 'Team', required: false, defaultValue: '' },
    ]);
  });
});
