import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { configSchemaPlugin } from './configSchemaPlugin';
import { keysPlugin } from './keysPlugin';

const features = [keysPlugin, configSchemaPlugin];

export default function ConfigSchemaApiApp() {
  return (
    <div className="config-schema-api-app">
      {/* The page of the config schema plugin is as high as the window. Here it is lower. */}
      <style>{'.config-schema-api-app main { height: 36rem; }'}</style>
      <EmbeddedBackstageApp title="Config schema API app" features={features} />
    </div>
  );
}
