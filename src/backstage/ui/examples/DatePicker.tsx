import { DatePicker, Flex, Text } from '@backstage/ui';
import { parseDate, type DateValue } from '@internationalized/date';
import { useState } from 'react';

export default function DatePickerExample() {
  // A date without a time and a time zone.
  const [date, setDate] = useState<DateValue | null>(parseDate('2026-12-24'));
  return (
    <Flex direction="column" gap="3" style={{ maxWidth: 360 }}>
      <DatePicker label="Release date" value={date} onChange={setDate} />
      <Text role="status">{date ? `The release is on ${date.toString()}.` : 'No date.'}</Text>
    </Flex>
  );
}
