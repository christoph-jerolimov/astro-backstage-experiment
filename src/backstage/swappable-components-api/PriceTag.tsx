import { createSwappableComponent } from '@backstage/frontend-plugin-api';
import { Text } from '@backstage/ui';

/** What the plugin passes to the component. */
export interface PriceTagProps {
  cents: number;
}

/** What an implementation of the component gets. */
export interface PriceTagInnerProps {
  amount: string;
}

/**
 * A component of the bakery plugin that an app can replace. `transformProps` turns the props
 * of the plugin into the props of the implementation, the loader has the default one.
 */
export const PriceTag = createSwappableComponent({
  id: 'bakery.price-tag',
  transformProps: (props: PriceTagProps): PriceTagInnerProps => ({
    amount: `${(props.cents / 100).toFixed(2)} EUR`,
  }),
  loader: () => (props: PriceTagInnerProps) => <Text as="p">{props.amount}</Text>,
});
