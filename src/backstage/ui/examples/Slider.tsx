import { Flex, Slider, Text } from '@backstage/ui';
import { useState } from 'react';

export default function SliderExample() {
  const [replicas, setReplicas] = useState(2);
  const [range, setRange] = useState([20, 60]);
  return (
    <Flex direction="column" gap="4" style={{ maxWidth: 360 }}>
      <Slider label="Replicas" minValue={1} maxValue={10} value={replicas} onChange={setReplicas} />
      {/* With two values, the slider is a range. */}
      <Slider label="CPU alert between" step={5} value={range} onChange={setRange} />
      <Text role="status">
        {replicas} replicas, an alert between {range[0]} and {range[1]} percent.
      </Text>
    </Flex>
  );
}
