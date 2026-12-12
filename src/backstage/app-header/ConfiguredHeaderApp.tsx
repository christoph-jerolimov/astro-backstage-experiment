import HeaderApp from './HeaderApp';

/**
 * The same plugins as in the first app, with what an `app-config.yaml` would contain: the
 * search field moves to the end of the header, the logo is turned off.
 */
const extensions = [
  { 'header-item:search': { config: { position: 'end' } } },
  { 'header-item:app/logo': false },
];

export default function ConfiguredHeaderApp() {
  return <HeaderApp title="Configured header app" extensions={extensions} />;
}
