import { blogThemeSyncModule } from '../embedded/blogThemeSyncModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { appearancePlugin } from './appearancePlugin';

// The module tells the blog about a theme that is selected in the app, the blog follows.
const features = [appearancePlugin, blogThemeSyncModule];

export default function AppThemeApiApp() {
  return <EmbeddedBackstageApp title="App theme API app" features={features} />;
}
