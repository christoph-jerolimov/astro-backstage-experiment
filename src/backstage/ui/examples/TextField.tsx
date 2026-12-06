import { Flex, NumberField, PasswordField, Text, TextAreaField, TextField } from '@backstage/ui';
import { useState } from 'react';

export default function TextFieldExample() {
  const [name, setName] = useState('shop-frontend');
  return (
    <Flex direction="column" gap="4" style={{ maxWidth: 360 }}>
      <TextField
        label="Name"
        description="Lowercase letters, digits and dashes."
        isRequired
        value={name}
        onChange={setName}
        // The message appears below the field when the reader leaves it with such a value.
        validate={(value) => (/^[a-z0-9-]*$/.test(value) ? null : 'Only a-z, 0-9 and dashes.')}
      />
      <Text role="status">The name has {name.length} characters.</Text>
      <PasswordField label="Token" secondaryLabel="Optional" placeholder="Paste a token" />
      <NumberField label="Replicas" defaultValue={2} minValue={1} maxValue={5} />
      <TextAreaField label="Description" rows={3} placeholder="What is it for?" />
    </Flex>
  );
}
