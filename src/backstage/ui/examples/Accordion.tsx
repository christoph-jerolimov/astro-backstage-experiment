import { Accordion, AccordionGroup, AccordionPanel, AccordionTrigger, Text } from '@backstage/ui';

export default function AccordionExample() {
  return (
    // In a group, opening one accordion closes the others, unless `allowsMultiple` is set.
    <AccordionGroup defaultExpandedKeys={['dependencies']}>
      <Accordion id="dependencies">
        <AccordionTrigger title="Dependencies" subtitle="2 components" />
        <AccordionPanel>
          <Text as="p">shop-api and invoice-worker.</Text>
        </AccordionPanel>
      </Accordion>
      <Accordion id="dependents">
        <AccordionTrigger title="Dependents" subtitle="None" />
        <AccordionPanel>
          <Text as="p">No component depends on the shop.</Text>
        </AccordionPanel>
      </Accordion>
    </AccordionGroup>
  );
}
