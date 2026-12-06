import { RiHeartPulseLine } from '@remixicon/react';
import { statusPlugin } from './statusPlugin';

/**
 * Makes a new plugin out of the plugin. The app installs this one in the place of the
 * original. `withOverrides` changes what belongs to the plugin as a whole, like its title
 * and its icon. Its `extensions` take overrides of extensions too, without a module.
 */
export const healthPlugin = statusPlugin.withOverrides({
  title: 'Shop health',
  icon: <RiHeartPulseLine />,
});
