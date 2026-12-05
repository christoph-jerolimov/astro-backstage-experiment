import { useMemo, useState } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { invoicesPlugin } from './invoicesPlugin';
import { createPermissionModule } from './permissionModule';
import { roles } from './roles';

/**
 * The same plugin for viewers with different permissions. Every choice creates the app
 * again, as the sign-in of another user would.
 */
export default function PermissionsApp() {
  const [selected, setSelected] = useState(0);
  const role = roles[selected];
  const features = useMemo(() => [invoicesPlugin, createPermissionModule(role.allowed)], [role]);

  return (
    <div>
      <ConfigChoices
        label="Permissions of the viewer"
        choices={roles}
        selected={selected}
        onSelect={setSelected}
      />
      <EmbeddedBackstageApp key={role.label} title="Permissions app" features={features} />
    </div>
  );
}
